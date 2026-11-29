import { useApp } from "../context/AppContext.jsx";
import { cop } from "../api.js";

export default function FloatingCart() {
  const { cartCount, cartTotal, navigateTo } = useApp();

  return (
    <div
      className="floating-cart"
      style={{ display: cartCount > 0 ? "flex" : "none" }}
      onClick={() => navigateTo("cart")}
    >
      <i className="fa-solid fa-basket-shopping"></i> <span>{cartCount}</span> Items - Total:{" "}
      <span>${cop(cartTotal)}</span>
    </div>
  );
}
