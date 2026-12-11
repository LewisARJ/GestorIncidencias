import { iniciarCrud } from "./crud.js";

iniciarCrud({
  ruta: "/tecnicos",
  singular: "técnico",
  plural: "técnicos",
  campos: [
    { nombre: "nombre", etiqueta: "Nombre" },
    { nombre: "especialidad", etiqueta: "Especialidad" }
  ]
});
