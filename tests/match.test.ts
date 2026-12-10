import { describe, expect, it } from "vitest";
import { matchesAnswer, normalizeAnswer } from "../lib/game/match";

describe("normalizeAnswer", () => {
  it("lowercases, strips diacritics and punctuation", () => {
    expect(normalizeAnswer("  Bāgmatī District ")).toBe("bagmati");
    expect(normalizeAnswer("Rukum-East")).toBe("rukumeast");
    expect(normalizeAnswer("Kaski, Nepal")).toBe("kaskinepal");
  });
});

describe("matchesAnswer", () => {
  it("accepts aliases", () => {
    expect(matchesAnswer("Kavre", ["Kavrepalanchok", "Kavre"])).toBe(true);
    expect(matchesAnswer("Nawalparasi", ["Nawalpur", "Parasi", "Nawalparasi"])).toBe(true);
  });

  it("accepts one or two character typos but not a different place", () => {
    expect(matchesAnswer("Sindhupalchowk", ["Sindhupalchok"])).toBe(true);
    expect(matchesAnswer("Kailali", ["Kailali"])).toBe(true);
    expect(matchesAnswer("Bara", ["Bardiya"])).toBe(false);
    expect(matchesAnswer("Dolpo", ["Dolpa"])).toBe(true);
  });

  it("requires exact Devanagari, without transliteration distance", () => {
    expect(matchesAnswer("कास्की", ["कास्की"])).toBe(true);
    expect(matchesAnswer("कास्कि", ["कास्की"])).toBe(false);
  });

  it("ignores filler words", () => {
    expect(matchesAnswer("the Kaski district", ["Kaski"])).toBe(true);
  });

  it("rejects empty answers", () => {
    expect(matchesAnswer("   ", ["Kaski"])).toBe(false);
    expect(matchesAnswer("district", ["Kaski"])).toBe(false);
  });
});
