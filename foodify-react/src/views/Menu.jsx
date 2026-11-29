import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { cop } from "../api.js";

const CATEGORIAS = [
  ["todas", "Todas"],
  ["hamburguesas", "Hamburguesas"],
  ["pizzas", "Pizzas"],
  ["alitas", "Alitas"],
  ["acompañamientos", "Acompañamientos"],
  ["perros calientes", "Perros Calientes"],
  ["bebidas", "Bebidas"],
];

export default function Menu() {
  const { products, openProductDetail } = useApp();
  const [categoria, setCategoria] = useState("todas");
  const [busqueda, setBusqueda] = useState("");

  const q = busqueda.toLowerCase();
  const lista = products.filter(
    (p) =>
      p.visible &&
      (categoria === "todas" || p.category === categoria) &&
      p.name.toLowerCase().includes(q)
  );

  return (
    <div className="view active-view">
      <div className="menu-title-area">
        <h2>Nuestro Menú</h2>
        <p style={{ color: "var(--gray)", fontSize: 14, marginTop: 4 }}>Descubre nuestros deliciosos productos</p>
      </div>

      <div className="menu-container">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            placeholder="Buscar productos..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="categories">
          {CATEGORIAS.map(([id, label]) => (
            <button
              key={id}
              className={"cat-btn" + (categoria === id ? " active" : "")}
              onClick={() => setCategoria(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="menu-grid">
          {lista.map((p) => (
            <div className="prod-card" key={p.id} onClick={() => openProductDetail(p.id)}>
              <img src={p.img} className="prod-img" alt={p.name} />
              <div className="prod-body">
                <h3 className="prod-title">{p.name}</h3>
                <p className="prod-desc">{p.desc}</p>
                <div className="prod-flex">
                  <span className="prod-price">
                    {p.stock === 0 ? <span className="badge-out">Agotado</span> : "$" + cop(p.price)}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "var(--primary)" }}>
                    Pedir <i className="fa-solid fa-chevron-right"></i>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
