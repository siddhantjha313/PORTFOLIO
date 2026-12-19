"use client";

import { useEffect, useRef } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/theme";
import { isMotionPaused, subscribeMotionPaused } from "@/lib/motion-pause";

type Node = { x: number; y: number; vx: number; vy: number; r: number };

const LINK = 128; // px: max distance for a link between two nodes
const CURSOR = 170; // px: cursor influence radius
const AREA_PER_NODE = 15000; // px²: particle count scales with the canvas area

function readColors() {
  const s = getComputedStyle(document.documentElement);
  return {
    line: s.getPropertyValue("--line-strong").trim() || "#6B7385",
    node: s.getPropertyValue("--mute").trim() || "#9AA0AD",
    hot: s.getPropertyValue("--ice").trim() || "#7FD4FF",
  };
}

/**
 * Cursor-reactive neural field (Canvas 2D). Decorative and aria-hidden. Reads theme colours from CSS
 * variables and re-reads them on theme change. Pauses when off-screen, when the tab is hidden, or after "Pause animations".
 * Under reduced motion it draws one static frame and ignores the cursor.
 */
export default function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;

    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    let colors = readColors();
    let nodes: Node[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const cursor = { x: -9999, y: -9999, active: false };

    const seed = () => {
      const count = Math.max(16, Math.min(96, Math.round((w * h) / AREA_PER_NODE)));
      // Deterministic layout so the static (reduced-motion) frame is the same on every visit.
      let s = 7;
      const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      nodes = Array.from({ length: count }, () => ({
        x: rand() * w,
        y: rand() * h,
        vx: (rand() - 0.5) * 0.24,
        vy: (rand() - 0.5) * 0.24,
        r: 1 + rand() * 1.2,
      }));
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      draw();
    };

    const step = () => {
      for (const n of nodes) {
        if (cursor.active) {
          const dx = cursor.x - n.x;
          const dy = cursor.y - n.y;
          const d = Math.hypot(dx, dy);
          if (d < CURSOR && d > 1) {
            n.vx += (dx / d) * 0.018;
            n.vy += (dy / d) * 0.018;
          }
        }
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 0.9) {
          n.vx *= 0.9 / speed;
          n.vy *= 0.9 / speed;
        } else if (speed > 0.16) {
          n.vx *= 0.985;
          n.vy *= 0.985;
        }
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        n.x = Math.max(0, Math.min(w, n.x));
        n.y = Math.max(0, Math.min(h, n.y));
      }
    };

    function draw() {
      ctx!.clearRect(0, 0, w, h);
      ctx!.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > LINK) continue;
          ctx!.globalAlpha = (1 - d / LINK) * 0.45;
          ctx!.strokeStyle = colors.line;
          ctx!.beginPath();
          ctx!.moveTo(a.x, a.y);
          ctx!.lineTo(b.x, b.y);
          ctx!.stroke();
        }
      }
      for (const n of nodes) {
        const near = cursor.active && Math.hypot(cursor.x - n.x, cursor.y - n.y) < CURSOR;
        if (near) {
          ctx!.globalAlpha = 0.5;
          ctx!.strokeStyle = colors.hot;
          ctx!.beginPath();
          ctx!.moveTo(n.x, n.y);
          ctx!.lineTo(cursor.x, cursor.y);
          ctx!.stroke();
        }
        ctx!.globalAlpha = near ? 1 : 0.7;
        ctx!.fillStyle = near ? colors.hot : colors.node;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, near ? n.r + 0.8 : n.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    const loop = () => {
      step();
      draw();
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!motionQuery.matches && !isMotionPaused() && visible && !document.hidden) raf = requestAnimationFrame(loop);
      else draw(); // static frame
    };

    const onPointer = (e: PointerEvent) => {
      if (motionQuery.matches || e.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      cursor.x = e.clientX - rect.left;
      cursor.y = e.clientY - rect.top;
      cursor.active = cursor.y >= 0 && cursor.y <= rect.height;
    };
    const onLeave = () => (cursor.active = false);

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(host);
    const mo = new MutationObserver(() => {
      colors = readColors();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    resize();
    sync();
    canvas.dataset.ready = "true";

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", sync);
    motionQuery.addEventListener("change", sync);
    const unsubscribePause = subscribeMotionPaused(sync);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", sync);
      motionQuery.removeEventListener("change", sync);
      unsubscribePause();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="neural-field absolute inset-0 size-full opacity-0 transition-opacity duration-700 data-ready:opacity-70"
    />
  );
}
