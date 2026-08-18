"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

type SubscriptionSummary = {
  packageId: number;
  status: "PENDING" | "ACTIVE" | "REJECTED" | "CANCELLED";
};

let cachedSubscription: SubscriptionSummary | null = null;
let cachedAt = 0;
let subscriptionRequest: Promise<SubscriptionSummary | null> | null = null;
let awaitingPackageId: number | null = null;

function loadSubscription() {
  if (Date.now() - cachedAt < 1_000) return Promise.resolve(cachedSubscription);
  subscriptionRequest ??= fetch("/api/subscriptions", { cache: "no-store" })
    .then(async (response) => {
      if (!response.ok) return null;
      const data = (await response.json()) as { subscription?: SubscriptionSummary | null };
      return data.subscription ?? null;
    })
    .catch(() => null)
    .then((value) => {
      cachedSubscription = value;
      cachedAt = Date.now();
      return value;
    })
    .finally(() => {
      subscriptionRequest = null;
    });
  return subscriptionRequest;
}

function publishSubscription(value: SubscriptionSummary | null) {
  cachedSubscription = value;
  cachedAt = Date.now();
  window.dispatchEvent(
    new CustomEvent<SubscriptionSummary | null>("np-subscription-change", { detail: value }),
  );
}

function publishAwaiting(packageId: number | null) {
  awaitingPackageId = packageId;
  window.dispatchEvent(
    new CustomEvent<number | null>("np-subscription-await", { detail: packageId }),
  );
}

function openWhatsApp(url: string) {
  const whatsappWindow = window.open("", "_blank");
  if (whatsappWindow) whatsappWindow.opener = null;
  if (whatsappWindow) {
    whatsappWindow.location.href = url;
    return;
  }
  window.location.href = url;
}

async function postSubscription(packageId: number, preview = false) {
  const response = await fetch("/api/subscriptions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ packageId, preview }),
  });
  const data = (await response.json()) as {
    error?: string;
    whatsappUrl?: string;
    subscription?: SubscriptionSummary;
  };
  return { response, data };
}

