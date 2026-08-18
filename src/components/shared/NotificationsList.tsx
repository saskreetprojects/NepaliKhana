"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Mail, MailOpen } from "lucide-react";
import type { PaginationMeta } from "@/lib/admin/pagination";
import { AdminPagination } from "@/components/admin/AdminPagination";
import "@/styles/np-notification-page.css";

type Item = {
  id: string;
  title: string;
  message: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

export function NotificationsList({ admin = false }: { admin?: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/notifications?page=${page}&limit=10`, {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setItems(data.items ?? []);
      setUnreadCount(data.unreadCount ?? 0);
      setPagination(data.pagination);
      window.dispatchEvent(
        new CustomEvent<number>("np-notification-count", {
          detail: data.unreadCount ?? 0,
        }),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  const setRead = async (item: Item, read: boolean) => {
    const response = await fetch(`/api/notifications/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read }),
    });
    if (response.ok) await load(pagination.page);
  };

  const markAll = async (read: boolean) => {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read }),
    });
    if (response.ok) await load(pagination.page);
  };

  return (
    <section className={`np-notification-page ${admin ? "np-notification-page--admin" : ""}`}>
      <div className="np-notification-page__head">
        <div>
          <span className="np-notification-page__eyebrow">
            <Bell aria-hidden />
            Notification centre
          </span>
          <h1>{admin ? "Admin notifications" : "Your notifications"}</h1>
          <p>{unreadCount} unread updates</p>
        </div>
        <div className="np-notification-page__actions">
          <button type="button" onClick={() => markAll(true)} disabled={unreadCount === 0}>
            <CheckCheck aria-hidden />
            Mark all read
          </button>
          <button type="button" onClick={() => markAll(false)} disabled={items.length === 0}>
            <Mail aria-hidden />
            Mark all unread
          </button>
        </div>
      </div>

      <div className="np-notification-page__list">
        {loading ? (
          <div className="np-notification-page__empty">Loading notifications…</div>
        ) : items.length === 0 ? (
          <div className="np-notification-page__empty">
            <Bell aria-hidden />
            <strong>You&apos;re all caught up</strong>
            <span>New updates will appear here.</span>
          </div>
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className={`np-notification-page__item ${
                item.readAt ? "" : "np-notification-page__item--unread"
              }`}
            >
              <span className="np-notification-page__icon">
                {item.readAt ? <MailOpen aria-hidden /> : <Mail aria-hidden />}
              </span>
              <div className="np-notification-page__copy">
                <h2>{item.title}</h2>
                <p>{item.message}</p>
                <time dateTime={item.createdAt}>
                  {new Date(item.createdAt).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </time>
              </div>
              <div className="np-notification-page__item-actions">
                {item.href && <Link href={item.href}>View</Link>}
                <button type="button" onClick={() => setRead(item, !item.readAt)}>
                  {item.readAt ? "Mark unread" : "Mark read"}
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {pagination.total > 0 && (
        <div className="np-notification-page__pagination">
          <AdminPagination pagination={pagination} onPageChange={load} />
        </div>
      )}
    </section>
  );
}
