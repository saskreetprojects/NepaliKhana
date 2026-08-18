"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock3,
  Eye,
  ImageIcon,
  Save,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { AdminImageUpload } from "@/components/admin/AdminImageUpload";

type CategoryOption = { id: string; name: string; slug: string };

type FoodItemForm = {
  name: string;
  description: string;
  price: string;
  image: string;
  categoryId: string;
  foodType: string;
  badge: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isTodaysSpecial: boolean;
  prepTime: string;
  sortOrder: string;
};

const initialForm: FoodItemForm = {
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

type FoodItemEditorProps = {
  itemId: string;
};

export function FoodItemEditor({ itemId }: FoodItemEditorProps) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [form, setForm] = useState<FoodItemForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [itemRes, categoriesRes] = await Promise.all([
          fetch(`/api/admin/food-items/${itemId}`),
          fetch("/api/admin/categories/all"),
        ]);
        const itemData = await itemRes.json();
        const categoriesData = await categoriesRes.json();

        if (!itemRes.ok) throw new Error(itemData.error ?? "Failed to load item.");
        if (!categoriesRes.ok) {
          throw new Error(categoriesData.error ?? "Failed to load categories.");
        }
        if (cancelled) return;

        const item = itemData.item;
        setCategories(categoriesData.categories ?? []);
        setForm({
          name: item.name,
          description: item.description,
          price: String(item.price),
          image: item.image ?? "",
          categoryId: item.categoryId,
          foodType: item.foodType,
          badge: item.badge,
          isAvailable: item.isAvailable,
          isFeatured: item.isFeatured,
          isTodaysSpecial: item.isTodaysSpecial,
          prepTime: item.prepTime ? String(item.prepTime) : "",
          sortOrder: String(item.sortOrder),
        });
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load item.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [itemId]);

  const update = <K extends keyof FoodItemForm>(key: K, value: FoodItemForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/food-items/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save item.");

      router.push("/admin/food-items");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save item.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="np-admin-editor__loading">
        <span className="np-admin-editor__spinner" />
        <p>Loading menu item…</p>
      </div>
    );
  }

  if (error && !form.name) {
    return (
      <div className="np-admin-editor__error-state">
        <UtensilsCrossed aria-hidden />
        <h2>Unable to open this item</h2>
        <p>{error}</p>
        <Link href="/admin/food-items" className="np-admin__btn np-admin__btn--primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to menu items
        </Link>
      </div>
    );
  }

  return (
    <form className="np-admin-editor" onSubmit={handleSubmit}>
      <div className="np-admin-editor__head">
        <div>
          <Link href="/admin/food-items" className="np-admin-editor__back">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Menu items
          </Link>
          <div className="np-admin-editor__title-row">
            <h2 className="np-admin-editor__title">Edit menu item</h2>
            <span
              className={`np-admin-editor__status ${
                form.isAvailable
                  ? "np-admin-editor__status--live"
                  : "np-admin-editor__status--hidden"
              }`}
            >
              <span />
              {form.isAvailable ? "Live" : "Hidden"}
            </span>
          </div>
          <p className="np-admin-editor__subtitle">
            Update the dish details, image, pricing and visibility.
          </p>
        </div>
        <div className="np-admin-editor__head-actions">
          <Link href="/admin/food-items" className="np-admin__btn np-admin__btn--ghost">
            Cancel
          </Link>
          <button
            type="submit"
            className="np-admin__btn np-admin__btn--primary"
            disabled={saving}
          >
            <Save className="h-4 w-4" aria-hidden />
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>

      {error && <div className="np-admin__alert np-admin__alert--error">{error}</div>}

      <div className="np-admin-editor__layout">
        <div className="np-admin-editor__main">
          <section className="np-admin-editor__card">
            <div className="np-admin-editor__card-head">
              <span className="np-admin-editor__card-icon">
                <UtensilsCrossed aria-hidden />
              </span>
              <div>
                <h3>Dish information</h3>
                <p>The main details customers see on the menu.</p>
              </div>
            </div>
            <div className="np-admin-editor__card-body np-admin-editor__fields">
              <div className="np-admin__field np-admin-editor__field--full">
                <label htmlFor="edit-item-name">Dish name</label>
                <input
                  id="edit-item-name"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Enter dish name"
                  required
                />
              </div>
              <div className="np-admin__field np-admin-editor__field--full">
                <label htmlFor="edit-item-description">Description</label>
                <textarea
                  id="edit-item-description"
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="Describe ingredients, taste and serving"
                  rows={5}
                  required
                />
                <span className="np-admin-editor__hint">
                  Keep it concise and helpful for customers.
                </span>
              </div>
              <div className="np-admin__field">
                <label htmlFor="edit-item-category">Category</label>
                <select
                  id="edit-item-category"
                  value={form.categoryId}
                  onChange={(e) => update("categoryId", e.target.value)}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="np-admin__field">
                <label htmlFor="edit-item-type">Food type</label>
                <select
                  id="edit-item-type"
                  value={form.foodType}
                  onChange={(e) => update("foodType", e.target.value)}
                >
                  <option value="VEG">Vegetarian</option>
                  <option value="NON_VEG">Non vegetarian</option>
                  <option value="JAIN">Jain</option>
                </select>
              </div>
            </div>
          </section>

          <section className="np-admin-editor__card">
            <div className="np-admin-editor__card-head">
              <span className="np-admin-editor__card-icon">
                <ImageIcon aria-hidden />
              </span>
              <div>
                <h3>Product image</h3>
                <p>Upload to Cloudinary or provide a direct image URL.</p>
              </div>
            </div>
            <div className="np-admin-editor__card-body">
              <AdminImageUpload
                value={form.image}
                onChange={(image) => update("image", image)}
                label="Dish image"
              />
            </div>
          </section>
        </div>

        <aside className="np-admin-editor__side">
          <section className="np-admin-editor__card">
            <div className="np-admin-editor__card-head">
              <span className="np-admin-editor__card-icon">
                <Clock3 aria-hidden />
              </span>
              <div>
                <h3>Pricing & order</h3>
                <p>Set the customer price and display order.</p>
              </div>
            </div>
            <div className="np-admin-editor__card-body np-admin-editor__side-fields">
              <div className="np-admin__field">
                <label htmlFor="edit-item-price">Price (AED)</label>
                <div className="np-admin-editor__price-input">
                  <span>AED</span>
                  <input
                    id="edit-item-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => update("price", e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="np-admin-editor__split">
                <div className="np-admin__field">
                  <label htmlFor="edit-item-prep">Prep time</label>
                  <input
                    id="edit-item-prep"
                    type="number"
                    min="0"
                    value={form.prepTime}
                    onChange={(e) => update("prepTime", e.target.value)}
                    placeholder="Minutes"
                  />
                </div>
                <div className="np-admin__field">
                  <label htmlFor="edit-item-order">Sort order</label>
                  <input
                    id="edit-item-order"
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => update("sortOrder", e.target.value)}
                  />
                </div>
              </div>
              <div className="np-admin__field">
                <label htmlFor="edit-item-badge">Menu badge</label>
                <select
                  id="edit-item-badge"
                  value={form.badge}
                  onChange={(e) => update("badge", e.target.value)}
                >
                  <option value="NONE">No badge</option>
                  <option value="BESTSELLER">Bestseller</option>
                  <option value="POPULAR">Popular</option>
                  <option value="NEW">New</option>
                </select>
              </div>
            </div>
          </section>

          <section className="np-admin-editor__card">
            <div className="np-admin-editor__card-head">
              <span className="np-admin-editor__card-icon">
                <Eye aria-hidden />
              </span>
              <div>
                <h3>Visibility</h3>
                <p>Control where this dish appears.</p>
              </div>
            </div>
            <div className="np-admin-editor__card-body np-admin-editor__toggles">
              <label className="np-admin-editor__toggle">
                <span className="np-admin-editor__toggle-copy">
                  <strong>Available on menu</strong>
                  <span>Customers can see and order this item.</span>
                </span>
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => update("isAvailable", e.target.checked)}
                />
                <span className="np-admin-editor__switch" aria-hidden>
                  <Check />
                </span>
              </label>
              <label className="np-admin-editor__toggle">
                <span className="np-admin-editor__toggle-copy">
                  <strong>Featured item</strong>
                  <span>Give this item additional prominence.</span>
                </span>
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => update("isFeatured", e.target.checked)}
                />
                <span className="np-admin-editor__switch" aria-hidden>
                  <Check />
                </span>
              </label>
              <label className="np-admin-editor__toggle np-admin-editor__toggle--special">
                <span className="np-admin-editor__toggle-copy">
                  <strong>
                    <Sparkles aria-hidden />
                    Today&apos;s special
                  </strong>
                  <span>Replaces the current special on the menu.</span>
                </span>
                <input
                  type="checkbox"
                  checked={form.isTodaysSpecial}
                  onChange={(e) => update("isTodaysSpecial", e.target.checked)}
                />
                <span className="np-admin-editor__switch" aria-hidden>
                  <Check />
                </span>
              </label>
            </div>
          </section>
        </aside>
      </div>

      <div className="np-admin-editor__mobile-actions">
        <Link href="/admin/food-items" className="np-admin__btn np-admin__btn--ghost">
          Cancel
        </Link>
        <button
          type="submit"
          className="np-admin__btn np-admin__btn--primary"
          disabled={saving}
        >
          <Save className="h-4 w-4" aria-hidden />
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
