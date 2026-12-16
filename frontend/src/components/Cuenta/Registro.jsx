import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../../config/api";
import "./Cuenta.css";

function evaluarContrasena(clave) {
  if (!clave) return { nivel: "", texto: "", puntos: 0 };

  let puntos = 0;
  if (clave.length >= 8) puntos += 1;
  if (/[A-Z]/.test(clave) && /[a-z]/.test(clave)) puntos += 1;
  if (/[0-9]/.test(clave)) puntos += 1;
  if (/[^A-Za-z0-9]/.test(clave)) puntos += 1;

  if (puntos <= 1) return { nivel: "debil", texto: "Débil", puntos };
  if (puntos <= 3) return { nivel: "media", texto: "Intermedia", puntos };
  return { nivel: "fuerte", texto: "Fuerte", puntos };
}

function Registro() {
  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  const seguridad = useMemo(() => evaluarContrasena(contrasena), [contrasena]);

  async function manejarEnvio(evento) {
    evento.preventDefault();
    if (enviando) return;
    setMensaje("");

    if (seguridad.nivel === "debil") {
      setMensaje(
        "La contraseña es débil. Usa al menos 8 caracteres combinando mayúsculas, minúsculas, números o símbolos."
      );
      return;
    }

    if (contrasena !== confirmacion) {
      setMensaje("Las contraseñas no coinciden.");
      return;
    }

    if (!aceptaTerminos) {
      setMensaje("Debes aceptar los términos y condiciones para continuar.");
      return;
    }

    setEnviando(true);
    try {
      const resp = await fetch(`${API_BASE}/api/auth/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim().toLowerCase(),
          telefono: telefono.trim(),
          password: contrasena,
        }),
      });

      const data = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        setMensaje(data.error || "No se pudo completar el registro.");
        return;
      }

      setNombre("");
      setCorreo("");
      setTelefono("");
      setContrasena("");
      setConfirmacion("");
      setAceptaTerminos(false);

      setMensaje(
        `${data.mensaje || "¡Cuenta creada con éxito!"} Redirigiendo a iniciar sesión...`
      );

      setTimeout(() => {
        navigate("/iniciar-sesion");
      }, 900);
    } catch {
      setMensaje(`No se pudo conectar con el servidor en ${API_BASE}.`);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="cuenta-pagina cuenta-pagina-registro">
      <section className="cuenta-contenedor cuenta-contenedor-registro">
        <div className="cuenta-decoracion">
          <span className="cuenta-etiqueta">BOOM RICH · PASTELERÍA</span>
          <h1>
            Un espacio
            <br />
            para tus antojos
          </h1>
          <p>
            Crea tu cuenta y guarda tus preferencias para tus próximos momentos
            especiales.
          </p>
          <div className="cuenta-ilustracion" aria-hidden="true">
            🧁
          </div>
          <span className="cuenta-frase">
            Cada celebración merece algo delicioso
          </span>
        </div>

        <div className="cuenta-formulario-lado">
          <div className="cuenta-formulario-caja cuenta-formulario-registro">
            <span className="cuenta-mini-titulo">Nos encantará conocerte</span>
            <h2>Crear una cuenta</h2>
            <p className="cuenta-descripcion">
              Completa tus datos para registrarte como cliente.
            </p>

            <form onSubmit={manejarEnvio} className="cuenta-formulario">
              <label htmlFor="registro-nombre">Nombre completo</label>
              <input
                id="registro-nombre"
                type="text"
                placeholder="Tu nombre y apellido"
                value={nombre}
                onChange={(evento) => setNombre(evento.target.value)}
                autoComplete="name"
                minLength={3}
                disabled={enviando}
                required
              />

              <label htmlFor="registro-correo">Correo electrónico</label>
              <input
                id="registro-correo"
                type="email"
                placeholder="tucorreo@ejemplo.com"
                value={correo}
                onChange={(evento) => setCorreo(evento.target.value)}
                autoComplete="email"
                disabled={enviando}
                required
              />

              <label htmlFor="registro-telefono">Teléfono</label>
              <input
                id="registro-telefono"
                type="tel"
                placeholder="Ej. 70000000"
                value={telefono}
                onChange={(evento) =>
                  setTelefono(evento.target.value.replace(/[^0-9+]/g, ""))
                }
                autoComplete="tel"
                minLength={7}
                maxLength={15}
                disabled={enviando}
                required
              />

              <label htmlFor="registro-contrasena">Contraseña</label>
              <div className="cuenta-campo-contrasena">
                <input
                  id="registro-contrasena"
                  type={mostrarContrasena ? "text" : "password"}
                  placeholder="Crea una contraseña segura"
                  value={contrasena}
                  onChange={(evento) => setContrasena(evento.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  disabled={enviando}
                  required
                />
                <button
                  type="button"
                  onClick={() => setMostrarContrasena(!mostrarContrasena)}
                >
                  {mostrarContrasena ? "Ocultar" : "Ver"}
                </button>
              </div>

              {seguridad.texto && (
                <div className="cuenta-fortaleza">
                  <div className={`cuenta-fortaleza-barra ${seguridad.nivel}`}>
                    <span />
                  </div>
                  <small>
                    Seguridad de la contraseña: <strong>{seguridad.texto}</strong>{" "}
                    (usa mayúsculas, números y símbolos para Fuerte)
                  </small>
                </div>
              )}

              <label htmlFor="registro-confirmacion">Confirmar contraseña</label>
              <input
                id="registro-confirmacion"
                type={mostrarContrasena ? "text" : "password"}
                placeholder="Vuelve a escribir tu contraseña"
                value={confirmacion}
                onChange={(evento) => setConfirmacion(evento.target.value)}
                autoComplete="new-password"
                minLength={8}
                disabled={enviando}
                required
              />

              <label className="cuenta-terminos">
                <input
                  type="checkbox"
                  checked={aceptaTerminos}
                  onChange={(evento) => setAceptaTerminos(evento.target.checked)}
                  disabled={enviando}
                />
                <span>Acepto los términos y condiciones.</span>
              </label>

              <button
                className="cuenta-boton-principal"
                type="submit"
                disabled={enviando}
              >
                {enviando ? "Creando cuenta..." : "Crear mi cuenta"}
              </button>
            </form>

            {mensaje && (
              <p className="cuenta-mensaje" role="status">
                {mensaje}
              </p>
            )}

            <p className="cuenta-cambio-pagina">
              ¿Ya tienes una cuenta? <Link to="/iniciar-sesion">Iniciar sesión</Link>
            </p>
            <Link to="/" className="cuenta-volver">
              ← Volver a la tienda
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Registro;