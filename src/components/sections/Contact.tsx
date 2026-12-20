import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { copy, eyebrowFor, ui } from "@/data/meta";
import { profile } from "@/data/profile";

export function Contact() {
  return (
    <Section id="contact" eyebrow={eyebrowFor("contact")} title={copy.contact.title}>
      <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-6 md:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-1/2 -right-1/4 size-[36rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent-fill)_16%,transparent),transparent)]"
        />
        <p className="relative max-w-[56ch] text-lg text-mute">{copy.contact.lead}</p>
        <a
          href={`mailto:${profile.email}`}
          className="relative mt-8 inline-block py-1 font-display text-[clamp(0.95rem,4.1vw,2.6rem)] font-semibold tracking-[-0.03em] break-all text-ink underline decoration-line-strong decoration-1 underline-offset-8 hover:decoration-accent-text"
        >
          {profile.email}
        </a>
        <div className="relative mt-8 flex flex-wrap gap-3">
          <Button variant="primary" href={`mailto:${profile.email}`}>
            {ui.buttons.email}
          </Button>
          <CopyButton text={profile.email} label={copy.contact.copyEmail} copiedLabel={copy.contact.copied} />
          {profile.links.map((l) => (
            <Button key={l.href} href={l.href} external>
              {l.label}
            </Button>
          ))}
        </div>
      </div>
    </Section>
  );
}
