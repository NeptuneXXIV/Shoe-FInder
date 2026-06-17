import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import { motion, AnimatePresence } from "framer-motion";
import { t } from "../utils/translations";

export default function AdminDashboard() {
  const {
    adminOpen,
    setAdminOpen,
    orders,
    cart,
    shoesCatalog,
    addCustomShoe,
    lang,
  } = useShop();

  const [activeTab, setActiveTab] = useState("orders"); // 'orders' | 'add'
  const [form, setForm] = useState({
    title: "",
    brand: "",
    price: "",
    colorName: "red",
    colorHex: "#e23636",
    imageTemplate: "/shoes/shoe-000.png",
  });
  const [successMsg, setSuccessMsg] = useState("");

  if (!adminOpen) return null;

  // Available image templates
  const imageTemplates = [
    "/shoes/shoe-000.png",
    "/shoes/shoe-002.png",
    "/shoes/shoe-003.png",
    "/shoes/shoe-005.png",
    "/shoes/shoe-009.png",
    "/shoes/shoe-012.png",
    "/shoes/shoe-022.png",
    "/shoes/shoe-030.png",
    "/shoes/shoe-040.png",
    "/shoes/shoe-050.png",
    "/shoes/shoe-060.png",
    "/shoes/shoe-070.png",
  ];

  // Stats calculations
  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = orders.length;
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const catalogCount = shoesCatalog.length;

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.brand || !form.price) {
      alert("Please fill in model, brand, and price.");
      return;
    }

    const formattedPrice = form.price.startsWith("$") ? form.price : "$" + form.price;

    const newShoe = {
      title: form.title,
      brand: form.brand,
      price: formattedPrice,
      primary_color: form.colorName,
      primary_color_hex: form.colorHex,
      image_url: form.imageTemplate,
      product_url: `https://www.custom-pair.com/sneakers/${form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
    };

    addCustomShoe(newShoe);
    setSuccessMsg("Shoe added dynamically to 3D grid!");
    
    // Reset form
    setForm({
      title: "",
      brand: "",
      price: "",
      colorName: "red",
      colorHex: "#e23636",
      imageTemplate: "/shoes/shoe-000.png",
    });

    setTimeout(() => {
      setSuccessMsg("");
    }, 3000);
  };

  return (
    <AnimatePresence>
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.4)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2000,
          padding: "20px",
          pointerEvents: "auto",
        }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          style={{
            width: "100%",
            maxWidth: "760px",
            height: "85vh",
            background: "linear-gradient(135deg, rgba(var(--background-rgb), 0.9) 0%, rgba(var(--background-rgb), 0.8) 100%)",
            border: "1px solid rgba(var(--foreground-rgb), 0.08)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
            borderRadius: "28px",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            color: "var(--foreground)",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "24px 32px 16px 32px",
              borderBottom: "1px solid rgba(var(--foreground-rgb), 0.06)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h2 style={{ fontSize: "18px", fontWeight: "800", letterSpacing: "-0.02em" }}>
              {t("adminDashboardTitle", lang)}
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {/* Lock Panel Button */}
              <button
                onClick={() => {
                  localStorage.removeItem("shoe-finder-admin-unlocked");
                  window.location.href = window.location.origin; // Redirects and locks
                }}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  padding: "4px",
                  color: "#ff3b5c",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "11px",
                  fontWeight: "700",
                }}
                title="Lock Dashboard"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                Lock Panel
              </button>
              <button
                onClick={() => setAdminOpen(false)}
                style={{
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  padding: "4px",
                  color: "var(--foreground)",
                  opacity: 0.7,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "12px",
              padding: "20px 32px",
              background: "rgba(var(--foreground-rgb), 0.02)",
              borderBottom: "1px solid rgba(var(--foreground-rgb), 0.06)",
            }}
          >
            <StatsCard label={t("adminSales", lang)} value={`$${totalSales}`} />
            <StatsCard label={t("adminOrders", lang)} value={totalOrders} />
            <StatsCard label={t("adminActiveCart", lang)} value={cartItemCount} />
            <StatsCard label={t("adminCatalogCount", lang)} value={catalogCount} />
          </div>

          {/* Nav Tabs */}
          <div
            style={{
              display: "flex",
              gap: "24px",
              padding: "0 32px",
              borderBottom: "1px solid rgba(var(--foreground-rgb), 0.06)",
              height: "48px",
              alignItems: "center",
            }}
          >
            <button
              onClick={() => setActiveTab("orders")}
              style={{
                border: "none",
                background: "transparent",
                fontSize: "13px",
                fontWeight: "700",
                color: activeTab === "orders" ? "var(--foreground)" : "#888",
                cursor: "pointer",
                height: "100%",
                borderBottom: activeTab === "orders" ? "2px solid var(--foreground)" : "none",
                outline: "none",
              }}
            >
              {t("adminOrderListHeader", lang)}
            </button>
            <button
              onClick={() => setActiveTab("add")}
              style={{
                border: "none",
                background: "transparent",
                fontSize: "13px",
                fontWeight: "700",
                color: activeTab === "add" ? "var(--foreground)" : "#888",
                cursor: "pointer",
                height: "100%",
                borderBottom: activeTab === "add" ? "2px solid var(--foreground)" : "none",
                outline: "none",
              }}
            >
              {t("adminAddShoeHeader", lang)}
            </button>
          </div>

          {/* Content Body */}
          <div style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
            {/* Orders Tab */}
            {activeTab === "orders" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {orders.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#888", fontSize: "13px", marginTop: "40px" }}>
                    No orders have been placed yet.
                  </p>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.orderNumber}
                      style={{
                        background: "rgba(var(--foreground-rgb), 0.02)",
                        border: "1px solid rgba(var(--foreground-rgb), 0.05)",
                        borderRadius: "16px",
                        padding: "16px",
                        fontSize: "12px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontWeight: "700" }}>
                        <span>Order #{order.orderNumber}</span>
                        <span>{order.date}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 2fr 1fr", gap: "20px" }}>
                        <div>
                          <p style={{ margin: "0 0 4px 0", fontWeight: "700" }}>Customer</p>
                          <p style={{ margin: 0 }}>{order.shippingDetails.name}</p>
                          <p style={{ margin: 0, opacity: 0.7 }}>{order.shippingDetails.email}</p>
                        </div>
                        <div>
                          <p style={{ margin: "0 0 4px 0", fontWeight: "700" }}>Items</p>
                          {order.items.map((item, index) => (
                            <p key={index} style={{ margin: 0 }}>
                              {item.title} (EU {item.size}) x{item.quantity}
                            </p>
                          ))}
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <p style={{ margin: "0 0 4px 0", fontWeight: "700" }}>Total</p>
                          <p style={{ margin: 0, fontSize: "14px", fontWeight: "800" }}>${order.total}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Add Custom Shoe Tab */}
            {activeTab === "add" && (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "560px" }}>
                {successMsg && (
                  <div style={{ background: "rgba(16, 185, 129, 0.1)", color: "#10b981", border: "1px solid rgba(16, 185, 129, 0.2)", padding: "12px", borderRadius: "12px", fontSize: "13px", fontWeight: "700" }}>
                    {successMsg}
                  </div>
                )}
                
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <FormInput label={t("adminInputTitle", lang)} name="title" placeholder="Dunk Low 'Lemon'" value={form.title} onChange={handleInputChange} />
                  <FormInput label={t("adminInputBrand", lang)} name="brand" placeholder="Nike" value={form.brand} onChange={handleInputChange} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.2fr", gap: "16px" }}>
                  <FormInput label={t("adminInputPrice", lang)} name="price" placeholder="130" value={form.price} onChange={handleInputChange} />
                  <FormInput label={t("adminInputColorName", lang)} name="colorName" placeholder="yellow" value={form.colorName} onChange={handleInputChange} />
                  <FormInput label={t("adminInputColorHex", lang)} name="colorHex" placeholder="#f59e0b" value={form.colorHex} onChange={handleInputChange} />
                </div>

                {/* Visual Image Template Selector */}
                <div>
                  <label style={{ fontSize: "11px", fontWeight: "700", color: "#888", textTransform: "uppercase", display: "block", marginBottom: "8px" }}>
                    {t("adminInputImage", lang)}
                  </label>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(6, 1fr)",
                      gap: "8px",
                      background: "rgba(var(--foreground-rgb), 0.02)",
                      padding: "12px",
                      borderRadius: "16px",
                      border: "1px solid rgba(var(--foreground-rgb), 0.05)",
                    }}
                  >
                    {imageTemplates.map((img) => {
                      const isSelected = form.imageTemplate === img;
                      return (
                        <div
                          key={img}
                          onClick={() => setForm({ ...form, imageTemplate: img })}
                          style={{
                            height: "60px",
                            borderRadius: "8px",
                            background: isSelected ? "var(--foreground)" : "rgba(var(--background-rgb), 0.6)",
                            border: isSelected ? "2px solid var(--foreground)" : "1px solid rgba(var(--foreground-rgb), 0.08)",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "4px",
                            transition: "background 0.2s",
                          }}
                        >
                          <img
                            src={img}
                            alt="Template"
                            style={{
                              maxHeight: "100%",
                              maxWidth: "100%",
                              objectFit: "contain",
                              filter: isSelected ? "invert(1) drop-shadow(0 2px 4px rgba(255,255,255,0.2))" : "drop-shadow(0 2px 4px rgba(0,0,0,0.05))",
                            }}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  style={{
                    height: "46px",
                    borderRadius: "23px",
                    background: "var(--foreground)",
                    color: "var(--background)",
                    border: "none",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                    boxShadow: "0 6px 16px rgba(var(--foreground-rgb), 0.1)",
                    marginTop: "10px",
                  }}
                >
                  {t("adminAddBtn", lang)}
                </motion.button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function StatsCard({ label, value }) {
  return (
    <div
      style={{
        background: "rgba(var(--background-rgb), 0.5)",
        border: "1px solid rgba(var(--foreground-rgb), 0.05)",
        borderRadius: "16px",
        padding: "12px 16px",
      }}
    >
      <span style={{ fontSize: "10px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", color: "#888", display: "block", marginBottom: "4px" }}>
        {label}
      </span>
      <span style={{ fontSize: "16px", fontWeight: "800", color: "var(--foreground)" }}>
        {value}
      </span>
    </div>
  );
}

function FormInput({ label, name, placeholder, value, onChange, type = "text" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
      <label style={{ fontSize: "11px", fontWeight: "700", color: "#888", textTransform: "uppercase" }}>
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
        }}
        className="form-field"
      />
    </div>
  );
}
