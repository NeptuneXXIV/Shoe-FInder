import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import initialShoes from "../../backend/shoes.json";

const ShopContext = createContext();

export function ShopProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [colorFilter, setColorFilter] = useState([]);
  const [wishlistMode, setWishlistMode] = useState(false);
  const [activeShoe, setActiveShoe] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState("cart"); // 'cart' | 'checkout' | 'success'
  const [lastOrder, setLastOrder] = useState(null);

  // Expanded states
  const [lang, setLang] = useState("en"); // 'en' | 'fr' | 'tr'
  const [theme, setTheme] = useState("system"); // 'light' | 'dark' | 'system'
  const [resolvedTheme, setResolvedTheme] = useState("light");
  const [customShoes, setCustomShoes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [adminOpen, setAdminOpen] = useState(false);

  // Combine initial catalog with custom admin additions
  const shoesCatalog = useMemo(() => {
    return [...initialShoes, ...customShoes];
  }, [customShoes]);

  // Load persistent configurations on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("shoe-finder-cart");
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch (e) {}
    }

    const savedWishlist = localStorage.getItem("shoe-finder-wishlist");
    if (savedWishlist) {
      try { setWishlist(JSON.parse(savedWishlist)); } catch (e) {}
    }

    const savedLang = localStorage.getItem("shoe-finder-lang");
    if (savedLang) {
      setLang(savedLang);
    }

    const savedTheme = localStorage.getItem("shoe-finder-theme");
    if (savedTheme) {
      setTheme(savedTheme);
    }

    const savedCustomShoes = localStorage.getItem("shoe-finder-custom-shoes");
    if (savedCustomShoes) {
      try { setCustomShoes(JSON.parse(savedCustomShoes)); } catch (e) {}
    }

    const savedOrders = localStorage.getItem("shoe-finder-orders");
    if (savedOrders) {
      try { setOrders(JSON.parse(savedOrders)); } catch (e) {}
    }
  }, []);

  // Save Cart to localStorage on change
  useEffect(() => {
    localStorage.setItem("shoe-finder-cart", JSON.stringify(cart));
  }, [cart]);

  // Save Wishlist to localStorage on change
  useEffect(() => {
    localStorage.setItem("shoe-finder-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Save Custom Shoes
  useEffect(() => {
    localStorage.setItem("shoe-finder-custom-shoes", JSON.stringify(customShoes));
  }, [customShoes]);

  // Save Orders
  useEffect(() => {
    localStorage.setItem("shoe-finder-orders", JSON.stringify(orders));
  }, [orders]);

  // Sync Lang Preference
  const changeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem("shoe-finder-lang", newLang);
  };

  // Sync Theme Preference & Resolve CSS Classes
  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem("shoe-finder-theme", newTheme);
  };

  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const resolveAndApplyTheme = () => {
      let activeTheme = theme;
      if (theme === "system") {
        activeTheme = mediaQuery.matches ? "dark" : "light";
      }
      setResolvedTheme(activeTheme);

      if (activeTheme === "dark") {
        root.classList.add("dark");
        root.classList.remove("light");
        root.style.colorScheme = "dark";
      } else {
        root.classList.add("light");
        root.classList.remove("dark");
        root.style.colorScheme = "light";
      }
    };

    resolveAndApplyTheme();

    if (theme === "system") {
      mediaQuery.addEventListener("change", resolveAndApplyTheme);
      return () => mediaQuery.removeEventListener("change", resolveAndApplyTheme);
    }
  }, [theme]);

  // Cart Operations
  const addToCart = (item, size, color) => {
    setCart((prevCart) => {
      const existingItemIndex = prevCart.findIndex(
        (cartItem) =>
          cartItem.title === item.title &&
          cartItem.size === size &&
          cartItem.color === color
      );

      if (existingItemIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingItemIndex].quantity += 1;
        return newCart;
      } else {
        return [...prevCart, { ...item, size, color, quantity: 1 }];
      }
    });
    setCartOpen(true);
  };

  const removeFromCart = (title, size, color) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) =>
          !(item.title === title && item.size === size && item.color === color)
      )
    );
  };

  const updateCartQty = (title, size, color, delta) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => {
          if (
            item.title === title &&
            item.size === size &&
            item.color === color
          ) {
            const newQty = item.quantity + delta;
            return { ...item, quantity: newQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const clearCart = () => {
    setCart([]);
  };

  // Wishlist Operations
  const toggleWishlist = (item) => {
    setWishlist((prevWishlist) => {
      const isFav = prevWishlist.some((w) => w.title === item.title);
      if (isFav) {
        return prevWishlist.filter((w) => w.title !== item.title);
      } else {
        return [...prevWishlist, item];
      }
    });
  };

  const isWishlisted = (item) => {
    if (!item) return false;
    return wishlist.some((w) => w.title === item.title);
  };

  // Checkout Operations
  const completeCheckout = (shippingDetails) => {
    const orderNum = "PP-" + Math.floor(100000 + Math.random() * 900000);
    const orderSummary = {
      orderNumber: orderNum,
      items: [...cart],
      shippingDetails,
      date: new Date().toLocaleDateString(),
      total: cart.reduce(
        (sum, item) =>
          sum +
          parseInt(item.price?.replace(/[$,]/g, "") || "0") * item.quantity,
        0
      ),
    };
    setOrders((prevOrders) => [...prevOrders, orderSummary]);
    setLastOrder(orderSummary);
    setCart([]);
    setCheckoutStep("success");
  };

  // Catalog Additions
  const addCustomShoe = (shoe) => {
    setCustomShoes((prev) => [...prev, shoe]);
  };

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        searchQuery,
        setSearchQuery,
        colorFilter,
        setColorFilter,
        wishlistMode,
        setWishlistMode,
        activeShoe,
        setActiveShoe,
        cartOpen,
        setCartOpen,
        checkoutStep,
        setCheckoutStep,
        lastOrder,
        lang,
        changeLang,
        theme,
        changeTheme,
        resolvedTheme,
        orders,
        shoesCatalog,
        addCustomShoe,
        adminOpen,
        setAdminOpen,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        toggleWishlist,
        isWishlisted,
        completeCheckout,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) {
    throw new Error("useShop must be used within a ShopProvider");
  }
  return context;
}
