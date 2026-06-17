import React, { useState, useEffect } from "react";
import { useShop } from "../context/ShopContext";
import { motion, AnimatePresence } from "framer-motion";
import { t } from "../utils/translations";

export default function ProductDetailPanel() {
  const { activeShoe, setActiveShoe, addToCart, toggleWishlist, isWishlisted, lang } = useShop();
  const [selectedSize, setSelectedSize] = useState(null);

  // Reset selected size when shoe changes
  useEffect(() => {
    setSelectedSize(null);
  }, [activeShoe]);

  if (!activeShoe) return null;

  // European sizing range
  const sizes = ["39", "40", "41", "42", "43", "44", "45", "46"];
  const isFav = isWishlisted(activeShoe);

  // Dynamic translated descriptions
  const getDescription = (title) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("jordan")) {
      return t("descJordan", lang);
    }
    if (lowerTitle.includes("dunk")) {
      return t("descDunk", lang);
    }
    if (lowerTitle.includes("990") || lowerTitle.includes("balance")) {
      return t("descNB", lang);
    }
    return t("descDefault", lang);
  };

  const getColorNameTranslation = (color) => {
    if (!color) return "";
    const normalized = color.toLowerCase();
    if (normalized.includes("gray")) return t("colorGray", lang);
    const key = "color" + normalized.charAt(0).toUpperCase() + normalized.slice(1);
    return t(key, lang);
  };

  const handleAddToCart = () => {
    if (!selectedSize) return;
    addToCart(activeShoe, selectedSize, activeShoe.primary_color || "default");
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: "100%", opacity: 0.8 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0.8 }}
        transition={{ type: "spring", stiffness: 350, damping: 30 }}
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          width: "100%",
          maxWidth: "440px",
          height: "100vh",
          background: "linear-gradient(135deg, rgba(var(--background-rgb), 0.85) 0%, rgba(var(--background-rgb), 0.75) 100%)",
          backdropFilter: "blur(40px) saturate(190%)",
          WebkitBackdropFilter: "blur(40px) saturate(190%)",
          borderLeft: "1px solid rgba(var(--foreground-rgb), 0.08)",
          boxShadow: "-10px 0 40px rgba(0, 0, 0, 0.08)",
          zIndex: 1000,
          display: "flex",
          flexDirection: "column",
          padding: "32px",
          overflowY: "auto",
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
          }}
        >
          <span
            style={{
              fontSize: "12px",
              fontWeight: "700",
              letterSpacing: "0.15em",
              color: "#888",
              textTransform: "uppercase",
            }}
          >
            {activeShoe.brand}
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            {/* Wishlist toggle */}
            <motion.button
              onClick={() => toggleWishlist(activeShoe)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                border: "1px solid rgba(var(--foreground-rgb), 0.08)",
                background: "rgba(var(--background-rgb), 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                outline: "none",
                color: "var(--foreground)",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={isFav ? "#ff3b5c" : "none"}
                stroke={isFav ? "#ff3b5c" : "currentColor"}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </motion.button>
            {/* Close drawer */}
            <motion.button
              onClick={() => setActiveShoe(null)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                border: "1px solid rgba(var(--foreground-rgb), 0.08)",
                background: "rgba(var(--background-rgb), 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                outline: "none",
                color: "var(--foreground)",
              }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </motion.button>
          </div>
        </div>

        {/* Product Image Showcase */}
        <div
          style={{
            width: "100%",
            height: "240px",
            background: "rgba(var(--foreground-rgb), 0.02)",
            border: "1px solid rgba(var(--foreground-rgb), 0.04)",
            borderRadius: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            marginBottom: "24px",
            position: "relative",
            overflow: "hidden",
            boxShadow: "inset 0 4px 20px rgba(0, 0, 0, 0.01), 0 8px 30px rgba(0,0,0,0.01)",
          }}
        >
          {/* Subtle accent color blur in background */}
          <div
            style={{
              position: "absolute",
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              background: activeShoe.primary_color_hex || "#ccc",
              filter: "blur(50px)",
              opacity: 0.15,
              zIndex: 0,
            }}
          />
          <img
            src={activeShoe.image_url}
            alt={activeShoe.title}
            style={{
              maxHeight: "100%",
              maxWidth: "100%",
              objectFit: "contain",
              transform: "rotate(-10deg) scale(1.1)",
              filter: "drop-shadow(0 15px 25px rgba(0,0,0,0.12))",
              zIndex: 1,
            }}
          />
        </div>

        {/* Title & Price */}
        <div style={{ marginBottom: "20px" }}>
          <h2
            style={{
              fontSize: "22px",
              fontWeight: "800",
              lineHeight: "1.25",
              color: "var(--foreground)",
              marginBottom: "8px",
            }}
          >
            {activeShoe.title}
          </h2>
          <span
            style={{
              fontSize: "20px",
              fontWeight: "700",
              color: "var(--foreground)",
            }}
          >
            {activeShoe.price || "Contact for Price"}
          </span>
        </div>

        {/* Description */}
        <p
          style={{
            fontSize: "13px",
            color: "var(--foreground)",
            opacity: 0.7,
            lineHeight: "1.6",
            marginBottom: "24px",
            fontWeight: "400",
          }}
        >
          {getDescription(activeShoe.title)}
        </p>

        {/* Colorway Indicator */}
        <div style={{ marginBottom: "24px" }}>
          <h4
            style={{
              fontSize: "11px",
              fontWeight: "700",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              color: "#888",
              marginBottom: "10px",
            }}
          >
            {t("selectedColorway", lang)}
          </h4>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{
                width: "20px",
                height: "20px",
                borderRadius: "50%",
                background: activeShoe.primary_color_hex || "#bbb",
                border: "2px solid var(--background)",
                boxShadow: "0 0 0 2px var(--foreground), 0 2px 6px rgba(0,0,0,0.15)",
              }}
            />
            <span
              style={{
                fontSize: "12px",
                fontWeight: "700",
                color: "var(--foreground)",
                textTransform: "capitalize",
              }}
            >
              {getColorNameTranslation(activeShoe.primary_color)}
            </span>
          </div>
        </div>

        {/* Size Grid */}
        <div style={{ marginBottom: "28px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
            }}
          >
            <h4
              style={{
                fontSize: "11px",
                fontWeight: "700",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#888",
              }}
            >
              {t("selectSize", lang)}
            </h4>
            <span style={{ fontSize: "11px", color: "var(--foreground)", opacity: 0.8, cursor: "pointer", textDecoration: "underline" }}>
              {t("sizeGuide", lang)}
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "8px",
            }}
          >
            {sizes.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <motion.button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    height: "40px",
                    borderRadius: "10px",
                    border: isSelected ? "1px solid var(--foreground)" : "1px solid rgba(var(--foreground-rgb), 0.08)",
                    background: isSelected ? "var(--foreground)" : "rgba(var(--background-rgb), 0.4)",
                    color: isSelected ? "var(--background)" : "var(--foreground)",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                    outline: "none",
                    transition: "border-color 0.2s, background-color 0.2s, color 0.2s",
                  }}
                >
                  {size}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Add to Cart Actions */}
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "12px" }}>
          <motion.button
            onClick={handleAddToCart}
            disabled={!selectedSize}
            whileHover={selectedSize ? { scale: 1.01 } : {}}
            whileTap={selectedSize ? { scale: 0.99 } : {}}
            style={{
              width: "100%",
              height: "50px",
              borderRadius: "25px",
              border: "none",
              background: selectedSize ? "var(--foreground)" : "rgba(var(--foreground-rgb), 0.15)",
              color: selectedSize ? "var(--background)" : "rgba(var(--foreground-rgb), 0.4)",
              fontSize: "14px",
              fontWeight: "700",
              cursor: selectedSize ? "pointer" : "not-allowed",
              outline: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              boxShadow: selectedSize ? "0 10px 24px rgba(var(--foreground-rgb), 0.1)" : "none",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {selectedSize ? t("addToCart", lang) : t("chooseSizeFirst", lang)}
          </motion.button>
        </div>

        {/* FAQ Accordions */}
        <div style={{ marginTop: "32px", borderTop: "1px solid rgba(var(--foreground-rgb), 0.08)", paddingTop: "20px" }}>
          <AccordionItem title={t("shippingReturns", lang)}>
            {t("shippingReturnsDesc", lang)}
          </AccordionItem>
          <AccordionItem title={t("authenticityTitle", lang)}>
            {t("authenticityDesc", lang)}
          </AccordionItem>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function AccordionItem({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ marginBottom: "12px" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          border: "none",
          background: "transparent",
          padding: "4px 0",
          fontSize: "12px",
          fontWeight: "700",
          color: "var(--foreground)",
          cursor: "pointer",
          outline: "none",
        }}
      >
        <span>{title}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <p
              style={{
                fontSize: "12px",
                color: "var(--foreground)",
                opacity: 0.7,
                lineHeight: "1.5",
                padding: "8px 0 4px 0",
                margin: 0,
              }}
            >
              {children}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
