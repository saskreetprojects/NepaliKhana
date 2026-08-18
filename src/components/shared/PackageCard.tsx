import Image from "next/image";
import { Check, Star } from "lucide-react";
import { PackageSubscribeButton } from "@/components/shared/PackageSubscribeButton";
import "@/styles/np-packages.css";

type PackageCardProps = {
  pkg: {
    id: number;
    title: string;
    titleNepali: string;
    price: number;
    popular: boolean;
    color: string;
    features: string[];
    image: string;
  };
  headingLevel?: "h2" | "h3";
};

export function PackageCard({ pkg, headingLevel = "h3" }: PackageCardProps) {
  const Heading = headingLevel;
  const perDay = Math.round((pkg.price / 30) * 10) / 10;

  return (
    <article
      className={`np-pkg np-pkg--${pkg.color} ${pkg.popular ? "np-pkg--popular" : ""}`}
    >
      {pkg.popular && (
        <span className="np-pkg__ribbon">
          <Star aria-hidden />
          Most popular
        </span>
      )}

      <div className="np-pkg__head">
        <span className="np-pkg__thumb">
          <Image src={pkg.image} alt="" fill className="object-cover" sizes="72px" />
        </span>
        <span className="np-pkg__heading">
          <Heading className="np-pkg__name">{pkg.title}</Heading>
          <span className="np-pkg__name-np">{pkg.titleNepali}</span>
        </span>
      </div>

      <div className="np-pkg__price">
        <span className="np-pkg__currency">AED</span>
        <span className="np-pkg__amount">{pkg.price}</span>
        <span className="np-pkg__period">/ month</span>
      </div>
      <p className="np-pkg__perday">Around AED {perDay} per day</p>

      <ul className="np-pkg__list">
        {pkg.features.map((feature) => (
          <li key={feature}>
            <span className="np-pkg__check">
              <Check aria-hidden />
            </span>
            {feature}
          </li>
        ))}
      </ul>

      <PackageSubscribeButton packageId={pkg.id} />
    </article>
  );
}
