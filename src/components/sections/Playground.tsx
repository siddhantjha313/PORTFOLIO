import { Section } from "@/components/ui/Section";
import { Card } from "@/components/ui/Card";
import { RagExplorer } from "@/components/playground/RagExplorer";
import { PromptLab } from "@/components/playground/PromptLab";
import { AgentSimulator } from "@/components/playground/AgentSimulator";
import { eyebrowFor } from "@/data/meta";
import { playgroundCopy } from "@/data/playground";

/** AI Playground: three Simulated demos. Each renders its complete result in the HTML (works without JS). */
export function Playground() {
  return (
    <Section id="playground" eyebrow={eyebrowFor("playground")} title={playgroundCopy.title}>
      <p className="mb-10 max-w-[60ch] text-lg text-mute">{playgroundCopy.lead}</p>
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 md:p-8">
          <RagExplorer />
        </Card>
        <Card className="col-span-12 md:p-8 lg:col-span-7">
          <PromptLab />
        </Card>
        <Card className="col-span-12 md:p-8 lg:col-span-5">
          <AgentSimulator />
        </Card>
      </div>
    </Section>
  );
}
