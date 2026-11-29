// En desarrollo, Vite reenvía /api/* hacia tu carpeta PHP (ver vite.config.js).
// Si publicas el build dentro de la misma carpeta de los PHP, usa VITE_API_BASE="".
const BASE = import.meta.env.VITE_API_BASE ?? "/api";

const url = (archivo) => `${BASE}/${archivo}`;

/** GET que devuelve JSON */
export async function apiGet(archivo) {
  const res = await fetch(url(archivo));
  if (!res.ok) throw new Error(`Error HTTP ${res.status} en ${archivo}`);
  return res.json();
}

/** POST x-www-form-urlencoded (igual que el proyecto original) que devuelve JSON */
export async function apiPost(archivo, datos = {}) {
  const body = new URLSearchParams();
  Object.entries(datos).forEach(([k, v]) => body.append(k, v ?? ""));

  const res = await fetch(url(archivo), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const texto = await res.text();
  try {
    return JSON.parse(texto);
  } catch {
    console.error(`Respuesta no válida de ${archivo}:`, texto);
    throw new Error("El servidor devolvió una respuesta que no es JSON.");
  }
}

export const cop = (n) => Number(n).toLocaleString("es-CO");
