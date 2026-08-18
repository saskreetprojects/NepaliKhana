"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MessageCircle,
  Package,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { packages } from "@/lib/landing-data";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import "@/styles/np-subscription.css";

export type ManagedSubscription = {
  id: string;
  packageId: number;
  packageName: string;
  packagePrice: number;
  status: "PENDING" | "ACTIVE" | "REJECTED" | "CANCELLED";
  requestedAt: string;
  approvedAt: string | null;
};

const statusCopy = {
  ACTIVE: {
    label: "Subscribed",
    text: "Your monthly meal plan is active. You can switch packages or cancel anytime.",
    className: "np-sub__badge--active",
    icon: CheckCircle2,
  },
  PENDING: {
    label: "Pending approval",
    text: "We received your request. Message us on WhatsApp or cancel while waiting.",
    className: "np-sub__badge--pending",
    icon: Clock3,
  },
  REJECTED: {
    label: "Not approved",
    text: "This request was not approved. Choose another package below.",
    className: "np-sub__badge--rejected",
    icon: XCircle,
  },
  CANCELLED: {
    label: "Cancelled",
    text: "This plan is cancelled. Pick a package below whenever you are ready again.",
    className: "np-sub__badge--cancelled",
    icon: XCircle,
  },
} as const;

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

type Props = {
  subscription: ManagedSubscription | null;
  embedded?: boolean;
};

