/**
 * Xem tuổi theo năm sinh cụ thể cho trang năm sinh và trang cặp tuổi.
 * Mọi năm, can chi, quan hệ và điểm đều lấy từ engine; ở đây chỉ chọn khoảng năm và gom dữ liệu.
 */

import {
  birthYearMatch,
  CHI_RELATION_SCORE,
  chiRelation,
  DIA_CHI,
  canChiOfLunarYear,
  tamTaiChis,
  yearOutlook,
  type ChiRelation,
} from "@/lib/engines/can-chi";
import { BIRTH_YEAR_RANGE, conGiapPairSlug } from "./slugs";

/**
 * Khoảng năm xem hạn. Trang tĩnh dựng sẵn nên mốc năm cố định ở đây thay vì đọc đồng hồ;
 * đổi `focus` mỗi cuối năm (cùng với meta.updated của nội dung) để sơ đồ trang báo trang đã đổi.
 */
export const OUTLOOK_YEARS = { focus: 2027, from: 2026, to: 2035 } as const;

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, k) => from + k);
const hasYearPage = (y: number) => y >= BIRTH_YEAR_RANGE.from && y <= BIRTH_YEAR_RANGE.to;
const GOOD: ChiRelation[] = ["Lục hợp", "Tam hợp"];
const HARD: ChiRelation[] = ["Lục xung", "Lục hại", "Tứ hành xung"];

/** Hạn của một tuổi qua các năm trong OUTLOOK_YEARS. */
export function outlookOf(birth: number) {
  return range(OUTLOOK_YEARS.from, OUTLOOK_YEARS.to).map((y) => yearOutlook(birth, y));
}

/** Các đợt Tam tai (mỗi đợt ba năm liền nhau) của một tuổi, bắt đầu từ đợt đang diễn ra hoặc sắp tới tính từ năm `from`. */
export function tamTaiRuns(birth: number, from: number, count = 2) {
  const [first] = tamTaiChis(canChiOfLunarYear(birth).chiIndex);
  const start = range(from - 2, from + 9).find((y) => canChiOfLunarYear(y).chiIndex === first)!;
  return Array.from({ length: count }, (_, k) => [start + 12 * k, start + 12 * k + 1, start + 12 * k + 2] as const);
}

/** Người sinh năm `year` xét với người sinh từ 6 năm trước tới 6 năm sau, kèm đường dẫn trang năm sinh và trang cặp tuổi. */
export function partnersOf(year: number, spread = 6) {
  const self = canChiOfLunarYear(year);
  return range(year - spread, year + spread).map((y) => {
    const m = birthYearMatch(year, y);
    return {
      year: y,
      ...m,
      pairSlug: conGiapPairSlug(self.chiIndex, m.b.chiIndex),
      yearHref: hasYearPage(y) && y !== year ? `/nam-sinh/${y}` : undefined,
    };
  });
}

/**
 * Các cặp năm sinh cụ thể của hai tuổi i và j (người tuổi i sinh từ `from` tới `to`), mỗi người tuổi i ghép với
 * người tuổi j sinh cách không quá 6 năm. Cặp cùng tuổi ghép người cùng năm sinh.
 */
export function pairYearCombos(i: number, j: number, from = 1950, to = 2009) {
  const combos: Array<ReturnType<typeof birthYearMatch> & { yearA: number; yearB: number }> = [];
  for (let ya = from; ya <= to; ya++) {
    if (canChiOfLunarYear(ya).chiIndex !== i) continue;
    for (let yb = ya - 6; yb <= ya + 6; yb++) {
      if (canChiOfLunarYear(yb).chiIndex !== j) continue;
      if (i === j && yb !== ya) continue;
      combos.push({ yearA: ya, yearB: yb, ...birthYearMatch(ya, yb) });
    }
  }
  return combos.map((c) => ({ ...c, hrefA: hasYearPage(c.yearA) ? `/nam-sinh/${c.yearA}` : undefined, hrefB: hasYearPage(c.yearB) ? `/nam-sinh/${c.yearB}` : undefined }));
}

/**
 * Tuổi con theo con giáp của cha mẹ tuổi i và tuổi j: tuổi hợp (lục hợp, tam hợp) với cả hai, rồi tuổi hợp một
 * người và không xung khắc người kia. Kèm các năm của tuổi đó trong khoảng [from, to].
 */
export function childChisOf(i: number, j: number, from = OUTLOOK_YEARS.focus, to = OUTLOOK_YEARS.focus + 11) {
  const rows = DIA_CHI.map((d, k) => {
    const ra = chiRelation(i, k);
    const rb = chiRelation(j, k);
    const both = GOOD.includes(ra) && GOOD.includes(rb);
    const one = !both && (GOOD.includes(ra) || GOOD.includes(rb)) && !HARD.includes(ra) && !HARD.includes(rb);
    return {
      index: k,
      ...d,
      withA: ra,
      withB: rb,
      level: both ? ("both" as const) : one ? ("one" as const) : null,
      score: CHI_RELATION_SCORE[ra] + CHI_RELATION_SCORE[rb],
      years: range(from, to)
        .filter((y) => canChiOfLunarYear(y).chiIndex === k)
        .map((y) => canChiOfLunarYear(y)),
    };
  });
  return rows.filter((r) => r.level).sort((x, y) => (x.level === y.level ? y.score - x.score : x.level === "both" ? -1 : 1));
}

type Match = ReturnType<typeof birthYearMatch>;

/** "Thổ sinh Kim", "cùng hành Kim"... nhìn từ người thứ nhất sang người thứ hai. */
export function describeMenh({ a, b, menh }: Match) {
  if (menh === "Bình hoà") return `cùng hành ${a.element}`;
  if (menh === "Sinh ra") return `${a.element} sinh ${b.element}`;
  if (menh === "Được sinh") return `${b.element} sinh ${a.element}`;
  if (menh === "Khắc") return `${a.element} khắc ${b.element}`;
  return `${b.element} khắc ${a.element}`;
}

/** "Giáp hợp Kỷ", "Canh xung Giáp", "cùng can Nhâm", "Giáp và Ất bình thường". */
export function describeCan({ a, b, can }: Match) {
  if (can === "Ngũ hợp") return `${a.can} hợp ${b.can}`;
  if (can === "Tương xung") return `${a.can} xung ${b.can}`;
  if (can === "Cùng can") return `cùng can ${a.can}`;
  return `${a.can} và ${b.can} bình thường`;
}
