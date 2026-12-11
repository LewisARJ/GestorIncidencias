import { api } from "./api.js";
import { esc, toast, formatearFecha, clase, opciones } from "./ui.js";

const filtroEstado = document.getElementById("filtro-estado");
const cuerpo = document.getElementById("tabla-cuerpo");
const dialogo = document.getElementById("dialogo");
const formulario = document.getElementById("formulario");
const camposCrear = document.getElementById("campos-crear");
const camposEditar = document.getElementById("campos-editar");

let usuarios = [];
let equipos = [];
let tecnicos = [];
let incidencias = [];
let editandoId = null;

const nombreDe = (lista, id, campo, vacio = "—") =>
  lista.find((x) => x.id === id)?.[campo] ?? vacio;

async function cargarCatalogos() {
  const [u, e, t] = await Promise.all([
    api.get("/usuarios"),
    api.get("/equipos"),
    api.get("/tecnicos")
  ]);
  const fallo = [u, e, t].find((r) => !r.success);
  if (fallo) toast(fallo.message, "error");
  usuarios = u.data ?? [];
  equipos = e.data ?? [];
  tecnicos = t.data ?? [];
}

async function cargarIncidencias() {
  const filtro = filtroEstado.value ? `?estado=${encodeURIComponent(filtroEstado.value)}` : "";
  const r = await api.get(`/incidencias${filtro}`);
  if (!r.success) {
    toast(r.message, "error");
    incidencias = [];
  } else {
    incidencias = r.data;
  }
  pintarTabla();
}

function pintarTabla() {
  if (incidencias.length === 0) {
    cuerpo.innerHTML = '<tr><td colspan="9" class="vacio">No hay incidencias para mostrar.</td></tr>';
    return;
  }

  cuerpo.innerHTML = incidencias
    .map(
      (i) => `
    <tr>
      <td>${i.id}</td>
      <td>${esc(i.descripcion)}${i.solucion ? `<br><small>Solución: ${esc(i.solucion)}</small>` : ""}</td>
      <td><span class="badge ${clase(i.prioridad)}">${esc(i.prioridad)}</span></td>
      <td><span class="badge ${clase(i.estado)}">${esc(i.estado)}</span></td>
      <td>${esc(formatearFecha(i.fechaReporte))}</td>
      <td>${esc(nombreDe(usuarios, i.usuarioId, "nombre"))}</td>
      <td>${esc(nombreDe(equipos, i.equipoId, "codigo"))}</td>
      <td>${esc(nombreDe(tecnicos, i.tecnicoId, "nombre", "Sin asignar"))}</td>
      <td>
        <div class="fila-botones">
          <button data-accion="editar" data-id="${i.id}">Editar</button>
          <button class="peligro" data-accion="eliminar" data-id="${i.id}">Eliminar</button>
        </div>
      </td>
    </tr>`
    )
    .join("");
}

function abrirCrear() {
  editandoId = null;
  document.getElementById("titulo-dialogo").textContent = "Nueva incidencia";
  document.getElementById("sel-usuario").innerHTML = opciones(usuarios, "id", "nombre", "Selecciona un usuario");
  document.getElementById("sel-equipo").innerHTML = opciones(equipos, "id", "codigo", "Selecciona un equipo");
  formulario.reset();
  camposCrear.hidden = false;
  camposEditar.hidden = true;
  dialogo.showModal();
}

function abrirEditar(id) {
  const incidencia = incidencias.find((i) => i.id === id);
  if (!incidencia) return;

  editandoId = id;
  document.getElementById("titulo-dialogo").textContent = `Editar incidencia #${id}`;
  document.getElementById("texto-descripcion").textContent = incidencia.descripcion;
  document.getElementById("sel-tecnico").innerHTML = opciones(tecnicos, "id", "nombre", "Sin asignar");
  formulario.reset();
  formulario.elements.prioridadEditar.value = incidencia.prioridad;
  formulario.elements.estado.value = incidencia.estado;
  formulario.elements.tecnicoId.value = incidencia.tecnicoId ?? "";
  formulario.elements.solucion.value = incidencia.solucion ?? "";
  camposCrear.hidden = true;
  camposEditar.hidden = false;
  dialogo.showModal();
}

async function eliminar(id) {
  if (!confirm(`¿Eliminar la incidencia #${id}?`)) return;
  const r = await api.delete(`/incidencias/${id}`);
  toast(r.message || "Operación realizada.", r.success ? "ok" : "error");
  if (r.success) await cargarIncidencias();
}

async function guardar(evento) {
  evento.preventDefault();
  const datos = new FormData(formulario);
  let r;

  if (editandoId === null) {
    r = await api.post("/incidencias", {
      descripcion: datos.get("descripcion"),
      prioridad: datos.get("prioridadCrear"),
      usuarioId: Number(datos.get("usuarioId")),
      equipoId: Number(datos.get("equipoId"))
    });
  } else {
    r = await api.put(`/incidencias/${editandoId}`, {
      prioridad: datos.get("prioridadEditar"),
      estado: datos.get("estado"),
      solucion: datos.get("solucion"),
      tecnicoId: datos.get("tecnicoId") ? Number(datos.get("tecnicoId")) : null
    });
  }

  if (!r.success) {
    toast(r.message, "error");
    return;
  }

  toast(r.message || "Cambios guardados.");
  dialogo.close();
  await cargarIncidencias();
}

cuerpo.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button");
  if (!boton) return;
  const id = Number(boton.dataset.id);
  if (boton.dataset.accion === "editar") abrirEditar(id);
  if (boton.dataset.accion === "eliminar") eliminar(id);
});

filtroEstado.addEventListener("change", cargarIncidencias);
document.getElementById("btn-nueva").addEventListener("click", abrirCrear);
document.getElementById("btn-cancelar").addEventListener("click", () => dialogo.close());
formulario.addEventListener("submit", guardar);

await cargarCatalogos();
await cargarIncidencias();
