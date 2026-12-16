import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { API_BASE } from "../../config/api";
import { tortas as tortasLocales } from "../../data/tortas";
import { useCarrito } from "../../context/CarritoContext";
import "./ProductoDetalle.css";

function asignarImagenTorta(torta, indice = 0) {
  if (torta.imagen) return torta.imagen;
  const coincide = tortasLocales.find(
    (item) =>
      item.nombre.toLowerCase() === String(torta.nombre || "").toLowerCase()
  );
  if (coincide?.imagen) return coincide.imagen;
  return tortasLocales[indice % tortasLocales.length]?.imagen || "";
}

function ProductoDetalle() {
  const { id } = useParams();
  const [listaTortas, setListaTortas] = useState(tortasLocales);
  const [cargando, setCargando] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const { agregarAlCarrito } = useCarrito();

  useEffect(() => {
    setCantidad(1);
  }, [id]);

  useEffect(() => {
    let cancelado = false;

    async function obtenerTortas() {
      setCargando(true);
      try {
        const resp = await fetch(`${API_BASE}/api/tortas`);
        const data = await resp.json().catch(() => []);
        if (!cancelado && resp.ok && Array.isArray(data) && data.length > 0) {
          setListaTortas(
            data.map((t, idx) => ({
              ...t,
              precio: Number(t.precio),
              masa: t.masa || "Vainilla",
              relleno: t.relleno || "Dulce de leche",
              cobertura: t.cobertura || "Crema",
              detalles:
                t.detalles || "Preparada artesanalmente por Boom Rich.",
              imagen: asignarImagenTorta(t, idx),
            }))
          );
        }
      } catch {
        // Mantiene los datos locales si no hay conexión con el API
      } finally {
        if (!cancelado) setCargando(false);
      }
    }

    obtenerTortas();
    return () => {
      cancelado = true;
    };
  }, []);

  const idNumerico = Number(id);
  const torta = Number.isInteger(idNumerico)
    ? listaTortas.find((producto) => Number(producto.id) === idNumerico)
    : null;

  if (!torta && cargando) {
    return (
      <main className="producto-no-encontrado">
        <span>🍰</span>
        <h1>Cargando información de la torta...</h1>
      </main>
    );
  }

  if (!torta) {
    return (
      <main className="producto-no-encontrado">
        <span>🍰</span>
        <h1>¡Ups! No encontramos esta torta</h1>
        <p>Puede que el producto no exista o haya sido retirado.</p>
        <Link to="/catalogo">Volver al catálogo</Link>
      </main>
    );
  }

  const relacionadas = listaTortas
    .filter(
      (producto) =>
        producto.categoria === torta.categoria &&
        Number(producto.id) !== Number(torta.id)
    )
    .slice(0, 3);

  return (
    <main className="producto-detalle">
      <div className="producto-migas">
        <Link to="/">Principal</Link>
        <span> / </span>
        <Link to="/catalogo">Catálogo</Link>
        <span> / {torta.nombre}</span>
      </div>

      <section className="producto-principal">
        <div className="producto-foto">
          <img src={torta.imagen} alt={torta.nombre} />
        </div>

        <div className="producto-datos">
          <span className="producto-etiqueta">{torta.categoria}</span>

          <h1>{torta.nombre}</h1>

          <p className="producto-descripcion">{torta.detalles}</p>

          <p className="producto-precio">Bs {torta.precio}</p>

          <div className="producto-selector-cantidad">
            <span>Cantidad:</span>

            <button
              type="button"
              onClick={() =>
                setCantidad((actual) => Math.max(1, actual - 1))
              }
              disabled={cantidad <= 1}
            >
              −
            </button>

            <strong>{cantidad}</strong>

            <button
              type="button"
              onClick={() => setCantidad((actual) => actual + 1)}
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="producto-agregar-carrito"
            onClick={() => agregarAlCarrito(torta, cantidad)}
          >
            Agregar al carrito 🛒
          </button>

          <div className="producto-caracteristicas">
            <p><strong>Tamaño:</strong> {torta.tamano}</p>
            <p><strong>Porciones:</strong> {torta.porciones}</p>
            <p><strong>Masa:</strong> {torta.masa}</p>
            <p><strong>Relleno:</strong> {torta.relleno}</p>
            <p><strong>Cobertura:</strong> {torta.cobertura}</p>
          </div>

          <Link to="/personalizacion" className="producto-personalizar">
            Consultar o personalizar esta torta →
          </Link>

          <Link to="/catalogo" className="producto-volver">
            ← Volver al catálogo
          </Link>
        </div>
      </section>

      <section className="producto-relacionados">
        <div className="relacionados-encabezado">
          <p>QUIZÁ TAMBIÉN TE GUSTEN</p>
          <h2>Otras delicias para ti</h2>
        </div>

        {relacionadas.length > 0 ? (
          <div className="relacionados-grid">
            {relacionadas.map((producto) => (
              <Link
                to={`/catalogo/${producto.id}`}
                className="relacionado-card"
                key={producto.id}
              >
                <img src={producto.imagen} alt={producto.nombre} />

                <div>
                  <h3>{producto.nombre}</h3>
                  <span>Bs {producto.precio}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="sin-relacionados">
            ¡Es la única torta de su categoría por ahora!
          </p>
        )}
      </section>
    </main>
  );
}

export default ProductoDetalle;