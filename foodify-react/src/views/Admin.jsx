import { useCallback, useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { apiGet, apiPost } from "../api.js";

const ESTADOS_ENVIO = ["Pendiente", "En camino", "Entregado", "Cancelado"];

function FilaProducto({ producto: p, onGuardar }) {
  const [precio, setPrecio] = useState(p.price);
  const [stock, setStock] = useState(p.stock);
  const [visible, setVisible] = useState(p.visible ? "true" : "false");

  useEffect(() => {
    setPrecio(p.price);
    setStock(p.stock);
    setVisible(p.visible ? "true" : "false");
  }, [p]);

  return (
    <tr>
      <td style={{ fontWeight: 700 }}>{p.name}</td>
      <td>{p.category}</td>
      <td>
        <input type="number" value={precio} onChange={(e) => setPrecio(e.target.value)} style={{ width: 85 }} />
      </td>
      <td>
        <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} style={{ width: 65 }} />
      </td>
      <td>
        <select value={visible} onChange={(e) => setVisible(e.target.value)}>
          <option value="true">Visible</option>
          <option value="false">Oculto</option>
        </select>
      </td>
      <td>
        <button
          className="btn-action"
          style={{ background: "var(--info)" }}
          onClick={() => onGuardar(p, precio, stock, visible === "true")}
        >
          Guardar
        </button>
      </td>
    </tr>
  );
}

