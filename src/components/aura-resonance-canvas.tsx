"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Wind } from "lucide-react";
import type { MoodId } from "@/types";

const MOOD_PALETTES: Record<
  MoodId,
  {
    label: string;
    primary: string;
    secondary: string;
    line: string;
    glow: string;
    cadenceMs: number;
  }
> = {
  grounded: {
    label: "Grounded Field",
    primary: "#059669",
    secondary: "#0891b2",
    line: "rgba(5, 150, 105, 0.16)",
    glow: "rgba(5, 150, 105, 0.34)",
    cadenceMs: 5600,
  },
  hopeful: {
    label: "Solar Horizon",
    primary: "#7c3aed",
    secondary: "#0ea5e9",
    line: "rgba(124, 58, 237, 0.16)",
    glow: "rgba(124, 58, 237, 0.34)",
    cadenceMs: 4800,
  },
  restless: {
    label: "Tidal Tempo",
    primary: "#d97706",
    secondary: "#06b6d4",
    line: "rgba(217, 119, 6, 0.16)",
    glow: "rgba(217, 119, 6, 0.3)",
    cadenceMs: 3600,
  },
  anxious: {
    label: "Soft Anchor",
    primary: "#6366f1",
    secondary: "#14b8a6",
    line: "rgba(99, 102, 241, 0.16)",
    glow: "rgba(99, 102, 241, 0.34)",
    cadenceMs: 6200,
  },
  overwhelmed: {
    label: "Gentle Exhale",
    primary: "#e11d48",
    secondary: "#8b5cf6",
    line: "rgba(225, 29, 72, 0.15)",
    glow: "rgba(225, 29, 72, 0.28)",
    cadenceMs: 7000,
  },
  drained: {
    label: "Quiet Restore",
    primary: "#0284c7",
    secondary: "#6366f1",
    line: "rgba(2, 132, 199, 0.16)",
    glow: "rgba(2, 132, 199, 0.3)",
    cadenceMs: 6400,
  },
};

interface AuraResonanceCanvasProps {
  mood?: MoodId | null;
}

export function AuraResonanceCanvas({
  mood = "grounded",
}: AuraResonanceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [breathingActive, setBreathingActive] = useState(true);
  const [phaseLabel, setPhaseLabel] = useState("Inhale gently · 4s");

  const activeMood: MoodId = mood ?? "grounded";
  const palette = MOOD_PALETTES[activeMood];

  useEffect(() => {
    if (!breathingActive) {
      setPhaseLabel("Ambient constellation");
      return;
    }
    const labels = ["Inhale gently · 4s", "Hold softly · 2s", "Slow exhale · 6s"];
    let idx = 0;
    setPhaseLabel(labels[0]);
    const id = window.setInterval(() => {
      idx = (idx + 1) % labels.length;
      setPhaseLabel(labels[idx]);
    }, Math.round(palette.cadenceMs / 2));
    return () => window.clearInterval(id);
  }, [breathingActive, palette.cadenceMs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 272;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    // Fibonacci 3D geodesic constellation points
    const count = 96;
    const points = Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = i * Math.PI * (3 - Math.sqrt(5));
      return {
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        radius: 1.6 + (i % 4) * 0.55,
      };
    });

    let rafId = 0;
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;

      const breathScale =
        breathingActive && !reduceMotion
          ? 0.88 + 0.14 * Math.sin(t * 1.1)
          : 0.94;
      const radiusPx = 80 * breathScale;

      // Luminous inner prism halo
      const coreGrad = ctx.createRadialGradient(
        cx - 20,
        cy - 22,
        10,
        cx,
        cy,
        radiusPx * 1.32
      );
      coreGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
      coreGrad.addColorStop(0.38, palette.glow);
      coreGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

      ctx.beginPath();
      ctx.arc(cx, cy, radiusPx * 1.25, 0, Math.PI * 2);
      ctx.fillStyle = coreGrad;
      ctx.fill();

      const rotY = t * 0.42 + pointerRef.current.x * 0.5;
      const rotX = t * 0.22 + pointerRef.current.y * 0.38;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const projected = points.map((p, idx) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const scale = 1.68 / (2.5 - z2);
        return {
          sx: cx + x1 * radiusPx * scale,
          sy: cy + y2 * radiusPx * scale,
          z: z2,
          alpha: Math.max(0.2, (z2 + 1.15) / 2.2),
          size: p.radius * scale,
          alt: idx % 2 === 0,
        };
      });

      // Neural constellation links on front hemisphere
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = palette.line;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        if (a.z < -0.1) continue;
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          if (b.z < -0.1) continue;
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          if (dx * dx + dy * dy < 950) {
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      const sorted = [...projected].sort((a, b) => a.z - b.z);
      for (const dot of sorted) {
        ctx.beginPath();
        ctx.arc(dot.sx, dot.sy, dot.size, 0, Math.PI * 2);
        ctx.fillStyle = dot.alt ? palette.primary : palette.secondary;
        ctx.globalAlpha = dot.alpha * 0.9;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduceMotion) {
        t += 0.016;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => cancelAnimationFrame(rafId);
  }, [palette, breathingActive]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="ms-orbit-stage flex flex-col items-center justify-center p-2 select-none"
    >
      <div className="relative w-[228px] h-[228px] sm:w-[272px] sm:h-[272px] flex items-center justify-center">
        <div className="ms-gyro-ring ms-gyro-a" aria-hidden="true" />
        <div className="ms-gyro-ring ms-gyro-b" aria-hidden="true" />
        <div className="ms-gyro-ring ms-gyro-c" aria-hidden="true" />
        <canvas
          ref={canvasRef}
          width={272}
          height={272}
          aria-label={`Interactive VoidSouls 3D resonance orb in ${palette.label} mode`}
          className="w-full h-full relative z-10"
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-soft px-2.5 py-1 rounded-full bg-surface-subtle border border-border">
          {palette.label}
        </span>

        <button
          type="button"
          onClick={() => setBreathingActive((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-ink shadow-soft hover:border-accent cursor-pointer ms-tactile"
        >
          {breathingActive ? (
            <Wind className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          ) : (
            <Sparkles className="h-3.5 w-3.5 text-support" aria-hidden="true" />
          )}
          <span className="ms-tabular">{phaseLabel}</span>
        </button>
      </div>
    </div>
  );
}
