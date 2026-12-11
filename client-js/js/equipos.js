import { iniciarCrud } from "./crud.js";

iniciarCrud({
  ruta: "/equipos",
  singular: "equipo",
  plural: "equipos",
  campos: [
    { nombre: "codigo", etiqueta: "Código" },
    { nombre: "tipo", etiqueta: "Tipo" },
    {
      nombre: "estado",
      etiqueta: "Estado",
      opciones: ["Operativo", "En reparación", "Fuera de servicio"]
    }
  ]
});
