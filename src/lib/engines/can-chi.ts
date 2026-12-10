/**
 * Can chi, con giáp và ngũ hành nạp âm theo năm âm lịch.
 * Con giáp phải tính theo năm âm lịch (ranh giới là Tết), không phải 1/1 dương lịch.
 */

import { solarToLunar } from "./lunar";
import type { SolarDate } from "./types";

export const THIEN_CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"] as const;

export const DIA_CHI = [
  { name: "Tý", animal: "Chuột", slug: "ty" },
  { name: "Sửu", animal: "Trâu", slug: "suu" },
  { name: "Dần", animal: "Hổ", slug: "dan" },
  { name: "Mão", animal: "Mèo", slug: "mao" },
  { name: "Thìn", animal: "Rồng", slug: "thin" },
  { name: "Tỵ", animal: "Rắn", slug: "ty-ran" },
  { name: "Ngọ", animal: "Ngựa", slug: "ngo" },
  { name: "Mùi", animal: "Dê", slug: "mui" },
  { name: "Thân", animal: "Khỉ", slug: "than" },
  { name: "Dậu", animal: "Gà", slug: "dau" },
  { name: "Tuất", animal: "Chó", slug: "tuat" },
  { name: "Hợi", animal: "Lợn", slug: "hoi" },
] as const;

/** Thứ tự tương sinh: Kim → Thủy → Mộc → Hỏa → Thổ → Kim. */
export const NGU_HANH = ["Kim", "Thủy", "Mộc", "Hỏa", "Thổ"] as const;
export type NguHanh = (typeof NGU_HANH)[number];

/** 30 nạp âm, mỗi cái ứng với một cặp năm trong vòng Lục thập hoa giáp (bắt đầu Giáp Tý). */
export const NAP_AM: ReadonlyArray<readonly [string, NguHanh]> = [
  ["Hải Trung Kim", "Kim"],
  ["Lư Trung Hỏa", "Hỏa"],
  ["Đại Lâm Mộc", "Mộc"],
  ["Lộ Bàng Thổ", "Thổ"],
  ["Kiếm Phong Kim", "Kim"],
  ["Sơn Đầu Hỏa", "Hỏa"],
  ["Giản Hạ Thủy", "Thủy"],
  ["Thành Đầu Thổ", "Thổ"],
  ["Bạch Lạp Kim", "Kim"],
  ["Dương Liễu Mộc", "Mộc"],
  ["Tuyền Trung Thủy", "Thủy"],
  ["Ốc Thượng Thổ", "Thổ"],
  ["Tích Lịch Hỏa", "Hỏa"],
  ["Tùng Bách Mộc", "Mộc"],
  ["Trường Lưu Thủy", "Thủy"],
  ["Sa Trung Kim", "Kim"],
  ["Sơn Hạ Hỏa", "Hỏa"],
  ["Bình Địa Mộc", "Mộc"],
  ["Bích Thượng Thổ", "Thổ"],
  ["Kim Bạch Kim", "Kim"],
  ["Phú Đăng Hỏa", "Hỏa"],
  ["Thiên Hà Thủy", "Thủy"],
  ["Đại Trạch Thổ", "Thổ"],
  ["Thoa Xuyến Kim", "Kim"],
  ["Tang Đố Mộc", "Mộc"],
  ["Đại Khê Thủy", "Thủy"],
  ["Sa Trung Thổ", "Thổ"],
  ["Thiên Thượng Hỏa", "Hỏa"],
  ["Thạch Lựu Mộc", "Mộc"],
  ["Đại Hải Thủy", "Thủy"],
];

const mod = (n: number, m: number) => ((n % m) + m) % m;

export interface YearCanChi {
  lunarYear: number;
  can: string;
  chiIndex: number;
  chi: string;
  animal: string;
  animalSlug: string;
  /** Vd. "Bính Ngọ" */
  label: string;
  napAm: string;
  element: NguHanh;
}

export function canChiOfLunarYear(lunarYear: number): YearCanChi {
  const chiIndex = mod(lunarYear + 8, 12);
  const can = THIEN_CAN[mod(lunarYear + 6, 10)];
  const chi = DIA_CHI[chiIndex];
  const [napAm, element] = NAP_AM[Math.floor(mod(lunarYear - 4, 60) / 2)];
  return {
    lunarYear,
    can,
    chiIndex,
    chi: chi.name,
    animal: chi.animal,
    animalSlug: chi.slug,
    label: `${can} ${chi.name}`,
    napAm,
    element,
  };
}

