import { iniciarCrud } from "./crud.js";

iniciarCrud({
  ruta: "/usuarios",
  singular: "usuario",
  plural: "usuarios",
  campos: [
    { nombre: "nombre", etiqueta: "Nombre" },
    { nombre: "departamento", etiqueta: "Departamento" },
    { nombre: "correo", etiqueta: "Correo" }
  ]
});
