// Escapa el texto antes de insertarlo en el HTML, para evitar inyección de código.
export function esc(valor) {
  const reemplazos = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(valor ?? "").replace(/[&<>"']/g, (c) => reemplazos[c]);
}

export function toast(mensaje, tipo = "ok") {
  const contenedor = document.getElementById("toasts");
  const aviso = document.createElement("div");
  aviso.className = `toast ${tipo}`;
  aviso.textContent = mensaje;
  contenedor.appendChild(aviso);
  setTimeout(() => aviso.remove(), 4000);
}

export function formatearFecha(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("es-DO", { dateStyle: "medium", timeStyle: "short" });
}

// Convierte "En proceso" en "enproceso" para usarlo como nombre de clase CSS.
export function clase(texto) {
  return String(texto ?? "").toLowerCase().replace(/[^a-z]/g, "");
}

// Genera las <option> de un <select> a partir de una lista.
export function opciones(lista, campoValor, campoTexto, textoVacio) {
  const vacia = textoVacio ? `<option value="">${esc(textoVacio)}</option>` : "";
  return vacia + lista
    .map((x) => `<option value="${esc(x[campoValor])}">${esc(x[campoTexto])}</option>`)
    .join("");
}
