"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { drawOrbit } from "./orbit";


export function OrbitScene({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const pause = useRef<(value: boolean) => void>(() => {});
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const stage = frame.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    const overlay = front.current;
    const foreground = overlay?.getContext("2d");
    if (!stage || !surface || !context || !overlay || !foreground) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const styles = getComputedStyle(stage);
    const colors = ["--deep", "--primary", "--accent", "--muted", "--ink"].map(
      (token) => styles.getPropertyValue(token).trim(),
    );
    let width = 0;
    let height = 0;
    let animation = 0;
    let previous: number | undefined;
    let seconds = 0;
    let visible = false;
    let paused = false;
    let mouseX = 0;
    let mouseY = 0;
    let tiltX = 0;
    let tiltY = 0;

    function paint() {
      if (!context || !foreground || !width || !height) return;
      drawOrbit(context, foreground, width, height, seconds, tiltX, tiltY, colors);
    }

    function tick(now: number) {
      animation = 0;
      if (!stage) return;
      const delta = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.05);
      previous = now;
      seconds += delta;
      const easing = 1 - Math.exp(-delta * 8);
      tiltX += (mouseX - tiltX) * easing;
      tiltY += (mouseY - tiltY) * easing;
      stage.style.setProperty("--tilt-x", (-tiltY * 11 + Math.cos(seconds * 1.55) * 5).toFixed(2) + "deg");
      stage.style.setProperty("--tilt-y", (tiltX * 15 + Math.sin(seconds * 1.15) * 12).toFixed(2) + "deg");
      paint();
      sync();
    }

    function sync() {
      const animate = visible && !document.hidden && !preference.matches && !paused;
      if (animate) {
        if (!animation) animation = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(animation);
        animation = 0;
        previous = undefined;
        if (!preference.matches) return;
        seconds = 0;
        tiltX = tiltY = mouseX = mouseY = 0;
        stage?.style.removeProperty("--tilt-x");
        stage?.style.removeProperty("--tilt-y");
        paint();
      }
    }

    function resize() {
      if (!surface || !context || !overlay || !foreground) return;
      const rect = surface.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const scale = Math.min(devicePixelRatio || 1, 2);
      surface.width = Math.round(width * scale);
      surface.height = Math.round(height * scale);
      overlay.width = surface.width;
      overlay.height = surface.height;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      foreground.setTransform(scale, 0, 0, scale, 0, 0);
      paint();
    }

    function move(event: PointerEvent) {
      if (!stage || !finePointer.matches || preference.matches || paused || event.pointerType === "touch") return;
      const bounds = stage.getBoundingClientRect();
      mouseX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      mouseY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    }

    function reset() {
      mouseX = mouseY = 0;
    }

    pause.current = (value) => {
      paused = value;
      if (value) reset();
      sync();
    };
    const size = new ResizeObserver(resize);
    size.observe(surface);
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    view.observe(stage);
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", reset);

    return () => {
      cancelAnimationFrame(animation);
      size.disconnect();
      view.disconnect();
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <div ref={frame} className="hero-art orbit-stage" data-paused={paused}>
      <div className="orbit-ambient" aria-hidden="true" />
      <div className="orbit-grid" aria-hidden="true" />
      <canvas ref={canvas} className="orbit-canvas" aria-hidden="true" />
      <div className="orbit-anchor" aria-hidden="true">
        <div className="orbit-plate">{children}</div>
      </div>
      <canvas ref={front} className="orbit-canvas orbit-foreground" aria-hidden="true" />
      <button
        type="button"
        className="motion-toggle"
        onClick={() => {
          pause.current(!paused);
          setPaused(!paused);
        }}
      >
        {paused ? "Resume animation" : "Pause animation"}
      </button>
    </div>
  );
}
