import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import { apiPost } from "../api.js";

const inputStyle = {
  padding: 10,
  border: "1px solid var(--light-gray)",
  borderRadius: 6,
  fontSize: 13,
};

export default function Footer() {
  const { currentUser } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async () => {
    if (!currentUser) {
      alert("⚠️ ACCESO RESTRINGIDO\nDebes registrarte e iniciar sesión con tu cuenta para poder enviar una opinión.");
      return;
    }
    if (!name.trim() || !email.trim() || !msg.trim()) {
      alert("⚠️ Por favor, rellena todos los campos antes de enviar tu mensaje.");
      return;
    }

    setEnviando(true);

    try {
      const r = await apiPost("registrar_opinion.php", {
        id_usuario: currentUser.id,
        nombre: name.trim(),
        correo: email.trim(),
        mensaje: msg.trim(),
      });

      if (r.estado !== "ok") return alert("❌ No se pudo enviar tu opinión:\n" + r.mensaje);

      alert(`✨ ¡Gracias ${currentUser.name}!\nTu opinión ha sido enviada con éxito al panel de administración.`);
      setMsg("");
    } catch (error) {
      console.error("Error enviando opinión:", error);
      alert("❌ No fue posible enviar tu opinión al servidor.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <footer>
      <div
        className="footer-container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 30,
          maxWidth: 1200,
          margin: "0 auto",
          padding: "40px 20px",
        }}
      >
        <div className="footer-col">
          <h3>Contacto</h3>
          <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6, marginTop: 10 }}>
            📍 Bogotá, Colombia<br />
            📞 Celular / WhatsApp: +57 300 123 4567<br />
            ✉️ Correo: soporte@foodifymenu.com
          </p>
          <div className="social-icons" style={{ marginTop: 15, display: "flex", gap: 10 }}>
            <a href="#" title="Facebook" style={{ color: "var(--dark)", fontSize: 18 }}>
              <i className="fa-brands fa-facebook"></i>
            </a>
            <a href="#" title="Instagram" style={{ color: "var(--dark)", fontSize: 18 }}>
              <i className="fa-brands fa-instagram"></i>
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h3>Horarios de Atención</h3>
          <p style={{ color: "var(--gray)", fontSize: 13, lineHeight: 1.6, marginTop: 10 }}>
            <b>Lunes a Viernes:</b><br />
            11:30 AM - 9:30 PM<br /><br />
            <b>Sábados, Domingos y Festivos:</b><br />
            11:30 AM - 11:00 PM
          </p>
        </div>

        <div className="footer-col" style={{ gridColumn: "span 2" }}>
          <h3>Déjanos tu Opinión</h3>
          <p style={{ color: "var(--gray)", fontSize: 12, marginBottom: 8 }}>
            Debes estar registrado e iniciar sesión para enviar tus sugerencias.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                placeholder="Tu Nombre"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ ...inputStyle, width: "50%" }}
              />
              <input
                type="email"
                placeholder="Tu Correo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ ...inputStyle, width: "50%" }}
              />
            </div>
            <textarea
              placeholder="Escribe tu mensaje o sugerencia aquí..."
              rows={3}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              style={{ ...inputStyle, width: "100%", resize: "none" }}
            />
            <button
              type="button"
              className="btn-action"
              style={{
                background: "var(--primary)",
                alignSelf: "flex-end",
                padding: "10px 24px",
                color: "white",
                border: "none",
                borderRadius: 6,
                fontWeight: "bold",
                cursor: "pointer",
              }}
              onClick={enviar}
              disabled={enviando}
            >
              {enviando ? "Enviando..." : "Enviar Comentario"}
            </button>
          </div>
        </div>
      </div>

      <div
        className="footer-bottom"
        style={{
          textAlign: "center",
          padding: 20,
          borderTop: "1px solid var(--light-gray)",
          fontSize: 12,
          color: "var(--gray)",
        }}
      >
        <p>&copy; 2026 Foodify Menu - Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
