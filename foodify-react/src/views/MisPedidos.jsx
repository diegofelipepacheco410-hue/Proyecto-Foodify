import { useCallback, useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { apiPost, cop } from "../api.js";

const ICONOS = {
  Pendiente: "📦",
  "En camino": "🛵",
  Entregado: "✅",
  Cancelado: "❌",
  "En Cola": "⏳",
  "En Preparacion": "👨‍🍳",
  Despachado: "📦",
};

const MENSAJES = {
  Pendiente: "📦 Pedido recibido.\n\nEl pedido está pendiente de despacho.",
  "En camino": "🛵 ¡Tu pedido está en camino!\n\nEl domiciliario se dirige a la dirección indicada.",
  Entregado: "✅ ¡Pedido entregado!\n\nTu pedido fue entregado correctamente.",
  Cancelado: "❌ Pedido cancelado.\n\nEste envío fue cancelado.",
};

const caja = {
  background: "var(--white)",
  padding: 30,
  borderRadius: 12,
  boxShadow: "var(--shadow)",
  border: "1px solid var(--light-gray)",
  textAlign: "center",
  color: "var(--gray)",
};

export default function MisPedidos() {
  const { currentUser } = useApp();
  const [estado, setEstado] = useState("cargando"); // cargando | ok | error
  const [pedidos, setPedidos] = useState([]);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    setEstado("cargando");
    try {
      const r = await apiPost("obtener_mis_pedidos.php", { id_usuario: currentUser.id });
      if (r.estado !== "ok") {
        setError(r.mensaje);
        setEstado("error");
        return;
      }
      setPedidos(r.pedidos);
      setEstado("ok");
    } catch (e) {
      console.error("Error cargando mis pedidos:", e);
      setError("Error al cargar tus pedidos.");
      setEstado("error");
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser?.id && currentUser.role === "cliente") cargar();
  }, [currentUser, cargar]);

  const verSeguimiento = async (idPedido) => {
    try {
      const r = await apiPost("obtener_seguimiento.php", {
        id_pedido: idPedido,
        id_usuario: currentUser.id,
      });
      if (r.estado !== "ok") return alert("❌ " + r.mensaje);

      const envio = r.envio;
      const mensaje = MENSAJES[envio.estado_envio] || "📦 Estado del pedido: " + envio.estado_envio;

      alert(
        "📦 Seguimiento del pedido #" + envio.id_pedido + "\n\n" + mensaje + "\n\n📍 Dirección:\n" + envio.direccion
      );
    } catch (e) {
      console.error("Error consultando seguimiento:", e);
      alert("❌ Error al consultar el seguimiento del pedido.");
    }
  };

  let contenido;

  if (!currentUser?.id || currentUser.role !== "cliente") {
    contenido = <div style={caja}>Debes iniciar sesión como cliente para ver tus pedidos.</div>;
  } else if (estado === "cargando") {
    contenido = <div style={caja}>Cargando pedidos...</div>;
  } else if (estado === "error") {
    contenido = <div style={{ ...caja, color: "red" }}>❌ {error}</div>;
  } else if (pedidos.length === 0) {
    contenido = (
      <div style={{ ...caja, padding: 40 }}>
        <i className="fa-solid fa-box-open" style={{ fontSize: 45, marginBottom: 15 }}></i>
        <h3>No tienes pedidos todavía</h3>
        <p>Cuando realices un pedido aparecerá aquí.</p>
      </div>
    );
  } else {
    contenido = pedidos.map((p) => {
      const esDomicilio = p.tipo_servicio === "Domicilio";
      const estadoMostrar = esDomicilio && p.estado_envio ? p.estado_envio : p.estado_pedido;

      return (
        <div key={p.id_pedido} style={{ ...caja, textAlign: "left", padding: 25, marginBottom: 20, color: "inherit" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 15,
              flexWrap: "wrap",
              marginBottom: 15,
            }}
          >
            <h3 style={{ margin: 0 }}>Pedido #{p.id_pedido}</h3>
            <span className="user-tag">
              {ICONOS[estadoMostrar] || "📦"} {estadoMostrar}
            </span>
          </div>

          <p><strong>📅 Fecha:</strong> {p.fecha_pedido}</p>
          <p><strong>🛍️ Servicio:</strong> {p.tipo_servicio}</p>
          <p><strong>💰 Total:</strong> ${cop(p.total)} COP</p>

          {esDomicilio ? (
            <>
              <p><strong>📍 Dirección:</strong> {p.direccion || "No registrada"}</p>
              <button
                className="btn-action"
                style={{ background: "var(--primary)", width: "100%", marginTop: 10 }}
                onClick={() => verSeguimiento(p.id_pedido)}
              >
                <i className="fa-solid fa-truck"></i> Ver seguimiento
              </button>
            </>
          ) : (
            <p style={{ color: "var(--gray)" }}>Este pedido no requiere domicilio.</p>
          )}
        </div>
      );
    });
  }

  return (
    <div className="view active-view">
      <div className="menu-container">
        <div className="panel-header">
          <h2>
            <i className="fa-solid fa-truck" style={{ color: "var(--primary)" }}></i> Mis pedidos
          </h2>
          <span className="user-tag">Seguimiento de pedidos</span>
        </div>
        <div>{contenido}</div>
      </div>
    </div>
  );
}
