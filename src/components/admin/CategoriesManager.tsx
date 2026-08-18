"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import type { PaginationMeta } from "@/lib/admin/pagination";

type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  sortOrder: number;
  itemCount: number;
};

const emptyForm = { name: "", slug: "", icon: "", sortOrder: "0" };

export function CategoriesManager() {
  const [items, setItems] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search) params.set("search", search);

    try {
      const res = await fetch(`/api/admin/categories?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load");
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => load(1), 300);
    return () => clearTimeout(timer);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon ?? "",
      sortOrder: String(cat.sortOrder),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name,
      slug: form.slug,
      icon: form.icon,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const res = await fetch(
        editing ? `/api/admin/categories/${editing.id}` : "/api/admin/categories",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      setModalOpen(false);
      load(pagination.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (cat: Category) => {
    setError("");
    setPendingDelete(cat);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/categories/${pendingDelete.id}`, { method: "DELETE" });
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
          <h2 className="np-admin__page-title">Categories</h2>
          <p className="np-admin__page-desc">Organize menu sections and ordering.</p>
        </div>
        <button type="button" className="np-admin__btn np-admin__btn--primary" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden />
          Add category
        </button>
      </div>

      {error && <div className="np-admin__alert np-admin__alert--error">{error}</div>}

      <div className="np-admin__toolbar">
        <input
          type="search"
          className="np-admin__search"
          placeholder="Search categories…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="np-admin__panel">
        <div className="np-admin__table-wrap">
          <table className="np-admin__table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Icon</th>
                <th>Items</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="np-admin__empty">
                    Loading…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="np-admin__empty">
                    No categories found.
                  </td>
                </tr>
              ) : (
                items.map((cat) => (
                  <tr key={cat.id}>
                    <td>{cat.name}</td>
                    <td>{cat.slug}</td>
                    <td>{cat.icon ?? "—"}</td>
                    <td>{cat.itemCount}</td>
                    <td>{cat.sortOrder}</td>
                    <td>
                      <div className="np-admin__table-actions">
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
                          onClick={() => openEdit(cat)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--danger np-admin__btn--sm"
                          onClick={() => handleDelete(cat)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination pagination={pagination} onPageChange={(p) => load(p)} />
      </div>

      {modalOpen && (
        <div className="np-admin__modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="np-admin__modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="np-admin__modal-title">
              {editing ? "Edit category" : "Add category"}
            </h3>
            <form className="np-admin__form" onSubmit={handleSave}>
              <div className="np-admin__field">
                <label htmlFor="cat-name">Name</label>
                <input
                  id="cat-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="np-admin__field">
                <label htmlFor="cat-slug">Slug</label>
                <input
                  id="cat-slug"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="auto-generated from name"
                />
              </div>
              <div className="np-admin__field">
                <label htmlFor="cat-icon">Icon key</label>
                <input
                  id="cat-icon"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  placeholder="e.g. dal-bhat"
                />
              </div>
              <div className="np-admin__field">
                <label htmlFor="cat-order">Sort order</label>
                <input
                  id="cat-order"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                />
              </div>
              <div className="np-admin__form-actions">
                <button
                  type="button"
                  className="np-admin__btn np-admin__btn--ghost"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="np-admin__btn np-admin__btn--primary"
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete this category?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed, along with ${pendingDelete.itemCount} menu item(s).`
            : ""
        }
        error={error}
        confirmLabel="Delete"
        cancelLabel="Keep it"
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
