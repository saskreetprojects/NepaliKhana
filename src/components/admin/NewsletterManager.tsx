"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import type { PaginationMeta } from "@/lib/admin/pagination";

type Subscriber = {
  id: string;
  email: string;
  createdAt: string;
};

export function NewsletterManager() {
  const [items, setItems] = useState<Subscriber[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Subscriber | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search) params.set("search", search);

      try {
        const res = await fetch(`/api/admin/newsletter?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load");
        setItems(data.items);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load subscribers.");
      } finally {
        setLoading(false);
      }
    },
    [search],
  );

  useEffect(() => {
    const timer = setTimeout(() => load(1), 300);
    return () => clearTimeout(timer);
  }, [load]);

  const handleDelete = (sub: Subscriber) => {
    setError("");
    setPendingDelete(sub);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/newsletter/${pendingDelete.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      setPendingDelete(null);
      load(pagination.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="np-admin__page-head">
        <div>
          <h2 className="np-admin__page-title">Newsletter subscribers</h2>
          <p className="np-admin__page-desc">Emails collected from the website footer.</p>
        </div>
      </div>

      {error && <div className="np-admin__alert np-admin__alert--error">{error}</div>}

      <div className="np-admin__toolbar">
        <input
          type="search"
          className="np-admin__search"
          placeholder="Search by email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="np-admin__panel">
        <div className="np-admin__table-wrap">
          <table className="np-admin__table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Subscribed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="np-admin__empty">
                    Loading…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={3} className="np-admin__empty">
                    No subscribers found.
                  </td>
                </tr>
              ) : (
                items.map((sub) => (
                  <tr key={sub.id}>
                    <td>{sub.email}</td>
                    <td>{new Date(sub.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        type="button"
                        className="np-admin__btn np-admin__btn--danger np-admin__btn--sm"
                        onClick={() => handleDelete(sub)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination pagination={pagination} onPageChange={(p) => load(p)} />
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Remove this subscriber?"
        message={
          pendingDelete
            ? `${pendingDelete.email} will be removed from the newsletter list.`
            : ""
        }
        error={error}
        confirmLabel="Remove"
        cancelLabel="Keep them"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onClose={() => {
          if (!deleting) setPendingDelete(null);
        }}
      />
    </>
  );
}
