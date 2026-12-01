import { RootGate } from "@/components/shop/RootGate";
import { Hero } from "@/components/home/Hero";
import {
  ArtformTiles,
  // FeaturedGrid,
} from "@/components/home/HomeSections";

export default function Home() {
  return (
    <RootGate>
      <Hero />
      <div id="discover" className="scroll-mt-12 md:scroll-mt-[52px]">
        <ArtformTiles />
      </div>
      {/* <FeaturedGrid /> */}
    </RootGate>
  );
}
