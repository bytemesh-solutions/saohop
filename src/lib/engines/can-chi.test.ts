import { describe, expect, it } from "vitest";
import { birthYearMatch, canChiOfLunarYear, canRelation, chiRelation, DIA_CHI, elementRelation, kimLau, tamTaiChis, yearOutlook } from "./can-chi";
import { lunarNewYear } from "./lunar";

const idx = (slug: string) => DIA_CHI.findIndex((c) => c.slug === slug);

describe("can chi và nạp âm theo năm", () => {
  it("khớp các năm đã biết", () => {
    expect(canChiOfLunarYear(2002)).toMatchObject({ label: "Nhâm Ngọ", napAm: "Dương Liễu Mộc", element: "Mộc" });
    expect(canChiOfLunarYear(1984)).toMatchObject({ label: "Giáp Tý", napAm: "Hải Trung Kim", element: "Kim" });
    expect(canChiOfLunarYear(1990)).toMatchObject({ label: "Canh Ngọ", napAm: "Lộ Bàng Thổ", element: "Thổ" });
    expect(canChiOfLunarYear(2000)).toMatchObject({ label: "Canh Thìn", napAm: "Bạch Lạp Kim", element: "Kim" });
    expect(canChiOfLunarYear(2027)).toMatchObject({ label: "Đinh Mùi", napAm: "Thiên Hà Thủy", element: "Thủy" });
  });
});

describe("ngày Tết Nguyên đán", () => {
  it("khớp lịch Tết đã biết", () => {
    const tet = (y: number) => {
      const d = lunarNewYear(y);
      return `${d.day}/${d.month}/${d.year}`;
    };
    // Lịch Việt Nam (UTC+7) khác Trung Quốc (UTC+8) ở một số năm:
    // Tết Ất Sửu 1985 ở Việt Nam là 21/01, sớm hơn Trung Quốc (20/02) một tháng; năm 2007 sớm hơn một ngày.
    expect(tet(1985)).toBe("21/1/1985");
    expect(tet(2007)).toBe("17/2/2007");
    expect(tet(2002)).toBe("12/2/2002");
    expect(tet(2023)).toBe("22/1/2023");
    expect(tet(2024)).toBe("10/2/2024");
    expect(tet(2025)).toBe("29/1/2025");
    expect(tet(2026)).toBe("17/2/2026");
    expect(tet(2027)).toBe("6/2/2027");
  });
});

describe("quan hệ con giáp", () => {
  it("lục hợp, tam hợp, xung, hại, tứ hành xung", () => {
    expect(chiRelation(idx("ty"), idx("suu"))).toBe("Lục hợp");
    expect(chiRelation(idx("dan"), idx("hoi"))).toBe("Lục hợp");
    expect(chiRelation(idx("than"), idx("thin"))).toBe("Tam hợp");
    expect(chiRelation(idx("ty"), idx("ngo"))).toBe("Lục xung");
    expect(chiRelation(idx("ty"), idx("mui"))).toBe("Lục hại");
    expect(chiRelation(idx("ty"), idx("mao"))).toBe("Tứ hành xung");
    expect(chiRelation(idx("ty"), idx("dan"))).toBe("Bình hoà");
    expect(chiRelation(idx("ngo"), idx("ngo"))).toBe("Cùng tuổi");
  });

  it("quan hệ đối xứng", () => {
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) expect(chiRelation(i, j)).toBe(chiRelation(j, i));
  });
});

describe("ngũ hành sinh khắc", () => {
  it("tương sinh và tương khắc", () => {
    expect(elementRelation("Mộc", "Hỏa")).toBe("Sinh ra");
    expect(elementRelation("Mộc", "Thủy")).toBe("Được sinh");
    expect(elementRelation("Mộc", "Thổ")).toBe("Khắc");
    expect(elementRelation("Mộc", "Kim")).toBe("Bị khắc");
    expect(elementRelation("Mộc", "Mộc")).toBe("Bình hoà");
    expect(elementRelation("Thổ", "Thủy")).toBe("Khắc");
    expect(elementRelation("Hỏa", "Kim")).toBe("Khắc");
  });
});

