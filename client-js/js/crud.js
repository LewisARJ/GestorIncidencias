import { api } from "./api.js";
import { esc, toast } from "./ui.js";

// Construye una pantalla completa de listado, búsqueda, alta, edición y baja
// a partir de la configuración de cada recurso.
export async function iniciarCrud(config) {
  const app = document.getElementById("app");

  app.innerHTML = `
    <section class="herramientas">
      <label>Buscar
        <input type="search" id="buscador" placeholder="Escribe para filtrar...">
      </label>
      <button id="btn-nuevo" class="primario">+ Nuevo ${esc(config.singular)}</button>
    </section>

    <div class="tabla-contenedor">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            ${config.campos.map((c) => `<th>${esc(c.etiqueta)}</th>`).join("")}
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody id="tabla-cuerpo"></tbody>
      </table>
    </div>

    <dialog id="dialogo">
      <form id="formulario">
        <h2 id="titulo-dialogo"></h2>
        <div class="campos">
          ${config.campos.map(crearCampo).join("")}
        </div>
        <div class="botones">
          <button type="button" id="btn-cancelar">Cancelar</button>
          <button type="submit" class="primario">Guardar</button>
        </div>
      </form>
    </dialog>`;

  const cuerpo = document.getElementById("tabla-cuerpo");
  const buscador = document.getElementById("buscador");
  const dialogo = document.getElementById("dialogo");
  const formulario = document.getElementById("formulario");

  let registros = [];
  let editandoId = null;

  function crearCampo(campo) {
    if (campo.opciones) {
      const opciones = campo.opciones
        .map((o) => `<option value="${esc(o)}">${esc(o)}</option>`)
        .join("");
      return `<label>${esc(campo.etiqueta)}<select name="${campo.nombre}">${opciones}</select></label>`;
    }
    return `<label>${esc(campo.etiqueta)}<input type="text" name="${campo.nombre}" autocomplete="off"></label>`;
  }

  async function cargar() {
    const r = await api.get(config.ruta);
    if (!r.success) {
      toast(r.message, "error");
      registros = [];
    } else {
      registros = r.data;
    }
    pintar();
  }

  function pintar() {
    const texto = buscador.value.trim().toLowerCase();
    const visibles = registros.filter(
      (reg) =>
        !texto ||
        config.campos.some((c) => String(reg[c.nombre] ?? "").toLowerCase().includes(texto))
    );

    if (visibles.length === 0) {
      cuerpo.innerHTML = `<tr><td colspan="${config.campos.length + 2}" class="vacio">No hay ${esc(config.plural)} para mostrar.</td></tr>`;
      return;
    }

    cuerpo.innerHTML = visibles
      .map(
        (reg) => `
      <tr>
        <td>${reg.id}</td>
        ${config.campos.map((c) => `<td>${esc(reg[c.nombre])}</td>`).join("")}
        <td>
          <div class="fila-botones">
            <button data-accion="editar" data-id="${reg.id}">Editar</button>
            <button class="peligro" data-accion="eliminar" data-id="${reg.id}">Eliminar</button>
          </div>
        </td>
      </tr>`
      )
      .join("");
  }

  function abrir(registro) {
    editandoId = registro ? registro.id : null;
    document.getElementById("titulo-dialogo").textContent = registro
      ? `Editar ${config.singular} #${registro.id}`
      : `Nuevo ${config.singular}`;
    formulario.reset();
    if (registro) {
      config.campos.forEach((c) => {
        formulario.elements[c.nombre].value = registro[c.nombre] ?? "";
      });
    }
    dialogo.showModal();
  }

  async function guardar(evento) {
    evento.preventDefault();
    const datos = {};
    config.campos.forEach((c) => {
      datos[c.nombre] = formulario.elements[c.nombre].value;
    });

    const r =
      editandoId === null
        ? await api.post(config.ruta, datos)
        : await api.put(`${config.ruta}/${editandoId}`, datos);

    if (!r.success) {
      toast(r.message, "error");
      return;
    }

    toast(r.message || "Cambios guardados.");
    dialogo.close();
    await cargar();
  }

  async function eliminar(id) {
    if (!confirm(`¿Eliminar ${config.singular} #${id}?`)) return;
    const r = await api.delete(`${config.ruta}/${id}`);
    toast(r.message || "Operación realizada.", r.success ? "ok" : "error");
    if (r.success) await cargar();
  }

  cuerpo.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button");
    if (!boton) return;
    const id = Number(boton.dataset.id);
    if (boton.dataset.accion === "editar") abrir(registros.find((r) => r.id === id));
    if (boton.dataset.accion === "eliminar") eliminar(id);
  });

  buscador.addEventListener("input", pintar);
  document.getElementById("btn-nuevo").addEventListener("click", () => abrir(null));
  document.getElementById("btn-cancelar").addEventListener("click", () => dialogo.close());
  formulario.addEventListener("submit", guardar);

  await cargar();
}
