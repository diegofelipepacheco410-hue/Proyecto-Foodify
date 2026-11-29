import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { apiPost, cop } from "../api.js";

const PAGOS_DOMICILIO = [
  ["PSE", "💳 PSE / Débito Seguro"],
  ["Tarjeta de Crédito", "💳 Tarjeta de Crédito"],
  ["Pagar en Efectivo", "💵 Pagar en Efectivo (Contraentrega)"],
];

const PAGOS_LOCAL = [
  ["PSE", "💳 PSE / Débito Seguro"],
  ["Tarjeta de Crédito", "💳 Tarjeta de Crédito"],
  ["Pagar en Caja", "🏪 Pagar en Caja Física"],
];

const SERVICIOS = [
  ["Domicilio", "🛵 Solicitar Domicilio"],
  ["Comer en el Establecimiento", "🍽️ Comer en el Establecimiento"],
  ["Para Llevar", "🛍️ Para Llevar"],
];

const vacio = {
  direccion: "",
  pseTipo: "Natural",
  pseBanco: "",
  pseNombre: "",
  pseDoc: "",
  cardNombre: "",
  cardNum: "",
  cardExp: "",
  cardCvc: "",
};

export default function Cart() {
  const { cart, cartTotal, removeFromCart, clearCart, currentUser, navigateTo, loadProducts } = useApp();
  const [servicio, setServicio] = useState("Domicilio");
  const [pago, setPago] = useState("PSE");
  const [f, setF] = useState(vacio);
  const [enviando, setEnviando] = useState(false);

  const set = (campo) => (e) => setF((prev) => ({ ...prev, [campo]: e.target.value }));

  const cambiarServicio = (s) => {
    setServicio(s);
    setPago("PSE"); // igual que el original: al cambiar modalidad se reinicia a PSE
  };

  const procesar = async () => {
    if (cart.length === 0) return alert("Agrega ítems primero.");
    if (!currentUser) return alert("🔐 Debes iniciar sesión como cliente para realizar un pedido.");
    if (currentUser.role !== "cliente") {
      return alert(
        "🔒 El módulo de compras es exclusivo para clientes.\n\nLos usuarios administrativos deben utilizar su módulo correspondiente."
      );
    }
    if (!currentUser.id) return alert("❌ No se pudo identificar al cliente.");

    const direccion = f.direccion.trim();
    if (servicio === "Domicilio" && !direccion) {
      return alert("La dirección de entrega es obligatoria para domicilios.");
    }

    if (pago === "PSE") {
      if (!f.pseBanco) return alert("Por favor selecciona un banco.");
      if (!f.pseNombre.trim() || !String(f.pseDoc).trim()) {
        return alert("Completa todos los campos obligatorios de PSE.");
      }
    } else if (pago === "Tarjeta de Crédito") {
      if (!f.cardNombre.trim() || !f.cardNum.trim() || !f.cardExp.trim() || !f.cardCvc.trim()) {
        return alert("Completa todos los datos de la tarjeta de crédito.");
      }
    }

    for (const item of cart) {
      if (item.qty > item.product.stock) {
        return alert(
          "❌ STOCK INSUFICIENTE\n\n" +
            item.product.name +
            "\nStock disponible: " +
            item.product.stock +
            "\nCantidad solicitada: " +
            item.qty
        );
      }
    }

    setEnviando(true);

    try {
      // 1. Pedido
      const pedido = await apiPost("crear_pedido.php", {
        id_usuario: currentUser.id,
        total: cartTotal,
        tipo_servicio: servicio,
        direccion: servicio === "Domicilio" ? direccion : "",
      });
      if (pedido.estado !== "ok") return alert("❌ Error al crear el pedido: " + pedido.mensaje);

      // 2. Envío (solo domicilio)
      if (servicio === "Domicilio") {
        const envio = await apiPost("crear_envio.php", { id_pedido: pedido.id_pedido, direccion });
        if (envio.estado !== "ok") {
          return alert("❌ El pedido se creó, pero no se pudo registrar el envío:\n" + envio.mensaje);
        }
      }

      // 3. Pago
      const datosPago = { id_pedido: pedido.id_pedido };
      if (pago === "PSE") {
        datosPago.metodo_pago = "PSE";
        datosPago.banco = f.pseBanco;
        datosPago.nombre_titular = f.pseNombre.trim();
        datosPago.documento = String(f.pseDoc).trim();
      } else if (pago === "Tarjeta de Crédito") {
        datosPago.metodo_pago = "Tarjeta de Crédito";
        datosPago.nombre_titular = f.cardNombre.trim();
      } else {
        datosPago.metodo_pago = "Pagar en Efectivo";
      }
      const resPago = await apiPost("registrar_pago.php", datosPago);
      if (resPago.estado !== "ok") {
        return alert("❌ El pedido se creó, pero hubo un error al registrar el pago: " + resPago.mensaje);
      }

      // 4. Detalle de productos
      for (const item of cart) {
        const d = await apiPost("registrar_detalle.php", {
          id_pedido: pedido.id_pedido,
          id_producto: item.product.id,
          cantidad: item.qty,
          precio_unitario: item.product.price,
        });
        if (d.estado !== "ok") {
          return alert(
            "❌ El pedido y el pago se registraron, pero hubo un error al guardar un producto: " + d.mensaje
          );
        }
      }

      // 5. Descontar stock
      for (const c of cart) {
        const s = await apiPost("descontar_stock.php", { id_producto: c.product.id, cantidad: c.qty });
        if (s.estado !== "ok") {
          return alert("❌ No se pudo descontar el stock de " + c.product.name + ":\n" + s.mensaje);
        }
      }

      alert(
        "🎉 ¡Pedido registrado correctamente!\n\n" +
          "Número de pedido: #" + pedido.id_pedido + "\n" +
          "Total: $" + cop(cartTotal) + " COP\n\n" +
          "El pago será gestionado por el módulo correspondiente."
      );

      clearCart();
      setF(vacio);
      loadProducts(); // refresca el stock desde MySQL
      navigateTo("home");
    } catch (error) {
      console.error("ERROR:", error);
      alert("❌ No fue posible registrar el pedido en el servidor.");
    } finally {
      setEnviando(false);
    }
  };

  const metodos = servicio === "Domicilio" ? PAGOS_DOMICILIO : PAGOS_LOCAL;

  return (
    <div className="view active-view">
      <div className="cart-container">
        <div className="cart-items-side">
          <h3 style={{ marginBottom: 15 }}>
            <i className="fa-solid fa-cart-shopping"></i> Tu Carrito
          </h3>

          {cart.length === 0 ? (
            <p style={{ color: "var(--gray)", textAlign: "center", padding: 20, fontWeight: 600 }}>
              El carrito de compras está vacío.
            </p>
          ) : (
            cart.map((c, idx) => (
              <div className="cart-item" key={c.product.id}>
                <div>
                  <h4 style={{ fontSize: 15, fontWeight: 700 }}>{c.product.name}</h4>
                  <span style={{ fontSize: 12, color: "var(--gray)", fontWeight: 600 }}>
                    {c.qty} Unid. x ${cop(c.product.price)}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontWeight: 800, color: "var(--primary)" }}>${cop(c.qty * c.product.price)}</span>
                  <i
                    className="fa-solid fa-trash-can"
                    style={{ color: "#dc3545", cursor: "pointer" }}
                    onClick={() => removeFromCart(idx)}
                  ></i>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="checkout-side">
          <h3 style={{ borderBottom: "2px solid var(--light-gray)", paddingBottom: 8, marginBottom: 12 }}>
            Facturación
          </h3>
          <div style={{ margin: "15px 0", fontSize: 18, fontWeight: 800, display: "flex", justifyContent: "space-between" }}>
            <span>Total Orden:</span>
            <span style={{ color: "var(--primary)", fontSize: 22 }}>${cop(cartTotal)}</span>
          </div>

          <label style={{ fontWeight: 700, fontSize: 12, color: "var(--gray)" }}>1. MODALIDAD DE SERVICIO</label>
          <div className="radio-group">
            {SERVICIOS.map(([valor, label]) => (
              <label className="radio-label" key={valor}>
                <input
                  type="radio"
                  name="delivery-type"
                  checked={servicio === valor}
                  onChange={() => cambiarServicio(valor)}
                />{" "}
                {label}
              </label>
            ))}
          </div>

          <div className="dynamic-fields" style={{ display: servicio === "Domicilio" ? "block" : "none" }}>
            <div className="form-group">
              <label>Dirección de Domicilio *</label>
              <input
                type="text"
                placeholder="Ej: Calle 45 #12-34"
                value={f.direccion}
                onChange={set("direccion")}
              />
            </div>
          </div>

          <label style={{ fontWeight: 700, fontSize: 12, color: "var(--gray)", marginTop: 15, display: "block" }}>
            2. PASARELA DE PAGO
          </label>
          <div className="radio-group">
            {metodos.map(([valor, label]) => (
              <label className="radio-label" key={valor}>
                <input type="radio" name="payment-method" checked={pago === valor} onChange={() => setPago(valor)} />{" "}
                {label}
              </label>
            ))}
          </div>

          <div className="dynamic-fields" style={{ display: pago === "PSE" ? "block" : "none" }}>
            <div className="form-group">
              <label>Tipo de Persona</label>
              <select value={f.pseTipo} onChange={set("pseTipo")}>
                <option value="Natural">Natural (Particular)</option>
                <option value="Juridica">Jurídica (Empresa)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Banco Cooperante</label>
              <select value={f.pseBanco} onChange={set("pseBanco")}>
                <option value="">-- Elige tu Entidad --</option>
                <option value="Bancolombia">Bancolombia</option>
                <option value="Davivienda">Davivienda</option>
                <option value="Nequi">Nequi</option>
                <option value="Daviplata">Daviplata</option>
              </select>
            </div>
            <div className="form-group">
              <label>Nombre Completo del Titular</label>
              <input type="text" placeholder="Como aparece en el banco" value={f.pseNombre} onChange={set("pseNombre")} />
            </div>
            <div className="form-group">
              <label>Número de Documento (Cédula/NIT)</label>
              <input type="number" placeholder="Número de identificación" value={f.pseDoc} onChange={set("pseDoc")} />
            </div>
          </div>

          <div className="dynamic-fields" style={{ display: pago === "Tarjeta de Crédito" ? "block" : "none" }}>
            <div className="form-group">
              <label>Nombre en la Tarjeta</label>
              <input type="text" placeholder="Ej: JUAN PEREZ" value={f.cardNombre} onChange={set("cardNombre")} />
            </div>
            <div className="form-group">
              <label>Número de Tarjeta</label>
              <input type="text" placeholder="0000 0000 0000 0000" value={f.cardNum} onChange={set("cardNum")} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Vencimiento</label>
                <input type="text" placeholder="MM/AA" maxLength={5} value={f.cardExp} onChange={set("cardExp")} />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Código CVV</label>
                <input
                  type="password"
                  placeholder="***"
                  maxLength={4}
                  autoComplete="new-password"
                  value={f.cardCvc}
                  onChange={set("cardCvc")}
                />
              </div>
            </div>
          </div>

          <button
            className="btn-add-cart"
            style={{ background: "var(--success)", marginTop: 20, opacity: enviando ? 0.6 : 1 }}
            onClick={procesar}
            disabled={enviando}
          >
            <i className="fa-solid fa-circle-check"></i> {enviando ? "Procesando..." : "Enviar y Procesar Pedido"}
          </button>
        </div>
      </div>
    </div>
  );
}
