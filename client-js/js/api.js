import { API_URL } from "./config.js";

async function request(ruta, metodo = "GET", cuerpo = null) {
  const opciones = { method: metodo, headers: { "Content-Type": "application/json" } };
  if (cuerpo !== null) opciones.body = JSON.stringify(cuerpo);

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, opciones);
  } catch {
    return {
      success: false,
      message: "No se pudo conectar con la API. Verifica que esté encendida.",
      data: null,
      statusCode: 0
    };
  }

  let json = null;
  try {
    json = await respuesta.json();
  } catch {
    // la respuesta no trae cuerpo
  }

  // La API siempre responde con { success, message, data, statusCode }
  if (json && typeof json.success === "boolean") return json;

  return {
    success: false,
    message: (json && json.title) || `Error inesperado (${respuesta.status}).`,
    data: null,
    statusCode: respuesta.status
  };
}

export const api = {
  get: (ruta) => request(ruta, "GET"),
  post: (ruta, cuerpo) => request(ruta, "POST", cuerpo),
  put: (ruta, cuerpo) => request(ruta, "PUT", cuerpo),
  delete: (ruta) => request(ruta, "DELETE")
};
