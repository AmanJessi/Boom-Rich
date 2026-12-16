import { useCallback, useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { API_BASE } from "../../config/api";
import { tortas as tortasLocales } from "../../data/tortas";
import "./Gestion.css";

const CATEGORIAS_VALIDAS = [
  "Frutales",
  "Chocolate",
  "Oreo",
  "Especiales",
  "Clásicas",
];

const TAMANOS_VALIDOS = ["Pequeña", "Mediana", "Grande"];

const formularioVacio = {
  nombre: "",
  categoria: "Frutales",
  tamano: "Mediana",
  porciones: "20 a 25 personas",
  precio: "",
  detalles: "",
};

function obtenerTokenAdmin() {
  return localStorage.getItem("boom-rich-token") || "";
}

function headersAdmin(conJson = false) {
  const token = obtenerTokenAdmin();
  return {
    ...(conJson ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

function normalizarTorta(t, indice = 0) {
  const imagenPorDefecto =
    t.imagen || tortasLocales[0]?.imagen || "/src/assets/torta1.jpg";
  const activoNormalizado =
    t.activo === undefined || t.activo === null
      ? true
      : Boolean(Number(t.activo));

  return {
    ...t,
    id: t.id ?? `local-${indice + 1}`,
    precio: Number(t.precio) || 0,
    activo: activoNormalizado,
    imagen: imagenPorDefecto,
  };
}

function validarFormularioTorta(form) {
  const nombre = form.nombre.trim();
  const porciones = form.porciones.trim();
  const detalles = form.detalles.trim();
  const precio = Number(form.precio);

  if (!nombre) {
    return "El nombre de la torta es obligatorio.";
  }
  if (nombre.length < 3) {
    return "El nombre debe tener al menos 3 caracteres.";
  }
  if (nombre.length > 80) {
    return "El nombre no puede superar los 80 caracteres.";
  }
  if (/^\d+$/.test(nombre)) {
    return "El nombre de la torta no puede ser solo números.";
  }

  if (!CATEGORIAS_VALIDAS.includes(form.categoria)) {
    return "Selecciona una categoría válida.";
  }

  if (!TAMANOS_VALIDOS.includes(form.tamano)) {
    return "Selecciona un tamaño válido.";
  }

  if (!porciones || porciones.length < 3) {
    return "Indica las porciones (ej. '20 a 25 personas').";
  }
  if (porciones.length > 50) {
    return "El campo de porciones es demasiado largo.";
  }

  if (form.precio === "" || !Number.isFinite(precio) || precio <= 0) {
    return "Ingresa un precio válido mayor a Bs 0.";
  }
  if (precio > 10000) {
    return "El precio no puede superar Bs 10,000.";
  }

  if (detalles.length > 250) {
    return "Los detalles no pueden superar los 250 caracteres.";
  }

  return "";
}

function Gestion() {
  const [listaTortas, setListaTortas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [form, setForm] = useState(formularioVacio);
  const [editandoId, setEditandoId] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState("activos");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  const cargarTortas = useCallback(async (mensajeOpcional = "") => {
    setCargando(true);
    try {
      const resp = await fetch(`${API_BASE}/api/tortas?incluirInactivos=true`, {
        headers: headersAdmin(false),
      });
      const data = await resp.json().catch(() => null);

      if (!resp.ok || !Array.isArray(data)) {
        const detalleError =
          data?.error || `Error HTTP ${resp.status} al cargar tortas`;
        throw new Error(detalleError);
      }

      setListaTortas(data.map((t, i) => normalizarTorta(t, i)));
      if (mensajeOpcional) {
        setMensaje(mensajeOpcional);
      }
    } catch (err) {
      setListaTortas(tortasLocales.map((t, i) => normalizarTorta(t, i)));
      setMensaje(
        mensajeOpcional ||
          `Mostrando catálogo local (${err.message}). Si eres admin, verifica tu sesión.`
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarTortas();
  }, [cargarTortas]);

  const tortasVisibles = useMemo(() => {
    return listaTortas.filter((t) => {
      if (filtroEstado === "activos") return t.activo;
      if (filtroEstado === "inactivos") return !t.activo;
      return true;
    });
  }, [listaTortas, filtroEstado]);

  const estadisticas = useMemo(() => {
    const activas = listaTortas.filter((t) => t.activo);
    const conteo = {};
    activas.forEach((t) => {
      conteo[t.categoria] = (conteo[t.categoria] || 0) + 1;
    });
    const categorias = Object.entries(conteo).map(([nombre, cantidad]) => ({
      nombre,
      cantidad,
    }));
    const max = Math.max(...categorias.map((c) => c.cantidad), 1);
    const promedioPrecio = activas.length
      ? Math.round(
          activas.reduce((acc, t) => acc + Number(t.precio || 0), 0) /
            activas.length
        )
      : 0;

    return {
      totalActivas: activas.length,
      totalInactivas: listaTortas.length - activas.length,
      promedioPrecio,
      categorias,
      max,
    };
  }, [listaTortas]);

  function manejarCambio(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    if (enviando) return;

    if (!obtenerTokenAdmin()) {
      setMensaje("Debes iniciar sesión como administrador para guardar tortas.");
      return;
    }

    const errorValidacion = validarFormularioTorta(form);
    if (errorValidacion) {
      setMensaje(errorValidacion);
      return;
    }

    const payload = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      tamano: form.tamano,
      porciones: form.porciones.trim(),
      precio: Number(form.precio),
      detalles: form.detalles.trim(),
    };

    setEnviando(true);
    setMensaje("");

    try {
      if (editandoId !== null) {
        const resp = await fetch(`${API_BASE}/api/tortas/${editandoId}`, {
          method: "PUT",
          headers: headersAdmin(true),
          body: JSON.stringify(payload),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          setMensaje(data.error || "No se pudo actualizar la torta.");
          return;
        }
        setEditandoId(null);
        setForm(formularioVacio);
        await cargarTortas("Producto actualizado correctamente en la base de datos.");
      } else {
        const resp = await fetch(`${API_BASE}/api/tortas`, {
          method: "POST",
          headers: headersAdmin(true),
          body: JSON.stringify(payload),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          setMensaje(data.error || "No se pudo registrar la torta.");
          return;
        }
        setForm(formularioVacio);
        await cargarTortas("Nueva torta registrada en el catálogo.");
      }
    } catch {
      setMensaje(`No se pudo conectar con el servidor en ${API_BASE}.`);
    } finally {
      setEnviando(false);
    }
  }

  function iniciarEdicion(torta) {
    setEditandoId(torta.id);
    setForm({
      nombre: torta.nombre,
      categoria: CATEGORIAS_VALIDAS.includes(torta.categoria)
        ? torta.categoria
        : "Frutales",
      tamano: TAMANOS_VALIDOS.includes(torta.tamano) ? torta.tamano : "Mediana",
      porciones: torta.porciones || "20 a 25 personas",
      precio: String(torta.precio),
      detalles: torta.detalles || "",
    });
    setMensaje("");
  }

  function cancelarEdicion() {
    setEditandoId(null);
    setForm(formularioVacio);
    setMensaje("");
  }

  async function alternarEstadoLogico(torta) {
    if (!obtenerTokenAdmin()) {
      setMensaje("Debes iniciar sesión como administrador para cambiar el estado.");
      return;
    }

    try {
      const resp = await fetch(`${API_BASE}/api/tortas/${torta.id}/estado`, {
        method: "PATCH",
        headers: headersAdmin(true),
        body: JSON.stringify({ activo: !torta.activo }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setMensaje(data.error || "No se pudo cambiar el estado de la torta.");
        return;
      }
      await cargarTortas(
        data.mensaje || "Estado del registro actualizado (eliminación lógica)."
      );
    } catch {
      setMensaje(`No se pudo conectar con el servidor en ${API_BASE}.`);
    }
  }

  function generarReportePDF() {
    const doc = new jsPDF();
    const fecha = new Date().toLocaleString("es-BO");

    doc.setFontSize(18);
    doc.setTextColor(90, 56, 34);
    doc.text("Boom Rich · Reporte de Catálogo", 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(120, 100, 85);
    doc.text(
      `Generado el: ${fecha} | Filtro: ${filtroEstado.toUpperCase()}`,
      14,
      28
    );

    autoTable(doc, {
      startY: 35,
      head: [["ID", "Nombre", "Categoría", "Tamaño", "Precio (Bs)", "Estado"]],
      body: tortasVisibles.map((t) => [
        t.id,
        t.nombre,
        t.categoria,
        t.tamano,
        `Bs ${t.precio}`,
        t.activo ? "Activo" : "Inactivo (Eliminado)",
      ]),
      headStyles: { fillColor: [168, 94, 55] },
      alternateRowStyles: { fillColor: [251, 246, 233] },
    });

    doc.save("reporte-catalogo-boom-rich.pdf");
  }

  return (
    <main className="gestion-pagina">
      <header className="gestion-encabezado">
        <div>
          <p className="gestion-etiqueta">✦ ADMINISTRACIÓN DEL CATÁLOGO ✦</p>
          <h1>Gestión de Productos</h1>
          <p>Registra, edita, desactiva lógicamente y exporta reportes en PDF.</p>
        </div>

        <button
          type="button"
          className="gestion-btn-pdf"
          onClick={generarReportePDF}
        >
          📄 Descargar Reporte PDF
        </button>
      </header>

      <section className="gestion-resumen-grid">
        <div className="gestion-kpis">
          <article className="gestion-kpi">
            <span>Productos activos</span>
            <strong>{estadisticas.totalActivas}</strong>
          </article>
          <article className="gestion-kpi">
            <span>Eliminados lógicamente</span>
            <strong>{estadisticas.totalInactivas}</strong>
          </article>
          <article className="gestion-kpi">
            <span>Precio promedio</span>
            <strong>Bs {estadisticas.promedioPrecio}</strong>
          </article>
        </div>

        <div className="gestion-grafico-card">
          <h2>Tortas activas por categoría</h2>
          <div className="gestion-barras">
            {estadisticas.categorias.map((cat) => {
              const ancho = Math.round((cat.cantidad / estadisticas.max) * 100);
              return (
                <div className="gestion-barra-fila" key={cat.nombre}>
                  <span className="gestion-barra-label">{cat.nombre}</span>
                  <div className="gestion-barra-pista">
                    <div
                      className="gestion-barra-relleno"
                      style={{ width: `${ancho}%` }}
                    />
                  </div>
                  <strong>{cat.cantidad}</strong>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="gestion-crud-grid">
        <form className="gestion-form" onSubmit={manejarSubmit} noValidate>
          <h2>{editandoId !== null ? "Editar torta" : "Agregar nueva torta"}</h2>

          <label htmlFor="g-nombre">Nombre del producto</label>
          <input
            id="g-nombre"
            name="nombre"
            type="text"
            placeholder="Ej. Selva Negra Especial"
            value={form.nombre}
            onChange={manejarCambio}
            disabled={enviando}
            maxLength={80}
            required
          />

          <div className="gestion-fila-doble">
            <div>
              <label htmlFor="g-categoria">Categoría</label>
              <select
                id="g-categoria"
                name="categoria"
                value={form.categoria}
                onChange={manejarCambio}
                disabled={enviando}
              >
                {CATEGORIAS_VALIDAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="g-tamano">Tamaño</label>
              <select
                id="g-tamano"
                name="tamano"
                value={form.tamano}
                onChange={manejarCambio}
                disabled={enviando}
              >
                {TAMANOS_VALIDOS.map((tam) => (
                  <option key={tam} value={tam}>
                    {tam}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="gestion-fila-doble">
            <div>
              <label htmlFor="g-porciones">Porciones</label>
              <input
                id="g-porciones"
                name="porciones"
                type="text"
                value={form.porciones}
                onChange={manejarCambio}
                disabled={enviando}
                maxLength={50}
                required
              />
            </div>

            <div>
              <label htmlFor="g-precio">Precio (Bs)</label>
              <input
                id="g-precio"
                name="precio"
                type="number"
                min="1"
                max="10000"
                step="1"
                placeholder="85"
                value={form.precio}
                onChange={manejarCambio}
                disabled={enviando}
                required
              />
            </div>
          </div>

          <label htmlFor="g-detalles">Detalles</label>
          <input
            id="g-detalles"
            name="detalles"
            type="text"
            placeholder="Descripción breve de decoración y relleno"
            value={form.detalles}
            onChange={manejarCambio}
            disabled={enviando}
            maxLength={250}
          />

          <div className="gestion-form-botones">
            <button
              type="submit"
              className="gestion-btn-guardar"
              disabled={enviando}
            >
              {enviando
                ? "Guardando..."
                : editandoId !== null
                ? "Guardar cambios"
                : "Registrar torta"}
            </button>
            {editandoId !== null && (
              <button
                type="button"
                className="gestion-btn-cancelar"
                onClick={cancelarEdicion}
                disabled={enviando}
              >
                Cancelar
              </button>
            )}
          </div>

          {mensaje && <p className="gestion-mensaje">{mensaje}</p>}
        </form>

        <div className="gestion-tabla-contenedor">
          <div className="gestion-tabla-barra">
            <h2>Listado de tortas ({tortasVisibles.length})</h2>
            <div className="gestion-filtros">
              {["activos", "inactivos", "todos"].map((estado) => (
                <button
                  key={estado}
                  type="button"
                  className={filtroEstado === estado ? "activo" : ""}
                  onClick={() => setFiltroEstado(estado)}
                >
                  {estado[0].toUpperCase() + estado.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="gestion-tabla-scroll">
            <table className="gestion-tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Tamaño</th>
                  <th>Precio</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cargando ? (
                  <tr>
                    <td colSpan="6">Cargando tortas...</td>
                  </tr>
                ) : tortasVisibles.length === 0 ? (
                  <tr>
                    <td colSpan="6">No hay tortas en este filtro.</td>
                  </tr>
                ) : (
                  tortasVisibles.map((torta) => (
                    <tr
                      key={torta.id}
                      className={!torta.activo ? "fila-inactiva" : ""}
                    >
                      <td>{torta.nombre}</td>
                      <td>{torta.categoria}</td>
                      <td>{torta.tamano}</td>
                      <td>Bs {torta.precio}</td>
                      <td>
                        <span
                          className={`estado-badge ${
                            torta.activo ? "activo" : "inactivo"
                          }`}
                        >
                          {torta.activo ? "Activo" : "Inactivo"}
                        </span>
                      </td>
                      <td className="gestion-acciones">
                        <button
                          type="button"
                          className="btn-editar"
                          onClick={() => iniciarEdicion(torta)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className={torta.activo ? "btn-baja" : "btn-alta"}
                          onClick={() => alternarEstadoLogico(torta)}
                        >
                          {torta.activo ? "Desactivar" : "Restaurar"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Gestion;
