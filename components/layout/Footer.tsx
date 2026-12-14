import { exploreLinks, resourceLinks } from "../../config/navigation.config";
import { site } from "../../config/site.config";
import Link from "next/link";
import { Brand } from "./Brand";
export function Footer() {
  return (
    <footer>
      <div className="wrap footer-grid">
        <div>
          <Brand />
        </div>
        <div>
          <h4>Explore</h4>
          {exploreLinks.map((x) => (
            <Link key={x} href={"/" + x}>
              {x.charAt(0).toUpperCase() + x.slice(1)}
            </Link>
          ))}
        </div>
        <div>
          <h4>Applicant resources</h4>
          {resourceLinks.map((x) => (
            <Link key={x} href={"/" + x}>
              {x.replaceAll("-", " ")}
            </Link>
          ))}
        </div>
        <div>
          <h4>Get in touch</h4>
          <a href={"mailto:" + site.supportEmail}>{site.supportEmail}</a>
          <p>
            {site.mode} · {site.durationMonths} months
          </p>
        </div>
      </div>
      <div className="wrap copyright">
        © {new Date().getFullYear()} CodeXa Agency{" "}
      </div>
    </footer>
  );
}
