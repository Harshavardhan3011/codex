"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

const revealTargets = [
  ".section-title", ".section-head", ".stats > div", ".admission-notice",
  ".domain-card", ".stage-grid > div", ".cta", ".info-grid > .panel",
  ".detail-grid > aside", ".curriculum > div", ".auth",
  ".dash-heading > .button", ".dashboard-content > .panel", ".dash-stats > .panel",
].join(", ");

export function MotionMain({ children, className }: { children: ReactNode; className?: string }) {
  const main = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const root = main.current;
    if (!root) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations = new Set<Animation>();
    const observer = new IntersectionObserver((entries) => {
      let index = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (preference.matches || target.matches(":focus-within")) continue;

        const emphasis = target.matches(".section-title, .section-head, .cta");
        const animation = target.animate(
          [
            { opacity: 0.28, transform: "translateY(" + (emphasis ? 25 : 16) + "px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: emphasis ? 740 : 530,
            delay: Math.min(index++, 5) * 62,
            easing: "cubic-bezier(.2,.8,.24,1)",
            fill: "backwards",
          },
        );
        animations.add(animation);
        animation.addEventListener("finish", () => animations.delete(animation), { once: true });
      }
    }, { threshold: 0.1 });

    const observe = () => {
      root.querySelectorAll(revealTargets).forEach((item) => observer.observe(item));
    };
    observe();
    // A browser-local draft loads after hydration, so its heading may arrive later.
    const appeared = new MutationObserver((changes) => {
      for (const change of changes) {
        for (const node of change.addedNodes) {
          if (!(node instanceof HTMLElement)) continue;
          if (node.matches(revealTargets)) observer.observe(node);
          node.querySelectorAll(revealTargets).forEach((item) => observer.observe(item));
        }
      }
    });
    appeared.observe(root, { childList: true, subtree: true });

    function cancelMotion() {
      for (const animation of animations) animation.cancel();
      animations.clear();
    }

    preference.addEventListener("change", cancelMotion);
    return () => {
      observer.disconnect();
      appeared.disconnect();
      preference.removeEventListener("change", cancelMotion);
      cancelMotion();
    };
  }, [pathname]);

  return <main className={className} ref={main}>{children}</main>;
}
