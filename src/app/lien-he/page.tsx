import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/kb-blocks";
import { SocialLinks } from "@/components/social-links";
import { CONTACT_EMAIL, FOUNDER, FOUNDER_LINKS, pageSeo, SITE_NAME, SOCIAL_LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: `Góp ý, báo lỗi nội dung, yêu cầu xoá dữ liệu hoặc hợp tác với ${SITE_NAME}.`,
  ...pageSeo("/lien-he"),
};

const TOPICS: Array<{ title: string; body: string }> = [
  {
    title: "Góp ý và báo lỗi nội dung",
    body: "Thấy con số, ngày âm lịch hay lời giải nghĩa nào chưa đúng? Hãy gửi đường dẫn trang và điều bạn thấy sai. Nội dung được người sáng lập đọc lại và sửa.",
  },
  {
    title: "Yêu cầu xoá hoặc hỏi về dữ liệu",
    body: "Theo Nghị định 13/2023/NĐ-CP, bạn có quyền biết, rút lại đồng ý và yêu cầu xoá dữ liệu cá nhân. Xem thêm cách chúng tôi xử lý dữ liệu tại Chính sách bảo mật.",
  },
  {
    title: "Hợp tác và quảng cáo",
    body: "Nếu bạn làm nội dung huyền học, tâm lý hay tình cảm và muốn hợp tác, hãy gửi lời giới thiệu ngắn về kênh của bạn.",
  },
];

export default function ContactPage() {
  return (
    <article className="max-w-3xl space-y-10 pt-8 md:pt-12">
      <header className="space-y-4">
        <Breadcrumb items={[{ href: "/", label: "Trang chủ" }, { label: "Liên hệ" }]} />
        <h1 className="font-display text-4xl font-bold tracking-tighter md:text-5xl">Liên hệ</h1>
        <p className="text-lg leading-relaxed text-ink-muted">
          {SITE_NAME} do {FOUNDER.name}, {FOUNDER.role.toLowerCase()}, vận hành. Mọi tin nhắn đều được đọc trực tiếp.
        </p>
      </header>

      <section aria-labelledby="kenh" className="space-y-3">
        <h2 id="kenh" className="font-display text-2xl font-semibold">
          Cách liên hệ
        </h2>
        {CONTACT_EMAIL && (
          <p className="leading-relaxed text-ink-muted">
            Email:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-accent hover:underline">
              {CONTACT_EMAIL}
            </a>
            . Chúng tôi cố gắng trả lời trong vòng vài ngày làm việc.
          </p>
        )}
        <p className="leading-relaxed text-ink-muted">Bạn cũng có thể nhắn qua kênh chính thức của {SITE_NAME}:</p>
        <SocialLinks links={SOCIAL_LINKS} />
        <p className="pt-2 leading-relaxed text-ink-muted">Hoặc nhắn trực tiếp cho {FOUNDER.name}:</p>
        <SocialLinks links={FOUNDER_LINKS} />
      </section>

      <section aria-labelledby="chu-de" className="space-y-4">
        <h2 id="chu-de" className="font-display text-2xl font-semibold">
          Bạn có thể liên hệ về
        </h2>
        <ul className="grid gap-4">
          {TOPICS.map((t) => (
            <li key={t.title} className="panel p-5">
              <h3 className="font-display text-lg font-semibold">{t.title}</h3>
              <p className="mt-1 leading-relaxed text-ink-muted">{t.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm leading-relaxed text-ink-muted">
        Xem thêm:{" "}
        <Link href="/gioi-thieu" className="font-semibold text-accent hover:underline">
          Giới thiệu
        </Link>
        ,{" "}
        <Link href="/chinh-sach-bao-mat" className="font-semibold text-accent hover:underline">
          Chính sách bảo mật
        </Link>
        ,{" "}
        <Link href="/dieu-khoan" className="font-semibold text-accent hover:underline">
          Điều khoản sử dụng
        </Link>
        .
      </p>
    </article>
  );
}
