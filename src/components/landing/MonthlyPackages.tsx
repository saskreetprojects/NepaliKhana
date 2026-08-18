import { packages } from "@/lib/landing-data";
import { packagesBgUrl } from "@/lib/assets";
import { PackageCard } from "@/components/shared/PackageCard";

export function MonthlyPackages() {
  return (
    <section
      id="packages"
      className="np-home-packages np-home__section"
      style={{ "--packages-bg": `url(${packagesBgUrl})` } as React.CSSProperties}
    >
      <div className="np-home__container">
        <header className="np-home__header">
          <span className="np-home__eyebrow">Meal Plans</span>
          <h2 className="np-home__title">Monthly Packages</h2>
          <p className="np-home__subtitle">
            Fresh, home-style Nepali meals delivered on a schedule that fits your life in Dubai.
          </p>
        </header>

        <div className="np-pkg-grid">
          {packages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </div>
    </section>
  );
}
