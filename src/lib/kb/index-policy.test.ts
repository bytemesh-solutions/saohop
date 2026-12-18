import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { ZODIAC_SIGNS } from "@/lib/engines/zodiac";
import { ZODIAC_PAIRS, zodiacMergedGenders, zodiacPairSlug, zodiacVariantLinks, zodiacVariantPages } from "@/lib/kb";
import { birthYearsWithContent, conGiapPairSlugsWithContent } from "@/lib/kb/con-giap";
import { isBirthYearIndexed, isConGiapPairIndexed, isZodiacPairIndexed } from "@/lib/kb/index-policy";

const paths = sitemap().map((p) => new URL(p.url).pathname);

describe("chính sách lập chỉ mục", () => {
  it("mọi slug trong danh sách đều là trang có thật", () => {
    expect(ZODIAC_PAIRS.filter(([a, b]) => isZodiacPairIndexed(zodiacPairSlug(a, b)))).toHaveLength(5);
    expect(conGiapPairSlugsWithContent().filter(isConGiapPairIndexed)).toHaveLength(7);
    expect(birthYearsWithContent().filter(isBirthYearIndexed)).toHaveLength(20);
  });

  it("sơ đồ trang chỉ có các trang được giữ, không trùng", () => {
    expect(paths).toHaveLength(114);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) {
      const year = /^\/nam-sinh\/(\d+)$/.exec(p);
      const pair = /^\/(cung-hoang-dao|con-giap)\/cap-doi\/(.+)$/.exec(p);
      if (year) expect(isBirthYearIndexed(Number(year[1])), p).toBe(true);
      if (pair) expect((pair[1] === "con-giap" ? isConGiapPairIndexed : isZodiacPairIndexed)(pair[2]), p).toBe(true);
    }
  });

  it("mỗi bài nam/nữ hoặc có trang riêng, hoặc nằm trong trang cung", () => {
    const merged = ZODIAC_SIGNS.flatMap((s) => zodiacMergedGenders(s).map((g) => `${s.slug}/${g.id}`));
    expect(merged).toHaveLength(22);
    for (const s of ZODIAC_SIGNS) {
      for (const l of zodiacVariantLinks(s)) {
        const path = `/cung-hoang-dao/${s.slug}/${l.variant}`;
        expect(paths.includes(path), path).toBe(!l.merged);
        expect(l.href).toBe(l.merged ? `/cung-hoang-dao/${s.slug}#${l.variant}` : path);
      }
      expect(zodiacVariantPages(s).some((l) => l.merged)).toBe(false);
    }
  });
});