export default function Admin() {
  const { products, loadProducts } = useApp();

  const [filtro, setFiltro] = useState("activos");
  const [envEstado, setEnvEstado] = useState("cargando");
  const [envios, setEnvios] = useState([]);
  const [opEstado, setOpEstado] = useState("cargando");
  const [opiniones, setOpiniones] = useState([]);

  const cargarEnvios = useCallback(async () => {
    setEnvEstado("cargando");
    try {
      const data = await apiGet("obtener_envios.php");
      if (!Array.isArray(data)) throw new Error("Respuesta inválida");
      setEnvios(data);
      setEnvEstado("ok");
    } catch (e) {
      console.error("Error cargando envíos:", e);
      setEnvEstado("error");
    }
  }, []);

  const cargarOpiniones = useCallback(async () => {
    setOpEstado("cargando");
    try {
      const data = await apiGet("obtener_opiniones.php");
      if (!Array.isArray(data)) throw new Error("Respuesta inválida");
      setOpiniones(data);
      setOpEstado("ok");
    } catch (e) {
      console.error("Error cargando opiniones:", e);
      setOpEstado("error");
    }
  }, []);

  useEffect(() => {
    cargarEnvios();
    cargarOpiniones();
  }, [cargarEnvios, cargarOpiniones]);

  const guardarProducto = async (p, precioTxt, stockTxt, visible) => {
    const precio = parseFloat(precioTxt);
    const stock = parseInt(stockTxt, 10);

    if (isNaN(precio) || precio < 0) return alert("❌ El precio no es válido.");
    if (isNaN(stock) || stock < 0) return alert("❌ El stock no es válido.");

    try {
      const r = await apiPost("actualizar_producto.php", {
        id: p.id,
        precio,
        stock,
        visible: visible ? 1 : 0,
      });
      if (r.estado !== "ok") return alert("❌ No se pudo actualizar:\n" + r.mensaje);

      await loadProducts();
      alert("✅ Producto actualizado correctamente en MySQL.");
    } catch (e) {
      console.error("Error actualizando producto:", e);
      alert("❌ Error al conectar con actualizar_producto.php");
    }
  };

  const cambiarEstadoEnvio = async (idEnvio, estado) => {
    try {
      const r = await apiPost("actualizar_estado_envio.php", { id_envio: idEnvio, estado });
      if (r.estado !== "ok") {
        alert("❌ No se pudo actualizar el estado:\n" + r.mensaje);
      } else {
        alert("✅ Estado del envío actualizado correctamente.");
      }
    } catch (e) {
      console.error("Error actualizando envío:", e);
      alert("❌ Ocurrió un error al actualizar el envío.");
    }
    cargarEnvios();
  };

  const filtrados = envios.filter((e) =>
    filtro === "activos"
      ? e.estado_envio === "Pendiente" || e.estado_envio === "En camino"
      : e.estado_envio === "Entregado" || e.estado_envio === "Cancelado"
  );

  const fila = (texto, color = "var(--gray)") => (
    <tr>
      <td colSpan={7} style={{ textAlign: "center", padding: 15, color }}>{texto}</td>
    </tr>
  );

  const filaOp = (texto, color = "var(--gray)") => (
    <tr>
      <td colSpan={4} style={{ textAlign: "center", padding: 15, color, fontStyle: "italic" }}>{texto}</td>
    </tr>
  );

  return (
    <div className="view active-view">
      <div className="menu-container">
        <div className="panel-header">
          <h2><i className="fa-solid fa-gears"></i> Administración Central e Inventario Maestro</h2>
          <span className="user-tag" style={{ background: "var(--light)" }}>Acceso Supremo</span>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Producto</th><th>Categoría</th><th>Precio ($)</th><th>Stock Físico</th><th>Estado Comercial</th><th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <FilaProducto key={p.id} producto={p} onGuardar={guardarProducto} />
            ))}
          </tbody>
        </table>

        {/* ENVÍOS */}
        <div style={{ marginTop: 40, borderTop: "2px solid var(--light-gray)", paddingTop: 20 }}>
          <div className="panel-header">
            <div>
              <h3><i className="fa-solid fa-truck"></i> Gestión de Envíos</h3>
              <span style={{ fontSize: 13, color: "var(--gray)" }}>Seguimiento de domicilios</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn-action"
                style={{ background: "var(--primary)", opacity: filtro === "activos" ? 1 : 0.6 }}
                onClick={() => setFiltro("activos")}
              >
                📦 Activos
              </button>
              <button
                type="button"
                className="btn-action"
                style={{ background: "var(--gray)", opacity: filtro === "historial" ? 1 : 0.6 }}
                onClick={() => setFiltro("historial")}
              >
                📋 Historial
              </button>
            </div>
          </div>

          <table className="admin-table">
            <thead>
              <tr>
                <th>Envío</th><th>Pedido</th><th>Cliente</th><th>Dirección</th><th>Estado</th><th>Fecha entrega</th><th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {envEstado === "cargando" && fila("Cargando envíos...")}
              {envEstado === "error" && fila("No se pudieron cargar los envíos.", "red")}
              {envEstado === "ok" && filtrados.length === 0 && fila("No hay envíos en esta sección.")}
              {envEstado === "ok" &&
                filtrados.map((e) => (
                  <tr key={e.id_envio}>
                    <td>#{e.id_envio}</td>
                    <td>#{e.id_pedido}</td>
                    <td>{e.cliente}</td>
                    <td>{e.direccion}</td>
                    <td>{e.estado_envio}</td>
                    <td>{e.fecha_entrega ? e.fecha_entrega : "Pendiente"}</td>
                    <td>
                      <select
                        value={e.estado_envio}
                        onChange={(ev) => cambiarEstadoEnvio(e.id_envio, ev.target.value)}
                        style={{ padding: 6, border: "1px solid var(--light-gray)", borderRadius: 4 }}
                      >
                        {ESTADOS_ENVIO.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        {/* OPINIONES */}
        <div style={{ marginTop: 40, borderTop: "2px solid var(--light-gray)", paddingTop: 20 }}>
          <h3
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: "var(--dark)",
              marginBottom: 15,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <i className="fa-solid fa-comments"></i> Buzón de Opiniones de Clientes
          </h3>

          <table className="admin-table" style={{ marginTop: 10 }}>
            <thead>
              <tr>
                <th>Fecha / Hora</th><th>Cliente</th><th>Correo Electrónico</th><th>Mensaje / Sugerencia</th>
              </tr>
            </thead>
            <tbody>
              {opEstado === "cargando" && filaOp("Cargando opiniones...")}
              {opEstado === "error" && filaOp("No se pudieron cargar las opiniones.", "red")}
              {opEstado === "ok" && opiniones.length === 0 && filaOp("No se registran opiniones en el buzón aún.")}
              {opEstado === "ok" &&
                opiniones.map((f) => (
                  <tr key={f.id_opinion}>
                    <td><b>{f.fecha}</b></td>
                    <td style={{ fontWeight: 700 }}>{f.nombre}</td>
                    <td>{f.correo}</td>
                    <td style={{ fontStyle: "italic", color: "#333" }}>"{f.mensaje}"</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
