import { site } from "@/lib/blog/config";
import "./work.css";

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="work-fa">
      <nav aria-label="ناوبری نمونه‌کارها">
        <a href="/#top">طاها زلفی</a>
        <a href="/work/">نمونه‌کارها</a>
        <a href="/blog/">نوشته‌ها</a>
        <a href="#reach">ارتباط</a>
      </nav>
      <main>{children}</main>
      <footer id="reach">
        <h2>گفت‌وگو دربارهٔ همکاری</h2>
        <p>برای شروع، چند خط دربارهٔ محصول، تیم و نقشی که در نظر دارید برایم بنویسید.</p>
        <div className="work-links">
          <a dir="ltr" href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.social[2]}>لینکدین</a>
          <a href={site.social[0]}>گیت‌هاب</a>
        </div>
      </footer>
    </div>
  );
}
