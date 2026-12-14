import Image from "next/image";
import Link from "next/link";
import { site } from "../../config/site.config";

export function Logo({ decorative = false }: { decorative?: boolean }) {
  return (
    <Image
      src={site.logo}
      alt={decorative ? "" : "CodeXa Agency"}
      width={380}
      height={282}
      unoptimized
    />
  );
}
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="CodeXa Internship Portal home">
      <Logo />
    </Link>
  );
}