describe("hành của can và chi", () => {
  it("khớp bảng phổ biến", async () => {
    const { CHI_ELEMENT, CAN_INFO, THIEN_CAN } = await import("./can-chi");
    expect(CHI_ELEMENT[idx("ty")]).toBe("Thủy");
    expect(CHI_ELEMENT[idx("ngo")]).toBe("Hỏa");
    expect(CHI_ELEMENT[idx("than")]).toBe("Kim");
    expect(CAN_INFO[THIEN_CAN.indexOf("Nhâm")]).toEqual({ element: "Thủy", yang: true });
    expect(CAN_INFO[THIEN_CAN.indexOf("Ất")]).toEqual({ element: "Mộc", yang: false });
  });
});

describe("thiên can hợp xung", () => {
  it("ngũ hợp, tương xung và Mậu Kỷ không xung", () => {
    expect(canRelation("Giáp", "Kỷ")).toBe("Ngũ hợp");
    expect(canRelation("Quý", "Mậu")).toBe("Ngũ hợp");
    expect(canRelation("Giáp", "Canh")).toBe("Tương xung");
    expect(canRelation("Quý", "Đinh")).toBe("Tương xung");
    expect(canRelation("Mậu", "Giáp")).toBe("Bình thường");
    expect(canRelation("Kỷ", "Ất")).toBe("Bình thường");
    expect(canRelation("Nhâm", "Nhâm")).toBe("Cùng can");
  });
});

describe("Tam tai và Kim lâu", () => {
  const names = (xs: number[]) => xs.map((x) => DIA_CHI[x].name).join(" ");
  it("Tam tai theo nhóm tam hợp", () => {
    for (const slug of ["than", "ty", "thin"]) expect(names(tamTaiChis(idx(slug)))).toBe("Dần Mão Thìn");
    for (const slug of ["dan", "ngo", "tuat"]) expect(names(tamTaiChis(idx(slug)))).toBe("Thân Dậu Tuất");
    for (const slug of ["ty-ran", "dau", "suu"]) expect(names(tamTaiChis(idx(slug)))).toBe("Hợi Tý Sửu");
    for (const slug of ["hoi", "mao", "mui"]) expect(names(tamTaiChis(idx(slug)))).toBe("Tỵ Ngọ Mùi");
  });
  it("Kim lâu theo tuổi mụ", () => {
    expect(kimLau(19)).toBe("Kim Lâu Thân");
    expect(kimLau(21)).toBe("Kim Lâu Thê");
    expect(kimLau(24)).toBe("Kim Lâu Tử");
    expect(kimLau(26)).toBe("Kim Lâu Lục Súc");
    expect(kimLau(22)).toBeNull();
    expect(kimLau(27)).toBeNull();
  });
  it("hạn theo năm", () => {
    // Canh Ngọ 1990 trong năm Đinh Mùi 2027: 38 tuổi mụ, Ngọ Mùi lục hợp.
    expect(yearOutlook(1990, 2027)).toMatchObject({ age: 38, relation: "Lục hợp", hopNam: true, tamTai: false, kimLau: null, namTuoi: false });
    // Giáp Tý 1984: Tam tai các năm Dần Mão Thìn (2022, 2023, 2024), xung Thái Tuế năm Ngọ 2026.
    expect([2022, 2023, 2024, 2025].map((y) => yearOutlook(1984, y).tamTai)).toEqual([true, true, true, false]);
    expect(yearOutlook(1984, 2026)).toMatchObject({ xungThaiTue: true, age: 43 });
    expect(yearOutlook(1984, 2032)).toMatchObject({ namTuoi: true, age: 49 });
  });
});

describe("hợp tuổi theo năm sinh", () => {
  it("cộng đủ ba lớp con giáp, mệnh, thiên can", () => {
    // Giáp Tý và Ất Sửu: lục hợp, cùng Hải Trung Kim, can bình thường.
    expect(birthYearMatch(1984, 1985)).toMatchObject({ chi: "Lục hợp", menh: "Bình hoà", can: "Bình thường", score: 83 });
    // Canh Ngọ và Giáp Tý: lục xung, Thổ sinh Kim, Canh Giáp tương xung.
    expect(birthYearMatch(1990, 1984)).toMatchObject({ chi: "Lục xung", menh: "Sinh ra", can: "Tương xung", score: 56 });
    expect(birthYearMatch(1990, 1984).score).toBe(birthYearMatch(1984, 1990).score);
  });
});
