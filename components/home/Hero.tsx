import { Logo } from "../layout/Brand";
import { Button } from "../ui/primitives";

export function Introduction() {
  return (
    <p>
      Explore CodeXa Agency’s remote internship program, including the
      curriculum, selection process, and application requirements.
    </p>
  );
}
export function Hero() {
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1>
            CodeXa
            <br />
            <span>Internships</span>
          </h1>
          <Introduction />
          <div className="actions">
            <Button href="/domains">Explore domains</Button>
            <Button secondary href="/selection-process">
              Selection process
            </Button>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="core">
            <Logo decorative />
          </div>
        </div>
      </div>
    </section>
  );
}
