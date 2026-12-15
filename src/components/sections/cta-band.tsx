import { Button, Heading, SmartLink } from "@/components/primitives";
import type { Link } from "@/lib/schema";

type CtaBandProps = {
  title: string;
  subtitle?: string;
  primary: Link;
  secondary?: Link;
  externalLabel: string;
};

/** Closing call-to-action panel. */
export function CtaBand({ title, subtitle, primary, secondary, externalLabel }: CtaBandProps) {
  return (
    <div className="flex flex-col items-center gap-6 rounded-[2rem] bg-ink px-6 py-14 text-center text-ink-foreground sm:px-12 sm:py-20">
      <Heading level={2} size="xl" className="max-w-3xl" data-split="">
        {title}
      </Heading>
      {subtitle ? <p className="max-w-2xl text-lg opacity-80">{subtitle}</p> : null}
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
          <SmartLink href={primary.href} externalLabel={externalLabel}>
            {primary.label}
          </SmartLink>
        </Button>
        {secondary ? (
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-12 rounded-full border-ink-foreground/40 bg-transparent px-7 text-base text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
          >
            <SmartLink href={secondary.href} externalLabel={externalLabel}>
              {secondary.label}
            </SmartLink>
          </Button>
        ) : null}
      </div>
    </div>
  );
}
