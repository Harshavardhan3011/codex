import type { ReactNode } from "react";
import { Header } from "./Header";
import { MotionMain } from "./MotionMain";
import { Footer } from "./Footer";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <MotionMain>{children}</MotionMain>
      <Footer />
    </>
  );
}
