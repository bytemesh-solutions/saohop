import type { NextConfig } from "next";
import { ZODIAC_SIGNS } from "./src/lib/engines/zodiac";
import { isGenderMerged, mergedGenderHref } from "./src/lib/kb/index-policy";

// Mỗi cặp cung chỉ có một URL chuẩn (cung đứng trước viết trước). URL ngược thứ tự chuyển hướng 301 về URL chuẩn.
const zodiacPairRedirects = ZODIAC_SIGNS.flatMap((a) =>
  ZODIAC_SIGNS.filter((b) => b.index > a.index).map((b) => ({
    source: `/cung-hoang-dao/cap-doi/${b.slug}-va-${a.slug}`,
    destination: `/cung-hoang-dao/cap-doi/${a.slug}-va-${b.slug}`,
    permanent: true,
  })),
);

// Bài nam/nữ đã gộp vào trang cung: URL cũ chuyển hướng vĩnh viễn về đúng phần đó trong trang cung.
const mergedGenderRedirects = ZODIAC_SIGNS.flatMap((s) =>
  (["nam", "nu"] as const)
    .filter((g) => isGenderMerged(s.slug, g))
    .map((g) => ({ source: `/cung-hoang-dao/${s.slug}/${g}`, destination: mergedGenderHref(s.slug, g), permanent: true })),
);

const nextConfig: NextConfig = {
  // Build gọn cho Docker: .next/standalone chứa server.js và đúng những file cần chạy.
  output: "standalone",
  // Các route ảnh OG đọc font, logo và biểu tượng cung bằng fs, cần khai báo để được copy vào bản standalone.
  outputFileTracingIncludes: {
    "/api/og/crush": ["./assets/fonts/**", "./public/brand/logo-mark.svg"],
    "/**/opengraph-image": ["./assets/fonts/**", "./assets/zodiac/**", "./public/brand/logo-mark.svg"],
    "/**/twitter-image": ["./assets/fonts/**", "./assets/zodiac/**", "./public/brand/logo-mark.svg"],
  },
  async redirects() {
    return [...zodiacPairRedirects, ...mergedGenderRedirects];
  },
};

export default nextConfig;
