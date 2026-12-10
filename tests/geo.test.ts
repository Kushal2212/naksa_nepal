import { describe, expect, it } from "vitest";
import { bearing, compass, haversineKm } from "../lib/game/geo";

const kathmandu: [number, number] = [85.324, 27.7172];
const pokhara: [number, number] = [83.9856, 28.2096];
const biratnagar: [number, number] = [87.2718, 26.4525];

describe("haversineKm", () => {
  it("matches the great-circle distance between Kathmandu and Pokhara", () => {
    const km = haversineKm(kathmandu, pokhara);
    expect(km).toBeGreaterThan(138);
    expect(km).toBeLessThan(148);
  });

  it("is zero for the same point and symmetric", () => {
    expect(haversineKm(kathmandu, kathmandu)).toBe(0);
    expect(haversineKm(kathmandu, pokhara)).toBeCloseTo(haversineKm(pokhara, kathmandu), 6);
  });

  it("measures a long east-west span across Nepal", () => {
    const km = haversineKm(biratnagar, [80.088, 28.65]);
    expect(km).toBeGreaterThan(650);
    expect(km).toBeLessThan(760);
  });
});

describe("bearing and compass", () => {
  it("puts Pokhara north-west of Kathmandu", () => {
    const degrees = bearing(kathmandu, pokhara);
    expect(degrees).toBeGreaterThan(285);
    expect(degrees).toBeLessThan(300);
    expect(compass(degrees)).toBe("nw");
  });

  it("puts Biratnagar south-east of Kathmandu", () => {
    expect(compass(bearing(kathmandu, biratnagar))).toBe("se");
  });

  it("wraps through north correctly", () => {
    expect(compass(350)).toBe("n");
    expect(compass(10)).toBe("n");
    expect(compass(180)).toBe("s");
  });
});
