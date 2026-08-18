"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/context/CartContext";

function CartIcon() {
  return (
    <svg
      className="np-menu-floating-cart__icon"
      viewBox="0 0 64 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d="M4 8h6l4.5 22h28l5-16H16"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="np-menu-floating-cart__wheel" cx="24" cy="38" r="4" fill="currentColor" />
      <circle className="np-menu-floating-cart__wheel" cx="44" cy="38" r="4" fill="currentColor" />
    </svg>
  );
}

export function MenuFloatingCart() {
  const { totalItems, toggleCart, isOpen } = useCart();
  const prevCount = useRef(totalItems);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (totalItems > prevCount.current && buttonRef.current) {
      buttonRef.current.classList.remove("np-menu-floating-cart--bump");
      void buttonRef.current.offsetWidth;
      buttonRef.current.classList.add("np-menu-floating-cart--bump");
    }
    prevCount.current = totalItems;
  }, [totalItems]);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`np-menu-floating-cart ${isOpen ? "np-menu-floating-cart--open" : ""} ${
        totalItems > 0 ? "np-menu-floating-cart--has-items" : ""
      }`}
      onClick={toggleCart}
      aria-label={`Shopping cart, ${totalItems} items`}
      aria-expanded={isOpen}
    >
      <span className="np-menu-floating-cart__track" aria-hidden>
        <span className="np-menu-floating-cart__cart-wrap">
          <CartIcon />
        </span>
      </span>
      {totalItems > 0 && (
        <span className="np-menu-floating-cart__badge">{totalItems}</span>
      )}
    </button>
  );
}