export function canChiOfBirthDate(date: SolarDate): YearCanChi {
  return canChiOfLunarYear(solarToLunar(date).year);
}

// ---- Quan hệ giữa hai tuổi và giữa hai hành ----

export type ChiRelation = "Cùng tuổi" | "Lục hợp" | "Tam hợp" | "Lục xung" | "Lục hại" | "Tứ hành xung" | "Bình hoà";

/** Điểm hợp của từng quan hệ con giáp, dùng chung cho check crush và trang tra cứu. */
export const CHI_RELATION_SCORE: Record<ChiRelation, number> = {
  "Cùng tuổi": 70,
  "Lục hợp": 92,
  "Tam hợp": 88,
  "Lục xung": 35,
  "Lục hại": 45,
  "Tứ hành xung": 52,
  "Bình hoà": 64,
};

/** Quan hệ giữa hai địa chi theo chỉ số 0..11 (Tý..Hợi). Thứ tự kiểm tra quyết định quan hệ nổi bật nhất. */
export function chiRelation(i: number, j: number): ChiRelation {
  if (i === j) return "Cùng tuổi";
  if ((i + j) % 12 === 1) return "Lục hợp";
  if (i % 4 === j % 4) return "Tam hợp";
  if (Math.abs(i - j) === 6) return "Lục xung";
  if ((i + j) % 12 === 7) return "Lục hại";
  if (i % 3 === j % 3) return "Tứ hành xung";
  return "Bình hoà";
}

export type ElementRelation = "Bình hoà" | "Sinh ra" | "Được sinh" | "Khắc" | "Bị khắc";

/** Quan hệ của hành a với hành b: a sinh ra b, a được b sinh, a khắc b, a bị b khắc, hoặc cùng hành. */
export function elementRelation(a: NguHanh, b: NguHanh): ElementRelation {
  const x = NGU_HANH.indexOf(a);
  const y = NGU_HANH.indexOf(b);
  if (x === y) return "Bình hoà";
  if ((x + 1) % 5 === y) return "Sinh ra";
  if ((y + 1) % 5 === x) return "Được sinh";
  if ((x + 2) % 5 === y) return "Khắc";
  return "Bị khắc";
}

/** Hành của 12 địa chi (theo thứ tự Tý..Hợi). */
export const CHI_ELEMENT: readonly NguHanh[] = ["Thủy", "Thổ", "Mộc", "Mộc", "Thổ", "Hỏa", "Hỏa", "Thổ", "Kim", "Kim", "Thổ", "Thủy"];

/** Hành và âm dương của 10 thiên can (theo thứ tự Giáp..Quý). */
export const CAN_INFO: ReadonlyArray<{ element: NguHanh; yang: boolean }> = THIEN_CAN.map((_, i) => ({
  element: (["Mộc", "Mộc", "Hỏa", "Hỏa", "Thổ", "Thổ", "Kim", "Kim", "Thủy", "Thủy"] as const)[i],
  yang: i % 2 === 0,
}));

/** Điểm hợp theo quan hệ hai mệnh nạp âm, dùng chung cho check crush và trang tra cứu. */
export const ELEMENT_RELATION_SCORE: Record<ElementRelation, number> = {
  "Bình hoà": 74,
  "Sinh ra": 88,
  "Được sinh": 88,
  Khắc: 42,
  "Bị khắc": 42,
};

// ---- Thiên can hợp xung ----

export type CanRelation = "Cùng can" | "Ngũ hợp" | "Tương xung" | "Bình thường";

/**
 * Quan hệ giữa hai thiên can.
 * Ngũ hợp: Giáp Kỷ, Ất Canh, Bính Tân, Đinh Nhâm, Mậu Quý (cách nhau 5).
 * Tương xung: Giáp Canh, Ất Tân, Bính Nhâm, Đinh Quý (cách nhau 6, cùng âm dương, hành khắc nhau); Mậu Kỷ ở giữa nên không xung.
 */
