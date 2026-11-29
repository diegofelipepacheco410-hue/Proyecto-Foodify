import { useApp } from "./context/AppContext.jsx";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import FloatingCart from "./components/FloatingCart.jsx";
import AuthModals from "./components/AuthModals.jsx";
import ReceiptModal from "./components/ReceiptModal.jsx";
import Home from "./views/Home.jsx";
import Menu from "./views/Menu.jsx";
import ProductDetail from "./views/ProductDetail.jsx";
import MisPedidos from "./views/MisPedidos.jsx";
import Cart from "./views/Cart.jsx";
import Cocina from "./views/Cocina.jsx";
import Caja from "./views/Caja.jsx";
import Admin from "./views/Admin.jsx";

// Qué roles pueden ver cada vista protegida
const ACCESO = {
  pedidos: ["cliente"],
  cocina: ["admin", "cocina"],
  caja: ["admin", "caja"],
  admin: ["admin"],
};

export default function App() {
  const { view, currentUser } = useApp();

  const permitido = !ACCESO[view] || (currentUser && ACCESO[view].includes(currentUser.role));
  const vista = permitido ? view : "home";

  return (
    <>
      <Header />

      {vista === "home" && <Home />}
      {vista === "menu" && <Menu />}
      {vista === "detail" && <ProductDetail />}
      {vista === "pedidos" && <MisPedidos />}
      {vista === "cart" && <Cart />}
      {vista === "cocina" && <Cocina />}
      {vista === "caja" && <Caja />}
      {vista === "admin" && <Admin />}

      <FloatingCart />
      <Footer />
      <AuthModals />
      <ReceiptModal />
    </>
  );
}
