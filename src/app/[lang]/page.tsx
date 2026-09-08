import { Hero } from "@/components/hero";
import { Geo, Proof, Work, Stack, Mentorship } from "@/components/sections";

/**
 * Localized home section order. About/Roots and Lab have dedicated routes;
 * the Footer/Contact block is rendered by the root layout.
 */
export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <Proof />
      <Geo />
      <Work />
      <Stack />
      <Mentorship />
    </main>
  );
}
