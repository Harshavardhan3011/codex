import { site } from "../../config/site.config";
import { OrbitScene } from "./OrbitScene";
import { Logo } from "../layout/Brand";
import { Button } from "../ui/primitives";

export function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-kicker"><span /> CodeXa Internships</p>
          <h1 className="hero-headline">
            <span className="hero-line"><span>Build what</span></span>{" "}
            <span className="hero-line hero-line-accent"><span>comes next.</span></span>
          </h1>
          <p className="hero-description">
            Explore five tech tracks in a {site.durationMonths}-month remote program.
            Compare the skills you’ll practice and find the track that fits.
          </p>
          <div className="actions">
            <Button href="#internship-domains">Explore the tracks</Button>
            <Button secondary href="/selection-process">
              See how selection works
            </Button>
          </div>
        </div>
        <OrbitScene><Logo decorative /></OrbitScene>
      </div>
    </section>
  );
}
