"use client";

import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { siteConfig } from "@/lib/landing-data";

export function MenuCartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();

  const whatsappMessage = encodeURIComponent(
    `Hi Nepali Khana! I'd like to order:\n${items
      .map((i) => `- ${i.name} x${i.quantity} (AED ${i.price * i.quantity})`)
      .join("\n")}\n\nTotal: AED ${totalPrice}`,
  );

  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="np-menu-cart__backdrop"
          aria-label="Close cart"
          onClick={closeCart}
        />
      )}

      <aside
        className={`np-menu-cart__panel ${isOpen ? "np-menu-cart__panel--open" : ""}`}
        aria-hidden={!isOpen}
        aria-label="Shopping cart"
      >
        <div className="np-menu-cart__header">
          <div className="np-menu-cart__header-main">
            <span className="np-menu-cart__eyebrow">Your order</span>
            <div className="np-menu-cart__header-title">
              <ShoppingBag className="np-menu-cart__header-icon" aria-hidden />
              <span>Cart</span>
              {totalItems > 0 && (
                <span className="np-menu-cart__count">{totalItems}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            className="np-menu-cart__close"
            onClick={closeCart}
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="np-menu-cart__body">
          {items.length === 0 ? (
            <div className="np-menu-cart__empty">
              <div className="np-menu-cart__empty-icon">
                <ShoppingBag className="h-8 w-8" aria-hidden />
              </div>
              <p className="np-menu-cart__empty-title">Your cart is empty</p>
              <span>Add dishes from the menu to start your order</span>
            </div>
          ) : (
            <ul className="np-menu-cart__list">
              {items.map((item) => (
                <li key={item.id} className="np-menu-cart__item">
                  <div className="np-menu-cart__item-image">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                        sizes="72px"
                      />
                    ) : (
                      <div className="np-menu-cart__item-placeholder" />
                    )}
                  </div>
                  <div className="np-menu-cart__item-info">
                    <div className="np-menu-cart__item-top">
                      <p className="np-menu-cart__item-name">{item.name}</p>
                      <button
                        type="button"
                        className="np-menu-cart__remove"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="np-menu-cart__item-unit">AED {item.price} each</p>
                    <div className="np-menu-cart__item-bottom">
                      <div className="np-menu-cart__qty">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="np-menu-cart__item-price">
                        AED {item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="np-menu-cart__footer">
            <div className="np-menu-cart__summary">
              <div className="np-menu-cart__summary-row">
                <span>Items ({totalItems})</span>
                <span>AED {totalPrice}</span>
              </div>
              <div className="np-menu-cart__total">
                <span>Total</span>
                <strong>AED {totalPrice}</strong>
              </div>
            </div>
            <a
              href={`https://wa.me/${siteConfig.whatsapp}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="np-menu-cart__checkout"
            >
              Proceed to Checkout
            </a>
            <button
              type="button"
              className="np-menu-cart__clear"
              onClick={clearCart}
            >
              Clear cart
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
