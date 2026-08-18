"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, MailOpen } from "lucide-react";
import "@/styles/np-notifications.css";

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

export function NotificationBell({ allHref = "/notifications" }: { allHref?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications?limit=5", { cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      setItems(data.items ?? []);
      setUnreadCount(data.unreadCount ?? 0);
      window.dispatchEvent(
        new CustomEvent<number>("np-notification-count", {
          detail: data.unreadCount ?? 0,
        }),
      );
    } catch {
      // The bell remains usable if a background refresh temporarily fails.
    }
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load();
    }, 0);
    const interval = window.setInterval(load, 30_000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const setRead = async (item: NotificationItem, read: boolean) => {
    const response = await fetch(`/api/notifications/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read }),
    });
    if (!response.ok) return;
    await load();
  };

  const markAllRead = async () => {
    const response = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: true }),
    });
    if (!response.ok) return;
    await load();
  };

  return (
    <div className="np-notifications" ref={rootRef}>
      <button
        type="button"
        className="np-notifications__trigger"
        onClick={() => setOpen((value) => !value)}
        aria-label={`${unreadCount} unread notifications`}
        aria-expanded={open}
      >
        <Bell aria-hidden />
        {unreadCount > 0 && (
          <span className="np-notifications__count">{Math.min(unreadCount, 99)}</span>
        )}
      </button>

      {open && (
        <div className="np-notifications__panel">
          <div className="np-notifications__head">
            <div>
              <strong>Notifications</strong>
              <span>{unreadCount} unread</span>
            </div>
            {unreadCount > 0 && (
              <button type="button" onClick={markAllRead}>
                <CheckCheck aria-hidden />
                Mark all read
              </button>
            )}
          </div>

          <div className="np-notifications__list">
            {items.length === 0 ? (
              <div className="np-notifications__empty">
                <Bell aria-hidden />
                <span>No notifications yet</span>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={`np-notifications__item ${
                    item.readAt ? "" : "np-notifications__item--unread"
                  }`}
                >
                  <Link
                    href={item.href ?? allHref}
                    onClick={() => {
                      setOpen(false);
                      if (!item.readAt) void setRead(item, true);
                    }}
                  >
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <time dateTime={item.createdAt}>
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </time>
                  </Link>
                  <button
                    type="button"
                    className="np-notifications__state"
                    onClick={() => setRead(item, !item.readAt)}
                    title={item.readAt ? "Mark as unread" : "Mark as read"}
                    aria-label={item.readAt ? "Mark as unread" : "Mark as read"}
                  >
                    {item.readAt ? <MailOpen aria-hidden /> : <span aria-hidden />}
                  </button>
                </div>
              ))
            )}
          </div>

          <Link href={allHref} className="np-notifications__all" onClick={() => setOpen(false)}>
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
