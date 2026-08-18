"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Clock3, X } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import type { PaginationMeta } from "@/lib/admin/pagination";

type SubscriptionStatus = "PENDING" | "ACTIVE" | "REJECTED" | "CANCELLED";

type SubscriptionRow = {
  id: string;
  packageName: string;
  packagePrice: number;
  status: SubscriptionStatus;
  requestedAt: string;
  approvedAt: string | null;
  user: { name: string; email: string };
};

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

export function SubscriptionsManager() {
  const [items, setItems] = useState<SubscriptionRow[]>([]);
  const [pagination, setPagination] = useState(EMPTY_PAGINATION);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (search) params.set("search", search);
      if (status) params.set("status", status);

      try {
        const response = await fetch(`/api/admin/subscriptions?${params}`, {
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Failed to load subscriptions.");
        setItems(data.items);
        setPagination(data.pagination);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Failed to load subscriptions.",
        );
      } finally {
        setLoading(false);
      }
    },
    [search, status],
  );

  useEffect(() => {
    const timer = setTimeout(() => void load(1), 250);
    return () => clearTimeout(timer);
  }, [load]);

  const updateStatus = async (id: string, nextStatus: "ACTIVE" | "REJECTED") => {
    setUpdatingId(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/subscriptions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Failed to update subscription.");
      await load(pagination.page);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Failed to update subscription.",
      );
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <>
      <div className="np-admin__page-head">
        <div>
          <h2 className="np-admin__page-title">Monthly subscriptions</h2>
          <p className="np-admin__page-desc">
            Review customer requests and activate approved meal plans.
          </p>
        </div>
        <span className="np-admin__badge np-admin__badge--orange">
          <Clock3 aria-hidden />
          {items.filter((item) => item.status === "PENDING").length} pending on page
        </span>
      </div>

      {error && <div className="np-admin__alert np-admin__alert--error">{error}</div>}

      <div className="np-admin__toolbar">
        <input
          type="search"
          className="np-admin__search"
          placeholder="Search customer, email, or package…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="np-admin__select"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by subscription status"
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ACTIVE">Subscribed</option>
          <option value="REJECTED">Rejected</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="np-admin__panel">
        <div className="np-admin__table-wrap">
          <table className="np-admin__table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Package</th>
                <th>Price</th>
                <th>Requested</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="np-admin__empty">
                    Loading subscriptions…
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="np-admin__empty">
                    No subscription requests found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.user.name}</strong>
                      <span className="np-admin-subscriptions__email">{item.user.email}</span>
                    </td>
                    <td>{item.packageName}</td>
                    <td>AED {item.packagePrice}</td>
                    <td>{new Date(item.requestedAt).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`np-admin__badge ${
                          item.status === "ACTIVE"
                            ? "np-admin__badge--green"
                            : item.status === "PENDING"
                              ? "np-admin__badge--orange"
                              : "np-admin__badge--red"
                        }`}
                      >
                        {item.status === "ACTIVE"
                          ? "Subscribed"
                          : item.status === "CANCELLED"
                            ? "Cancelled"
                            : item.status.toLowerCase()}
                      </span>
                    </td>
                    <td>
                      <div className="np-admin-subscriptions__actions">
                        {item.status !== "ACTIVE" && (
                          <button
                            type="button"
                            className="np-admin__btn np-admin__btn--primary np-admin__btn--sm"
                            disabled={updatingId === item.id}
                            onClick={() => updateStatus(item.id, "ACTIVE")}
                          >
                            <Check aria-hidden />
                            Approve
                          </button>
                        )}
                        {item.status === "PENDING" && (
                          <button
                            type="button"
                            className="np-admin__btn np-admin__btn--ghost np-admin__btn--sm"
                            disabled={updatingId === item.id}
                            onClick={() => updateStatus(item.id, "REJECTED")}
                          >
                            <X aria-hidden />
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <AdminPagination pagination={pagination} onPageChange={(page) => load(page)} />
      </div>
    </>
  );
}
