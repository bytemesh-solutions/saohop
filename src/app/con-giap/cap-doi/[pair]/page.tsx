import { describeCan, describeMenh, childChisOf, pairYearCombos } from "@/lib/kb/xem-tuoi";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConGiapIcon } from "@/components/con-giap-icon";
import { Breadcrumb, CrushCta, DeepSection, Faq, Toc } from "@/components/kb-blocks";
import { verdictOf } from "@/lib/engines/compatibility";
import { conGiapContent, conGiapPairsOf, conGiapPairSlugsWithContent, conGiapSlugsWithContent, getConGiapPair } from "@/lib/kb/con-giap";
import { isConGiapPairIndexed } from "@/lib/kb/index-policy";
import { pageSeo } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return conGiapPairSlugsWithContent().map((pair) => ({ pair }));
}

export async function generateMetadata({ params }: PageProps<"/con-giap/cap-doi/[pair]">): Promise<Metadata> {
  const data = getConGiapPair((await params).pair);
  if (!data) return {};
  const { a, b, score, article } = data;
  const names = a.slug === b.slug ? `Hai người tuổi ${a.name}` : `Tuổi ${a.name} và tuổi ${b.name}`;
  return {
    title: `${names} có hợp nhau không? Độ hợp ${score}/100`,
    description: article.summary,
    ...pageSeo(`/con-giap/cap-doi/${data.slug}`, { ownImage: true }),
    robots: { index: conGiapContent.meta.reviewed && isConGiapPairIndexed(data.slug) },
  };
}

function ChiBadge({ name, animal, slug, linked }: { name: string; animal: string; slug: string; linked: boolean }) {
  const badge = (
    <>
      <span
        className="flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg shadow-accent-2/30 md:h-24 md:w-24"
        style={{ backgroundImage: "linear-gradient(135deg, var(--btn-from), var(--btn-to))" }}
        aria-hidden
      >
        <ConGiapIcon slug={slug} className="h-3/5 w-3/5" />
      </span>
      <span className="font-display text-xl font-semibold">Tuổi {name}</span>
      <span className="text-xs text-ink-muted">Con {animal}</span>
    </>
  );
  return linked ? (
    <Link href={`/con-giap/${slug}`} className="flex flex-col items-center gap-2 text-center transition-transform hover:scale-105">
      {badge}
    </Link>
  ) : (
    <div className="flex flex-col items-center gap-2 text-center">{badge}</div>
  );
}

