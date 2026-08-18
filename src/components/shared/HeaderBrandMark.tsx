import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/landing-data";
import { logoUrl } from "@/lib/assets";

type HeaderBrandMarkProps = {
  priority?: boolean;
  href?: string;
};

export function HeaderBrandMark({ priority = false, href = "/" }: HeaderBrandMarkProps) {
  return (
    <Link href={href} className="np-header__brand" aria-label={siteConfig.name}>
      <Image
        src={logoUrl}
        alt=""
        width={44}
        height={44}
        className="np-header__logo"
        priority={priority}
        unoptimized
      />
      <span className="np-header__brand-copy">
        <span className="np-header__brand-name">{siteConfig.name}</span>
        <span className="np-header__brand-sub">Authentic Nepali · Dubai</span>
      </span>
    </Link>
  );
}
