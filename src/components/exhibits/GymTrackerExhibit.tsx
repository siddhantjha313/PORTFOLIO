import { SkeletonRep } from "@/components/viz/SkeletonRep";
import { exhibitCopy } from "@/data/meta";
import { ExhibitFigure } from "./ExhibitFigure";

export function GymTrackerExhibit({ title }: { title: string }) {
  return (
    <ExhibitFigure caption={exhibitCopy.gym.caption}>
      <SkeletonRep title={title} />
    </ExhibitFigure>
  );
}
