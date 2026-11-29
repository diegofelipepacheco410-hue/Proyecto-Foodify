import { useCallback, useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { apiGet, apiPost } from "../api.js";

const msg = (extra = {}) => ({
  gridColumn: "1/-1",
  textAlign: "center",
  padding: 20,
  color: "var(--gray)",
  fontWeight: 600,
  ...extra,
});

function FilaStock({ producto, onGuardar }) {
  const [stock, setStock] = useState(producto.stock);

  useEffect(() => setStock(producto.stock), [producto.stock]);

  return (
    <tr>
      <td style={{ fontWeight: 700 }}>{producto.name}</td>
      <td>{producto.category}</td>
      <td>
        <input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} style={{ width: 65 }} />
      </td>
      <td>
        <button className="btn-action" style={{ background: "var(--info)" }} onClick={() => onGuardar(producto, stock)}>
          Guardar
        </button>
      </td>
    </tr>
  );
}

export default function Cocina() {
  const { products, loadProducts } = useApp();
  const [estado, setEstado] = useState("cargando");
  const [pedidos, setPedidos] = useState([]);

  const cargar = useCallback(async () => {
    setEstado("cargando");
    try {
      const data = await apiGet("obtener_pedidos_cocina.php");
      setPedidos(data.filter((o) => o.estado_pedido !== "Despachado"));
      setEstado("ok");
    } catch (e) {
      console.error("Error cargando pedidos de cocina:", e);
      setEstado("error");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const despachar = async (id) => {
    try {
      const r = await apiPost("actualizar_estado_pedido.php", { id_pedido: id, estado: "Despachado" });
      if (r.estado !== "ok") return alert("❌ No se pudo despachar el pedido: " + r.mensaje);
      alert("✅ Pedido #" + id + " despachado correctamente.");
      cargar();
    } catch (e) {
      console.error("Error despachando pedido:", e);
      alert("❌ Error al conectar con actualizar_estado_pedido.php");
    }
  };

  // El original solo cambiaba el stock en memoria (renderCocinaStockTable no existía).
  // Aquí se guarda en MySQL usando actualizar_producto.php (mantiene precio y visibilidad).
  const guardarStock = async (p, valor) => {
    const stock = parseInt(valor, 10);
    if (isNaN(stock) || stock < 0) return alert("❌ El stock no es válido.");

    try {
      const r = await apiPost("actualizar_producto.php", {
        id: p.id,
        precio: p.price,
        stock,
        visible: p.visible ? 1 : 0,
      });
      if (r.estado !== "ok") return alert("❌ No se pudo actualizar:\n" + r.mensaje);
      alert(`Stock de "${p.name}" actualizado por cocina a: ${stock} unidades.`);
      loadProducts();
    } catch (e) {
      console.error("Error actualizando stock:", e);
      alert("❌ Error al conectar con actualizar_producto.php");
    }
  };

  return (
    <div className="view active-view">
      <div className="menu-container">
        <div className="panel-header">
          <h2>
            <i className="fa-solid fa-fire-burner" style={{ color: "var(--primary)" }}></i> Consola Operativa de Cocina
          </h2>
          <span className="user-tag" style={{ background: "#fff3eb" }}>Módulo de Producción</span>
        </div>

        <h3 style={{ marginTop: 20, fontWeight: 800 }}>
          <i className="fa-solid fa-rectangle-list"></i> Comandas en Cola
        </h3>
        <div className="grid-ecosystem">
          {estado === "cargando" && <p style={msg()}>⏳ Cargando pedidos...</p>}
          {estado === "error" && <p style={msg({ color: "red" })}>❌ No se pudieron cargar los pedidos desde MySQL.</p>}
          {estado === "ok" && pedidos.length === 0 && (
            <p style={msg()}>👨‍🍳 No hay pedidos pendientes de producción en este momento.</p>
          )}
          {estado === "ok" &&
            pedidos.map((o) => (
              <div className="order-card" key={o.id_pedido}>
                <span className="order-badge" style={{ background: "var(--primary)" }}>{o.estado_pedido}</span>
                <h3 style={{ color: "var(--primary)" }}>Comanda #{o.id_pedido}</h3>
                <p style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
                  Cliente: {o.cliente} | <b>{o.tipo_servicio}</b>
                </p>
                <ul style={{ paddingLeft: 18, fontSize: 13, marginBottom: 12, fontWeight: 600 }}>
                  {o.productos.length > 0 ? (
                    o.productos.map((i, k) => (
                      <li key={k}>{i.cantidad}x - {i.producto}</li>
                    ))
                  ) : (
                    <li style={{ color: "var(--gray)" }}>Sin productos registrados</li>
                  )}
                </ul>
                <button
                  className="btn-action"
                  style={{ background: "var(--success)", width: "100%" }}
                  onClick={() => despachar(o.id_pedido)}
                >
                  📦 Despachar pedido
                </button>
              </div>
            ))}
        </div>

        <h3
          style={{
            marginTop: 40,
            fontWeight: 800,
            borderTop: "2px solid var(--light-gray)",
            paddingTop: 20,
          }}
        >
          <i className="fa-solid fa-boxes-stacked"></i> Autonomía de Inventario (Cocineros)
        </h3>
        <p style={{ fontSize: 13, color: "var(--gray)", marginBottom: 15 }}>
          Modifica el stock crítico de platos de inmediato para evitar ventas erróneas en caja o web.
        </p>
        <table className="admin-table">
          <thead>
            <tr><th>Producto</th><th>Categoría</th><th>Stock Físico</th><th>Acción</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <FilaStock key={p.id} producto={p} onGuardar={guardarStock} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
