import { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { apiPost, cop } from "../api.js";

const td = { padding: 8, borderBottom: "1px solid #ddd" };

export default function ReceiptModal() {
  const { receiptId, setReceiptId } = useApp();
  const [recibo, setRecibo] = useState(null);
  const printRef = useRef(null);

  useEffect(() => {
    if (receiptId == null) {
      setRecibo(null);
      return;
    }

    let cancelado = false;

    (async () => {
      try {
        const r = await apiPost("obtener_recibo_caja.php", { id_pedido: receiptId });
        if (cancelado) return;

        if (r.estado !== "ok") {
          alert("❌ No se pudo obtener el recibo:\n" + r.mensaje);
          setReceiptId(null);
          return;
        }
        setRecibo(r);
      } catch (error) {
        console.error("Error obteniendo recibo:", error);
        alert("❌ No fue posible cargar el recibo.");
        setReceiptId(null);
      }
    })();

    return () => {
      cancelado = true;
    };
  }, [receiptId, setReceiptId]);

  const imprimir = () => {
    if (!printRef.current) {
      alert("❌ No hay un recibo disponible para imprimir.");
      return;
    }

    const ventana = window.open("", "_blank", "width=800,height=900");
    ventana.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Recibo Foodify</title>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 30px; background: white; color: #222; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>${printRef.current.outerHTML}</body>
</html>`);
    ventana.document.close();
    ventana.focus();
    setTimeout(() => ventana.print(), 500);
  };

  const abierto = receiptId != null && recibo != null;
  const { pedido, cliente, pago, productos } = recibo || {};

  return (
    <div className={"modal" + (abierto ? " active" : "")}>
      <div className="modal-content" style={{ maxWidth: 700 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ color: "var(--primary)", margin: 0 }}>
            <i className="fa-solid fa-receipt"></i> Recibo del pedido
          </h2>
          <button
            onClick={() => setReceiptId(null)}
            style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer" }}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {recibo && (
          <div
            ref={printRef}
            style={{
              background: "#fff",
              color: "#222",
              padding: 25,
              border: "1px solid #ddd",
              borderRadius: 8,
              fontFamily: "Arial,sans-serif",
            }}
          >
            <div style={{ textAlign: "center", borderBottom: "2px solid #222", paddingBottom: 15 }}>
              <h1 style={{ margin: "0 0 5px 0" }}>FOODIFY</h1>
              <p style={{ margin: 0, fontSize: 13 }}>Comprobante de pedido</p>
            </div>

            <div style={{ marginTop: 20, fontSize: 14 }}>
              <p style={{ margin: "5px 0" }}><strong>Pedido:</strong> #{pedido.id_pedido}</p>
              <p style={{ margin: "5px 0" }}><strong>Fecha:</strong> {pedido.fecha_pedido}</p>
              <p style={{ margin: "5px 0" }}><strong>Cliente:</strong> {cliente.nombre}</p>
              <p style={{ margin: "5px 0" }}><strong>Correo:</strong> {cliente.correo}</p>
              <p style={{ margin: "5px 0" }}><strong>Servicio:</strong> {pedido.tipo_servicio}</p>
              {pedido.tipo_servicio === "Domicilio" && (
                <p style={{ margin: "5px 0" }}>
                  <strong>Dirección:</strong> {pedido.direccion || "No registrada"}
                </p>
              )}
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 20, fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f2f2f2" }}>
                  <th style={{ padding: 8, textAlign: "left" }}>Producto</th>
                  <th style={{ padding: 8, textAlign: "center" }}>Cant.</th>
                  <th style={{ padding: 8, textAlign: "right" }}>Precio</th>
                  <th style={{ padding: 8, textAlign: "right" }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p, i) => (
                  <tr key={i}>
                    <td style={td}>{p.producto}</td>
                    <td style={{ ...td, textAlign: "center" }}>{p.cantidad}</td>
                    <td style={{ ...td, textAlign: "right" }}>${cop(p.precio_unitario)}</td>
                    <td style={{ ...td, textAlign: "right" }}>${cop(p.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: 20, borderTop: "2px solid #222", paddingTop: 12 }}>
              <p style={{ margin: "5px 0" }}>
                <strong>Método de pago:</strong> {pago.metodo_pago || "No registrado"}
              </p>
              <p style={{ margin: "5px 0" }}>
                <strong>Estado del pago:</strong> {pago.estado_pago || "Pendiente"}
              </p>
              <h2 style={{ textAlign: "right", marginTop: 15 }}>TOTAL: ${cop(pedido.total)} COP</h2>
            </div>

            <div
              style={{
                textAlign: "center",
                marginTop: 25,
                paddingTop: 15,
                borderTop: "1px solid #ddd",
                fontSize: 12,
                color: "#666",
              }}
            >
              Gracias por comprar en Foodify.
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
          <button className="btn-submit" onClick={imprimir} style={{ flex: 1 }}>
            <i className="fa-solid fa-print"></i> Imprimir recibo
          </button>
          <button
            className="btn-action"
            onClick={() => setReceiptId(null)}
            style={{ flex: 1, background: "var(--gray)" }}
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
