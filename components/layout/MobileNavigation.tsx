import Link from "next/link";
import { primaryLinks } from "../../config/navigation.config";

export function MobileNavigation({
  open,
  onToggle,
}: {
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <button
        className="mobile-menu"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="main-navigation"
      >
        Menu
      </button>
      <nav
        id="main-navigation"
        className={open ? "open" : ""}
        aria-label="Main navigation"
      >
        {primaryLinks.map(([href, label]) => (
          <Link key={href} href={href} onClick={open ? onToggle : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
