import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { tortas as tortasLocales } from "../../data/tortas";
import { useCarrito } from "../../context/CarritoContext";
import { API_BASE } from "../../config/api";
import "./Carrito.css";

function Carrito() {
  const {
    carrito,
    actualizarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
  } = useCarrito();

  const navigate = useNavigate();
  const [catalogoTortas, setCatalogoTortas] = useState(tortasLocales);
  const [enviandoPedido, setEnviandoPedido] = useState(false);
  const [mensajePedido, setMensajePedido] = useState("");
  const [errorPedido, setErrorPedido] = useState("");

  useEffect(() => {
    let activo = true;

    async function cargarTortas() {
      try {
        const res = await fetch(`${API_BASE}/api/tortas`);
        if (!res.ok) return;
        const data = await res.json();
        if (activo && Array.isArray(data) && data.length > 0) {
          setCatalogoTortas(data);
        }
      } catch {
        // Si no hay conexión al backend, mantiene el respaldo local
      }
    }

    cargarTortas();
    return () => {
      activo = false;
    };
  }, []);

  const productosCarrito = carrito
    .map((item) => {
      const productoApi = catalogoTortas.find(
        (t) => Number(t.id) === Number(item.id)
      );
      const productoLocal = tortasLocales.find(
        (t) => Number(t.id) === Number(item.id)
      );

      const base = productoApi || productoLocal || item;
      if (!base || !base.nombre) return null;

      return {
        ...productoLocal,
        ...base,
        id: item.id,
        cantidad: Number(item.cantidad) || 1,
        precio: Number(base.precio ?? item.precio ?? 0),
        imagen: base.imagen || productoLocal?.imagen || "",
      };
    })
    .filter(Boolean);

  const subtotal = productosCarrito.reduce(
    (total, producto) => total + producto.precio * producto.cantidad,
    0
  );

  const totalProductos = productosCarrito.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  async function manejarConfirmarPedido() {
    setErrorPedido("");
    setMensajePedido("");

    const token = localStorage.getItem("boom-rich-token");
    if (!token) {
      navigate("/iniciar-sesion");
      return;
    }

    setEnviandoPedido(true);
    try {
      const res = await fetch(`${API_BASE}/api/pedidos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: productosCarrito.map((p) => ({
            productoId: p.id,
            cantidad: p.cantidad,
            precioUnitario: p.precio,
          })),
          total: subtotal,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorPedido(data.error || "No se pudo registrar el pedido.");
        return;
      }

      setMensajePedido(
        `¡Pedido #${data.pedidoId} registrado por Bs ${subtotal.toFixed(2)}!`
      );
      vaciarCarrito();
    } catch {
      setErrorPedido("No se pudo conectar con el servidor para registrar el pedido.");
    } finally {
      setEnviandoPedido(false);
    }
  }

  if (productosCarrito.length === 0) {
    return (
      <main className="carrito-vacio">
        <span className="carrito-vacio-icono">🛍️</span>
        <p className="carrito-etiqueta">TU CARRITO BOOM RICH</p>
        {mensajePedido ? (
          <>
            <h1>{mensajePedido}</h1>
            <p>Tu pedido ya fue enviado a nuestra pastelería.</p>
          </>
        ) : (
          <>
            <h1>¡Aún no tienes dulces aquí!</h1>
            <p>
              Explora nuestro catálogo y encuentra algo delicioso
              para compartir.
            </p>
          </>
        )}
        <Link to="/catalogo" className="carrito-boton">
          Explorar catálogo →
        </Link>
      </main>
    );
  }

  return (
    <main className="carrito-pagina">
      <div className="carrito-encabezado">
        <p className="carrito-etiqueta">✦ UN POQUITO DE DULZURA ✦</p>
        <h1>Tu carrito de compras</h1>
        <p>Revisa tus elecciones antes de continuar.</p>
      </div>

      <div className="carrito-contenido">
        <section className="carrito-lista">
          {productosCarrito.map((producto) => (
            <article className="carrito-producto" key={producto.id}>
              {producto.imagen ? (
                <img src={producto.imagen} alt={producto.nombre} />
              ) : null}

              <div className="carrito-producto-info">
                <h2>{producto.nombre}</h2>
                <p>
                  {producto.categoria} · {producto.tamano}
                </p>
                <span>Bs {producto.precio.toFixed(2)}</span>

                <div className="carrito-cantidad">
                  <button
                    type="button"
                    onClick={() =>
                      actualizarCantidad(
                        producto.id,
                        producto.cantidad - 1
                      )
                    }
                    disabled={producto.cantidad <= 1}
                    aria-label="Disminuir cantidad"
                  >
                    −
                  </button>

                  <span>{producto.cantidad}</span>

                  <button
                    type="button"
                    onClick={() =>
                      actualizarCantidad(
                        producto.id,
                        producto.cantidad + 1
                      )
                    }
                    aria-label="Aumentar cantidad"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="carrito-producto-final">
                <strong>
                  Bs {(producto.precio * producto.cantidad).toFixed(2)}
                </strong>

                <button
                  type="button"
                  className="carrito-eliminar"
                  onClick={() => eliminarDelCarrito(producto.id)}
                >
                  Quitar
                </button>
              </div>
            </article>
          ))}

          <div className="carrito-acciones">
            <Link to="/catalogo">← Seguir comprando</Link>

            <button type="button" onClick={vaciarCarrito}>
              Vaciar carrito
            </button>
          </div>
        </section>

        <aside className="carrito-resumen">
          <h2>Resumen de compra</h2>

          <div className="resumen-linea">
            <span>Productos</span>
            <span>{totalProductos}</span>
          </div>

          <div className="resumen-linea">
            <span>Subtotal</span>
            <span>Bs {subtotal.toFixed(2)}</span>
          </div>

          <div className="resumen-total">
            <span>Total estimado</span>
            <strong>Bs {subtotal.toFixed(2)}</strong>
          </div>

          <p>
            El precio final y la disponibilidad se confirmarán
            con la pastelería.
          </p>

          {errorPedido && (
            <p style={{ color: "#b91c1c", fontWeight: 600 }}>{errorPedido}</p>
          )}

          <button
            type="button"
            className="carrito-continuar"
            onClick={manejarConfirmarPedido}
            disabled={enviandoPedido}
          >
            {enviandoPedido ? "Procesando pedido..." : "Continuar con el pedido"}
          </button>
        </aside>
      </div>
    </main>
  );
}

export default Carrito;