export default async function ConGiapPairPage({ params }: PageProps<"/con-giap/cap-doi/[pair]">) {
  const data = getConGiapPair((await params).pair);
  if (!data) notFound();
  const { a, b, relation, score, relationText, article } = data;
  const same = a.slug === b.slug;
  const pairName = same ? `hai người tuổi ${a.name}` : `tuổi ${a.name} và tuổi ${b.name}`;
  const animalPages = new Set(conGiapSlugsWithContent());

  // Từng cặp năm sinh cụ thể và tuổi con hợp cha mẹ: năm, can chi, mệnh và quan hệ đều lấy từ engine.
  const combos = pairYearCombos(a.index, b.index);
  const byScore = [...combos].sort((x, y) => y.score - x.score || x.yearA - y.yearA);
  const bestCombo = byScore[0];
  const worstCombo = byScore.at(-1)!;
  const comboLine = (c: (typeof combos)[number]) =>
    `${a.name} ${c.yearA} (${c.a.label}) với ${b.name} ${c.yearB} (${c.b.label}): ${describeMenh(c)}, ${describeCan(c)}, ${c.score}/100`;
  const children = childChisOf(a.index, b.index);
  const childBoth = children.filter((c) => c.level === "both");
  const extraToc = [
    { id: "theo-nam-sinh", label: "Theo từng năm sinh" },
    { id: "tuoi-con", label: "Tuổi con hợp cha mẹ" },
  ];

  const faq = [
    {
      q: same ? `Hai người tuổi ${a.name} có hợp nhau không?` : `Tuổi ${a.name} và tuổi ${b.name} có hợp nhau không?`,
      a: `Xét riêng con giáp, ${pairName} thuộc quan hệ ${relation.toLowerCase()}, đạt ${score}/100 điểm, xếp loại "${verdictOf(score)}". ${relationText.body}`,
    },
    ...article.deep.faq,
    {
      q: same ? `Hai người tuổi ${a.name} sinh năm nào hợp nhau nhất?` : `Tuổi ${a.name} và tuổi ${b.name} sinh năm nào hợp nhau nhất?`,
      a: `Xét người tuổi ${a.name} sinh từ ${combos[0].yearA} đến ${combos.at(-1)!.yearA}, cặp năm sinh hợp nhất là ${comboLine(bestCombo)}. Cần vun đắp nhiều hơn là ${comboLine(worstCombo)}.`,
    },
  ];
  const toc = [...article.deep.sections.map((s) => ({ id: s.id, label: s.heading })), { id: "hoi-dap", label: "Hỏi đáp" }];
  // Liên kết nội bộ: mọi cặp tuổi khác của hai tuổi này, để cặp nào cũng được nhiều trang trỏ tới.
  const related = [a, ...(same ? [] : [b])].map((chi) => ({
    chi,
    others: conGiapPairsOf(chi.index).filter((p) => p.slug !== data.slug),
  }));

  return (
    <article className="space-y-12 pt-8 md:pt-12">
      <header className="space-y-8">
        <Breadcrumb
          items={[
            { href: "/", label: "Trang chủ" },
            { href: "/con-giap", label: "Con giáp" },
            { href: "/con-giap/cap-doi", label: "Cặp tuổi" },
            { label: same ? `Hai tuổi ${a.name}` : `${a.name} và ${b.name}` },
          ]}
        />
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <h1 className="font-display text-4xl font-bold tracking-tighter md:text-5xl">
              {same ? `Hai người tuổi ${a.name}` : `Tuổi ${a.name} và tuổi ${b.name}`}
            </h1>
            <p className="font-display text-gradient-brand mt-2 text-2xl font-semibold md:text-3xl">{relationText.headline}</p>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-muted">{article.summary}</p>
          </div>
          <div className="flex items-center justify-center gap-4 md:gap-6">
            <ChiBadge name={a.name} animal={a.animal} slug={a.slug} linked={animalPages.has(a.slug)} />
            <span className="font-display text-gradient-brand pb-10 text-3xl font-bold" aria-hidden>
              &
            </span>
            <ChiBadge name={b.name} animal={b.animal} slug={b.slug} linked={animalPages.has(b.slug)} />
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="panel p-5">
            <dt className="text-sm text-ink-muted">Độ hợp theo con giáp</dt>
            <dd className="font-display text-gradient-brand text-5xl font-bold tracking-tighter tabular-nums">{score}</dd>
          </div>
          <div className="panel p-5">
            <dt className="text-sm text-ink-muted">Quan hệ</dt>
            <dd className="font-display mt-1 text-2xl font-semibold">{relation}</dd>
          </div>
          <div className="panel col-span-2 p-5">
            <dt className="text-sm text-ink-muted">{relationText.headline}</dt>
            <dd className="mt-1 text-sm leading-relaxed text-ink-muted">{relationText.body}</dd>
          </div>
        </dl>
      </header>

      <Toc items={[...toc.slice(0, -1), ...extraToc, ...toc.slice(-1)]} />
      {article.deep.sections.map((section) => (
        <DeepSection key={section.id} {...section} />
      ))}

      <section id="theo-nam-sinh" aria-labelledby="theo-nam-sinh-h" className="scroll-mt-24 space-y-4">
        <h2 id="theo-nam-sinh-h" className="font-display text-2xl font-semibold md:text-3xl">
          {same ? `Hai người tuổi ${a.name} sinh cùng năm` : `Tuổi ${a.name} và tuổi ${b.name} theo từng năm sinh`}
        </h2>
        <p className="max-w-[68ch] text-lg leading-relaxed text-ink-muted">
          Cùng là {pairName} nhưng mỗi năm sinh có thiên can và mệnh nạp âm riêng, nên độ hợp của từng cặp năm sinh khác nhau.{" "}
          {same
            ? `Bảng dưới xét hai người tuổi ${a.name} sinh cùng một năm, từ ${combos[0].yearA} đến ${combos.at(-1)!.yearA}.`
            : `Bảng dưới ghép người tuổi ${a.name} sinh từ ${combos[0].yearA} đến ${combos.at(-1)!.yearA} với người tuổi ${b.name} sinh cách không quá 6 năm.`}
        </p>
        <p className="max-w-[68ch] leading-relaxed text-ink-muted">
          Hợp nhất: {comboLine(bestCombo)}. Khó nhất: {comboLine(worstCombo)}.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-surface-2 text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">Tuổi {a.name}</th>
                <th scope="col" className="px-4 py-3 font-semibold">Tuổi {b.name}</th>
                <th scope="col" className="px-4 py-3 font-semibold">Mệnh</th>
                <th scope="col" className="px-4 py-3 font-semibold">Thiên can</th>
                <th scope="col" className="px-4 py-3 font-semibold">Độ hợp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {combos.map((c) => (
                <tr key={`${c.yearA}-${c.yearB}`}>
                  {(
                    [
                      [c.yearA, c.hrefA, c.a],
                      [c.yearB, c.hrefB, c.b],
                    ] as const
                  ).map(([y, href, cc], k) => (
                    <td key={k} className="px-4 py-3">
                      {href ? (
                        <Link href={href} className="font-semibold text-accent tabular-nums hover:underline">
                          {y}
                        </Link>
                      ) : (
                        <span className="font-semibold tabular-nums">{y}</span>
                      )}{" "}
                      {cc.label} <span className="text-ink-muted">({cc.napAm})</span>
                    </td>
                  ))}
                  <td className="px-4 py-3">{describeMenh(c)}</td>
                  <td className="px-4 py-3">{describeCan(c)}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold tabular-nums">{c.score}</span> <span className="text-ink-muted">{verdictOf(c.score)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-[68ch] text-sm leading-relaxed text-ink-muted">
          Điểm từng cặp là trung bình điểm con giáp ({score}/100) và điểm mệnh nạp âm, cộng thêm khi thiên can ngũ hợp, trừ bớt khi thiên can tương xung.
          Tuổi tính theo năm âm lịch, người sinh trước Tết thuộc năm trước.
        </p>
      </section>

      <section id="tuoi-con" aria-labelledby="tuoi-con-h" className="scroll-mt-24 space-y-4">
        <h2 id="tuoi-con-h" className="font-display text-2xl font-semibold md:text-3xl">
          {same ? `Hai vợ chồng tuổi ${a.name} sinh con tuổi gì hợp` : `Tuổi ${a.name} và tuổi ${b.name} sinh con tuổi gì hợp`}
        </h2>
        <p className="max-w-[68ch] text-lg leading-relaxed text-ink-muted">
          Theo quan niệm dân gian, con có tuổi lục hợp hoặc tam hợp với cha mẹ thì nhà thuận hoà hơn.{" "}
          {childBoth.length > 0
            ? `Với ${pairName}, tuổi hợp cả hai là ${childBoth.map((c) => c.name).join(", ")}.`
            : `Với ${pairName}, không có tuổi nào hợp cùng lúc cả hai, nên gợi ý dưới đây là những tuổi hợp một người và không xung khắc người kia.`}
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {children.map((c) => (
            <li key={c.slug} className="panel p-5">
              <p className="font-display text-lg font-semibold">
                {animalPages.has(c.slug) ? (
                  <Link href={`/con-giap/${c.slug}`} className="text-accent hover:underline">
                    Tuổi {c.name}
                  </Link>
                ) : (
                  `Tuổi ${c.name}`
                )}{" "}
                <span className="text-sm font-normal text-ink-muted">(con {c.animal})</span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {same
                  ? `${c.withA} với tuổi ${a.name} của cả bố và mẹ.`
                  : `${c.withA} với tuổi ${a.name}, ${c.withB.toLowerCase()} với tuổi ${b.name}.`}{" "}
                Năm gần nhất: {c.years.map((y) => `${y.lunarYear} (${y.label}, mệnh ${y.element})`).join(", ")}.
              </p>
            </li>
          ))}
        </ul>
      </section>

      <Faq id="hoi-dap" title={`Hỏi đáp về ${pairName}`} items={faq} />

      <CrushCta title="Con giáp mới là một phần. Check thêm thần số học và cung hoàng đạo để biết hai bạn hợp bao nhiêu phần trăm." />

      <section aria-labelledby="cap-khac" className="space-y-4 border-t border-line pt-8">
        <h2 id="cap-khac" className="font-display text-xl font-semibold">
          Cặp tuổi khác
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {related.map(({ chi, others }) => (
            <div key={chi.slug}>
              <p className="text-sm text-ink-muted">Tuổi {chi.name} và...</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {others.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/con-giap/cap-doi/${p.slug}`}
                      className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm transition-colors hover:border-accent"
                    >
                      {p.other.name}
                      <span className="font-semibold text-accent tabular-nums">{p.score}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
