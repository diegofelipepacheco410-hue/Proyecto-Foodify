import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";

const DESTINO_STAFF = { admin: "admin", cocina: "cocina", caja: "caja" };

export default function AuthModals() {
  const { modal, setModal, login, register, navigateTo } = useApp();

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");

  const cambiarModal = (a) => {
    setModal(null);
    setTimeout(() => setModal(a), 250);
  };

  const onLogin = async (e) => {
    e.preventDefault();
    const correo = loginEmail.trim();
    if (!correo || !loginPass) return alert("⚠️ Completa todos los campos.");

    try {
      const r = await login(correo, loginPass);

      if (!r.ok) {
        return alert("❌ " + (r.mensaje || "Correo o contraseña incorrectos."));
      }

      setModal(null);
      setLoginEmail("");
      setLoginPass("");

      const rol = r.user.role;
      if (DESTINO_STAFF[rol]) {
        navigateTo(DESTINO_STAFF[rol]);
        alert(
          "🔒 MÓDULO PRIVADO CONECTADO\nBienvenido, " + r.user.name + " [Rol: " + rol.toUpperCase() + "]"
        );
      } else {
        alert("🎉 ¡Bienvenido de nuevo, " + r.user.name + "!");
        navigateTo("menu");
      }
    } catch (error) {
      console.error("ERROR:", error);
      alert("❌ Error al conectar con el servidor.");
    }
  };

  const onRegister = async (e) => {
    e.preventDefault();
    const nombre = regName.trim();
    const correo = regEmail.trim();
    if (!nombre || !correo || !regPass) return alert("⚠️ Completa todos los campos.");

    try {
      const r = await register(nombre, correo, regPass);
      if (!r.ok) return alert("❌ " + r.mensaje);

      setModal(null);
      alert("🎉 Registro exitoso. Bienvenido " + nombre);
      setRegName("");
      setRegEmail("");
      setRegPass("");
      navigateTo("menu");
    } catch (error) {
      console.error("ERROR REAL:", error);
      alert("❌ Error:\n\n" + error.message);
    }
  };

  return (
    <>
      <div className={"modal" + (modal === "login" ? " active" : "")}>
        <div className="modal-content">
          <i className="fa-solid fa-xmark close-modal" onClick={() => setModal(null)}></i>
          <h2 style={{ fontWeight: 800, marginBottom: 5 }}>Iniciar Sesión</h2>
          <p style={{ fontSize: 12, color: "var(--gray)", marginBottom: 15 }}>
            Ingresa tus credenciales del personal o de cliente.
          </p>
          <form onSubmit={onLogin}>
            <div className="form-group">
              <label>Correo Electrónico</label>
              <input
                type="email"
                required
                placeholder="ejemplo@foodify.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                required
                placeholder="******"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-submit">Ingresar al Sistema</button>
          </form>
          <div className="modal-switch">
            ¿Eres nuevo cliente? <span onClick={() => cambiarModal("register")}>Regístrate</span>
          </div>
        </div>
      </div>

      <div className={"modal" + (modal === "register" ? " active" : "")}>
        <div className="modal-content">
          <i className="fa-solid fa-xmark close-modal" onClick={() => setModal(null)}></i>
          <h2 style={{ fontWeight: 800, marginBottom: 15 }}>Crear Cuenta Cliente</h2>
          <form onSubmit={onRegister}>
            <div className="form-group">
              <label>Nombre Completo</label>
              <input
                type="text"
                required
                placeholder="Tu Nombre"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Correo Electrónico</label>
              <input
                type="email"
                required
                placeholder="correo@ejemplo.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                required
                minLength={6}
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-submit">Registrarme</button>
          </form>
          <div className="modal-switch">
            ¿Ya posees cuenta? <span onClick={() => cambiarModal("login")}>Inicia Sesión</span>
          </div>
        </div>
      </div>
    </>
  );
}
