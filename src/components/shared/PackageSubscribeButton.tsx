"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SubscriptionSummary = {
  packageId: number;
  status: "PENDING" | "ACTIVE" | "REJECTED" | "CANCELLED";
};

let cachedSubscription: SubscriptionSummary | null = null;
let cachedAt = 0;
let subscriptionRequest: Promise<SubscriptionSummary | null> | null = null;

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

export function PackageSubscribeButton({ packageId }: { packageId: number }) {
  const router = useRouter();
  const [subscription, setSubscription] = useState<SubscriptionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const handleSubscriptionChange = (event: Event) => {
      const detail = (event as CustomEvent<SubscriptionSummary>).detail;
      if (active) setSubscription(detail);
    };
    window.addEventListener("np-subscription-change", handleSubscriptionChange);
    loadSubscription().then((value) => {
      if (active) {
        setSubscription(value);
        setLoading(false);
      }
    });
    return () => {
      active = false;
      window.removeEventListener("np-subscription-change", handleSubscriptionChange);
    };
  }, []);

  const isThisPackage = subscription?.packageId === packageId;
  const isPending = isThisPackage && subscription?.status === "PENDING";
  const isActive = isThisPackage && subscription?.status === "ACTIVE";
  const hasOtherActive = subscription?.status === "ACTIVE" && !isThisPackage;
  const hasOtherPending = subscription?.status === "PENDING" && !isThisPackage;

  const subscribe = async () => {
    setError("");
    setSubmitting(true);

    const whatsappWindow = window.open("", "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;

    try {
      const response = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = (await response.json()) as {
        error?: string;
        whatsappUrl?: string;
        subscription?: SubscriptionSummary;
      };

      if (response.status === 401) {
        whatsappWindow?.close();
        router.push("/login");
        return;
      }
      if (!response.ok || !data.subscription || !data.whatsappUrl) {
        whatsappWindow?.close();
        throw new Error(data.error ?? "Could not start the subscription.");
      }

      cachedSubscription = data.subscription;
      cachedAt = Date.now();
      setSubscription(data.subscription);
      window.dispatchEvent(
        new CustomEvent<SubscriptionSummary>("np-subscription-change", {
          detail: data.subscription,
        }),
      );
      if (whatsappWindow) {
        whatsappWindow.location.href = data.whatsappUrl;
      } else {
        window.location.href = data.whatsappUrl;
      }
      router.refresh();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isActive || isPending) {
    return (
      <div className="np-pkg__subscribe">
        <Link
          href="/dashboard/subscription"
          className={`np-pkg__cta ${isPending ? "np-pkg__cta--pending" : ""}`}
        >
          {isPending ? "Pending · Manage" : "Subscribed · Manage"}
        </Link>
      </div>
    );
  }

  return (
    <div className="np-pkg__subscribe">
      <button
        type="button"
        className="np-pkg__cta"
        onClick={subscribe}
        disabled={loading || submitting}
      >
        {loading
          ? "Checking..."
          : submitting
            ? "Creating request..."
            : hasOtherActive
              ? "Change to this plan"
              : hasOtherPending
                ? "Switch request"
                : "Subscribe"}
      </button>
      {error && <p className="np-pkg__error">{error}</p>}
      {(hasOtherActive || hasOtherPending) && (
        <Link href="/dashboard/subscription" className="np-pkg__manage-link">
          Manage subscription
        </Link>
      )}
    </div>
  );
}
