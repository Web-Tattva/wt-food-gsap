import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy, TeamMember } from "@/lib/schema";

import { TeamGrid } from "./team-grid";
import type { SectionBaseProps } from "./types";

export function TeamSection({ copy, team, sampleLabel, tone, id }: SectionBaseProps & { copy: SectionCopy; team: TeamMember[]; sampleLabel: string }) {
  if (team.length === 0) return null;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      <TeamGrid team={team} sampleLabel={sampleLabel} />
    </Section>
  );
}
