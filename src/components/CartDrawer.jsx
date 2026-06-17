import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import { motion, AnimatePresence } from "framer-motion";
import { t } from "../utils/translations";

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    checkoutStep,
    setCheckoutStep,
    completeCheckout,
    lastOrder,
    lang,
  } = useShop();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zip: "",
    cardNum: "",
    cardExp: "",
    cardCvv: "",
  });
  const [errorMsg, setErrorMsg] = useState("");

  if (!cartOpen) return null;

  const total = cart.reduce(
    (sum, item) =>
      sum + parseInt(item.price?.replace(/[$,]/g, "") || "0") * item.quantity,
    0
  );

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg("");
  };

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    const { name, email, address, city, zip, cardNum, cardExp, cardCvv } = formData;
    if (!name || !email || !address || !city || !zip || !cardNum || !cardExp || !cardCvv) {
      setErrorMsg(t("validationFillAll", lang));
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg(t("validationEmail", lang));
      return;
    }
    completeCheckout(formData);
    setFormData({
      name: "",
      email: "",
      address: "",
      city: "",
      zip: "",
      cardNum: "",
      cardExp: "",
      cardCvv: "",
    });
  };

  const handleClose = () => {
    setCartOpen(false);
    if (checkoutStep === "success") {
      setCheckoutStep("cart");
    }
  };

  const getColorNameTranslation = (color) => {
    if (!color) return "";
    const normalized = color.toLowerCase();
    if (normalized.includes("gray")) return t("colorGray", lang);
    const key = "color" + normalized.charAt(0).toUpperCase() + normalized.slice(1);
    return t(key, lang);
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
          zIndex: 1001,
          display: "flex",
          flexDirection: "column",
          padding: "32px",
          overflowY: "auto",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "28px",
          }}
        >
          <span
            style={{
              fontSize: "14px",
              fontWeight: "700",
              letterSpacing: "0.1em",
              color: "var(--foreground)",
              textTransform: "uppercase",
            }}
          >
            {checkoutStep === "cart" && t("yourBag", lang)}
            {checkoutStep === "checkout" && t("checkoutTitle", lang)}
            {checkoutStep === "success" && t("orderCompleteTitle", lang)}
          </span>
          <motion.button
            onClick={handleClose}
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
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </motion.button>
        </div>

        {/* --- STEP 1: CART VIEW --- */}
        {checkoutStep === "cart" && (
          <>
            {cart.length === 0 ? (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "16px",
                }}
              >
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: "var(--foreground)", opacity: 0.5 }}>
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                <p style={{ fontSize: "14px", color: "var(--foreground)", opacity: 0.7, fontWeight: "600" }}>
                  {t("emptyCart", lang)}
                </p>
                <motion.button
                  onClick={handleClose}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    padding: "10px 24px",
                    borderRadius: "20px",
                    background: "var(--foreground)",
                    color: "var(--background)",
                    border: "none",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                  }}
                >
                  {t("startBrowsing", lang)}
                </motion.button>
              </div>
            ) : (
              <>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "16px" }}>
                  {cart.map((item) => (
                    <div
                      key={`${item.title}-${item.size}-${item.color}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "16px",
                        background: "rgba(var(--foreground-rgb), 0.03)",
                        padding: "16px",
                        borderRadius: "16px",
                        border: "1px solid rgba(var(--foreground-rgb), 0.05)",
                      }}
                    >
                      <div
                        style={{
                          width: "70px",
                          height: "70px",
                          borderRadius: "12px",
                          background: "rgba(var(--background-rgb), 0.6)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          padding: "6px",
                          border: "1px solid rgba(var(--foreground-rgb), 0.03)",
                        }}
                      >
                        <img
                          src={item.image_url}
                          alt={item.title}
                          style={{
                            maxWidth: "100%",
                            maxHeight: "100%",
                            objectFit: "contain",
                            transform: "rotate(-5deg)",
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4
                          style={{
                            fontSize: "13px",
                            fontWeight: "700",
                            color: "var(--foreground)",
                            marginBottom: "4px",
                            lineHeight: "1.3",
                          }}
                        >
                          {item.title}
                        </h4>
                        <div style={{ display: "flex", gap: "12px", fontSize: "11px", color: "var(--foreground)", opacity: 0.6, marginBottom: "8px" }}>
                          <span>Size: EU {item.size}</span>
                          <span style={{ textTransform: "capitalize" }}>Color: {getColorNameTranslation(item.color)}</span>
                        </div>
                        {/* Qty Controls */}
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              border: "1px solid rgba(var(--foreground-rgb), 0.08)",
                              borderRadius: "8px",
                              background: "rgba(var(--background-rgb), 0.5)",
                              height: "26px",
                            }}
                          >
                            <button
                              onClick={() => updateCartQty(item.title, item.size, item.color, -1)}
                              style={{
                                width: "24px",
                                border: "none",
                                background: "transparent",
                                cursor: "pointer",
                                fontSize: "14px",
                                fontWeight: "600",
                                color: "var(--foreground)",
                              }}
                            >
                              -
                            </button>
                            <span style={{ fontSize: "12px", fontWeight: "700", padding: "0 4px", color: "var(--foreground)" }}>
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartQty(item.title, item.size, item.color, 1)}
                              style={{
                                width: "24px",
                                border: "none",
                                background: "transparent",
                                cursor: "pointer",
                                fontSize: "14px",
                                fontWeight: "600",
                                color: "var(--foreground)",
                              }}
                            >
                              +
                            </button>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.title, item.size, item.color)}
                            style={{
                              border: "none",
                              background: "transparent",
                              color: "var(--foreground)",
                              opacity: 0.6,
                              fontSize: "11px",
                              fontWeight: "700",
                              cursor: "pointer",
                              textDecoration: "underline",
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <span style={{ fontSize: "14px", fontWeight: "700", color: "var(--foreground)" }}>
                        {item.price}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Subtotal & Checkout Button */}
                <div
                  style={{
                    borderTop: "1px solid rgba(var(--foreground-rgb), 0.08)",
                    paddingTop: "20px",
                    marginTop: "20px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "20px",
                    }}
                  >
                    <span style={{ fontSize: "14px", fontWeight: "600", color: "var(--foreground)", opacity: 0.7 }}>
                      {t("subtotal", lang)}
                    </span>
                    <span style={{ fontSize: "20px", fontWeight: "700", color: "var(--foreground)" }}>
                      ${total}
                    </span>
                  </div>
                  <motion.button
                    onClick={() => setCheckoutStep("checkout")}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    style={{
                      width: "100%",
                      height: "50px",
                      borderRadius: "25px",
                      background: "var(--foreground)",
                      color: "var(--background)",
                      border: "none",
                      fontSize: "14px",
                      fontWeight: "700",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      boxShadow: "0 10px 24px rgba(var(--foreground-rgb), 0.1)",
                    }}
                  >
                    {t("proceedCheckout", lang)}
                  </motion.button>
                </div>
              </>
            )}
          </>
        )}

        {/* --- STEP 2: CHECKOUT VIEW --- */}
        {checkoutStep === "checkout" && (
          <form
            onSubmit={handleCheckoutSubmit}
            style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}
          >
            <button
              type="button"
              onClick={() => setCheckoutStep("cart")}
              style={{
                alignSelf: "flex-start",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                padding: 0,
                color: "var(--foreground)",
                opacity: 0.7,
                fontSize: "12px",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "8px",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              {t("backToBag", lang)}
            </button>

            {errorMsg && (
              <div
                style={{
                  background: "rgba(255, 59, 92, 0.1)",
                  border: "1px solid rgba(255, 59, 92, 0.2)",
                  color: "#ff3b5c",
                  fontSize: "12px",
                  fontWeight: "700",
                  padding: "12px",
                  borderRadius: "12px",
                }}
              >
                {errorMsg}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h4 style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em", color: "#888", marginBottom: "4px" }}>
                {t("shippingDetailsHeader", lang)}
              </h4>
              <FormInput
                label={t("fullNameLabel", lang)}
                name="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleInputChange}
              />
              <FormInput
                label={t("emailLabel", lang)}
                name="email"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleInputChange}
              />
              <FormInput
                label={t("addressLabel", lang)}
                name="address"
                placeholder="123 Sneaker St"
                value={formData.address}
                onChange={handleInputChange}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "10px" }}>
                <FormInput
                  label={t("cityLabel", lang)}
                  name="city"
                  placeholder="Paris"
                  value={formData.city}
                  onChange={handleInputChange}
                />
                <FormInput
                  label={t("zipLabel", lang)}
                  name="zip"
                  placeholder="75001"
                  value={formData.zip}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "8px" }}>
              <h4 style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em", color: "#888", marginBottom: "4px" }}>
                {t("paymentMethodHeader", lang)}
              </h4>
              <FormInput
                label={t("cardNumberLabel", lang)}
                name="cardNum"
                placeholder="0000 0000 0000 0000"
                value={formData.cardNum}
                onChange={handleInputChange}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "10px" }}>
                <FormInput
                  label={t("expirationLabel", lang)}
                  name="cardExp"
                  placeholder="MM/YY"
                  value={formData.cardExp}
                  onChange={handleInputChange}
                />
                <FormInput
                  label={t("cvvLabel", lang)}
                  name="cardCvv"
                  placeholder="123"
                  value={formData.cardCvv}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div style={{ marginTop: "auto", paddingTop: "20px" }}>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                style={{
                  width: "100%",
                  height: "50px",
                  borderRadius: "25px",
                  background: "var(--foreground)",
                  color: "var(--background)",
                  border: "none",
                  fontSize: "14px",
                  fontWeight: "700",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  boxShadow: "0 10px 24px rgba(var(--foreground-rgb), 0.1)",
                }}
              >
                {t("placeOrderBtn", lang)} (${total})
              </motion.button>
            </div>
          </form>
        )}

        {/* --- STEP 3: SUCCESS VIEW --- */}
        {checkoutStep === "success" && lastOrder && (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              gap: "24px",
            }}
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              style={{
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                background: "rgba(16, 185, 129, 0.1)",
                border: "2px solid rgba(16, 185, 129, 0.4)",
                color: "#10b981",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </motion.div>

            <div>
              <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--foreground)", marginBottom: "8px" }}>
                {t("thankYouTitle", lang)}
              </h2>
              <p style={{ fontSize: "13px", color: "var(--foreground)", opacity: 0.7, lineHeight: "1.5" }}>
                {t("orderReceivedDesc", lang)}
              </p>
            </div>

            <div
              style={{
                width: "100%",
                background: "rgba(var(--foreground-rgb), 0.02)",
                border: "1px solid rgba(var(--foreground-rgb), 0.06)",
                borderRadius: "20px",
                padding: "20px",
                textAlign: "left",
                fontSize: "12px",
                color: "var(--foreground)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.01)",
              }}
            >
              <div style={{ display: "flex", justifycontent: "space-between", justifyContent: "space-between", marginBottom: "8px", fontWeight: "700" }}>
                <span>{t("orderReferenceLabel", lang)}</span>
                <span>{lastOrder.orderNumber}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <span>{t("shipToLabel", lang)}</span>
                <span style={{ textAlign: "right" }}>{lastOrder.shippingDetails.name}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <span>{t("dateLabel", lang)}</span>
                <span>{lastOrder.date}</span>
              </div>
              <div style={{ height: "1px", background: "rgba(var(--foreground-rgb), 0.08)", margin: "12px 0" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
                {lastOrder.items.map((item) => (
                  <div key={`${item.title}-${item.size}`} style={{ display: "flex", justifyContent: "space-between", fontSize: "11px" }}>
                    <span style={{ opacity: 0.8 }}>
                      {item.title} (x{item.quantity}) - Size {item.size}
                    </span>
                    <span>{item.price}</span>
                  </div>
                ))}
              </div>
              <div style={{ height: "1px", background: "rgba(var(--foreground-rgb), 0.08)", margin: "12px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "800", fontSize: "14px" }}>
                <span>{t("totalPaidLabel", lang)}</span>
                <span>${lastOrder.total}</span>
              </div>
            </div>

            <motion.button
              onClick={handleClose}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                width: "100%",
                height: "44px",
                borderRadius: "22px",
                background: "var(--foreground)",
                color: "var(--background)",
                border: "none",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
                boxShadow: "0 6px 16px rgba(var(--foreground-rgb), 0.15)",
              }}
            >
              {t("continueShoppingBtn", lang)}
            </motion.button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function FormInput({ label, name, placeholder, value, onChange, type = "text" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={{ fontSize: "11px", fontWeight: "700", color: "var(--foreground)", opacity: 0.8 }}>
        {label}
      </label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          height: "38px",
          borderRadius: "10px",
          border: "1px solid rgba(var(--foreground-rgb), 0.08)",
          background: "rgba(var(--background-rgb), 0.4)",
          padding: "0 12px",
          fontSize: "12px",
          fontWeight: "600",
          color: "var(--foreground)",
          outline: "none",
          transition: "border-color 0.2s, background-color 0.2s",
        }}
        className="form-field"
      />
    </div>
  );
}
