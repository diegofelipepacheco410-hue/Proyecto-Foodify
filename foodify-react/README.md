# Foodify – React

Migración de `index.html` a React (Vite). El backend PHP/MySQL no cambia.

## Puesta en marcha
1. Copia `.env.example` a `.env` y ajusta `VITE_PHP_TARGET` a la URL de tu carpeta PHP
   (ej. `http://localhost/foodify`, con Apache/XAMPP encendido).
2. `npm install`
3. `npm run dev` → http://localhost:3000
4. Ejecuta una sola vez `crear_empleados.php` en el navegador para que existan
   admin@foodify.com, cocina@foodify.com y caja@foodify.com en la base de datos.

El proxy de Vite reenvía `/api/*` a tu carpeta PHP, así no hay problemas de CORS.

## Estructura
- `src/context/AppContext.jsx` → estado global (sesión, carrito, productos, vista actual)
- `src/api.js` → fetch a los .php
- `src/components/` → Header, Footer, FloatingCart, AuthModals, ReceiptModal
- `src/views/` → Home, Menu, ProductDetail, MisPedidos, Cart, Cocina, Caja, Admin
- `src/index.css` → el CSS original sin cambios
