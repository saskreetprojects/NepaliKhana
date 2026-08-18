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
};

export function SubscriptionManager({ subscription: initial }: Props) {
  const router = useRouter();
  const [subscription, setSubscription] = useState(initial);
  const [selectedId, setSelectedId] = useState(
    initial?.packageId ?? packages.find((item) => item.popular)?.id ?? packages[0]?.id ?? 1,
  );
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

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
        body: JSON.stringify({ packageId: selectedPackage.id }),
      });
      const data = await response.json();
      if (!response.ok || !data.subscription) {
        whatsappWindow?.close();
        throw new Error(data.error ?? "Could not update your subscription.");
      }

      setSubscription(data.subscription);
      setMessage("Request sent. Complete the WhatsApp message to confirm details.");
      if (data.whatsappUrl) {
        if (whatsappWindow) whatsappWindow.location.href = data.whatsappUrl;
        else window.location.href = data.whatsappUrl;
      } else {
        whatsappWindow?.close();
      }
    });
  };

  const cancelSubscription = () => {
    if (!canCancel) return;
    if (
      !window.confirm(
        subscription?.status === "ACTIVE"
          ? "Cancel your active monthly package?"
          : "Cancel this pending subscription request?",
      )
    ) {
      return;
    }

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
      setMessage("Your subscription has been cancelled.");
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
    <div className="np-sub">
      <header className="np-sub__hero">
        <div>
          <span className="np-sub__eyebrow">Subscription management</span>
          <h1>My monthly package</h1>
          <p>View your plan, request a change, follow up on WhatsApp, or cancel anytime.</p>
        </div>
        <Link href="/packages" className="np-sub__hero-link">
          Compare packages
          <ArrowRight aria-hidden />
        </Link>
      </header>

      {(error || message) && (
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
                <button type="button" className="np-sub__btn np-sub__btn--danger" onClick={cancelSubscription} disabled={pending}>
                  <XCircle aria-hidden />
                  {subscription.status === "ACTIVE" ? "Cancel subscription" : "Cancel request"}
                </button>
              )}
              <Link href="/dashboard" className="np-sub__btn">
                Back to dashboard
              </Link>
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
                onClick={() => setSelectedId(pkg.id)}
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
            {pending ? "Saving..." : requestLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
