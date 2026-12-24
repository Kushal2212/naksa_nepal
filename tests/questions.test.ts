import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import type { GeoData } from "../lib/geo/types";
import {
  acceptedAnswers,
  featureLabel,
  localLabel,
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
  localLevels: read("local-levels"),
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

  it("builds find and name rounds for local levels and falls back from pin", () => {
    const find = makeQuestions({ ...base, layer: "local", format: "find", length: 12 });
    expect(find).toHaveLength(12);
    expect(new Set(find.map((q) => q.answerId)).size).toBe(12);
    expect(find.every((q) => q.format === "find")).toBe(true);

    const name = makeQuestions({ ...base, layer: "local", format: "name", length: 12 });
    expect(name).toHaveLength(12);
    for (const question of name) {
      expect(question.options).toHaveLength(4);
      const labels = question.options!.map((option) => option.label.en);
      expect(new Set(labels).size).toBe(4);
      expect(question.options!.some((option) => option.id === question.answerId)).toBe(true);
    }

    const pin = makeQuestions({ ...base, layer: "local", format: "pin", length: 5 });
    expect(pin).toHaveLength(5);
    expect(pin.every((q) => q.format === "find")).toBe(true);
    expect(pin.every((q) => q.answerPoint === undefined)).toBe(true);
  });

  it("can draw a full round of all 753 local levels without repeats", () => {
    const questions = makeQuestions({ ...base, layer: "local", format: "find", length: 753 });
    expect(questions).toHaveLength(753);
    expect(new Set(questions.map((q) => q.answerId)).size).toBe(753);
  });

  it("prefers same-district distractors for local levels", () => {
    const answer = geo.localLevels.find((l) => l.districtId === "sarlahi")!;
    const [question] = makeQuestions({
      ...base,
      layer: "local",
      format: "name",
      length: 1,
      onlyIds: [answer.id],
    });
    expect(question.answerId).toBe(answer.id);
    expect(question.options).toHaveLength(4);
    for (const option of question.options!) {
      const local = geo.localLevels.find((l) => l.id === option.id)!;
      expect(local.districtId).toBe("sarlahi");
    }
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

  it("gives duplicate local level names a district qualifier in both languages", () => {
    const triveni = geo.localLevels.filter((l) => l.name.en === "Triveni");
    expect(triveni.length).toBeGreaterThan(1);
    for (const local of triveni) {
      const label = localLabel(local, geo);
      const district = geo.districts.find((d) => d.id === local.districtId)!;
      expect(label.en).toContain(local.name.en);
      expect(label.en).toContain(district.name.en);
      expect(label.ne).toContain(local.name.ne);
      expect(label.ne).toContain(district.name.ne);
      expect(featureLabel(geo, "local", local.id, "en")).toBe(label.en);
    }

    // Different English spellings that share one Nepali name must still be
    // distinct in Nepali options.
    const tarakeshwar = geo.localLevels.find((l) => l.name.en === "Tarakeshwar")!;
    const tarkeshwar = geo.localLevels.find((l) => l.name.en === "Tarkeshwar")!;
    expect(tarakeshwar.name.ne).toBe(tarkeshwar.name.ne);
    expect(localLabel(tarakeshwar, geo).ne).not.toBe(localLabel(tarkeshwar, geo).ne);
  });

  it("keeps every local level label unique in both languages", () => {
    for (const lang of ["en", "ne"] as const) {
      const labels = geo.localLevels.map((local) => localLabel(local, geo)[lang]);
      expect(new Set(labels).size).toBe(geo.localLevels.length);
    }
  });

  it("accepts local level aliases, Nepali names and type suffixes, but not a bare district", () => {
    const bannigadhi = geo.localLevels.find((l) => l.id === "achham-bannigadhi-jaygadh")!;
    const accepted = acceptedAnswers(geo, "local", bannigadhi.id);
    expect(accepted).toContain("Bannigadhi Jaygadh");
    expect(accepted).toContain("बान्निगढी जयगढ");
    expect(accepted).toContain("Bannigadhi Jayagadh");
    expect(accepted).toContain("Bannigadhi Jaygadh Rural Municipality");
    expect(accepted).toContain("बान्निगढी जयगढ गाउँपालिका");
    expect(accepted).not.toContain("Achham");

    const saipal = geo.localLevels.find((l) => l.id === "bajhang-saipal")!;
    expect(acceptedAnswers(geo, "local", saipal.id)).toContain("Kanda");
  });
});

describe("daily ten", () => {
  it("returns the same questions for the same Nepal date", () => {
    const a = makeDailyQuestions(geo, "2026-12-10");
    const b = makeDailyQuestions(geo, "2026-12-10");
    expect(a.map((q) => q.answerId)).toEqual(b.map((q) => q.answerId));
    expect(a).toHaveLength(10);
  });

  it("mixes provinces, districts, local levels and headquarters", () => {
    const questions = makeDailyQuestions(geo, "2026-12-10");
    const layers = new Set(questions.map((q) => q.layer));
    expect(layers).toEqual(new Set(["provinces", "districts", "local", "hqs"]));
    const counts = questions.reduce<Record<string, number>>((acc, q) => {
      acc[q.layer] = (acc[q.layer] ?? 0) + 1;
      return acc;
    }, {});
    expect(counts).toEqual({ provinces: 2, districts: 4, local: 2, hqs: 2 });
  });
});
