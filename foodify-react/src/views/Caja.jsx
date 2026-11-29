import { useCallback, useEffect, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { apiGet, apiPost, cop } from "../api.js";

const msg = (extra = {}) => ({
  gridColumn: "1/-1",
  textAlign: "center",
  padding: 15,
  color: "var(--gray)",
  fontWeight: 600,
  ...extra,
});

const celdaVacia = (texto, color = "var(--gray)", cols = 7) => (
  <tr>
    <td colSpan={cols} style={{ textAlign: "center", padding: 15, color }}>{texto}</td>
  </tr>
);

export default function Caja() {
  const { currentUser, setReceiptId } = useApp();

  // Cobros pendientes
  const [pendEstado, setPendEstado] = useState("cargando");
  const [pendientes, setPendientes] = useState([]);

  // Libro diario
  const [libro, setLibro] = useState([]);

  // Historial de cierres
  const [cierreEstado, setCierreEstado] = useState("cargando");
  const [cierres, setCierres] = useState([]);

  const cargarPendientes = useCallback(async () => {
    setPendEstado("cargando");
    try {
      setPendientes(await apiGet("obtener_pagos_caja.php"));
      setPendEstado("ok");
    } catch (e) {
      console.error("Error cargando caja:", e);
      setPendEstado("error");
    }
  }, []);

  const cargarLibro = useCallback(async () => {
    try {
      const pagos = await apiGet("obtener_pagos_dia.php");
      setLibro(
        pagos.map((p) => ({
          id: Number(p.id_pedido),
          customer: p.cliente,
          serviceType: p.tipo_servicio,
          payMethod: p.metodo_pago,
          payStatus: p.estado_pago,
          total: Number(p.total),
        }))
      );
    } catch (e) {
      console.error("Error cargando pagos de MySQL:", e);
    }
  }, []);

  const cargarCierres = useCallback(async () => {
    setCierreEstado("cargando");
    try {
      setCierres(await apiGet("obtener_cierres_caja.php"));
      setCierreEstado("ok");
    } catch (e) {
      console.error("Error cargando cierres:", e);
      setCierreEstado("error");
    }
  }, []);

  useEffect(() => {
    cargarPendientes();
    cargarLibro();
    cargarCierres();
  }, [cargarPendientes, cargarLibro, cargarCierres]);

  const confirmarPago = async (id) => {
    try {
      const r = await apiPost("actualizar_estado_pago.php", { id_pedido: id });
      if (r.estado !== "ok") return alert("❌ No se pudo confirmar el pago: " + r.mensaje);

      await Promise.all([cargarLibro(), cargarPendientes()]);
      alert("✅ Pago del pedido #" + id + " confirmado correctamente.");
    } catch (e) {
      console.error("Error confirmando pago:", e);
      alert("❌ Error al conectar con actualizar_estado_pago.php");
    }
  };

  const borrarDelLibro = (id) => {
    if (
      confirm(
        `⚠️ ALERTA CONTABLE\n¿Está seguro de que desea eliminar permanentemente el registro de la orden #${id}?\nEsta acción modificará la sumatoria total del Excel.`
      )
    ) {
      setLibro((prev) => prev.filter((o) => o.id !== id));
    }
  };

  const cerrarCaja = async () => {
    if (libro.length === 0) return alert("No hay transacciones cargadas para realizar un cierre contable.");

    if (!confirm("🔒 ¿Cerrar caja definitivamente?\n\nTodos los pedidos actuales se archivarán y el balance quedará cerrado.")) {
      return;
    }

    const total = libro.reduce((acc, o) => acc + Number(o.total), 0);
    const cantidad = libro.length;
    const auditor = currentUser ? currentUser.name : "Administrador";

    try {
      const r = await apiPost("cerrar_caja.php", { total, cantidad, auditor });
      if (r.estado !== "ok") return alert("❌ No se pudo realizar el cierre:\n" + r.mensaje);

      setLibro([]);
      cargarCierres();

      alert(
        "📦 CIERRE DE CAJA REALIZADO\n\nPedidos cerrados: " +
          r.pedidos_cerrados +
          "\nTotal cerrado: $" +
          cop(total) +
          " COP"
      );
    } catch (e) {
      console.error("Error realizando cierre:", e);
      alert("❌ Error al conectar con cerrar_caja.php");
    }
  };

  const totalLibro = libro.reduce((acc, o) => acc + o.total, 0);

  return (
    <div className="view active-view">
      <div className="menu-container">
        <div className="panel-header">
          <h2>
            <i className="fa-solid fa-cash-register" style={{ color: "var(--success)" }}></i> Monitor de Caja y Auditoría
          </h2>
          <span className="user-tag" style={{ background: "#ebffef", color: "var(--success)" }}>Módulo Financiero</span>
        </div>

        <h3 style={{ fontWeight: 800, marginBottom: 10 }}>
          <i className="fa-solid fa-hourglass-half"></i> Órdenes Pendientes por Cobrar
        </h3>
        <div className="grid-ecosystem" style={{ marginBottom: 35 }}>
          {pendEstado === "cargando" && <p style={msg()}>⏳ Cargando cobros pendientes...</p>}
          {pendEstado === "error" && <p style={msg({ color: "red" })}>❌ No se pudieron cargar los cobros desde MySQL.</p>}
          {pendEstado === "ok" && pendientes.length === 0 && (
            <p style={msg()}>🏦 No hay cobros físicos pendientes en caja hoy.</p>
          )}
          {pendEstado === "ok" &&
            pendientes.map((o) => (
              <div className="order-card" key={o.id_pedido}>
                <span className="order-badge" style={{ background: "#dc3545" }}>{o.estado_pago}</span>
                <h3>Cobro Pedido #{o.id_pedido}</h3>
                <p style={{ fontSize: 15, fontWeight: 800, margin: "5px 0", color: "var(--primary)" }}>
                  Total: ${cop(o.total)}
                </p>
                <p style={{ fontSize: 12, fontWeight: 600, color: "var(--gray)" }}>Cliente: {o.cliente}</p>
                <p style={{ fontSize: 12, fontWeight: 600, color: "var(--gray)" }}>Método: {o.metodo_pago}</p>
                <p style={{ fontSize: 12, fontWeight: 600, color: "var(--gray)" }}>Servicio: {o.tipo_servicio}</p>
                <button
                  className="btn-action"
                  style={{ background: "var(--info)", width: "100%", marginTop: 10 }}
                  onClick={() => confirmarPago(o.id_pedido)}
                >
                  💵 Confirmar Pago Recibido
                </button>
                <button
                  className="btn-action"
                  style={{ background: "var(--primary)", width: "100%", marginTop: 8 }}
                  onClick={() => setReceiptId(o.id_pedido)}
                >
                  🖨️ Imprimir recibo
                </button>
              </div>
            ))}
        </div>

        <h3 style={{ fontWeight: 800, borderTop: "2px solid var(--light-gray)", paddingTop: 20 }}>
          <i className="fa-solid fa-file-excel" style={{ color: "#1d6f42" }}></i> Registro de Libro Diario de Ventas (Excel Sheet)
        </h3>
        <p style={{ fontSize: 13, color: "var(--gray)", marginBottom: 12 }}>
          Auditoría contable interactiva del día actual. Las ventas mediante PSE y Tarjeta ingresan cuadradas.
        </p>

        <div className="excel-card">
          <table className="excel-table">
            <thead>
              <tr>
                <th>ID Transac.</th>
                <th>Cliente</th>
                <th>Modalidad Servicio</th>
                <th>Pasarela Pago</th>
                <th>Estado Factura</th>
                <th>Valor Neto</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {libro.length === 0
                ? celdaVacia("Ninguna transacción registrada en la hoja de cálculo contable.")
                : (
                  <>
                    {libro.map((o) => (
                      <tr key={o.id}>
                        <td style={{ fontWeight: 700 }}>TRX-{o.id}</td>
                        <td>{o.customer}</td>
                        <td>{o.serviceType}</td>
                        <td><b>{o.payMethod}</b></td>
                        <td style={{ fontWeight: 700, color: o.payStatus === "Pagado" ? "var(--success)" : "#dc3545" }}>
                          {o.payStatus}
                        </td>
                        <td style={{ fontWeight: 700, color: "var(--primary)" }}>${cop(o.total)}</td>
                        <td>
                          <button
                            className="btn-action"
                            style={{ background: "#dc3545", padding: "4px 8px", fontSize: 11 }}
                            onClick={() => borrarDelLibro(o.id)}
                          >
                            <i className="fa-solid fa-trash-can"></i> Borrar
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr className="excel-total-row">
                      <td colSpan={5} style={{ textAlign: "right", fontWeight: 800 }}>SUMATORIA BALANCE DIARIO TOTAL:</td>
                      <td colSpan={2} style={{ fontWeight: 900 }}>${cop(totalLibro)} COP</td>
                    </tr>
                  </>
                )}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
          <button
            className="btn-action"
            style={{ background: "#1d6f42", padding: "10px 20px", fontSize: 13 }}
            onClick={cerrarCaja}
          >
            <i className="fa-solid fa-box-archive"></i> Realizar Cierre de Caja y Congelar Historial
          </button>
        </div>

        <h3 style={{ fontWeight: 800, marginTop: 35 }}>
          <i className="fa-solid fa-clock-rotate-left"></i> Historial Consolidado de Cierres Diarios
        </h3>
        <div className="excel-card" style={{ marginTop: 10, borderColor: "#999" }}>
          <table className="excel-table">
            <thead>
              <tr style={{ background: "#ccc" }}>
                <th>Fecha de Cierre</th>
                <th>Total Recaudado Real</th>
                <th>Cant. Órdenes Guardadas</th>
                <th>Operador Auditor</th>
              </tr>
            </thead>
            <tbody>
              {cierreEstado === "cargando" && celdaVacia("⏳ Cargando cierres...", "var(--gray)", 4)}
              {cierreEstado === "error" && celdaVacia("❌ No se pudieron cargar los cierres desde MySQL.", "red", 4)}
              {cierreEstado === "ok" && cierres.length === 0 &&
                celdaVacia("No se registran cierres consolidados archivados.", "var(--gray)", 4)}
              {cierreEstado === "ok" &&
                cierres.map((c) => (
                  <tr key={c.id_cierre}>
                    <td><b>{c.fecha_cierre}</b></td>
                    <td style={{ color: "var(--success)", fontWeight: 700 }}>${cop(c.total_cierre)}</td>
                    <td>{c.cantidad_pedidos} Órdenes procesadas</td>
                    <td><i className="fa-solid fa-user-shield"></i> {c.auditor}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
