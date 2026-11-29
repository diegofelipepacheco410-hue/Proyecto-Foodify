import { useApp } from "../context/AppContext.jsx";

const FEATURES = [
  ["fa-utensils", "Comida Deliciosa", "Los mejores ingredientes para los mejores sabores"],
  ["fa-clock", "Entrega Rápida", "Tu pedido listo en tiempo récord"],
  ["fa-basket-shopping", "Fácil de Ordenar", "Sistema simple e intuitivo para tus pedidos"],
  ["fa-shield-halved", "Seguro y Confiable", "Tus datos protegidos en todo momento"],
];

export default function Home() {
  const { navigateTo, setModal, currentUser } = useApp();

  return (
    <div className="view active-view">
      <section className="hero">
        <h1>Bienvenido a Foodify Menu</h1>
        <p>Tu restaurante de comida rápida favorito. Ordena fácil y rápido desde nuestra plataforma digital.</p>
        <div className="hero-btns">
          <button className="btn-white" onClick={() => navigateTo("menu")}>Ver Menú</button>
          {!currentUser && (
            <button className="btn-outline" onClick={() => setModal("register")}>Registrarse</button>
          )}
        </div>
      </section>

      <section className="features">
        <h2>¿Por qué elegir Foodify Menu?</h2>
        <div className="features-grid">
          {FEATURES.map(([icon, titulo, texto]) => (
            <div className="feature-card" key={titulo}>
              <div className="feature-icon"><i className={`fa-solid ${icon}`}></i></div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta-section">
        <h2>¿Listo para ordenar?</h2>
        <p style={{ color: "var(--gray)", marginBottom: 20 }}>
          Regístrate ahora y disfruta de la mejor comida rápida con delivery a domicilio
        </p>
        <button
          className="btn-white"
          style={{ background: "var(--primary)", color: "white", padding: "14px 35px" }}
          onClick={() => navigateTo("menu")}
        >
          Comenzar Ahora
        </button>
      </section>
    </div>
  );
}
