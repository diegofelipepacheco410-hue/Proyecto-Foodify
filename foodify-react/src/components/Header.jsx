import { useApp } from "../context/AppContext.jsx";

export default function Header() {
  const { view, navigateTo, currentUser, logout, setModal } = useApp();

  const role = currentUser?.role;
  const verPedidos = role === "cliente";
  const verCocina = role === "admin" || role === "cocina";
  const verCaja = role === "admin" || role === "caja";
  const verAdmin = role === "admin";

  const cls = (id) => (view === id ? "active" : "");

  return (
    <header>
      <div className="nav-container">
        <div className="logo-area" onClick={() => navigateTo("home")}>
          <div className="logo-m">F</div>
          <div className="logo-text">Foodify Menu</div>
        </div>

        <nav className="nav-links">
          <a onClick={() => navigateTo("home")} className={cls("home")}>Inicio</a>
          <a onClick={() => navigateTo("menu")} className={cls("menu")}>Menú</a>

          {verPedidos && (
            <a onClick={() => navigateTo("pedidos")} className={cls("pedidos")}>
              <i className="fa-solid fa-truck"></i> Mis pedidos
            </a>
          )}
          {verCocina && (
            <a onClick={() => navigateTo("cocina")} className={cls("cocina")}>
              <i className="fa-solid fa-fire-burner"></i> Cocina
            </a>
          )}
          {verCaja && (
            <a onClick={() => navigateTo("caja")} className={cls("caja")}>
              <i className="fa-solid fa-cash-register"></i> Caja
            </a>
          )}
          {verAdmin && (
            <a onClick={() => navigateTo("admin")} className={cls("admin")}>
              <i className="fa-solid fa-gears"></i> Admin
            </a>
          )}

          {!currentUser ? (
            <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
              <a onClick={() => setModal("login")}>Iniciar Sesión</a>
              <a onClick={() => setModal("register")} className="btn-register">Registrarse</a>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
              <span className="user-tag">
                <i className="fa-solid fa-user-gear"></i> {currentUser.name}
              </span>
              <a onClick={logout} className="btn-logout">Salir</a>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
