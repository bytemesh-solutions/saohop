/**
 * Chính sách lập chỉ mục: trang tra cứu nào được đưa lên Google.
 *
 * Tháng 10/2026 Google loại phần lớn trang khỏi chỉ mục vì site mới có quá nhiều trang cùng khuôn mẫu. Danh sách dưới đây
 * lấy từ số liệu Search Console ngày 18/12/2026 (reports/phan-loai-trang-2026-12-18.csv). Trang ngoài danh sách vẫn mở
 * bình thường cho người dùng, chỉ đặt noindex và không nằm trong sơ đồ trang. Muốn mở lại trang nào thì thêm vào đây.
 *
 * File này không được import nội dung (src/content): next.config.ts dùng nó để dựng chuyển hướng.
 */

const INDEXED_ZODIAC_PAIRS: ReadonlySet<string> = new Set([
  "kim-nguu-va-bao-binh",
  "kim-nguu-va-bo-cap",
  "nhan-ma-va-bao-binh",
  "thien-binh-va-bo-cap",
  "xu-nu-va-thien-binh",
]);

const INDEXED_CON_GIAP_PAIRS: ReadonlySet<string> = new Set([
  "mao-va-tuat",
  "mao-va-ty-ran",
  "mui-va-tuat",
  "ngo-va-tuat",
  "suu-va-mao",
  "tuat-va-tuat",
  "ty-va-mao",
]);

const INDEXED_BIRTH_YEARS: ReadonlySet<number> = new Set([
  1972, 1981, 1990, 1991, 1993, 1994, 1996, 1997, 1998, 1999,
  2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2014,
]);

/** Trang nam/nữ còn đứng riêng. Các trang nam/nữ khác đã gộp vào trang cung và chuyển hướng 301. */
const STANDALONE_GENDER_PAGES: ReadonlySet<string> = new Set(["kim-nguu/nu", "xu-nu/nam"]);

/** Ngày gộp bài nam/nữ vào trang cung, dùng làm lastmod của trang cung trong sơ đồ trang. */
export const GENDER_MERGED_ON = "2026-12-18";

export const isZodiacPairIndexed = (slug: string) => INDEXED_ZODIAC_PAIRS.has(slug);
export const isConGiapPairIndexed = (slug: string) => INDEXED_CON_GIAP_PAIRS.has(slug);
export const isBirthYearIndexed = (year: number) => INDEXED_BIRTH_YEARS.has(year);

/** Bài nam/nữ của cung này nằm trong trang cung, không có trang riêng. */
export const isGenderMerged = (signSlug: string, gender: "nam" | "nu") => !STANDALONE_GENDER_PAGES.has(`${signSlug}/${gender}`);

/** Đường dẫn tới phần nam/nữ đã gộp trong trang cung. */
export const mergedGenderHref = (signSlug: string, gender: "nam" | "nu") => `/cung-hoang-dao/${signSlug}#${gender}`;
