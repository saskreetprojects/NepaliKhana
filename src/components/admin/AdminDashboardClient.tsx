"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UtensilsCrossed,
  FolderOpen,
  Users,
  Mail,
  Sparkles,
  CheckCircle,
} from "lucide-react";

type Stats = {
  categories: number;
  foodItems: number;
  availableItems: number;
  todaysSpecials: number;
  users: number;
  subscribers: number;
};

export function AdminDashboardClient() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((data) => setStats(data.stats ?? null))
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        { label: "Menu Items", value: stats.foodItems, icon: UtensilsCrossed },
        { label: "Available Items", value: stats.availableItems, icon: CheckCircle },
        { label: "Categories", value: stats.categories, icon: FolderOpen },
        { label: "Today's Specials", value: stats.todaysSpecials, icon: Sparkles },
        { label: "Customers", value: stats.users, icon: Users },
        { label: "Newsletter", value: stats.subscribers, icon: Mail },
      ]
    : [];

  return (
    <>
      <div className="np-admin__page-head">
        <div>
          <h2 className="np-admin__page-title">Dashboard overview</h2>
          <p className="np-admin__page-desc">
            Manage your menu, customers, and newsletter from one place.
          </p>
        </div>
      </div>

      {loading ? (
        <p className="np-admin__empty">Loading stats…</p>
      ) : (
        <div className="np-admin__stats">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="np-admin__stat">
                <span className="np-admin__stat-icon">
                  <Icon aria-hidden />
                </span>
                <div className="np-admin__stat-label">{card.label}</div>
                <div className="np-admin__stat-value">{card.value}</div>
              </div>
            );
          })}
        </div>
      )}

      <div className="np-admin__quick-links">
        <Link href="/admin/food-items" className="np-admin__quick-card">
          <span className="np-admin__quick-card-icon">
            <UtensilsCrossed aria-hidden />
          </span>
          <span>
            <div className="np-admin__quick-card-title">Manage menu items</div>
            <div className="np-admin__quick-card-desc">Add, edit, or hide dishes</div>
          </span>
        </Link>
        <Link href="/admin/categories" className="np-admin__quick-card">
          <span className="np-admin__quick-card-icon">
            <FolderOpen aria-hidden />
          </span>
          <span>
            <div className="np-admin__quick-card-title">Manage categories</div>
            <div className="np-admin__quick-card-desc">Organize your menu sections</div>
          </span>
        </Link>
        <Link href="/admin/users" className="np-admin__quick-card">
          <span className="np-admin__quick-card-icon">
            <Users aria-hidden />
          </span>
          <span>
            <div className="np-admin__quick-card-title">View customers</div>
            <div className="np-admin__quick-card-desc">Registered user accounts</div>
          </span>
        </Link>
        <Link href="/admin/newsletter" className="np-admin__quick-card">
          <span className="np-admin__quick-card-icon">
            <Mail aria-hidden />
          </span>
          <span>
            <div className="np-admin__quick-card-title">Newsletter list</div>
            <div className="np-admin__quick-card-desc">Email subscribers</div>
          </span>
        </Link>
      </div>
    </>
  );
}
