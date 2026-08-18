"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, Phone, ShoppingCart, X } from "lucide-react";
import { navLinks, dashboardNavLinks, siteConfig } from "@/lib/landing-data";
import { useCartOptional } from "@/context/CartContext";
import { HeaderBrandMark } from "@/components/shared/HeaderBrandMark";
import { NotificationBell } from "@/components/shared/NotificationBell";
import "@/styles/np-header.css";

type AuthUser = { name: string; email: string; role?: string };

type SiteHeaderProps = {
  showCart?: boolean;
};

export function SiteHeader({ showCart = false }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const cart = useCartOptional();

  if (pathname !== menuPath) {
    setMenuPath(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href;
  };

  const isAdmin = user?.role === "ADMIN";
  const links = user && !isAdmin ? dashboardNavLinks : navLinks;
  const brandHref = user && !isAdmin ? "/dashboard" : "/";
  const firstName = user?.name.split(" ")[0] ?? "";
  const initial = firstName.charAt(0).toUpperCase();
  const telHref = `tel:${siteConfig.phone.replace(/\s/g, "")}`;

  const headerClass = [
    "np-header",
    scrolled ? "np-header--scrolled" : "",
    mobileOpen ? "np-header--open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerClass}>
      <div className="np-header__inner">
        <HeaderBrandMark priority href={brandHref} />

        <nav
          className="np-header__nav"
          aria-label={user ? "Account navigation" : "Main navigation"}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`np-header__nav-link ${
                isActive(link.href) ? "np-header__nav-link--active" : ""
              }`}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="np-header__actions">
          <a href={telHref} className="np-header__phone">
            <Phone className="h-4 w-4 shrink-0" aria-hidden />
            <span>{siteConfig.phone}</span>
          </a>

          {showCart && cart && (
            <button
              type="button"
              className="np-header__icon-btn"
              onClick={cart.toggleCart}
              aria-label={`Shopping cart, ${cart.totalItems} items`}
            >
              <ShoppingCart className="h-5 w-5" aria-hidden />
              {cart.totalItems > 0 && (
                <span className="np-header__badge">{cart.totalItems}</span>
              )}
            </button>
          )}

          {user ? (
            <>
              {!isAdmin && <NotificationBell />}
              <div className="np-header__user">
                <Link
                  href={isAdmin ? "/admin" : "/dashboard"}
                  className="np-header__avatar"
                  title={user.email}
                  aria-label="Open your account"
                >
                  {initial}
                </Link>
                <button
                  type="button"
                  className="np-header__logout"
                  onClick={handleLogout}
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="np-header__auth">
              <Link href="/login" className="np-header__login">
                Log in
              </Link>
              <Link href="/signup" className="np-header__signup">
                Sign Up
              </Link>
            </div>
          )}

          <button
            type="button"
            className="np-header__menu-btn"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden />
            ) : (
              <Menu className="h-5 w-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <div
        className={`np-header__mobile-panel ${
          mobileOpen ? "np-header__mobile-panel--open" : ""
        }`}
        aria-hidden={!mobileOpen}
      >
        <nav
          className="np-header__mobile-nav"
          aria-label={user ? "Account navigation" : "Mobile navigation"}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`np-header__mobile-link ${
                isActive(link.href) ? "np-header__mobile-link--active" : ""
              }`}
              aria-current={isActive(link.href) ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {user ? (
          <div className="np-header__mobile-account">
            <div className="np-header__mobile-user">
              <Link
                href={isAdmin ? "/admin" : "/dashboard"}
                className="np-header__avatar"
                aria-label="Open your account"
                onClick={() => setMobileOpen(false)}
              >
                {initial}
              </Link>
            </div>
            <button
              type="button"
              className="np-header__mobile-logout"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Logout
            </button>
          </div>
        ) : (
          <div className="np-header__mobile-auth">
            <Link
              href="/login"
              className="np-header__mobile-login"
              onClick={() => setMobileOpen(false)}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="np-header__mobile-signup"
              onClick={() => setMobileOpen(false)}
            >
              Sign Up
            </Link>
          </div>
        )}

        <a
          href={telHref}
          className="np-header__mobile-phone"
          onClick={() => setMobileOpen(false)}
        >
          <Phone className="h-4 w-4 shrink-0" aria-hidden />
          <span>
            Call us
            <strong>{siteConfig.phone}</strong>
          </span>
        </a>
      </div>

      {mobileOpen && (
        <button
          type="button"
          className="np-header__backdrop"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </header>
  );
}