export function canRelation(a: string, b: string): CanRelation {
  const x = THIEN_CAN.indexOf(a as (typeof THIEN_CAN)[number]);
  const y = THIEN_CAN.indexOf(b as (typeof THIEN_CAN)[number]);
  if (x < 0 || y < 0) throw new Error(`Không có thiên can ${a} hoặc ${b}`);
  if (x === y) return "Cùng can";
  const d = Math.abs(x - y);
  if (d === 5) return "Ngũ hợp";
  if (d === 6 && Math.min(x, y) < 4) return "Tương xung";
  return "Bình thường";
}

// ---- Hạn theo năm: tuổi mụ, năm tuổi, Thái Tuế, Tam tai, Kim lâu ----

/** Tuổi mụ (tuổi âm) của người sinh năm âm lịch `birth` trong năm âm lịch `year`: năm sinh tính là 1 tuổi. */
export const tuoiMu = (birth: number, year: number) => year - birth + 1;

/**
 * Ba năm Tam tai (theo chỉ số địa chi) của một tuổi. Mỗi nhóm tam hợp gặp Tam tai ở ba năm liền nhau,
 * kết thúc ở năm có chi là "mộ" của nhóm (Sửu, Thìn, Mùi hoặc Tuất):
 * Thân Tý Thìn: Dần Mão Thìn; Dần Ngọ Tuất: Thân Dậu Tuất; Tỵ Dậu Sửu: Hợi Tý Sửu; Hợi Mão Mùi: Tỵ Ngọ Mùi.
 */
export function tamTaiChis(chiIndex: number): [number, number, number] {
  const group = [0, 4, 8].map((k) => mod(chiIndex + k, 12));
  const tomb = group.find((c) => c % 3 === 1)!;
  return [mod(tomb - 2, 12), mod(tomb - 1, 12), tomb];
}

export type KimLau = "Kim Lâu Thân" | "Kim Lâu Thê" | "Kim Lâu Tử" | "Kim Lâu Lục Súc";

/** Kim lâu theo tuổi mụ: chia 9 dư 1 (Thân), 3 (Thê), 6 (Tử), 8 (Lục Súc); dư số khác thì không phạm. */
export function kimLau(age: number): KimLau | null {
  const r = mod(age, 9);
  return r === 1 ? "Kim Lâu Thân" : r === 3 ? "Kim Lâu Thê" : r === 6 ? "Kim Lâu Tử" : r === 8 ? "Kim Lâu Lục Súc" : null;
}

/** Hạn của người sinh năm âm lịch `birth` trong năm âm lịch `year`. */
export function yearOutlook(birth: number, year: number) {
  const self = canChiOfLunarYear(birth);
  const cc = canChiOfLunarYear(year);
  const age = tuoiMu(birth, year);
  const relation = chiRelation(self.chiIndex, cc.chiIndex);
  return {
    year,
    canChi: cc,
    age,
    /** Năm tuổi: năm có cùng địa chi với tuổi. */
    namTuoi: relation === "Cùng tuổi",
    /** Xung Thái Tuế: năm có địa chi lục xung với tuổi. */
    xungThaiTue: relation === "Lục xung",
    /** Năm tam hợp hoặc lục hợp với tuổi. */
    hopNam: relation === "Tam hợp" || relation === "Lục hợp",
    relation,
    tamTai: tamTaiChis(self.chiIndex).includes(cc.chiIndex),
    kimLau: kimLau(age),
  };
}

// ---- Hợp tuổi theo hai năm sinh cụ thể ----

const CAN_RELATION_BONUS: Record<CanRelation, number> = { "Ngũ hợp": 6, "Tương xung": -6, "Cùng can": 0, "Bình thường": 0 };

/**
 * Xem hợp tuổi theo ba lớp của hai năm sinh: địa chi (con giáp), mệnh nạp âm và thiên can.
 * Điểm = trung bình điểm con giáp và điểm mệnh, cộng hoặc trừ một chút theo thiên can.
 */
export function birthYearMatch(yearA: number, yearB: number) {
  const a = canChiOfLunarYear(yearA);
  const b = canChiOfLunarYear(yearB);
  const chi = chiRelation(a.chiIndex, b.chiIndex);
  const menh = elementRelation(a.element, b.element);
  const can = canRelation(a.can, b.can);
  const score = Math.max(0, Math.min(100, Math.round((CHI_RELATION_SCORE[chi] + ELEMENT_RELATION_SCORE[menh]) / 2) + CAN_RELATION_BONUS[can]));
  return { a, b, chi, menh, can, score };
}