export function SubscriptionManager({ subscription: initial, embedded = false }: Props) {
  const router = useRouter();
  const [subscription, setSubscription] = useState(initial);
  const [selectedId, setSelectedId] = useState(
    initial?.packageId ?? packages.find((item) => item.popular)?.id ?? packages[0]?.id ?? 1,
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);
  const [pending, startTransition] = useTransition();
  const [popup, setPopup] = useState<"cancel" | "cancelled" | null>(null);
  const [cancellingActive, setCancellingActive] = useState(false);

  const status = subscription ? statusCopy[subscription.status] : null;
  const StatusIcon = status?.icon;
  const selectedPackage = useMemo(
    () => packages.find((item) => item.id === selectedId) ?? packages[0],
    [selectedId],
  );

  const canCancel =
    subscription?.status === "PENDING" || subscription?.status === "ACTIVE";
  const canWhatsApp = subscription?.status === "PENDING";
  const requestLabel =
    subscription?.status === "ACTIVE"
      ? selectedId === subscription.packageId
        ? "Already subscribed"
        : "Request package change"
      : subscription?.status === "PENDING" && selectedId === subscription.packageId
        ? "Already pending"
        : "Request this package";

  const runAction = (action: () => Promise<void>) => {
    setError("");
    setMessage("");
    startTransition(async () => {
      try {
        await action();
        router.refresh();
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Please try again.");
      }
    });
  };

  const requestPackage = () => {
    if (!selectedPackage) return;
    runAction(async () => {
      const whatsappWindow = window.open("", "_blank");
      if (whatsappWindow) whatsappWindow.opener = null;

      const response = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId: selectedPackage.id, preview: true }),
      });
      const data = await response.json();
      if (!response.ok || !data.whatsappUrl) {
        whatsappWindow?.close();
        throw new Error(data.error ?? "Could not open WhatsApp.");
      }

      if (whatsappWindow) whatsappWindow.location.href = data.whatsappUrl;
      else window.location.href = data.whatsappUrl;
      setAwaitingConfirm(true);
      setMessage("Send the WhatsApp message, then confirm below. Nothing is pending until you confirm.");
    });
  };

  const confirmRequest = () => {
    if (!selectedPackage) return;
    runAction(async () => {
      const response = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId: selectedPackage.id }),
      });
      const data = await response.json();
      if (!response.ok || !data.subscription) {
        throw new Error(data.error ?? "Could not save your request.");
      }
      setSubscription(data.subscription);
      setAwaitingConfirm(false);
      setMessage("Request saved as pending. We will confirm it shortly.");
    });
  };

  const cancelSubscription = () => {
    runAction(async () => {
      const response = await fetch("/api/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const data = await response.json();
      if (!response.ok || !data.subscription) {
        throw new Error(data.error ?? "Could not cancel your subscription.");
      }
      setSubscription(data.subscription);
      setPopup("cancelled");
    });
  };

  const openWhatsApp = () => {
    runAction(async () => {
      const whatsappWindow = window.open("", "_blank");
      if (whatsappWindow) whatsappWindow.opener = null;

      const response = await fetch("/api/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "whatsapp" }),
      });
      const data = await response.json();
      if (!response.ok || !data.whatsappUrl) {
        whatsappWindow?.close();
        throw new Error(data.error ?? "Could not open WhatsApp.");
      }
      if (whatsappWindow) whatsappWindow.location.href = data.whatsappUrl;
      else window.location.href = data.whatsappUrl;
    });
  };

  return (
    <div className={`np-sub${embedded ? " np-sub--embedded" : ""}`} id={embedded ? "my-subscription" : undefined}>
      <header className="np-sub__hero">
        <div>
          <span className="np-sub__eyebrow">My Subscription</span>
          {embedded ? <h2>Your monthly package</h2> : <h1>My monthly package</h1>}
          <p>View your plan, request a change, follow up on WhatsApp, or cancel anytime.</p>
        </div>
        {!embedded && (
          <Link href="/packages" className="np-sub__hero-link">
            Compare packages
            <ArrowRight aria-hidden />
          </Link>
        )}
      </header>

      {(error || message) && popup !== "cancel" && (
        <div
          className={`np-sub__alert ${error ? "np-sub__alert--error" : "np-sub__alert--ok"}`}
          role="status"
        >
          {error || message}
        </div>
      )}

      <section className="np-sub__current">
        <div className="np-sub__current-head">
          <div>
            <span className="np-sub__kicker">Current plan</span>
            <h2>{subscription ? subscription.packageName : "No package yet"}</h2>
          </div>
          {status && StatusIcon && (
            <span className={`np-sub__badge ${status.className}`}>
              <StatusIcon aria-hidden />
              {status.label}
            </span>
          )}
        </div>

        {subscription && status ? (
          <>
            <p className="np-sub__copy">{status.text}</p>
            <div className="np-sub__meta">
              <div>
                <span>Monthly price</span>
                <strong>AED {subscription.packagePrice}</strong>
              </div>
              <div>
                <span>Requested</span>
                <strong>{formatDate(subscription.requestedAt)}</strong>
              </div>
              <div>
                <span>Approved</span>
                <strong>{formatDate(subscription.approvedAt)}</strong>
              </div>
            </div>
            <div className="np-sub__actions">
              {canWhatsApp && (
                <button type="button" className="np-sub__btn np-sub__btn--primary" onClick={openWhatsApp} disabled={pending}>
                  <MessageCircle aria-hidden />
                  Open WhatsApp
                </button>
              )}
              {canCancel && (
                <button
                  type="button"
                  className="np-sub__btn np-sub__btn--danger"
                  onClick={() => {
                    setError("");
                    setCancellingActive(subscription.status === "ACTIVE");
                    setPopup("cancel");
                  }}
                  disabled={pending}
                >
                  <XCircle aria-hidden />
                  {subscription.status === "ACTIVE" ? "Cancel subscription" : "Cancel request"}
                </button>
              )}
              {!embedded && (
                <Link href="/dashboard" className="np-sub__btn">
                  Back to dashboard
                </Link>
              )}
            </div>
          </>
        ) : (
          <div className="np-sub__empty">
            <Package aria-hidden />
            <div>
              <p>You do not have a monthly package yet. Choose one below to get started.</p>
            </div>
          </div>
        )}
      </section>

      <section className="np-sub__choose">
        <div className="np-sub__current-head">
          <div>
            <span className="np-sub__kicker">Manage package</span>
            <h2>Choose or change your plan</h2>
          </div>
        </div>

        <div className="np-sub__grid">
          {packages.map((pkg) => {
            const isCurrent = subscription?.packageId === pkg.id;
            const selected = selectedId === pkg.id;
            return (
              <button
                key={pkg.id}
                type="button"
                className={`np-sub__option ${selected ? "np-sub__option--selected" : ""} ${
                  isCurrent ? "np-sub__option--current" : ""
                }`}
                onClick={() => {
              setSelectedId(pkg.id);
              setAwaitingConfirm(false);
            }}
              >
                <span className="np-sub__option-thumb">
                  <Image src={pkg.image} alt="" fill className="object-cover" sizes="64px" />
                </span>
                <span className="np-sub__option-copy">
                  <strong>{pkg.title}</strong>
                  <span>AED {pkg.price} / month</span>
                </span>
                {isCurrent && <em>Current</em>}
              </button>
            );
          })}
        </div>

        <div className="np-sub__request">
          <div>
            <strong>{selectedPackage?.title}</strong>
            <span>AED {selectedPackage?.price} / month</span>
          </div>
          {awaitingConfirm ? (
            <div className="np-sub__actions" style={{ marginTop: 0 }}>
              <button
                type="button"
                className="np-sub__btn np-sub__btn--primary"
                onClick={confirmRequest}
                disabled={pending}
              >
                I sent the message
              </button>
              <button
                type="button"
                className="np-sub__btn"
                onClick={() => {
                  setAwaitingConfirm(false);
                  setMessage("");
                }}
                disabled={pending}
              >
                Not now
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="np-sub__btn np-sub__btn--primary"
              onClick={requestPackage}
              disabled={
                pending ||
                !selectedPackage ||
                (subscription?.status === "ACTIVE" && selectedId === subscription.packageId) ||
                (subscription?.status === "PENDING" && selectedId === subscription.packageId)
              }
            >
              <RefreshCw aria-hidden />
              {pending ? "Opening WhatsApp..." : requestLabel}
            </button>
          )}
        </div>
      </section>

      <ConfirmDialog
        open={popup !== null}
        title={
          popup === "cancelled"
            ? "Cancelled"
            : cancellingActive
              ? "Cancel this package?"
              : "Cancel this request?"
        }
        message={
          popup === "cancelled"
            ? cancellingActive
              ? "Your monthly package has been cancelled. You can subscribe again anytime."
              : "Your pending request has been cancelled."
            : cancellingActive
              ? "Your monthly meal plan will stop. You can pick a package again whenever you like."
              : "We will not keep this pending request. You can start again from any package."
        }
        error={popup === "cancel" ? error : undefined}
        confirmLabel={popup === "cancelled" ? "OK" : "Yes, cancel"}
        cancelLabel={popup === "cancel" ? "Keep it" : undefined}
        danger={popup === "cancel"}
        busy={popup === "cancel" && pending}
        onConfirm={popup === "cancel" ? cancelSubscription : () => setPopup(null)}
        onClose={() => {
          if (!pending) setPopup(null);
        }}
      />
    </div>
  );
}
