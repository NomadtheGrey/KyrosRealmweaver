// KyrosRealmweaver on Cloudflare Workers.
//
// The Replit/Express server is gone: the app is a client-side ASCII map
// generator (Perlin noise, three levels), so the Worker serves the built
// client as static assets (wrangler.toml [assets]) plus one API:
//
// - /api/presets — the saved map presets, read and written by the
//   Presets panel. They live in KV (key "presets") as one JSON document:
//   a list of { id, name, parameters }. If KV has nothing yet, the
//   three built-in presets ship from the code below, so the panel works
//   before anyone has ever saved. This also fixes the old Replit wart
//   where user presets lived only in server memory and evaporated on
//   every restart/deploy.
//
// No database, no login, no secrets. The client is untouched — it calls
// the same relative /api/presets URLs it always did.

interface Env {
  ASSETS: Fetcher;
  PRESETS: KVNamespace;
}

const TERRAIN_TYPES = ["island", "continent", "archipelago", "volcanic", "arctic"] as const;
const FEATURE_DENSITIES = ["sparse", "medium", "dense"] as const;

interface MapParameters {
  width: number;
  height: number;
  terrainType: string;
  featureDensity: string;
  seed?: number;
  octaves: number;
  persistence: number;
  lacunarity: number;
}

interface MapPreset {
  id: string;
  name: string;
  parameters: MapParameters;
}

// The three built-in presets, exactly as they shipped in the Replit
// server's in-memory store.
const DEFAULT_PRESETS: MapPreset[] = [
  {
    id: "default-island",
    name: "Classic Island",
    parameters: {
      width: 64,
      height: 64,
      terrainType: "island",
      featureDensity: "medium",
      octaves: 4,
      persistence: 0.5,
      lacunarity: 2,
    },
  },
  {
    id: "default-volcanic",
    name: "Volcanic Wasteland",
    parameters: {
      width: 48,
      height: 48,
      terrainType: "volcanic",
      featureDensity: "dense",
      octaves: 5,
      persistence: 0.6,
      lacunarity: 2.2,
    },
  },
  {
    id: "default-arctic",
    name: "Frozen Tundra",
    parameters: {
      width: 80,
      height: 80,
      terrainType: "arctic",
      featureDensity: "sparse",
      octaves: 3,
      persistence: 0.4,
      lacunarity: 1.8,
    },
  },
];

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function isInt(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n);
}

// Same bounds as shared/schema.ts mapParametersSchema — the Worker
// validates without zod so it stays dependency-free.
function cleanParameters(raw: unknown): MapParameters | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  const width = p.width;
  const height = p.height;
  const terrainType = p.terrainType;
  const featureDensity = p.featureDensity;
  const octaves = p.octaves;
  const persistence = p.persistence;
  const lacunarity = p.lacunarity;
  if (!isInt(width) || width < 16 || width > 128) return null;
  if (!isInt(height) || height < 16 || height > 128) return null;
  if (typeof terrainType !== "string" || !(TERRAIN_TYPES as readonly string[]).includes(terrainType)) return null;
  if (typeof featureDensity !== "string" || !(FEATURE_DENSITIES as readonly string[]).includes(featureDensity)) return null;
  if (!isInt(octaves) || octaves < 1 || octaves > 8) return null;
  if (typeof persistence !== "number" || persistence < 0.1 || persistence > 1) return null;
  if (typeof lacunarity !== "number" || lacunarity < 1 || lacunarity > 4) return null;
  const out: MapParameters = {
    width,
    height,
    terrainType,
    featureDensity,
    octaves,
    persistence,
    lacunarity,
  };
  if (p.seed !== undefined) {
    if (!isInt(p.seed)) return null;
    out.seed = p.seed;
  }
  return out;
}

function cleanPreset(raw: unknown): MapPreset | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.id !== "string" || p.id.length < 1) return null;
  if (typeof p.name !== "string" || p.name.length < 1 || p.name.length > 50) return null;
  const parameters = cleanParameters(p.parameters);
  if (!parameters) return null;
  return { id: p.id, name: p.name, parameters };
}

async function loadPresets(env: Env): Promise<MapPreset[]> {
  const stored = await env.PRESETS.get("presets", "json");
  if (Array.isArray(stored) && stored.length > 0) {
    const presets = stored
      .map(cleanPreset)
      .filter((p): p is MapPreset => p !== null);
    if (presets.length > 0) return presets;
  }
  return DEFAULT_PRESETS;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/presets" && request.method === "GET") {
      return json(await loadPresets(env));
    }

    const single = url.pathname.match(/^\/api\/presets\/([^/]+)$/);
    if (single && request.method === "GET") {
      const presets = await loadPresets(env);
      const preset = presets.find((p) => p.id === decodeURIComponent(single[1]));
      if (!preset) return json({ error: "Preset not found" }, 404);
      return json(preset);
    }

    if (url.pathname === "/api/presets" && request.method === "POST") {
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad json" }, 400);
      }
      const b = body as Record<string, unknown>;
      if (typeof b.name !== "string" || b.name.trim().length < 1 || b.name.trim().length > 50) {
        return json({ error: "Invalid preset data" }, 400);
      }
      const parameters = cleanParameters(b.parameters);
      if (!parameters) {
        return json({ error: "Invalid preset data" }, 400);
      }
      const presets = await loadPresets(env);
      const preset: MapPreset = {
        id: crypto.randomUUID(),
        name: b.name.trim(),
        parameters,
      };
      presets.push(preset);
      await env.PRESETS.put("presets", JSON.stringify(presets));
      return json(preset, 201);
    }

    if (single && request.method === "DELETE") {
      const presets = await loadPresets(env);
      const id = decodeURIComponent(single[1]);
      const idx = presets.findIndex((p) => p.id === id);
      if (idx === -1) return json({ error: "Preset not found" }, 404);
      presets.splice(idx, 1);
      await env.PRESETS.put("presets", JSON.stringify(presets));
      return new Response(null, { status: 204 });
    }

    return env.ASSETS.fetch(request);
  },
};
