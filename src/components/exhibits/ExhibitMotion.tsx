"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { ExhibitKind } from "@/data/types";
import { MOTION_OK, useGsapEffect, type Gsap } from "@/lib/gsap";
import { useInView } from "@/hooks/useInView";
import { useMotionPaused } from "@/lib/motion-pause";
import { ARC_LEN, ELBOW } from "@/components/viz/SkeletonRep";
import { LANE_W } from "./JobAgentsExhibit";

type Built = { tl: gsap.core.Timeline; cleanup?: () => void };
type Builder = (root: HTMLElement, gsap: Gsap) => Built;
const all = (root: Element, sel: string) => Array.from(root.querySelectorAll<SVGElement | HTMLElement>(sel));

/**
 * Timelines for the four exhibit graphics. Each animates transform/opacity (plus the allowed
 * stroke-dashoffset and text-count exceptions) FROM a start state TO the server-rendered final
 * frame, so reverting (reduced motion, unmount) always leaves the static final frame.
 */
const builders: Record<ExhibitKind, Builder> = {
  rag(root, gsap) {
    const packet = all(root, "[data-packet]");
    const nodes = all(root, "[data-node]");
    const tokens = all(root, "[data-token]");
    const steps = nodes.length - 1;
    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2 });
    tl.set(nodes, { opacity: 0.45 })
      .set(tokens, { opacity: 0 })
      .set(packet, { y: -80 * steps })
      .to(nodes[0], { opacity: 1, duration: 0.25 });
    for (let i = 1; i <= steps; i++) {
      tl.to(packet, { y: -80 * (steps - i), duration: 0.55, ease: "power2.inOut" }).to(nodes[i], { opacity: 1, duration: 0.25 }, "-=0.1");
      if (i === steps - 1) tl.to(tokens, { opacity: 1, duration: 0.2, stagger: 0.09 });
    }
    return { tl };
  },

  gym(root, gsap) {
    const [forearm] = all(root, "[data-forearm]");
    const [arc] = all(root, "[data-arc]");
    const [rep] = all(root, "[data-rep]");
    const origin = `${ELBOW.x} ${ELBOW.y}`;
    // Elbow angle = 90° + forearm rotation; the arc shows angle/180 of a half circle.
    const offset = (rotation: number) => ARC_LEN * (1 - (90 + rotation) / 180);
    let count = 1;
    const ease = "power2.inOut";
    const tl = gsap.timeline({
      paused: true,
      repeat: -1,
      onRepeat: () => {
        count = (count % 9) + 1;
        if (rep) rep.textContent = String(count); // text count-up (allowed exception)
      },
    });
    // Seamless loop from the static 90° pose: extend, curl, back to 90°.
    tl.set(forearm, { svgOrigin: origin })
      .to(forearm, { rotation: 80, duration: 0.8, ease })
      .to(arc, { strokeDashoffset: offset(80), duration: 0.8, ease }, "<")
      .to(forearm, { rotation: -55, duration: 1.1, ease })
      .to(arc, { strokeDashoffset: offset(-55), duration: 1.1, ease }, "<")
      .to(forearm, { rotation: 0, duration: 0.8, ease })
      .to(arc, { strokeDashoffset: offset(0), duration: 0.8, ease }, "<");
    return { tl, cleanup: () => rep && (rep.textContent = "1") };
  },

  agents(root, gsap) {
    const cards = all(root, "[data-card]");
    const handoff = all(root, "[data-handoff]");
    const n = cards.length;
    const proxy = { p: 0 };
    const place = () =>
      cards.forEach((card, i) => {
        const pos = (i + proxy.p) % n;
        const fade = pos > n - 0.5 ? (n - pos) / 0.5 : 1;
        gsap.set(card, { x: (pos - i) * LANE_W, opacity: fade });
      });
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    for (let s = 0; s < n; s++) {
      tl.to(proxy, { p: s + 1, duration: 0.7, ease: "power2.inOut", onUpdate: place })
        .fromTo(handoff, { x: -12 }, { x: 12, duration: 0.7, ease: "power1.inOut" }, "<")
        .to({}, { duration: 0.45 });
    }
    return { tl, cleanup: () => gsap.set(cards, { clearProps: "transform,opacity" }) };
  },

  mcp(root, gsap) {
    const down = all(root, "[data-packet-down]");
    const up = all(root, "[data-packet-up]");
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    tl.fromTo(down, { y: -48, opacity: 0 }, { y: 166, opacity: 1, duration: 1.8, ease: "power1.inOut" })
      .fromTo(up, { y: 46, opacity: 0 }, { y: -168, opacity: 1, duration: 1.8, ease: "power1.inOut" }, 0.9)
      .to(down, { y: 0, duration: 0.6, ease: "power1.out" }, ">")
      .to(up, { y: 0, duration: 0.6, ease: "power1.out" }, "<");
    return { tl };
  },
};

export function ExhibitMotion({ kind, children }: { kind: ExhibitKind; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const visible = useRef(false);
  const inView = useInView(root, "120px");
  const paused = useMotionPaused();
  const active = inView && !paused; // plays only on screen, and never after "Pause animations"

  useEffect(() => {
    visible.current = active;
    const tl = timeline.current;
    if (!tl) return;
    if (active) tl.play();
    else tl.pause();
  }, [active]);

  useGsapEffect(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        if (!root.current) return;
        const { tl, cleanup } = builders[kind](root.current, gsap);
        timeline.current = tl;
        if (visible.current) tl.play();
        return () => {
          timeline.current = null;
          cleanup?.();
        };
      });
      return () => mm.revert();
    },
    [kind],
    root,
  );

  return <div ref={root}>{children}</div>;
}
