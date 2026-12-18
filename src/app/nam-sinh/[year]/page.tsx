import { IconArrowLeft, IconArrowRight } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb, CrushCta, Faq } from "@/components/kb-blocks";
import type { SolarDate } from "@/lib/engines/types";
import { birthYearsWithContent, colorsOfElement, getBirthYear, nguHanhContent, relationsOfChi } from "@/lib/kb/con-giap";
import { isBirthYearIndexed } from "@/lib/kb/index-policy";
import { pageSeo } from "@/lib/site";
import { verdictOf } from "@/lib/engines/compatibility";
import { birthYearMatch, DIA_CHI, tamTaiChis } from "@/lib/engines/can-chi";
import { describeCan, describeMenh, OUTLOOK_YEARS, outlookOf, partnersOf, tamTaiRuns } from "@/lib/kb/xem-tuoi";

export const dynamicParams = false;

export function generateStaticParams() {
  return birthYearsWithContent().map((year) => ({ year: String(year) }));
}

const pad = (n: number) => String(n).padStart(2, "0");
const fmt = (d: SolarDate) => `${pad(d.day)}/${pad(d.month)}/${d.year}`;
/** Ngày liền trước một ngày dương lịch. */
const dayBefore = (d: SolarDate): SolarDate => {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day - 1));
  return { day: t.getUTCDate(), month: t.getUTCMonth() + 1, year: t.getUTCFullYear() };
};

export async function generateMetadata({ params }: PageProps<"/nam-sinh/[year]">): Promise<Metadata> {
  const data = getBirthYear(Number((await params).year));
  if (!data) return {};
  const { year, canChi } = data;
  return {
    title: `Sinh năm ${year} mệnh gì, tuổi con gì? Tuổi ${canChi.label}, mệnh ${canChi.element}`,
    description: `Người sinh năm ${year} tuổi ${canChi.label} (con ${canChi.animal}), mệnh ${canChi.element} (${canChi.napAm}). Tết năm ${year} là ngày ${fmt(data.tet)}, xem hợp màu gì, hợp tuổi gì.`,
    ...pageSeo(`/nam-sinh/${year}`, { ownImage: true }),
    robots: { index: nguHanhContent.meta.reviewed && isBirthYearIndexed(year) },
  };
}

