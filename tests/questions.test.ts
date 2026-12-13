import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { GeoData } from "../lib/geo/types";
import {
  acceptedAnswers,
  featureLabel,
  makeQuestions,
  placeAt,
  placeLabel,
} from "../lib/game/questions";
import { makeDailyQuestions } from "../lib/game/daily";

function read<T>(name: string): T {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "geo", `${name}.json`), "utf8")) as T;
}

const geo: GeoData = {
  districts: read("districts"),
  provinces: read("provinces"),
  places: read("places"),
  rivers: read("rivers"),
  highways: read("highways"),
  country: read("country"),
  meta: read("meta"),
};

const base = {
  geo,
  difficulty: "medium" as const,
  seed: 12345,
};

describe("makeQuestions", () => {
  it("is deterministic for a seed", () => {
    const a = makeQuestions({ ...base, layer: "districts", format: "find", length: 10 });
    const b = makeQuestions({ ...base, layer: "districts", format: "find", length: 10 });
    expect(a.map((q) => q.answerId)).toEqual(b.map((q) => q.answerId));
  });

  it("never repeats a feature inside a round", () => {
    const questions = makeQuestions({ ...base, layer: "districts", format: "find", length: 77 });
    expect(questions).toHaveLength(77);
    expect(new Set(questions.map((q) => q.answerId)).size).toBe(77);
  });

  it("gives four distinct options that include the answer", () => {
    const questions = makeQuestions({ ...base, layer: "districts", format: "name", length: 25 });
    for (const question of questions) {
      expect(question.options).toHaveLength(4);
      const ids = question.options!.map((option) => option.id);
      expect(new Set(ids).size).toBe(4);
      expect(ids).toContain(question.answerId);
    }
  });

  it("makes every headquarters prompt unambiguous", () => {
    const questions = makeQuestions({ ...base, layer: "hqs", format: "find", length: 77 });
    const prompts = questions.map((q) => q.prompt.en);
    expect(new Set(prompts).size).toBe(prompts.length);
    expect(prompts).not.toContain("Khalanga");
    expect(prompts).toContain("Khalanga, Jajarkot");
    expect(prompts).toContain("Khalanga, Darchula");
  });

  it("can restrict a round to missed features", () => {
    const ids = ["kaski", "dolpa", "jhapa"];
    const questions = makeQuestions({ ...base, layer: "districts", format: "find", length: 10, onlyIds: ids });
    expect(questions.map((q) => q.answerId).sort()).toEqual([...ids].sort());
  });

  it("falls back to Find it when a polygon layer is asked to pin", () => {
    const questions = makeQuestions({ ...base, layer: "provinces", format: "pin", length: 7 });
    expect(questions.every((q) => q.format === "find")).toBe(true);
    expect(questions.every((q) => q.answerPoint === undefined)).toBe(true);
  });

  it("builds find and name rounds for rivers and highways", () => {
    for (const layer of ["rivers", "highways"] as const) {
      const find = makeQuestions({ ...base, layer, format: "find", length: 5 });
      expect(find).toHaveLength(5);
      expect(find.every((q) => q.format === "find")).toBe(true);

      const name = makeQuestions({ ...base, layer, format: "name", length: 5 });
      expect(name).toHaveLength(5);
      for (const question of name) {
        expect(question.options).toHaveLength(4);
        const ids = question.options!.map((option) => option.id);
        expect(new Set(ids).size).toBe(4);
        expect(ids).toContain(question.answerId);
      }
    }
  });

  it("falls back to Find it when a line layer is asked to pin", () => {
    const questions = makeQuestions({ ...base, layer: "rivers", format: "pin", length: 5 });
    expect(questions.every((q) => q.format === "find")).toBe(true);
    expect(questions.every((q) => q.answerPoint === undefined)).toBe(true);
  });
});

describe("names", () => {
  it("qualifies duplicate headquarters names with their district", () => {
    const place = geo.places.find((p) => p.name.en === "Khalanga" && p.districtId === "jajarkot");
    expect(place).toBeDefined();
    expect(placeLabel(place!, geo).en).toContain("Jajarkot");
  });

  it("collects English, Nepali and alias spellings for typed answers", () => {
    const accepted = acceptedAnswers(geo, "districts", "kavrepalanchok");
    expect(accepted).toContain("Kavrepalanchok");
    expect(accepted).toContain("काभ्रेपलाञ्चोक");
    expect(accepted).toContain("kavre");
  });

  it("localises a feature label", () => {
    expect(featureLabel(geo, "districts", "kaski", "ne")).toBe("कास्की");
    expect(placeAt(geo, "capital-gandaki")?.name.en).toBe("Pokhara");
  });

  it("labels rivers and highways in both languages", () => {
    const river = geo.rivers[0];
    const highway = geo.highways[0];
    expect(featureLabel(geo, "rivers", river.id, "en")).toBe(river.name.en);
    expect(featureLabel(geo, "highways", highway.id, "ne")).toBe(highway.name.ne);
    expect(acceptedAnswers(geo, "rivers", river.id)).toContain(river.name.ne);
    expect(acceptedAnswers(geo, "highways", highway.id)).toContain(highway.name.en);
  });
});

describe("daily ten", () => {
  it("returns the same questions for the same Nepal date", () => {
    const a = makeDailyQuestions(geo, "2026-12-10");
    const b = makeDailyQuestions(geo, "2026-12-10");
    expect(a.map((q) => q.answerId)).toEqual(b.map((q) => q.answerId));
    expect(a).toHaveLength(10);
  });

  it("mixes provinces, districts and headquarters", () => {
    const layers = new Set(makeDailyQuestions(geo, "2026-12-10").map((q) => q.layer));
    expect(layers).toEqual(new Set(["provinces", "districts", "hqs"]));
  });
});
