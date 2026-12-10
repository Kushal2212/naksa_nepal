export type Lang = "en" | "ne";

export interface Localized {
  en: string;
  ne: string;
}

export interface District {
  id: string;
  name: Localized;
  aliases: string[];
  provinceId: string;
  hqId: string;
  neighborIds: string[];
  path: string;
  centroid: [number, number];
  bbox: [number, number, number, number];
}

export interface Province {
  id: string;
  code: number;
  name: Localized;
  aliases: string[];
  capitalId: string;
  districtIds: string[];
  path: string;
  centroid: [number, number];
}

export interface Place {
  id: string;
  kind: "district_hq" | "province_capital";
  districtId?: string;
  provinceId: string;
  name: Localized;
  aliases: string[];
  lat: number;
  lon: number;
  xy: [number, number];
}

export interface Country {
  path: string;
  bounds: [number, number, number, number];
}

export interface Meta {
  viewBox: string;
  width: number;
  height: number;
  projection: {
    type: "mercator";
    scale: number;
    translate: [number, number];
  };
  sources: { name: string; publisher: string; licence: string; date?: string }[];
  generatedAt: string;
}

export interface GeoData {
  districts: District[];
  provinces: Province[];
  places: Place[];
  country: Country;
  meta: Meta;
}

export type Layer = "provinces" | "districts" | "hqs" | "capitals";
export type Format = "find" | "name" | "pin";
export type Difficulty = "easy" | "medium" | "hard";
