import Link from "next/link";
import { NewsletterForm } from "./newsletter-form";

const col = "space-y-2 font-mono text-[11px] font-medium text-brand-muted";
const h = "mb-3 block font-mono text-xs font-bold uppercase text-brand-dark";

export function Footer() {
  return (
    <footer className="border-t border-brand-border bg-white px-4 py-12 text-xs sm:px-6 lg:px-8">
      <div className="mx-auto mb-8 grid max-w-7xl gap-8 md:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="grid size-8 place-items-center rounded-xl bg-brand-dark font-mono font-bold text-white">O°</div>
            <span className="font-mono text-xl font-extrabold tracking-tight">OPTIX°</span>
          </div>
          <p className="font-medium leading-relaxed text-brand-muted">Streetwear optical frames engineered for digital creators and trendsetters.</p>
        </div>
        <div>
          <span className={h}>Navigation</span>
          <ul className={col}>
            <li><Link href="/" className="hover:text-brand-dark">Home</Link></li>
            <li><Link href="/catalog?collection=new" className="hover:text-brand-dark">New Arrivals</Link></li>
            <li><Link href="/catalog?collection=best" className="hover:text-brand-dark">Best Sellers</Link></li>
            <li><Link href="/#about" className="hover:text-brand-dark">About Us</Link></li>
            <li><Link href="/#contact" className="hover:text-brand-dark">Contact</Link></li>
          </ul>
        </div>
        <div>
          <span className={h}>Support & Guarantee</span>
          <ul className={col}>
            <li><Link href="/track" className="hover:text-brand-dark">Order Tracking</Link></li>
            <li><Link href="/pages/try-on-program" className="hover:text-brand-dark">Home Try-On Program</Link></li>
            <li><Link href="/pages/prescription-guide" className="hover:text-brand-dark">Prescription Guide</Link></li>
            <li><Link href="/pages/guarantee" className="hover:text-brand-dark">30-Day Guarantee</Link></li>
          </ul>
        </div>
        <div>
          <span className={h}>Drop Pass Newsletter</span>
          <p className="mb-3 text-brand-muted">Get early email alerts on limited batch drops and restocks.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-brand-border pt-6 font-mono text-[11px] text-brand-muted sm:flex-row">
        <span>© 2026 OPTIX Eyewear BD. All rights reserved.</span>
        <div className="flex gap-4">
          <Link href="/pages/privacy" className="hover:text-brand-dark">Privacy Policy</Link>
          <Link href="/pages/terms" className="hover:text-brand-dark">Terms of Service</Link>
          <Link href="/pages/try-on-policy" className="hover:text-brand-dark">Home Try-On Policy</Link>
        </div>
      </div>
    </footer>
  );
}