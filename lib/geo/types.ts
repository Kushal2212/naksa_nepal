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

export type LocalType = "metropolis" | "sub-metropolis" | "municipality" | "rural-municipality";

export interface LocalLevel {
  id: string;
  name: Localized;
  aliases: string[];
  type: LocalType;
  districtId: string;
  provinceId: string;
  path: string;
  centroid: [number, number];
  bbox: [number, number, number, number];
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
  bounds: [[number, number], [number, number]];
}

export interface LineFeature {
  id: string;
  kind: "river" | "highway";
  name: Localized;
  aliases: string[];
  /** One or more subpaths, already projected into map coordinates. */
  path: string;
  /** A sensible place to anchor the label, roughly the middle of the longest run. */
  centroid: [number, number];
  bbox: [number, number, number, number];
  /** Length in kilometres, measured along the original source geometry. */
  lengthKm: number;
  note: Localized;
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
  localLevels: LocalLevel[];
  provinces: Province[];
  places: Place[];
  rivers: LineFeature[];
  highways: LineFeature[];
  country: Country;
  meta: Meta;
}

export type Layer =
  | "provinces"
  | "districts"
  | "local"
  | "hqs"
  | "capitals"
  | "rivers"
  | "highways";
export type LineLayer = "rivers" | "highways";
export type Format = "find" | "name" | "pin";
export type Difficulty = "easy" | "medium" | "hard";
