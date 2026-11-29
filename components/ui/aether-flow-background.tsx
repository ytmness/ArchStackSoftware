"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { useViewportAnimation } from "@/lib/hooks/use-viewport-animation";
import { cn } from "@/lib/utils";

const PARTICLE_COLOR = "rgba(96, 165, 250, 0.75)";
const BG_COLOR = "#050505";

type Particle = {
  x: number;
  y: number;
  directionX: number;
  directionY: number;
  size: number;
  color: string;
};

function createParticle(width: number, height: number): Particle {
  const size = Math.random() * 2 + 1;
  return {
    x: Math.random() * (width - size * 4) + size * 2,
    y: Math.random() * (height - size * 4) + size * 2,
    directionX: Math.random() * 0.4 - 0.2,
    directionY: Math.random() * 0.4 - 0.2,
    size,
    color: PARTICLE_COLOR,
  };
}

function StaticBackdrop() {
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_-10%,rgba(59,130,246,0.12),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_80%_80%,rgba(37,99,235,0.08),transparent_55%)]" />
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(59,130,246,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </>
  );
}

export function AetherFlowBackground() {
  const reduce = useReducedMotion();
  const { ref, shouldAnimate, isPaused } = useViewportAnimation({
    rootMargin: "0px",
    unloadDelayMs: 2000,
  });
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const pausedRef = React.useRef(isPaused);
  const [canvasReady, setCanvasReady] = React.useState(false);

  pausedRef.current = isPaused;

  React.useEffect(() => {
    if (reduce || !shouldAnimate) {
      setCanvasReady(false);
      return;
    }

    const canvas = canvasRef.current;
    const container = ref.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const maxParticles = isMobile ? 22 : 48;
    const densityDivisor = isMobile ? 18000 : 12000;

    let animationFrameId = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.scale(dpr, dpr);
      return { width: rect.width, height: rect.height };
    };

    const { width, height } = resize();
    const targetCount = Math.min(
      Math.floor((width * height) / densityDivisor),
      maxParticles,
    );

    particles = Array.from({ length: targetCount }, () =>
      createParticle(width, height),
    );

    setCanvasReady(true);

    const updateParticles = (w: number, h: number) => {
      for (const p of particles) {
        p.x += p.directionX;
        p.y += p.directionY;

        if (p.x > w || p.x < 0) p.directionX *= -1;
        if (p.y > h || p.y < 0) p.directionY *= -1;
        p.x = Math.max(0, Math.min(p.x, w));
        p.y = Math.max(0, Math.min(p.y, h));
      }
    };

    const drawParticles = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const connectParticles = (w: number, h: number) => {
      const connectionThreshold = isMobile ? 90 : 140;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionThreshold) {
            const opacity = Math.min(
              1 - dist / connectionThreshold,
              isCoarsePointer ? 0.4 : 0.6,
            );
            ctx.strokeStyle = `rgba(37, 99, 235, ${opacity * 0.9})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    const animate = () => {
      if (!pausedRef.current) {
        const rect = canvas.getBoundingClientRect();
        updateParticles(rect.width, rect.height);
        drawParticles();
        connectParticles(rect.width, rect.height);
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      const { width: w, height: h } = resize();
      const newTargetCount = Math.min(
        Math.floor((w * h) / densityDivisor),
        maxParticles,
      );

      if (newTargetCount > particles.length) {
        const toAdd = newTargetCount - particles.length;
        particles.push(
          ...Array.from({ length: toAdd }, () => createParticle(w, h)),
        );
      } else if (newTargetCount < particles.length) {
        particles.length = newTargetCount;
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, [reduce, shouldAnimate, isPaused, ref]);

  if (reduce || !shouldAnimate) {
    return (
      <div ref={ref as React.RefObject<HTMLDivElement>} className="relative h-full w-full">
        <StaticBackdrop />
      </div>
    );
  }

  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} className="relative h-full w-full">
      <StaticBackdrop />
      <canvas
        ref={canvasRef}
        className={cn(
          "absolute inset-0 h-full w-full",
          canvasReady ? "opacity-100" : "opacity-0",
        )}
        style={{ backgroundColor: BG_COLOR }}
      />
    </div>
  );
}
