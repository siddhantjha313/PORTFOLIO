// Composes the page in blueprint order. Playground and Under the Hood arrive in Phase 6.
import { Boot } from "@/components/shell/Boot";
import { Nav } from "@/components/shell/Nav";
import { ScrollProgress } from "@/components/shell/ScrollProgress";
import { SmoothScroll } from "@/components/shell/SmoothScroll";
import { SectionRail } from "@/components/shell/SectionRail";
import { Footer } from "@/components/shell/Footer";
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
import { sections, type SectionId } from "@/data/meta";

/** Sections that are built; the rail and dock only link to these. */
const LIVE: SectionId[] = ["hero", "about", "skills", "exhibits", "eval-lab", "journey", "resume", "contact"];

export default function Page() {
  const railItems = sections.filter((s) => LIVE.includes(s.id)).map((s) => ({ id: s.id, label: s.label }));
  return (
    <>
      <Boot />
      <SmoothScroll />
      <Nav />
      <ScrollProgress />
      <SectionRail items={railItems} />
      <main id="main" tabIndex={-1} className="outline-none">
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
      <Footer />
    </>
  );
}
