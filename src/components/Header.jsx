import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import { motion } from "framer-motion";
import { t } from "../utils/translations";

export default function Header() {
  const {
    searchQuery,
    setSearchQuery,
    wishlistMode,
    setWishlistMode,
    cart,
    setCartOpen,
    wishlist,
    lang,
    changeLang,
    theme,
    changeTheme,
    setAdminOpen,
  } = useShop();

  const [searchFocused, setSearchFocused] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  React.useEffect(() => {
    const hasAdminParam = window.location.search.includes("admin=true");
    const unlocked = localStorage.getItem("shoe-finder-admin-unlocked") === "true" || hasAdminParam;
    if (hasAdminParam) {
      localStorage.setItem("shoe-finder-admin-unlocked", "true");
    }
    setIsAdminUnlocked(unlocked);
  }, []);

  const handleLogoClick = () => {
    setLogoClicks((prev) => {
      const next = prev + 1;
      if (next >= 5) {
        const password = prompt("Enter Admin Passcode:");
        if (password === "admin2026") {
          localStorage.setItem("shoe-finder-admin-unlocked", "true");
          setIsAdminUnlocked(true);
          alert("Admin Panel Unlocked!");
        } else {
          alert("Incorrect Passcode.");
        }
        return 0;
      }
      return next;
    });
  };

  const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

  const cycleTheme = () => {
    if (theme === "light") changeTheme("dark");
    else if (theme === "dark") changeTheme("system");
    else changeTheme("light");
  };

  const getThemeIcon = () => {
    if (theme === "light") {
      // Sun
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
      );
    } else if (theme === "dark") {
      // Moon
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
      );
    } else {
      // Monitor (System)
      return (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
          <line x1="8" y1="21" x2="16" y2="21"></line>
          <line x1="12" y1="17" x2="12" y2="21"></line>
        </svg>
      );
    }
  };

  return (
    <header
      className="site-header"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        padding: "20px 32px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      {/* Left Side: Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          pointerEvents: "auto",
        }}
      >
        <div
          onClick={handleLogoClick}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0px",
            cursor: "pointer",
          }}
          title="Unlock Admin Panel"
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span
              style={{
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontSize: "14px",
                fontWeight: "800",
                letterSpacing: "0.12em",
                color: "var(--foreground)",
                textTransform: "uppercase",
              }}
            >
              {t("logoFirstPart", lang)}
            </span>
            <span
              style={{
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                fontSize: "14px",
                fontWeight: "300",
                letterSpacing: "0.12em",
                color: "var(--foreground)",
                textTransform: "uppercase",
              }}
            >
              {t("logoSecondPart", lang)}
            </span>
          </div>
          <span
            style={{
              fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
              fontSize: "8px",
              fontWeight: "400",
              letterSpacing: "0.2em",
              color: "#999",
              textTransform: "uppercase",
              marginTop: "-1px",
            }}
          >
            Est. 2026
          </span>
        </div>
      </div>

      {/* Center Navigation Links (Hidden on small viewports) */}
      <div
        className="header-links"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "24px",
          pointerEvents: "auto",
        }}
      >
        <span
          onClick={() => {
            setWishlistMode(false);
            setSearchQuery("");
          }}
          style={{
            fontSize: "11px",
            fontWeight: "700",
            letterSpacing: "0.1em",
            cursor: "pointer",
            color: "var(--foreground)",
            opacity: 0.6,
            transition: "opacity 0.2s",
          }}
          className="nav-link"
        >
          {t("navBrowse", lang)}
        </span>
        <span
          onClick={() => {
            setWishlistMode(true);
          }}
          style={{
            fontSize: "11px",
            fontWeight: "700",
            letterSpacing: "0.1em",
            cursor: "pointer",
            color: "var(--foreground)",
            opacity: 0.6,
            transition: "opacity 0.2s",
          }}
          className="nav-link"
        >
          {t("navCollect", lang)}
        </span>
        {isAdminUnlocked && (
          <span
            onClick={() => setAdminOpen(true)}
            style={{
              fontSize: "11px",
              fontWeight: "700",
              letterSpacing: "0.1em",
              cursor: "pointer",
              color: "var(--foreground)",
              opacity: 0.6,
              transition: "opacity 0.2s",
            }}
            className="nav-link"
          >
            {t("navAdmin", lang)}
          </span>
        )}
      </div>

      {/* Right Side: Search, Lang, Theme, Wishlist, Cart */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          pointerEvents: "auto",
        }}
      >
        {/* Search Input */}
        <motion.div
          animate={{ width: searchFocused || searchQuery ? 190 : 130 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
          className="search-box"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              position: "absolute",
              left: "10px",
              pointerEvents: "none",
              color: "var(--foreground)",
              opacity: 0.6,
            }}
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder={t("searchPlaceholder", lang)}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={{
              width: "100%",
              height: "34px",
              padding: "0 12px 0 28px",
              borderRadius: "17px",
              border: "1px solid rgba(var(--foreground-rgb), 0.08)",
              background: "rgba(var(--background-rgb), 0.4)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              fontSize: "12px",
              fontWeight: "600",
              color: "var(--foreground)",
              outline: "none",
            }}
            className="search-input"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              style={{
                position: "absolute",
                right: "10px",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                padding: "2px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </motion.div>

        {/* Language Switcher */}
        <div
          style={{
            display: "flex",
            gap: "2px",
            background: "rgba(var(--foreground-rgb), 0.04)",
            border: "1px solid rgba(var(--foreground-rgb), 0.06)",
            padding: "2px",
            borderRadius: "10px",
            height: "34px",
            alignItems: "center",
          }}
          className="lang-switcher"
        >
          {["en", "fr", "tr"].map((l) => (
            <button
              key={l}
              onClick={() => changeLang(l)}
              style={{
                border: "none",
                background: lang === l ? "rgba(var(--background-rgb), 0.85)" : "transparent",
                borderRadius: "8px",
                padding: "4px 6px",
                fontSize: "9px",
                fontWeight: "700",
                cursor: "pointer",
                color: lang === l ? "var(--foreground)" : "#888",
                textTransform: "uppercase",
                boxShadow: lang === l ? "0 2px 6px rgba(0,0,0,0.05)" : "none",
                outline: "none",
              }}
            >
              {l}
            </button>
          ))}
        </div>

        {/* Theme Cycler */}
        <button
          onClick={cycleTheme}
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            border: "1px solid rgba(var(--foreground-rgb), 0.08)",
            background: "rgba(var(--background-rgb), 0.4)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none",
            color: "var(--foreground)",
          }}
          title={`Cycle Theme: Current ${theme}`}
        >
          {getThemeIcon()}
        </button>

        {/* Admin Gear Button (visible only when unlocked) */}
        {isAdminUnlocked && (
          <button
            onClick={() => setAdminOpen(true)}
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "50%",
              border: "1px solid rgba(var(--foreground-rgb), 0.08)",
              background: "rgba(var(--background-rgb), 0.4)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              outline: "none",
              color: "var(--foreground)",
            }}
            title="Open Admin Panel"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        )}

        {/* Wishlist Button */}
        <button
          onClick={() => setWishlistMode(!wishlistMode)}
          style={{
            position: "relative",
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            border: wishlistMode ? "1px solid rgba(255, 59, 92, 0.3)" : "1px solid rgba(var(--foreground-rgb), 0.08)",
            background: wishlistMode ? "rgba(255, 59, 92, 0.1)" : "rgba(var(--background-rgb), 0.4)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none",
            color: wishlistMode ? "#ff3b5c" : "var(--foreground)",
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill={wishlistMode ? "#ff3b5c" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          {wishlist.length > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                background: "#ff3b5c",
                color: "#fff",
                fontSize: "8px",
                fontWeight: "800",
                width: "15px",
                height: "15px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px solid var(--background)",
              }}
            >
              {wishlist.length}
            </span>
          )}
        </button>

        {/* Shopping Cart Button */}
        <button
          onClick={() => setCartOpen(true)}
          style={{
            position: "relative",
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            border: "1px solid rgba(var(--foreground-rgb), 0.08)",
            background: "rgba(var(--background-rgb), 0.4)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none",
            color: "var(--foreground)",
          }}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          {cartItemCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-4px",
                right: "-4px",
                background: "var(--foreground)",
                color: "var(--background)",
                fontSize: "8px",
                fontWeight: "800",
                width: "15px",
                height: "15px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px solid var(--background)",
              }}
            >
              {cartItemCount}
            </span>
          )}
        </button>
      </div>

      <style>{`
        :root {
          --foreground-rgb: 0, 0, 0;
          --background-rgb: 255, 255, 255;
          --foreground: #000000;
          --background: #ffffff;
        }
        .dark {
          --foreground-rgb: 255, 255, 255;
          --background-rgb: 15, 15, 17;
          --foreground: #ffffff;
          --background: #0f0f11;
        }
        .nav-link:hover {
          opacity: 1 !important;
        }
        .search-input:focus {
          border-color: rgba(var(--foreground-rgb), 0.2) !important;
          background: rgba(var(--background-rgb), 0.75) !important;
        }
        @media (max-width: 768px) {
          .header-links {
            display: none !important;
          }
        }
        @media (max-width: 500px) {
          .lang-switcher, .search-box {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}
