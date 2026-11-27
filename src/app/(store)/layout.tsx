import { Marquee } from "@/components/store/marquee";
import { Navbar } from "@/components/store/navbar";
import { Footer } from "@/components/store/footer";
import { Overlays } from "@/components/store/overlays";
import { StoreHydrator } from "@/components/store/store-hydrator";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <StoreHydrator />
      <Marquee />
      <Navbar />
      <main>{children}</main>
      <Footer />
      <Overlays />
    </>
  );
}