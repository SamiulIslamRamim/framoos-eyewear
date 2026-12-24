import { Marquee } from "@/components/store/marquee";
import { Navbar } from "@/components/store/navbar";
import { Footer } from "@/components/store/footer";
import { Overlays } from "@/components/store/overlays";
import { StoreHydrator } from "@/components/store/store-hydrator";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-hidden">
      <StoreHydrator />
      <Marquee />
      <Navbar />
      <main className="overflow-x-hidden">{children}</main>
      <Footer />
      <Overlays />
    </div>
  );
}