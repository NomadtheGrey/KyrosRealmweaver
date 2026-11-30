import { type MapPreset, type InsertMapPreset, mapParametersSchema } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getPresets(): Promise<MapPreset[]>;
  getPreset(id: string): Promise<MapPreset | undefined>;
  createPreset(preset: InsertMapPreset): Promise<MapPreset>;
  deletePreset(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private presets: Map<string, MapPreset>;

  constructor() {
    this.presets = new Map();
    
    this.presets.set("default-island", {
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
    });
    
    this.presets.set("default-volcanic", {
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
    });
    
    this.presets.set("default-arctic", {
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
    });
  }

  async getPresets(): Promise<MapPreset[]> {
    return Array.from(this.presets.values());
  }

  async getPreset(id: string): Promise<MapPreset | undefined> {
    return this.presets.get(id);
  }

  async createPreset(insertPreset: InsertMapPreset): Promise<MapPreset> {
    const id = randomUUID();
    const preset: MapPreset = {
      id,
      name: insertPreset.name,
      parameters: insertPreset.parameters,
    };
    this.presets.set(id, preset);
    return preset;
  }

  async deletePreset(id: string): Promise<boolean> {
    return this.presets.delete(id);
  }
}

export const storage = new MemStorage();
