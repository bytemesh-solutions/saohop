import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/kb-blocks";
import { CONTACT_EMAIL, pageSeo, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: `Điều kiện khi bạn dùng ${SITE_NAME}: mục đích giải trí, bản quyền nội dung, quảng cáo và giới hạn trách nhiệm.`,
  ...pageSeo("/dieu-khoan"),
};

// Cập nhật ngày này mỗi khi sửa nội dung. Cần người phụ trách pháp lý rà soát trước khi mở tài khoản trả phí.
const UPDATED = "08/10/2026";

const SECTIONS: Array<{ title: string; items: string[] }> = [
  {
    title: "Mục đích của nội dung",
    items: [
      `${SITE_NAME} cung cấp thông tin về thần số học, cung hoàng đạo, con giáp, ngũ hành và tử vi nhằm giải trí và tham khảo.`,
      "Nội dung không phải lời khuyên về tâm lý, y tế, pháp lý hay tài chính, và không thể dự đoán chắc chắn một mối quan hệ hay một sự kiện trong đời bạn.",
      "Bạn tự chịu trách nhiệm về các quyết định của mình. Điểm hợp nhau là một góc nhìn thú vị, không phải căn cứ để chia tay hay gắn bó với ai.",
    ],
  },
  {
    title: "Cách dùng dịch vụ",
    items: [
      "Bạn dùng dịch vụ miễn phí, không cần tài khoản. Không dùng dịch vụ để quấy rối, theo dõi hoặc xâm phạm đời tư của người khác.",
      "Khi nhập ngày sinh của người khác, hãy đảm bảo bạn dùng cho mục đích chính đáng và không công khai thông tin đó.",
      "Không dùng công cụ tự động để truy cập hàng loạt, gây quá tải hoặc dò các giới hạn của hệ thống.",
    ],
  },
  {
    title: "Luận giải do AI tạo ra",
    items: [
      "Phần luận giải riêng cho bạn do AI kể lại từ các con số do thuật toán tính sẵn. Lời văn có thể chưa hoàn hảo và có thể khác nhau giữa các lần xem.",
      "Các trường phái huyền học khác nhau có thể cho cách đọc khác nhau. Chúng tôi chọn cách phổ biến tại Việt Nam và ghi rõ khi có khác biệt đáng kể.",
    ],
  },
  {
    title: "Bản quyền nội dung",
    items: [
      `Bài viết, hình ảnh, thiết kế và mã nguồn trên ${SITE_NAME} thuộc quyền của chúng tôi hoặc của bên cấp phép.`,
      "Bạn có thể chia sẻ đường dẫn và thẻ kết quả. Không sao chép số lượng lớn nội dung để đăng lại hoặc huấn luyện sản phẩm khác khi chưa được đồng ý.",
    ],
  },
  {
    title: "Quảng cáo và liên kết ngoài",
    items: [
      `${SITE_NAME} có thể hiển thị quảng cáo do Google AdSense cung cấp. Nội dung quảng cáo thuộc về nhà quảng cáo, chúng tôi không bảo đảm sản phẩm hay dịch vụ được quảng cáo.`,
      "Cách quảng cáo dùng cookie và dữ liệu được nêu trong Chính sách bảo mật.",
      "Trang có thể dẫn tới trang web khác. Chúng tôi không kiểm soát và không chịu trách nhiệm về nội dung của các trang đó.",
    ],
  },
  {
    title: "Giới hạn trách nhiệm",
    items: [
      "Dịch vụ được cung cấp như hiện có. Chúng tôi cố gắng để con số chính xác và dịch vụ ổn định, nhưng không bảo đảm không có lỗi hay gián đoạn.",
      "Trong phạm vi pháp luật cho phép, chúng tôi không chịu trách nhiệm về thiệt hại phát sinh từ việc bạn dựa vào nội dung trên trang để ra quyết định.",
    ],
  },
  {
    title: "Thay đổi điều khoản",
    items: [
      "Chúng tôi có thể cập nhật điều khoản khi dịch vụ thay đổi. Ngày cập nhật cuối nằm ở đầu trang này.",
      "Việc tiếp tục dùng dịch vụ sau khi điều khoản thay đổi nghĩa là bạn đồng ý với phiên bản mới.",
    ],
  },
];

export default function TermsPage() {
  return (
    <article className="space-y-10 pt-8 md:pt-12">
      <header className="space-y-4">
        <Breadcrumb items={[{ href: "/", label: "Trang chủ" }, { label: "Điều khoản sử dụng" }]} />
        <h1 className="font-display text-4xl font-bold tracking-tighter md:text-5xl">Điều khoản sử dụng</h1>
        <p className="text-ink-muted">Cập nhật lần cuối: {UPDATED}</p>
      </header>
      {SECTIONS.map((s) => (
        <section key={s.title} className="space-y-3">
          <h2 className="font-display text-2xl font-semibold">{s.title}</h2>
          <ul className="ml-5 list-disc space-y-2 text-ink-muted marker:text-accent">
            {s.items.map((item) => (
              <li key={item} className="leading-relaxed">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="text-sm leading-relaxed text-ink-muted">
        Câu hỏi về điều khoản? Xem trang{" "}
        <Link href="/lien-he" className="font-semibold text-accent hover:underline">
          Liên hệ
        </Link>
        {CONTACT_EMAIL ? ` hoặc gửi email tới ${CONTACT_EMAIL}` : ""}. Cách chúng tôi xử lý dữ liệu nằm ở{" "}
        <Link href="/chinh-sach-bao-mat" className="font-semibold text-accent hover:underline">
          Chính sách bảo mật
        </Link>
        .
      </p>
    </article>
  );
}
