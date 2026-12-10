import { describe, expect, it } from "vitest";
import { DIA_CHI } from "@/lib/engines/can-chi";
import { childChisOf, outlookOf, OUTLOOK_YEARS, pairYearCombos, partnersOf, tamTaiRuns } from "./xem-tuoi";

const idx = (slug: string) => DIA_CHI.findIndex((c) => c.slug === slug);

describe("xem tuổi theo năm sinh", () => {
  it("hạn theo năm phủ đủ khoảng OUTLOOK_YEARS", () => {
    const o = outlookOf(1990);
    expect(o[0].year).toBe(OUTLOOK_YEARS.from);
    expect(o.at(-1)!.year).toBe(OUTLOOK_YEARS.to);
    expect(o.find((x) => x.year === OUTLOOK_YEARS.focus)).toBeDefined();
  });

  it("các đợt Tam tai là ba năm liền nhau, đợt đầu đang diễn ra hoặc sắp tới", () => {
    expect(tamTaiRuns(1990, 2027)).toEqual([
      [2028, 2029, 2030],
      [2040, 2041, 2042],
    ]);
    // Tuổi Tý đang trong Tam tai năm 2023 (Quý Mão): đợt đầu là 2022 đến 2024.
    expect(tamTaiRuns(1984, 2023)[0]).toEqual([2022, 2023, 2024]);
  });

  it("xét người sinh từ 6 năm trước tới 6 năm sau", () => {
    const p = partnersOf(1990);
    expect(p.map((x) => x.year)).toEqual(Array.from({ length: 13 }, (_, k) => 1984 + k));
    expect(p.find((x) => x.year === 1991)).toMatchObject({ chi: "Lục hợp", pairSlug: "ngo-va-mui", yearHref: "/nam-sinh/1991" });
    expect(p.find((x) => x.year === 1990)!.yearHref).toBeUndefined();
  });

  it("cặp năm sinh cụ thể của hai tuổi", () => {
    const tyNgo = pairYearCombos(idx("ty"), idx("ngo"));
    // Tý và Ngọ cách nhau đúng 6 năm nên mỗi người tuổi Tý ghép với hai người tuổi Ngọ.
    expect(tyNgo).toHaveLength(10);
    expect(tyNgo.every((c) => Math.abs(c.yearA - c.yearB) === 6 && c.chi === "Lục xung")).toBe(true);
    const tyTy = pairYearCombos(idx("ty"), idx("ty"));
    expect(tyTy.every((c) => c.yearA === c.yearB)).toBe(true);
  });

  it("tuổi con hợp cha mẹ", () => {
    const names = (i: string, j: string) => childChisOf(idx(i), idx(j)).map((c) => `${c.name}:${c.level}`);
    // Dần (Dần Ngọ Tuất) và Ngọ cùng nhóm tam hợp: Tuất hợp cả hai.
    expect(names("dan", "ngo")).toContain("Tuất:both");
    // Tý và Ngọ lục xung: không tuổi nào hợp cả hai.
    expect(names("ty", "ngo").sort()).toEqual(["Dần:one", "Thân:one", "Thìn:one", "Tuất:one"]);
    for (const c of childChisOf(idx("ty"), idx("ngo"))) expect(c.years.length).toBeGreaterThan(0);
  });
});
