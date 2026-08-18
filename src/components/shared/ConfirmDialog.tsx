"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import "@/styles/np-dialog.css";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  error?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function ConfirmDialog({
  open,
  title,
  message,
  error,
  confirmLabel = "OK",
  cancelLabel,
  danger = false,
  busy = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const titleId = useId();
  const messageId = useId();
  const onCloseRef = useRef(onClose);
  const busyRef = useRef(busy);
  onCloseRef.current = onClose;
  busyRef.current = busy;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busyRef.current) onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="np-dialog"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="np-dialog__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="np-dialog__title">
          {title}
        </h2>
        <p id={messageId} className="np-dialog__message">
          {message}
        </p>
        {error ? <p className="np-dialog__error">{error}</p> : null}
        <div className={`np-dialog__actions${cancelLabel ? "" : " np-dialog__actions--single"}`}>
          {cancelLabel ? (
            <button type="button" className="np-dialog__btn" onClick={onClose} disabled={busy}>
              {cancelLabel}
            </button>
          ) : null}
          <button
            type="button"
            className={`np-dialog__btn np-dialog__btn--primary${danger ? " np-dialog__btn--danger" : ""}`}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
