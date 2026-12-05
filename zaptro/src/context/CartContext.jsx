import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { CartContext } from "./useCart";

const CART_KEY = "cart";

// Persist only what the cart UI renders, not the whole product object.
const toCartItem = ({ id, title, price, thumbnail }, quantity) => ({
  id,
  title,
  price,
  thumbnail,
  quantity,
});

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // Latest cart, readable from the stable callbacks below without making them
  // depend on `cartItems` (which would recreate them on every cart change).
  const cartRef = useRef(cartItems);

  useEffect(() => {
    cartRef.current = cartItems;
    localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  // Toasts are fired outside the state updaters: updaters must be pure
  // (React may run them twice, which used to show duplicate toasts).
  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || quantity < 1) return;
    const exists = cartRef.current.some((item) => item.id === product.id);

    setCartItems((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [...prev, toCartItem(product, quantity)]
    );

    if (exists) toast.info("Quantity increased");
    else toast.success("Item added to cart");
  }, []);

  const updateQuantity = useCallback((productId, action) => {
    const current = cartRef.current.find((item) => item.id === productId);
    if (!current) return;

    const delta = action === "increment" ? 1 : action === "decrement" ? -1 : 0;
    if (delta === 0) return;

    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );

    if (delta > 0) toast.info("Quantity increased");
    else if (current.quantity + delta <= 0) toast.error("Item removed");
    else toast.info("Quantity decreased");
  }, []);

  const deleteItem = useCallback((productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    toast.error("Item removed from cart");
  }, []);

  const value = useMemo(
    () => ({ cartItems, addToCart, updateQuantity, deleteItem }),
    [cartItems, addToCart, updateQuantity, deleteItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
