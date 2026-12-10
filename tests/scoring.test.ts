import { describe, expect, it } from "vitest";
import { pinScore, scoreAnswer } from "../lib/game/scoring";

describe("scoreAnswer", () => {
  const base = { clockOn: false, secondsLeft: 0, clockTotal: 20, streak: 0, hard: false };

  it("pays 100, 60, 30 for the first three tries and nothing after", () => {
    expect(scoreAnswer({ ...base, attempt: 1 })).toBe(100);
    expect(scoreAnswer({ ...base, attempt: 2 })).toBe(60);
    expect(scoreAnswer({ ...base, attempt: 3 })).toBe(30);
    expect(scoreAnswer({ ...base, attempt: 4 })).toBe(0);
  });

  it("adds up to twenty points for speed only when the clock is on", () => {
    expect(scoreAnswer({ ...base, attempt: 1, clockOn: true, secondsLeft: 20 })).toBe(120);
    expect(scoreAnswer({ ...base, attempt: 1, clockOn: true, secondsLeft: 10 })).toBe(110);
    expect(scoreAnswer({ ...base, attempt: 1, clockOn: true, secondsLeft: 0 })).toBe(100);
    expect(scoreAnswer({ ...base, attempt: 1, clockOn: false, secondsLeft: 20 })).toBe(100);
  });

  it("adds five per streak answer and caps the bonus at 25", () => {
    expect(scoreAnswer({ ...base, attempt: 1, streak: 4 })).toBe(120);
    expect(scoreAnswer({ ...base, attempt: 1, streak: 9 })).toBe(125);
    expect(scoreAnswer({ ...base, attempt: 1, streak: 100 })).toBe(125);
  });

  it("applies the hard multiplier to base, time and streak", () => {
    expect(scoreAnswer({ ...base, attempt: 1, hard: true })).toBe(150);
    expect(
      scoreAnswer({ ...base, attempt: 1, hard: true, clockOn: true, secondsLeft: 20, streak: 5 })
    ).toBe(218);
  });
});

describe("pinScore", () => {
  it("gives full marks within three kilometres", () => {
    expect(pinScore(0)).toBe(1000);
    expect(pinScore(3)).toBe(1000);
  });

  it("follows the exp(-d / 120) curve", () => {
    expect(pinScore(50)).toBe(659);
    expect(pinScore(120)).toBe(368);
    expect(pinScore(400)).toBe(36);
    expect(pinScore(900)).toBe(1);
  });
});
