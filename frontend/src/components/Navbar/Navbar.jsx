import { useEffect, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import { API_BASE } from "../../config/api";
import icono from "../../assets/logo.jpeg";
import "./Navbar.css";

function leerUsuarioGuardado() {
  try {
    const raw = localStorage.getItem("boom-rich-usuario");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [usuarioActual, setUsuarioActual] = useState(() => leerUsuarioGuardado());
  const { totalProductos } = useCarrito();
  const navigate = useNavigate();

  const esAdmin = usuarioActual?.rol === "admin";

  const enlaces = [
    { nombre: "Principal", destino: "/" },
    { nombre: "Catálogo", destino: "/catalogo" },
    { nombre: "Conócenos", destino: "/contactanos" },
    { nombre: "Decoraciones", destino: "/decoraciones" },
    { nombre: "Personalización", destino: "/personalizacion" },
    { nombre: "Pagos", destino: "/pagos" },
    ...(esAdmin ? [{ nombre: "Gestión", destino: "/gestion" }] : []),
  ];

  useEffect(() => {
    const sincronizarSesion = () => {
      setUsuarioActual(leerUsuarioGuardado());
    };

    window.addEventListener("boom-rich-auth-change", sincronizarSesion);
    window.addEventListener("storage", sincronizarSesion);

    return () => {
      window.removeEventListener("boom-rich-auth-change", sincronizarSesion);
      window.removeEventListener("storage", sincronizarSesion);
    };
  }, []);

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  async function manejarCerrarSesion() {
    const token = localStorage.getItem("boom-rich-token");

    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          correo: usuarioActual?.correo,
          usuarioId: usuarioActual?.id,
        }),
      });
    } catch {
      // Si el backend no responde, igual limpiamos la sesión local
    }

    localStorage.removeItem("boom-rich-token");
    localStorage.removeItem("boom-rich-usuario");
    setUsuarioActual(null);
    setMenuAbierto(false);
    window.dispatchEvent(new Event("boom-rich-auth-change"));
    navigate("/iniciar-sesion");
  }

  const nombreUsuario = usuarioActual?.nombre || usuarioActual?.correo || "";

  return (
    <header className="br-navbar">

      <Link to="/" className="br-navbar-logo" onClick={cerrarMenu}>
        <img src={icono} alt="Logo de Boom Rich" />
      </Link>

      <div className="br-navbar-controles">

        <Link
          to="/carrito"
          className="br-navbar-carrito"
          onClick={cerrarMenu}
          aria-label={`Carrito de compras, ${totalProductos} productos`}
        >
          <span className="carrito-icono">🛒</span>
          <span className="carrito-texto">Carrito</span>

          {totalProductos > 0 && (
            <span className="carrito-contador">
              {totalProductos}
            </span>
          )}
        </Link>

        {usuarioActual ? (
          <div className="br-navbar-sesion">
            <span
              className="br-navbar-sesion-badge"
              title={`Sesión iniciada como ${usuarioActual.correo || nombreUsuario} (${usuarioActual.rol || "cliente"})`}
            >
              <span className="br-navbar-sesion-punto" aria-hidden="true">●</span>
              <span>
                {esAdmin ? "Admin: " : "Cliente: "}
                {nombreUsuario}
              </span>
            </span>

            <button
              type="button"
              className="br-navbar-salir"
              onClick={manejarCerrarSesion}
            >
              Salir
            </button>
          </div>
        ) : (
          <Link
            to="/iniciar-sesion"
            className="br-navbar-cuenta"
            onClick={cerrarMenu}
          >
            <span aria-hidden="true">♙</span>
            <span>Mi cuenta</span>
          </Link>
        )}

        <button
          type="button"
          className="br-navbar-toggle"
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuAbierto}
          aria-controls="menu-navegacion"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

      </div>

      <nav
        id="menu-navegacion"
        className={`br-navbar-enlaces ${
          menuAbierto ? "menu-abierto" : ""
        }`}
      >
        {enlaces.map((enlace) => (
          <NavLink
            key={enlace.destino}
            to={enlace.destino}
            end={enlace.destino === "/"}
            className={({ isActive }) =>
              `br-navbar-enlace ${isActive ? "seleccionado" : ""}`
            }
            onClick={cerrarMenu}
          >
            {enlace.nombre}
          </NavLink>
        ))}
      </nav>

    </header>
  );
}

export default Navbar;