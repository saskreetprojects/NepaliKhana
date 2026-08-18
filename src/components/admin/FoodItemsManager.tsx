"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Sparkles, Trash2 } from "lucide-react";
import Image from "next/image";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { AdminImageUpload } from "@/components/admin/AdminImageUpload";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import type { PaginationMeta } from "@/lib/admin/pagination";

type CategoryOption = { id: string; name: string; slug: string };

type FoodItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
  categoryId: string;
  categoryName: string;
  foodType: string;
  badge: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isTodaysSpecial: boolean;
  prepTime: number | null;
  sortOrder: number;
};

const emptyForm = {
  name: "",
  description: "",
  price: "",
  image: "",
  categoryId: "",
  foodType: "NON_VEG",
  badge: "NONE",
  isAvailable: true,
  isFeatured: false,
  isTodaysSpecial: false,
  prepTime: "",
  sortOrder: "0",
};

export function FoodItemsManager() {
  const router = useRouter();
  const [items, setItems] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<FoodItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/admin/categories/all")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories ?? []));
  }, []);

  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (search) params.set("search", search);
      if (categoryFilter) params.set("categoryId", categoryFilter);

      try {
        const res = await fetch(`/api/admin/food-items?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load");
        setItems(data.items);
        setPagination(data.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load food items.");
      } finally {
        setLoading(false);
      }
    },
    [search, categoryFilter],
  );

  useEffect(() => {
    const timer = setTimeout(() => load(1), 300);
    return () => clearTimeout(timer);
  }, [load]);

  const openCreate = () => {
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      image: form.image.trim() || null,
      categoryId: form.categoryId,
      foodType: form.foodType,
      badge: form.badge,
      isAvailable: form.isAvailable,
      isFeatured: form.isFeatured,
      isTodaysSpecial: form.isTodaysSpecial,
      prepTime: form.prepTime ? Number(form.prepTime) : null,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const res = await fetch("/api/admin/food-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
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

  const handleDelete = (item: FoodItem) => {
    setError("");
    setPendingDelete(item);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/food-items/${pendingDelete.id}`, { method: "DELETE" });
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

  const toggleAvailable = async (item: FoodItem) => {
    try {
      const res = await fetch(`/api/admin/food-items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      if (!res.ok) throw new Error("Update failed");
      load(pagination.page);
    } catch {
      setError("Failed to update availability.");
    }
  };

  const setTodaysSpecial = async (item: FoodItem) => {
    if (item.isTodaysSpecial) {
      router.push(`/admin/food-items/${item.id}/edit`);
      return;
    }

    setError("");
    try {
      const res = await fetch(`/api/admin/food-items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isTodaysSpecial: true, isAvailable: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Update failed");
      load(pagination.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set today's special.");
    }
  };

  return (
    <>
      <div className="np-admin__page-head">
        <div>
          <h2 className="np-admin__page-title">Menu items</h2>
          <p className="np-admin__page-desc">Full menu CRUD connected to the live menu page.</p>
        </div>
        <button type="button" className="np-admin__btn np-admin__btn--primary" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden />
          Add item
        </button>
      </div>

      {error && <div className="np-admin__alert np-admin__alert--error">{error}</div>}

      <div className="np-admin__toolbar">
        <input
          type="search"
          className="np-admin__search"
          placeholder="Search menu items…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="np-admin__select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="np-admin__panel">
        <div className="np-admin__table-wrap">
          <table className="np-admin__table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Type</th>
                <th>Status</th>
                <th>Special</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="np-admin__empty">
                    Loading…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="np-admin__empty">
                    No menu items found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt=""
                          width={44}
                          height={44}
                          className="np-admin__thumb"
                          unoptimized
                        />
                      ) : (
                        <span className="np-admin__thumb np-admin__thumb--empty">—</span>
                      )}
                    </td>
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.categoryName}</td>
                    <td>AED {item.price.toFixed(2)}</td>
                    <td>{item.foodType.replace("_", " ")}</td>
                    <td>
                      <button
                        type="button"
                        className={`np-admin__badge ${
                          item.isAvailable ? "np-admin__badge--green" : "np-admin__badge--red"
                        }`}
                        onClick={() => toggleAvailable(item)}
                        title="Click to toggle"
                      >
                        {item.isAvailable ? "Available" : "Hidden"}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`np-admin__badge ${
                          item.isTodaysSpecial
                            ? "np-admin__badge--orange"
                            : "np-admin__badge--gray"
                        }`}
                        onClick={() => setTodaysSpecial(item)}
                        title={
                          item.isTodaysSpecial
                            ? "Edit the current special"
                            : "Set as today's special"
                        }
                      >
                        <Sparkles className="h-3 w-3" aria-hidden />
                        {item.isTodaysSpecial ? "Current" : "Set special"}
                      </button>
                    </td>
                    <td>
                      <div className="np-admin__table-actions">
                        <Link
                          href={`/admin/food-items/${item.id}/edit`}
                          className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden />
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="np-admin__btn np-admin__btn--danger np-admin__btn--sm"
                          onClick={() => handleDelete(item)}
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
            <h3 className="np-admin__modal-title">Add menu item</h3>
            <form className="np-admin__form" onSubmit={handleSave}>
              <AdminImageUpload
                value={form.image}
                onChange={(image) => setForm({ ...form, image })}
              />
              <div className="np-admin__field">
                <label htmlFor="item-name">Name</label>
                <input
                  id="item-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="np-admin__field">
                <label htmlFor="item-desc">Description</label>
                <textarea
                  id="item-desc"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                />
              </div>
              <div className="np-admin__field">
                <label htmlFor="item-price">Price (AED)</label>
                <input
                  id="item-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </div>
              <div className="np-admin__field">
                <label htmlFor="item-cat">Category</label>
                <select
                  id="item-cat"
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="np-admin__field">
                <label htmlFor="item-type">Food type</label>
                <select
                  id="item-type"
                  value={form.foodType}
                  onChange={(e) => setForm({ ...form, foodType: e.target.value })}
                >
                  <option value="VEG">Veg</option>
                  <option value="NON_VEG">Non Veg</option>
                  <option value="JAIN">Jain</option>
                </select>
              </div>
              <div className="np-admin__field">
                <label htmlFor="item-badge">Badge</label>
                <select
                  id="item-badge"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                >
                  <option value="NONE">None</option>
                  <option value="BESTSELLER">Bestseller</option>
                  <option value="POPULAR">Popular</option>
                  <option value="NEW">New</option>
                </select>
              </div>
              <div className="np-admin__field">
                <label htmlFor="item-prep">Prep time (mins)</label>
                <input
                  id="item-prep"
                  type="number"
                  min="0"
                  value={form.prepTime}
                  onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
                />
              </div>
              <div className="np-admin__field">
                <label htmlFor="item-order">Sort order</label>
                <input
                  id="item-order"
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                />
              </div>
              <div className="np-admin__checks">
                <label className="np-admin__check">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  />
                  Available
                </label>
                <label className="np-admin__check">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Featured
                </label>
                <label className="np-admin__check">
                  <input
                    type="checkbox"
                    checked={form.isTodaysSpecial}
                    onChange={(e) => setForm({ ...form, isTodaysSpecial: e.target.checked })}
                  />
                  Today&apos;s special
                </label>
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
        title="Delete this dish?"
        message={
          pendingDelete
            ? `"${pendingDelete.name}" will be removed from the menu.`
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