export function PackageSubscribeButton({ packageId }: { packageId: number }) {
  const router = useRouter();
  const [subscription, setSubscription] = useState<SubscriptionSummary | null>(null);
  const [awaitingId, setAwaitingId] = useState<number | null>(awaitingPackageId);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [popup, setPopup] = useState<"cancel" | "cancelled" | null>(null);
  const [cancellingActive, setCancellingActive] = useState(false);

  useEffect(() => {
    let active = true;
    const handleSubscriptionChange = (event: Event) => {
      const detail = (event as CustomEvent<SubscriptionSummary | null>).detail;
      if (active) setSubscription(detail);
    };
    const handleAwaiting = (event: Event) => {
      const detail = (event as CustomEvent<number | null>).detail;
      if (active) setAwaitingId(detail);
    };
    window.addEventListener("np-subscription-change", handleSubscriptionChange);
    window.addEventListener("np-subscription-await", handleAwaiting);
    loadSubscription().then((value) => {
      if (active) {
        setSubscription(value);
        setLoading(false);
      }
    });
    return () => {
      active = false;
      window.removeEventListener("np-subscription-change", handleSubscriptionChange);
      window.removeEventListener("np-subscription-await", handleAwaiting);
    };
  }, []);

  const isThisPackage = subscription?.packageId === packageId;
  const isPending = isThisPackage && subscription?.status === "PENDING";
  const isActive = isThisPackage && subscription?.status === "ACTIVE";
  const hasOtherActive = subscription?.status === "ACTIVE" && !isThisPackage;
  const hasOtherPending = subscription?.status === "PENDING" && !isThisPackage;
  const isAwaiting = awaitingId === packageId;

  const run = async (action: () => Promise<void>) => {
    setError("");
    setSubmitting(true);
    try {
      await action();
      router.refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const startWhatsAppRequest = () =>
    run(async () => {
      const { response, data } = await postSubscription(packageId, true);
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok || !data.whatsappUrl) {
        throw new Error(data.error ?? "Could not start the WhatsApp request.");
      }
      openWhatsApp(data.whatsappUrl);
      publishAwaiting(packageId);
    });

  const confirmRequest = () =>
    run(async () => {
      const { response, data } = await postSubscription(packageId);
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      if (!response.ok || !data.subscription) {
        throw new Error(data.error ?? "Could not save your request.");
      }
      publishAwaiting(null);
      publishSubscription(data.subscription);
    });

  const cancelAwaiting = () => {
    setError("");
    publishAwaiting(null);
  };

  const followUpWhatsApp = () =>
    run(async () => {
      const response = await fetch("/api/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "whatsapp" }),
      });
      const data = (await response.json()) as { error?: string; whatsappUrl?: string };
      if (!response.ok || !data.whatsappUrl) {
        throw new Error(data.error ?? "Could not open WhatsApp.");
      }
      openWhatsApp(data.whatsappUrl);
    });

  const askCancel = () => {
    setError("");
    setCancellingActive(isActive);
    setPopup("cancel");
  };

  const cancelSubscription = () =>
    run(async () => {
      const response = await fetch("/api/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const data = (await response.json()) as {
        error?: string;
        subscription?: SubscriptionSummary | null;
      };
      if (!response.ok || !data.subscription) {
        throw new Error(data.error ?? "Could not cancel.");
      }
      publishSubscription(data.subscription);
      setPopup("cancelled");
    });

  const dialog = (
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
      busy={popup === "cancel" && submitting}
      onConfirm={popup === "cancel" ? cancelSubscription : () => setPopup(null)}
      onClose={() => {
        if (!submitting) setPopup(null);
      }}
    />
  );

  if (isAwaiting) {
    return (
      <>
        <div className="np-pkg__subscribe">
          <div className="np-pkg__actions">
            <button
              type="button"
              className="np-pkg__cta"
              onClick={confirmRequest}
              disabled={submitting}
            >
              {submitting ? "Saving..." : "I sent it"}
            </button>
            <button
              type="button"
              className="np-pkg__cta np-pkg__cta--ghost"
              onClick={cancelAwaiting}
              disabled={submitting}
            >
              Not now
            </button>
          </div>
          {error && <p className="np-pkg__error">{error}</p>}
        </div>
        {dialog}
      </>
    );
  }

  if (isActive || isPending) {
    return (
      <>
        <div className="np-pkg__subscribe">
          <div className="np-pkg__actions">
            {isPending ? (
              <button
                type="button"
                className="np-pkg__cta np-pkg__cta--pending"
                onClick={followUpWhatsApp}
                disabled={submitting}
              >
                Open WhatsApp
              </button>
            ) : (
              <span className="np-pkg__cta np-pkg__cta--status">Subscribed</span>
            )}
            <button
              type="button"
              className="np-pkg__cta np-pkg__cta--danger"
              onClick={askCancel}
              disabled={submitting}
            >
              Cancel
            </button>
          </div>
          {error && popup !== "cancel" && <p className="np-pkg__error">{error}</p>}
        </div>
        {dialog}
      </>
    );
  }

  return (
    <>
      <div className="np-pkg__subscribe">
        <div className="np-pkg__actions np-pkg__actions--single">
          <button
            type="button"
            className="np-pkg__cta"
            onClick={startWhatsAppRequest}
            disabled={loading || submitting || awaitingId !== null}
          >
            {loading
              ? "Checking..."
              : submitting
                ? "Opening WhatsApp..."
                : hasOtherActive
                  ? "Change plan"
                  : hasOtherPending
                    ? "Switch request"
                    : "Subscribe"}
          </button>
        </div>
        {error && popup !== "cancel" && <p className="np-pkg__error">{error}</p>}
      </div>
      {dialog}
    </>
  );
}
