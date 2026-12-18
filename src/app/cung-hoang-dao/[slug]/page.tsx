import { IconArrowLeft, IconArrowRight, IconBulb, IconHeartHandshake, IconInfoCircle } from "@tabler/icons-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb, CrushCta, DeepSection, Faq, Highlight, Toc, TraitColumns } from "@/components/kb-blocks";
import { ZodiacIcon } from "@/components/zodiac-icon";
import { zodiacAspect } from "@/lib/engines/compatibility";
import { ZODIAC_SIGNS } from "@/lib/engines/zodiac";
import { getZodiac, zodiacContent, zodiacMatches, zodiacMergedGenders, zodiacPairSlug, zodiacVariantLinks, type ZodiacMatch } from "@/lib/kb";
import { pageSeo } from "@/lib/site";

/** Nhóm các cung hợp nhất theo quan hệ góc chiếu: "Sư Tử và Nhân Mã (tam hợp...)" */
function matchGroups(matches: ZodiacMatch[]) {
  const groups = new Map<string, string[]>();
  for (const m of matches) groups.set(m.relation, [...(groups.get(m.relation) ?? []), m.sign.name]);
  return [...groups].map(([relation, names]) => `${names.join(" và ")} (${relation.replace(/\s*\(.*\)$/, "").toLowerCase()})`);
}

export const dynamicParams = false;

export function generateStaticParams() {
  return ZODIAC_SIGNS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/cung-hoang-dao/[slug]">): Promise<Metadata> {
  const data = getZodiac((await params).slug);
  if (!data) return {};
  const { sign, entry, dateRange } = data;
  return {
    title: `Cung ${sign.name} (${dateRange}): tính cách, tình yêu, hợp với cung nào`,
    description: entry.summary,
    ...pageSeo(`/cung-hoang-dao/${sign.slug}`, { ownImage: true }),
    robots: { index: zodiacContent.meta.reviewed },
  };
}

/** Bài riêng về nam hoặc nữ của cung, gộp trong trang cung. */
function GenderSection({ id, label, article }: ReturnType<typeof zodiacMergedGenders>[number]) {
  return (
    <section aria-labelledby={id} className="space-y-8">
      <div className="space-y-4">
        <h2 id={id} className="font-display scroll-mt-24 text-2xl font-semibold md:text-3xl">
          {label}
        </h2>
        <p className="text-lg leading-relaxed">{article.summary}</p>
      </div>
      {article.deep.sections.map((s) => (
        <DeepSection key={s.id} {...s} id={`${id}-${s.id}`} level={3} />
      ))}
    </section>
  );
}