export default async function BirthYearPage({ params }: PageProps<"/nam-sinh/[year]">) {
  const data = getBirthYear(Number((await params).year));
  if (!data) notFound();
  const { year, canChi, can, chi, tet, nextTet, previous } = data;
  const colors = colorsOfElement(canChi.element);
  const relations = relationsOfChi(chi.index);
  // "Mùi (lục hợp), Dần, Tuất (tam hợp)": mỗi nhóm tuổi đi kèm đúng quan hệ của nó.
  const describe = (rels: string[]) =>
    relations
      .filter((g) => rels.includes(g.relation))
      .map((g) => `${g.chis.map((c) => c.name).join(", ")} (${g.relation.toLowerCase()})`)
      .join(", ");
  const good = describe(["Lục hợp", "Tam hợp"]);
  const hard = describe(["Lục xung", "Lục hại"]);
  const years = new Set(birthYearsWithContent());
  const sameChiYears = [...years].filter((y) => y !== year && (y - year) % 12 === 0);

  const facts = [
    { label: "Tuổi (can chi)", value: canChi.label },
    { label: "Con giáp", value: `Con ${canChi.animal}`, href: data.hasConGiapPage ? `/con-giap/${chi.slug}` : undefined },
    { label: "Mệnh (nạp âm)", value: `${canChi.element} · ${canChi.napAm}`, href: data.hasElementPage ? `/ngu-hanh/${data.elementSlug}` : undefined },
    { label: "Tết năm " + year, value: fmt(tet) },
  ];

  // Xem tuổi theo năm sinh cụ thể: mọi năm, quan hệ và điểm lấy từ engine.
  const partners = partnersOf(year);
  const others = partners.filter((p) => p.year !== year);
  const ranked = [...others].sort((x, y) => y.score - x.score || Math.abs(x.year - year) - Math.abs(y.year - year));
  const best = ranked.slice(0, 3);
  const weakest = ranked.slice(-2).reverse();
  const matchLine = (p: (typeof partners)[number]) =>
    `${p.year} (${p.b.label}, ${p.chi.toLowerCase()}, ${describeMenh(p)}, ${p.score}/100)`;
  const outlook = outlookOf(year);
  const focus = outlook.find((o) => o.year === OUTLOOK_YEARS.focus)!;
  const tamTaiNames = tamTaiChis(chi.index).map((k) => DIA_CHI[k].name);
  const tamTaiSoon = tamTaiRuns(year, OUTLOOK_YEARS.focus)
    .map(([y1, , y3]) => `${y1} đến ${y3} (${y1 - year + 1} đến ${y3 - year + 1} tuổi mụ)`)
    .join(" và từ ");
  // Mệnh và thiên can của từng năm so với mệnh, can của người sinh năm này: khác nhau giữa các năm sinh cùng con giáp.
  const vsYear = (y: number) => birthYearMatch(year, y);
  const focusVs = vsYear(OUTLOOK_YEARS.focus);
  const flags = (o: (typeof outlook)[number]) =>
    [
      o.namTuoi && "Năm tuổi",
      o.xungThaiTue && "Xung Thái Tuế",
      o.tamTai && "Tam tai",
      o.kimLau,
      o.hopNam && `Năm ${o.relation.toLowerCase()}`,
    ].filter(Boolean) as string[];
  const weddingYears = outlook.filter((o) => !o.kimLau && !o.tamTai && o.age >= 18 && o.age <= 45).map((o) => `${o.year} (${o.age} tuổi mụ)`);
  const focusNote = [
    focus.namTuoi && `đây là năm tuổi của người tuổi ${chi.name}`,
    focus.xungThaiTue && `năm ${focus.canChi.chi} xung với tuổi ${chi.name}, dân gian gọi là năm xung Thái Tuế`,
    focus.hopNam && `năm ${focus.canChi.chi} ${focus.relation.toLowerCase()} với tuổi ${chi.name}, được xem là năm thuận`,
    !focus.namTuoi && !focus.xungThaiTue && !focus.hopNam && `năm ${focus.canChi.chi} và tuổi ${chi.name} ${focus.relation === "Bình hoà" ? "bình hoà" : `thuộc quan hệ ${focus.relation.toLowerCase()}`}`,
  ].filter(Boolean)[0];

  const faq = [
    {
      q: `Sinh năm ${year} mệnh gì?`,
      a: `Người sinh năm ${year} (tính theo năm âm lịch) mệnh ${canChi.element}, nạp âm ${canChi.napAm}.`,
    },
    { q: `Sinh năm ${year} tuổi con gì?`, a: `Sinh năm ${year} là tuổi ${canChi.label}, con ${canChi.animal}.` },
    {
      q: `Sinh tháng 1 năm ${year} thuộc tuổi gì?`,
      a: `Tết năm ${year} rơi vào ngày ${fmt(tet)}. Người sinh từ 01/01/${year} đến ${fmt(dayBefore(tet))} vẫn thuộc năm ${previous.label} (${year - 1}), mệnh ${previous.element} (${previous.napAm}). Người sinh từ ${fmt(tet)} trở đi mới thuộc tuổi ${canChi.label}.`,
    },
    ...(colors
      ? [
          {
            q: `Sinh năm ${year} hợp màu gì?`,
            a: `Người mệnh ${canChi.element} hợp màu bản mệnh ${colors.own.join(", ")} và màu tương sinh ${colors.supportive.join(", ")}. Nên hạn chế ${colors.avoid.join(", ")}.`,
          },
        ]
      : []),
    {
      q: `Sinh năm ${year} hợp tuổi gì?`,
      a: `Theo con giáp, tuổi ${chi.name} hợp với tuổi ${good} và dễ va chạm với tuổi ${hard}.`,
    },
    {
      q: `Sinh năm ${year} năm ${focus.year} bao nhiêu tuổi?`,
      a: `Năm ${focus.year} (${focus.canChi.label}), người sinh năm ${year} ${focus.age} tuổi mụ, tức tròn ${focus.age - 1} tuổi sau ngày sinh nhật.`,
    },
    {
      q: `Tuổi ${canChi.label} có phạm Tam tai năm ${focus.year} không?`,
      a: `${focus.tamTai ? "Có" : "Không"}, năm ${focus.year} người sinh năm ${year} ${focus.age} tuổi mụ và ${focus.tamTai ? "đang ở trong" : "không ở trong"} Tam tai. Đợt Tam tai gần nhất từ ${tamTaiSoon}.`,
    },
    {
      q: `Sinh năm ${year} lấy vợ hoặc chồng sinh năm nào hợp?`,
      a: `Xét cả con giáp, mệnh và thiên can, người sinh năm ${year} hợp nhất với người sinh năm ${best.map((p) => `${p.year} (${p.b.label})`).join(", ")}. Cặp cần vun đắp nhiều hơn là với người sinh năm ${weakest.map((p) => `${p.year} (${p.b.label})`).join(" và ")}.`,
    },
  ];

  return (
    <article className="space-y-12 pt-8 md:pt-12">
      <header className="space-y-6">
        <Breadcrumb items={[{ href: "/", label: "Trang chủ" }, { href: "/nam-sinh", label: "Năm sinh" }, { label: `Sinh năm ${year}` }]} />
        <h1 className="font-display text-4xl font-bold tracking-tighter md:text-6xl">
          Sinh năm {year}: tuổi <span className="text-gradient-brand">{canChi.label}</span>, mệnh {canChi.element}
        </h1>
        <p className="max-w-[65ch] text-xl leading-relaxed">
          Người sinh năm {year} âm lịch là tuổi {canChi.label}, con {canChi.animal}, mang mệnh {canChi.element} với nạp âm {canChi.napAm}. Năm{" "}
          {canChi.label} bắt đầu từ Tết ngày {fmt(tet)} và kéo dài đến hết ngày {fmt(dayBefore(nextTet))}.
        </p>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="panel flex flex-col gap-1 p-5">
              <dt className="text-sm text-ink-muted">{f.label}</dt>
              <dd className="font-display text-xl font-semibold">
                {f.href ? (
                  <Link href={f.href} className="text-accent hover:underline">
                    {f.value}
                  </Link>
                ) : (
                  f.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <section aria-labelledby="truoc-tet" className="panel space-y-2 p-6">
        <h2 id="truoc-tet" className="font-display text-xl font-semibold">
          Sinh đầu năm {year} trước Tết thì sao?
        </h2>
        <p className="leading-relaxed text-ink-muted">
          Tuổi và mệnh tính theo năm âm lịch, bắt đầu từ Tết. Người sinh từ 01/01/{year} đến {fmt(dayBefore(tet))} vẫn thuộc năm{" "}
          <span className="font-semibold text-ink">{previous.label}</span>
          {years.has(year - 1) && (
            <>
              {" "}
              (
              <Link href={`/nam-sinh/${year - 1}`} className="text-accent hover:underline">
                xem năm {year - 1}
              </Link>
              )
            </>
          )}
          , mệnh {previous.element} ({previous.napAm}).
        </p>
      </section>

      <section aria-labelledby="ba-hanh" className="space-y-4">
        <h2 id="ba-hanh" className="font-display text-2xl font-semibold md:text-3xl">
          Can {canChi.can}, chi {chi.name} và nạp âm {canChi.napAm}
        </h2>
        <p className="max-w-[68ch] text-lg leading-relaxed text-ink-muted">
          Một năm can chi có ba lớp ngũ hành: thiên can {canChi.can} thuộc hành {can.element} ({can.yang ? "dương" : "âm"}), địa chi {chi.name} thuộc
          hành {chi.element}, và nạp âm {canChi.napAm} thuộc hành {canChi.element}. Khi nói &quot;sinh năm {year} mệnh gì&quot;, người Việt thường
          dùng hành của nạp âm, tức mệnh {canChi.element}.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="panel p-6">
            <h3 className="font-display text-xl font-semibold">Thiên can {canChi.can}</h3>
            <p className="mt-2 leading-relaxed text-ink-muted">{data.canText}</p>
          </div>
          <div className="panel p-6">
            <h3 className="font-display text-xl font-semibold">Nạp âm {canChi.napAm}</h3>
            <p className="mt-2 leading-relaxed text-ink-muted">{data.napAmText}</p>
          </div>
        </div>
      </section>

      {colors && (
        <section aria-labelledby="mau-hop" className="space-y-4">
          <h2 id="mau-hop" className="font-display text-2xl font-semibold md:text-3xl">
            Sinh năm {year} hợp màu gì
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="panel p-5">
              <p className="text-sm text-ink-muted">Màu bản mệnh {canChi.element}</p>
              <p className="mt-1 font-semibold">{colors.own.join(", ")}</p>
            </div>
            <div className="panel p-5">
              <p className="text-sm text-ink-muted">Màu tương sinh</p>
              <p className="mt-1 font-semibold">{colors.supportive.join(", ")}</p>
            </div>
            <div className="panel p-5">
              <p className="text-sm text-ink-muted">Nên hạn chế</p>
              <p className="mt-1 font-semibold">{colors.avoid.join(", ")}</p>
            </div>
          </div>
        </section>
      )}

      {data.canChiText && (
        <section aria-labelledby="tinh-cach" className="space-y-4">
          <h2 id="tinh-cach" className="font-display text-2xl font-semibold md:text-3xl">
            Người tuổi {canChi.label} là người thế nào
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Tính cách", data.canChiText.tinhCach],
              ["Tình duyên", data.canChiText.tinhDuyen],
              ["Công việc và tiền bạc", data.canChiText.suNghiep],
            ].map(([title, body]) => (
              <div key={title} className="panel p-6">
                <h3 className="font-display text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="hop-nam-sinh" className="space-y-4">
        <h2 id="hop-nam-sinh" className="font-display text-2xl font-semibold md:text-3xl">
          Sinh năm {year} hợp với người sinh năm nào
        </h2>
        <p className="max-w-[68ch] text-lg leading-relaxed text-ink-muted">
          Xét ba lớp con giáp, mệnh nạp âm và thiên can giữa người sinh năm {year} ({canChi.label}, {canChi.napAm}) và người sinh từ {year - 6}{" "}
          đến {year + 6}.
        </p>
        <p className="max-w-[68ch] leading-relaxed text-ink-muted">
          Hợp nhất: {best.map(matchLine).join("; ")}. Cần vun đắp nhiều hơn: {weakest.map(matchLine).join("; ")}.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-surface-2 text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Năm sinh</th>
                <th scope="col" className="px-4 py-3 font-semibold">Tuổi</th>
                <th scope="col" className="px-4 py-3 font-semibold">Con giáp</th>
                <th scope="col" className="px-4 py-3 font-semibold">Mệnh</th>
                <th scope="col" className="px-4 py-3 font-semibold">Thiên can</th>
                <th scope="col" className="px-4 py-3 font-semibold">Độ hợp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {partners.map((p) => (
                <tr key={p.year} className={p.year === year ? "bg-surface-2/50" : undefined}>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {p.yearHref ? (
                      <Link href={p.yearHref} className="text-accent hover:underline">
                        {p.year}
                      </Link>
                    ) : (
                      p.year
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {p.b.label} ({p.b.napAm})
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/con-giap/cap-doi/${p.pairSlug}`} className="text-accent hover:underline">
                      {chi.name} {p.chi === "Cùng tuổi" ? "cùng tuổi" : `${p.b.chi}: ${p.chi.toLowerCase()}`}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{describeMenh(p)}</td>
                  <td className="px-4 py-3">{describeCan(p)}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold tabular-nums">{p.score}</span> <span className="text-ink-muted">{verdictOf(p.score)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-[68ch] text-sm leading-relaxed text-ink-muted">
          Điểm gộp con giáp, mệnh và thiên can theo quan niệm dân gian, chỉ để tham khảo.
        </p>
      </section>

      <section aria-labelledby="van-han" className="space-y-4">
        <h2 id="van-han" className="font-display text-2xl font-semibold md:text-3xl">
          Tuổi {canChi.label} từ {OUTLOOK_YEARS.from} đến {OUTLOOK_YEARS.to}: tuổi mụ, Tam tai, Kim lâu
        </h2>
        <p className="max-w-[68ch] text-lg leading-relaxed text-ink-muted">
          Năm {focus.year} ({focus.canChi.label}, {focus.canChi.napAm}), người sinh năm {year} bước sang {focus.age} tuổi mụ; {focusNote}. Mệnh
          của năm so với mệnh {canChi.element} của bạn: {describeMenh(focusVs)}; thiên can: {describeCan(focusVs)}.{" "}
          {focus.tamTai ? `Năm ${focus.year} rơi vào Tam tai của tuổi ${chi.name}.` : `Năm ${focus.year} không phải năm Tam tai của tuổi ${chi.name}.`}{" "}
          {focus.kimLau ? `Tuổi mụ ${focus.age} phạm ${focus.kimLau}.` : `Tuổi mụ ${focus.age} không phạm Kim lâu.`}
        </p>
        <p className="max-w-[68ch] leading-relaxed text-ink-muted">
          Tam tai của tuổi {chi.name} rơi vào các năm {tamTaiNames.join(", ")}; với người sinh năm {year} là từ {tamTaiSoon}.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-surface-2 text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Năm</th>
                <th scope="col" className="px-4 py-3 font-semibold">Can chi</th>
                <th scope="col" className="px-4 py-3 font-semibold">Tuổi mụ</th>
                <th scope="col" className="px-4 py-3 font-semibold">Mệnh năm và mệnh bạn</th>
                <th scope="col" className="px-4 py-3 font-semibold">Thiên can</th>
                <th scope="col" className="px-4 py-3 font-semibold">Ghi chú</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {outlook.map((o) => (
                <tr key={o.year}>
                  <td className="px-4 py-3 font-semibold tabular-nums">{o.year}</td>
                  <td className="px-4 py-3">{o.canChi.label}</td>
                  <td className="px-4 py-3 tabular-nums">{o.age}</td>
                  <td className="px-4 py-3">{describeMenh(vsYear(o.year))}</td>
                  <td className="px-4 py-3">{describeCan(vsYear(o.year))}</td>
                  <td className="px-4 py-3 text-ink-muted">{flags(o).join(", ") || "Không phạm hạn lớn"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {weddingYears.length > 0 && (
          <p className="max-w-[68ch] leading-relaxed text-ink-muted">
            Nếu xem năm cưới theo tuổi mụ của cô dâu, nữ sinh năm {year} không phạm Kim lâu và không gặp Tam tai vào các năm {weddingYears.join(", ")}.
          </p>
        )}
      </section>

      <Faq id="hoi-dap" title={`Hỏi đáp về người sinh năm ${year}`} items={faq} />

      <CrushCta title={`Sinh năm ${year} và crush có hợp nhau không? Check ngay bằng ngày sinh của hai bạn`} />

      {sameChiYears.length > 0 && (
        <nav aria-labelledby="cung-tuoi" className="space-y-3 border-t border-line pt-8">
          <h2 id="cung-tuoi" className="font-display text-xl font-semibold">
            Các năm tuổi {chi.name} khác
          </h2>
          <ul className="flex flex-wrap gap-2">
            {sameChiYears.map((y) => (
              <li key={y}>
                <Link
                  href={`/nam-sinh/${y}`}
                  className="block rounded-full border border-line px-3 py-1.5 text-sm tabular-nums transition-colors hover:border-accent"
                >
                  {y}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <nav aria-label="Năm sinh khác" className="flex justify-between gap-4 border-t border-line pt-6 text-sm">
        {years.has(year - 1) ? (
          <Link href={`/nam-sinh/${year - 1}`} className="flex items-center gap-2 text-ink-muted hover:text-ink">
            <IconArrowLeft size={16} aria-hidden /> Sinh năm {year - 1}
          </Link>
        ) : (
          <span />
        )}
        {years.has(year + 1) && (
          <Link href={`/nam-sinh/${year + 1}`} className="flex items-center gap-2 text-ink-muted hover:text-ink">
            Sinh năm {year + 1} <IconArrowRight size={16} aria-hidden />
          </Link>
        )}
      </nav>
    </article>
  );
}
