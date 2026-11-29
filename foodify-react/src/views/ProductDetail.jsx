import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { cop } from "../api.js";

export default function ProductDetail() {
  const { selectedProduct: p, navigateTo, currentUser, setModal, addToCart } = useApp();
  const [qty, setQty] = useState(1);

  if (!p) {
    return (
      <div className="view active-view">
        <div className="detail-container">
          <button className="back-btn" onClick={() => navigateTo("menu")}>
            <i className="fa-solid fa-arrow-left"></i> Volver al menú
          </button>
        </div>
      </div>
    );
  }

  const cambiar = (delta) => {
    if (p.stock === 0) return;
    setQty((q) => Math.max(1, Math.min(p.stock, q + delta)));
  };

  const agregar = () => {
    if (!currentUser) {
      alert("⚠️ CONTROL DE ACCESO\nPara añadir platos al carrito y estructurar un pedido es obligatorio iniciar sesión.");
      setModal("login");
      return;
    }
    if (p.stock === 0) return alert("No quedan unidades de este producto en inventario.");

    addToCart(p, qty);
    alert("🛒 Producto integrado al carrito.");
    navigateTo("menu");
  };

  return (
    <div className="view active-view">
      <div className="detail-container">
        <button className="back-btn" onClick={() => navigateTo("menu")}>
          <i className="fa-solid fa-arrow-left"></i> Volver al menú
        </button>

        <div className="detail-wrapper">
          <img src={p.img} className="detail-img-side" alt={p.name} />
          <div className="detail-info-side">
            <span className="tag-cat">{p.category.toUpperCase()}</span>
            <h1 className="detail-title">{p.name}</h1>
            <p className="detail-desc">{p.desc}</p>
            <div className="ing-tags">
              {p.ingredients.map((i) => (
                <span className="ing-tag" key={i}>
                  <i className="fa-solid fa-circle-check"></i> {i}
                </span>
              ))}
            </div>
            <div className="detail-price">${cop(p.price)}</div>
            <div style={{ fontSize: 13, color: "var(--gray)", marginBottom: 15, fontWeight: 600 }}>
              Stock disponible: {p.stock} unidades
            </div>

            <div className="qty-selector">
              <button className="qty-btn" onClick={() => cambiar(-1)}>-</button>
              <span className="qty-num">{qty}</span>
              <button className="qty-btn" onClick={() => cambiar(1)}>+</button>
            </div>

            <div className="subtotal-box">
              <span>Subtotal:</span>
              <span className="prod-price">${cop(p.price * qty)}</span>
            </div>

            <button className="btn-add-cart" onClick={agregar}>
              <i className="fa-solid fa-basket-shopping"></i> Agregar al Carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
