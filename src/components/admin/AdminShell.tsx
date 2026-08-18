"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  UtensilsCrossed,
  FolderOpen,
  Users,
  Mail,
  Menu,
  LogOut,
  ExternalLink,
  ClipboardCheck,
  Bell,
} from "lucide-react";
import { NotificationBell } from "@/components/shared/NotificationBell";
import "@/styles/np-admin.css";

type AdminUser = {
  id: string;
  name: string;
  email: string;
};

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/food-items", label: "Menu Items", icon: UtensilsCrossed },
  { href: "/admin/categories", label: "Categories", icon: FolderOpen },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: ClipboardCheck },
  { href: "/admin/users", label: "Customers", icon: Users },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
];

type AdminShellProps = {
  user: AdminUser;
  children: React.ReactNode;
};

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    const handleCount = (event: Event) => {
      setNotificationCount((event as CustomEvent<number>).detail);
    };
    const loadCount = async () => {
      try {
        const response = await fetch("/api/notifications?limit=1", { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        setNotificationCount(data.unreadCount ?? 0);
      } catch {
        // Keep the navigation available if polling temporarily fails.
      }
    };
    window.addEventListener("np-notification-count", handleCount);
    void loadCount();
    const interval = window.setInterval(loadCount, 30_000);
    return () => {
      window.removeEventListener("np-notification-count", handleCount);
      window.clearInterval(interval);
    };
  }, [pathname]);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const pageTitle =
    NAV.find((item) => isActive(item.href, item.exact))?.label ?? "Admin";

  return (
    <div className="np-admin">
      {sidebarOpen && (
        <button
          type="button"
          className="np-admin__backdrop"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`np-admin__sidebar ${sidebarOpen ? "np-admin__sidebar--open" : ""}`}
      >
        <Link href="/admin" className="np-admin__brand" onClick={() => setSidebarOpen(false)}>
          <span className="np-admin__brand-mark">NK</span>
          <span>
            <span className="np-admin__brand-text">Nepali Khana</span>
            <span className="np-admin__brand-sub">Admin Panel</span>
          </span>
        </Link>

        <nav className="np-admin__nav" aria-label="Admin navigation">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`np-admin__nav-link ${
                  isActive(item.href, item.exact) ? "np-admin__nav-link--active" : ""
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon aria-hidden />
                {item.label}
                {item.href === "/admin/notifications" && notificationCount > 0 && (
                  <span className="np-admin__nav-count">
                    {Math.min(notificationCount, 99)}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="np-admin__sidebar-foot">
          <div className="np-admin__user">
            <div className="np-admin__user-name">{user.name}</div>
            <div className="np-admin__user-email">{user.email}</div>
          </div>
          <button type="button" className="np-admin__logout" onClick={handleLogout}>
            <LogOut className="h-4 w-4" aria-hidden />
            Logout
          </button>
          <Link href="/" className="np-admin__site-link">
            <ExternalLink className="h-4 w-4" aria-hidden />
            View website
          </Link>
        </div>
      </aside>

      <div className="np-admin__main">
        <header className="np-admin__topbar">
          <button
            type="button"
            className="np-admin__menu-btn"
            aria-label="Open menu"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="np-admin__topbar-title">{pageTitle}</h1>
          <div className="np-admin__topbar-notifications">
            <NotificationBell allHref="/admin/notifications" />
          </div>
        </header>
        <div className="np-admin__content">{children}</div>
      </div>
    </div>
  );
}
