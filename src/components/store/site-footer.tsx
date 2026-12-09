import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { mainLinks } from "./shared";

const whatsapp = "https://wa.me/6288211573980";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-endnote page-gutter">
        <p>There’s always<br /> <em>room for cake.</em></p>
        <Link href="/shop" className="editorial-link">Explore the collection <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
      <div className="footer-grid page-gutter">
        <section aria-label="Union Bakery links">
          <h2>Union Bakery</h2>
          {mainLinks.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
        </section>
        <section aria-label="Contact details">
          <h2>Get in Touch</h2>
          <span>WA. <a href={whatsapp}>(+62)882 1157 3980</a></span>
          <span>E. <a href="mailto:bakery@unionjkt.com">bakery@unionjkt.com</a></span>
        </section>
        <section aria-label="Social channels">
          <h2>Connect With Us</h2>
          <a href="https://www.instagram.com/unionjkt/">@UNIONJKT</a>
          <a href="https://www.instagram.com/union.sby/">@UNION.SBY</a>
          <a className="normal-case" href={whatsapp}>WhatsApp</a>
        </section>
        <section aria-label="Policies">
          <h2>Links</h2>
          <a href="https://union-bakery.com/terms-of-service">Terms of Service</a>
          <a href="https://union-bakery.com/privacy-policy">Privacy Policy</a>
        </section>
      </div>
      <div className="footer-credit page-gutter">
        <span>© {new Date().getFullYear()} The Union Group. All rights reserved.</span>
        <span>Frontend developer test for Antikode.</span>
      </div>
    </footer>
  );
}
