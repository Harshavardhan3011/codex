import Link from "next/link";

export function Breadcrumb({
  href,
  label,
  current,
}: {
  href: string;
  label: string;
  current?: string;
}) {
  return (
    <nav aria-label="Breadcrumb">
      <Link className="text-link" href={href}>
        {label}
      </Link>
      {current && <span aria-current="page"> / {current}</span>}
    </nav>
  );
}