export default async function ZodiacPage({ params }: PageProps<"/cung-hoang-dao/[slug]">) {
  const data = getZodiac((await params).slug);
  if (!data) notFound();
  const { sign, entry, dateRange } = data;
  const matches = zodiacMatches(sign);
  const best = matches.slice(0, 4);
  const hardest = matches.slice(-2);
  const prev = ZODIAC_SIGNS[(sign.index + 11) % 12];
  const next = ZODIAC_SIGNS[(sign.index + 1) % 12];
  const deep = entry.deep;
  const variants = zodiacVariantLinks(sign);
  const genders = zodiacMergedGenders(sign);
  const [from, to] = dateRange.split(" - ");
  const [firstGroup, ...otherGroups] = matchGroups(best);
  const faq = [
    {
      q: `${sign.name} sinh ngày nào?`,
      a: `${sign.name} gồm những người sinh từ ngày ${from} đến ngày ${to}. Nếu bạn sinh sát ranh giới giữa hai cung, hãy kiểm tra thêm năm và giờ sinh, vì thời điểm Mặt Trời chuyển cung xê dịch nhẹ theo từng năm.`,
    },
    {
      q: `${sign.name} hợp với cung nào nhất?`,
      a: `Xét theo góc chiếu, ${sign.name} hợp nhất với ${firstGroup}${otherGroups.length ? `, tiếp theo là ${otherGroups.join(", ")}` : ""}. Độ hợp thật sự còn tùy vào nhiều yếu tố khác, khi check crush Sao Hợp tính thêm thần số học và con giáp.`,
    },
    ...(deep?.faq ?? []),
    ...genders.flatMap((g) => g.article.deep.faq),
  ];
  const toc = deep
    ? [
        ...deep.sections.map((s) => ({ id: s.id, label: s.heading })),
        ...genders.map((g) => ({ id: g.id, label: g.label })),
        { id: "hop", label: `${sign.name} hợp với cung nào` },
        { id: "hoi-dap", label: "Hỏi đáp" },
      ]
    : [];

  return (
    <article className="space-y-12 pt-8 md:pt-12">
      <header className="space-y-6">
        <Breadcrumb items={[{ href: "/", label: "Trang chủ" }, { href: "/cung-hoang-dao", label: "Cung hoàng đạo" }, { label: sign.name }]} />
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <span
            className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full text-white shadow-lg shadow-accent-2/30"
            style={{ backgroundImage: "linear-gradient(135deg, var(--btn-from), var(--btn-to))" }}
          >
            <ZodiacIcon slug={sign.slug} size={52} />
          </span>
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tighter md:text-6xl">
              Cung <span className="text-gradient-brand">{sign.name}</span>
            </h1>
            <p className="mt-2 text-ink-muted tabular-nums">
              {dateRange}
              {sign.altName ? `, còn gọi là ${sign.altName}` : ""}
            </p>
          </div>
        </div>
        <ul className="flex flex-wrap gap-2 text-sm">
          {[`Nguyên tố ${sign.element}`, `Nhóm ${sign.modality.toLowerCase()}`, `Chủ quản: ${entry.ruler}`].map((chip) => (
            <li key={chip} className="rounded-full border border-line px-4 py-1.5">
              {chip}
            </li>
          ))}
        </ul>
        <p className="max-w-[65ch] text-xl leading-relaxed">{entry.summary}</p>
      </header>

      <TraitColumns good={entry.strengths} watch={entry.weaknesses} />

      {variants.length > 0 && (
        <nav aria-labelledby="bien-the" className="space-y-3">
          <h2 id="bien-the" className="font-display text-xl font-semibold">
            {sign.name} theo giới tính và tháng sinh
          </h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {variants.map((v) => (
              <li key={v.variant}>
                <Link
                  href={v.href}
                  className="panel flex h-full items-center justify-between gap-2 p-4 font-semibold transition-colors hover:border-accent"
                >
                  {v.label}
                  <IconArrowRight size={16} className="shrink-0 text-accent" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {deep ? (
        <>
          <Toc items={toc} />
          {deep.sections.map((section) => (
            <div key={section.id} className="space-y-12">
              <DeepSection {...section} />
              {section.id === "chinh-phuc" && <CrushCta title={`Thử xem bạn và crush ${sign.name} hợp nhau bao nhiêu phần trăm`} />}
            </div>
          ))}
        </>
      ) : (
        <Highlight title={`${sign.name} khi yêu`}>{entry.inLove}</Highlight>
      )}

      {genders.map((g) => (
        <GenderSection key={g.id} {...g} />
      ))}
      {genders.length > 0 && (
        <p className="flex max-w-[65ch] gap-2 text-sm text-ink-muted">
          <IconInfoCircle size={18} stroke={1.5} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          Giới tính không quyết định tính cách. Phần này mô tả những nét của cung {sign.name} thường được nhắc tới ở {genders.map((g) => (g.id === "nam" ? "nam" : "nữ")).join(" và ")}, mỗi
          người vẫn có cách thể hiện riêng.
        </p>
      )}

      <section aria-labelledby="hop" className="scroll-mt-24 space-y-4">
        <h2 id="hop" className="font-display text-2xl font-semibold">
          {sign.name} hợp với cung nào?
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {best.map((m) => (
            <li key={m.sign.slug}>
              <Link
                href={`/cung-hoang-dao/cap-doi/${zodiacPairSlug(sign, m.sign)}`}
                className="panel flex items-center gap-3 p-4 transition-colors hover:border-accent"
              >
                <ZodiacIcon slug={m.sign.slug} size={26} className="shrink-0 text-accent" />
                <span className="flex-1">
                  <span className="block font-semibold">{m.sign.name}</span>
                  <span className="text-xs text-ink-muted">{m.relation}</span>
                </span>
                <span className="font-display text-gradient-brand text-2xl font-bold tabular-nums">{m.score}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-muted">
          Dễ va chạm hơn với {hardest.map((m) => m.sign.name).join(" và ")} ({hardest[0].relation.toLowerCase()}), nhưng hiểu nhau thì vẫn
          vun đắp được. Điểm chỉ xét riêng cung hoàng đạo, kết quả check crush còn cộng thêm thần số học và con giáp.
        </p>
        {/* Liên kết đủ 12 cặp của cung này (cặp cùng cung và 8 cặp còn lại) để cặp nào cũng có đường vào từ trang cung. */}
        <div>
          <p className="text-sm text-ink-muted">{sign.name} với các cung khác</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {[{ sign, score: zodiacAspect(sign, sign).score }, ...matches.slice(best.length)]
              .sort((x, y) => y.score - x.score)
              .map((m) => (
              <li key={m.sign.slug}>
                <Link
                  href={`/cung-hoang-dao/cap-doi/${zodiacPairSlug(sign, m.sign)}`}
                  className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm transition-colors hover:border-accent"
                >
                  {m.sign.slug === sign.slug ? `Hai ${sign.name}` : m.sign.name}
                  <span className="font-semibold text-accent tabular-nums">{m.score}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link href={`/cung-hoang-dao/cap-doi#cd-${sign.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
          Xem {sign.name} với cả 12 cung <IconArrowRight size={16} aria-hidden />
        </Link>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="panel p-6">
          <IconHeartHandshake size={28} stroke={1.5} className="text-accent" aria-hidden />
          <h2 className="font-display mt-3 text-xl font-semibold">Buổi hẹn lý tưởng</h2>
          <p className="mt-2 text-ink-muted">{entry.dateIdea}</p>
        </section>
        <section className="panel p-6">
          <IconBulb size={28} stroke={1.5} className="text-accent-3" aria-hidden />
          <h2 className="font-display mt-3 text-xl font-semibold">Lời khuyên cho {sign.name}</h2>
          <p className="mt-2 text-ink-muted">{entry.advice}</p>
        </section>
      </div>

      <Faq id="hoi-dap" title={`Hỏi đáp về cung ${sign.name}`} items={faq} />

      <CrushCta title={`Crush của bạn có phải cung hợp với ${sign.name} không?`} />

      <nav aria-label="Cung khác" className="flex justify-between gap-4 border-t border-line pt-6 text-sm">
        <Link href={`/cung-hoang-dao/${prev.slug}`} className="flex items-center gap-2 text-ink-muted hover:text-ink">
          <IconArrowLeft size={16} aria-hidden /> {prev.name}
        </Link>
        <Link href={`/cung-hoang-dao/${next.slug}`} className="flex items-center gap-2 text-ink-muted hover:text-ink">
          {next.name} <IconArrowRight size={16} aria-hidden />
        </Link>
      </nav>
    </article>
  );
}
