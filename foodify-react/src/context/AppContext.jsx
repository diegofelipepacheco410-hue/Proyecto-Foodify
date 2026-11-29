import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiGet, apiPost } from "../api.js";

const AppContext = createContext(null);

export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [view, setView] = useState("home");
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]); // [{ product, qty }]
  const [currentUser, setCurrentUser] = useState(null); // { id, name, email, role }
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modal, setModal] = useState(null); // "login" | "register" | null
  const [receiptId, setReceiptId] = useState(null);

  // ---------- Navegación ----------
  const navigateTo = useCallback((id) => {
    setView(id);
    window.scrollTo(0, 0);
  }, []);

  // ---------- Productos ----------
  const loadProducts = useCallback(async () => {
    try {
      const data = await apiGet("obtener_productos.php");
      if (!Array.isArray(data)) throw new Error("La respuesta de MySQL no es un arreglo");
      setProducts(data);
    } catch (error) {
      console.error("❌ Error cargando productos desde MySQL:", error);
      alert("❌ No se pudieron cargar los productos desde la base de datos.");
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openProductDetail = useCallback(
    (productId) => {
      const p = products.find((x) => x.id === productId);
      if (!p) return;
      setSelectedProduct(p);
      navigateTo("detail");
    },
    [products, navigateTo]
  );

  // ---------- Carrito ----------
  const addToCart = useCallback((product, qty) => {
    setCart((prev) => {
      const exists = prev.find((i) => i.product.id === product.id);
      if (exists) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { product, qty }];
    });
  }, []);

  const removeFromCart = useCallback((idx) => {
    setCart((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = cart.reduce((acc, c) => acc + c.qty, 0);
  const cartTotal = cart.reduce((acc, c) => acc + c.qty * c.product.price, 0);

  // ---------- Sesión ----------
  const login = useCallback(async (correo, contrasena) => {
    const r = await apiPost("iniciar_sesion.php", { correo, contrasena });
    if (r.estado !== "ok") return { ok: false, mensaje: r.mensaje };

    const u = r.usuario;
    const user = { id: u.id_usuario, name: u.nombre, email: u.correo, role: u.rol };
    setCurrentUser(user);
    return { ok: true, user };
  }, []);

  const register = useCallback(async (nombre, correo, contrasena) => {
    const r = await apiPost("registrar_usuario.php", { nombre, correo, contrasena });
    if (r.estado !== "ok") return { ok: false, mensaje: r.mensaje };

    const user = { id: r.id_usuario, name: r.nombre, email: r.correo, role: r.rol };
    setCurrentUser(user);
    return { ok: true, user };
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setCart([]);
    alert("Sesión finalizada. Volviendo al entorno comercial público.");
    navigateTo("home");
  }, [navigateTo]);

  const value = useMemo(
    () => ({
      view, navigateTo,
      products, setProducts, loadProducts,
      selectedProduct, openProductDetail,
      cart, addToCart, removeFromCart, clearCart, cartCount, cartTotal,
      currentUser, login, register, logout,
      modal, setModal,
      receiptId, setReceiptId,
    }),
    [
      view, navigateTo, products, loadProducts, selectedProduct, openProductDetail,
      cart, addToCart, removeFromCart, clearCart, cartCount, cartTotal,
      currentUser, login, register, logout, modal, receiptId,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
