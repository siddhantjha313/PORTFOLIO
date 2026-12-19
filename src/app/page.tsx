// Composes every section in the order fixed by the blueprint. Sections are Phase 0 stubs.
import { Boot } from "@/components/shell/Boot";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { SkillMap } from "@/components/sections/SkillMap";
import { ExhibitHall } from "@/components/sections/ExhibitHall";
import { EvalLab } from "@/components/sections/EvalLab";
import { Playground } from "@/components/sections/Playground";
import { UnderTheHood } from "@/components/sections/UnderTheHood";
import { Journey } from "@/components/sections/Journey";
import { Resume } from "@/components/sections/Resume";
import { Contact } from "@/components/sections/Contact";

export default function Page() {
  return (
    <>
      <Boot />
      <main id="main">
        <Hero />
        <About />
        <SkillMap />
        <ExhibitHall />
        <EvalLab />
        <Playground />
        <UnderTheHood />
        <Journey />
        <Resume />
        <Contact />
      </main>
    </>
  );
}
