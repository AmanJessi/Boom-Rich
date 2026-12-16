import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../../config/api";
import { tortas as tortasLocales } from "../../data/tortas";
import { useCarrito } from "../../context/CarritoContext";
import "./Catalogo.css";

function asignarImagenTorta(torta, indice) {
  if (torta.imagen) return torta.imagen;
  const coincide = tortasLocales.find(
    (item) =>
      item.nombre.toLowerCase() === String(torta.nombre || "").toLowerCase()
  );
  if (coincide?.imagen) return coincide.imagen;
  return tortasLocales[indice % tortasLocales.length]?.imagen || "";
}

function Catalogo() {
  const [tortas, setTortas] = useState(tortasLocales);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState("Todas");

  const { agregarAlCarrito } = useCarrito();

  useEffect(() => {
    let cancelado = false;

    async function obtenerTortas() {
      try {
        const resp = await fetch(`${API_BASE}/api/tortas`);
        const data = await resp.json().catch(() => []);
        if (!cancelado && resp.ok && Array.isArray(data) && data.length > 0) {
          setTortas(
            data.map((t, idx) => ({
              ...t,
              precio: Number(t.precio),
              imagen: asignarImagenTorta(t, idx),
            }))
          );
        }
      } catch {
        // Mantiene el catálogo local si el API no está disponible
      }
    }

    obtenerTortas();
    return () => {
      cancelado = true;
    };
  }, []);

  const categorias = [
    "Todas",
    ...new Set(tortas.map((torta) => torta.categoria).filter(Boolean)),
  ];

  const tortasFiltradas = tortas.filter((torta) => {
    const coincideNombre = String(torta.nombre || "")
      .toLowerCase()
      .includes(busqueda.toLowerCase().trim());

    const coincideCategoria =
      categoriaActiva === "Todas" || torta.categoria === categoriaActiva;

    return coincideNombre && coincideCategoria;
  });

  return (
    <main className="catalogo">
      <section className="catalogo-portada">
        <div className="catalogo-portada-texto">
          <p>UN DULCE PARA CADA OCASIÓN</p>
          <h1>Nuestro catálogo de tortas</h1>
          <span>Encuentra tu próximo antojo favorito</span>
        </div>
      </section>

      <section className="catalogo-contenido">
        <div className="catalogo-encabezado">
          <p className="catalogo-etiqueta">✦ HECHAS CON CARIÑO ✦</p>
          <h2>Descubre nuestras delicias</h2>
          <p className="catalogo-descripcion">
            Explora nuestros sabores y encuentra la torta perfecta para compartir
            tus momentos especiales.
          </p>
        </div>

        <div className="catalogo-busqueda">
          <span className="busqueda-icono">⌕</span>

          <input
            type="text"
            placeholder="¿Qué torta estás buscando?"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar tortas"
          />

          {busqueda && (
            <button
              type="button"
              className="busqueda-limpiar"
              onClick={() => setBusqueda("")}
              aria-label="Limpiar búsqueda"
            >
              ×
            </button>
          )}
        </div>

        <div className="catalogo-filtros">
          <span className="filtros-titulo">Categorías:</span>

          <div className="filtros-botones">
            {categorias.map((categoria) => (
              <button
                key={categoria}
                type="button"
                className={`filtro-boton ${
                  categoriaActiva === categoria ? "activo" : ""
                }`}
                onClick={() => setCategoriaActiva(categoria)}
                aria-pressed={categoriaActiva === categoria}
              >
                {categoria}
              </button>
            ))}
          </div>
        </div>

        <div className="catalogo-resultados">
          <p>
            {tortasFiltradas.length === 1
              ? "Encontramos 1 delicia"
              : `Encontramos ${tortasFiltradas.length} delicias`}
          </p>
        </div>

        {tortasFiltradas.length > 0 ? (
          <div className="catalogo-grid">
            {tortasFiltradas.map((torta) => (
              <article className="torta-tarjeta" key={torta.id}>
                <div className="torta-imagen-contenedor">
                  <img
                    src={torta.imagen}
                    alt={torta.nombre}
                    className="torta-imagen"
                  />

                  <span className="torta-categoria">{torta.categoria}</span>
                </div>

                <div className="torta-informacion">
                  <h3>{torta.nombre}</h3>

                  <p className="torta-tamano">
                    {torta.tamano} · {torta.porciones}
                  </p>

                  <p className="torta-precio">Bs {torta.precio}</p>

                  <button
                    type="button"
                    className="torta-agregar-carrito"
                    onClick={() => agregarAlCarrito(torta, 1)}
                  >
                    Agregar al carrito 🛒
                  </button>

                  <Link
                    to={`/catalogo/${torta.id}`}
                    className="torta-ver-detalle"
                  >
                    Ver página del producto →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="catalogo-vacio">
            <span>🍰</span>
            <h3>No encontramos esa tortita</h3>
            <p>
              Prueba con otro nombre o selecciona una categoría diferente.
            </p>

            <button
              type="button"
              onClick={() => {
                setBusqueda("");
                setCategoriaActiva("Todas");
              }}
            >
              Ver todas las tortas
            </button>
          </div>
        )}

        <p className="catalogo-nota">
          Los tamaños, sabores, porciones y precios están sujetos a confirmación
          por la pastelería.
        </p>
      </section>
    </main>
  );
}

export default Catalogo;