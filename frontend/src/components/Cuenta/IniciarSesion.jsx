import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE } from "../../config/api";
import "./Cuenta.css";

function crearCaptchaDistinto(anterior) {
  let siguiente;
  do {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 1;
    siguiente = { pregunta: `${a} + ${b}`, respuesta: String(a + b) };
  } while (anterior && siguiente.pregunta === anterior.pregunta);
  return siguiente;
}

function registrarLogFrontend(usuario, evento) {
  try {
    const actual = JSON.parse(localStorage.getItem("boom-rich-logs") || "[]");
    actual.unshift({
      id: Date.now() + Math.random(),
      usuario: usuario || "desconocido",
      evento,
      ip: "127.0.0.1 (frontend)",
      browser: navigator.userAgent.slice(0, 45),
      fechaHora: new Date().toLocaleString("es-BO"),
    });
    localStorage.setItem("boom-rich-logs", JSON.stringify(actual.slice(0, 50)));
  } catch {
    // Ignorar errores de almacenamiento en modo privado estricto
  }
}

function IniciarSesion() {
  const navigate = useNavigate();

  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  const [captcha, setCaptcha] = useState(() => crearCaptchaDistinto(null));
  const [respuestaCaptcha, setRespuestaCaptcha] = useState("");

  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [segundosBloqueo, setSegundosBloqueo] = useState(0);
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Recuperación de contraseña
  const [modoRecuperar, setModoRecuperar] = useState(false);
  const [correoRecuperar, setCorreoRecuperar] = useState("");
  const [nuevaPasswordRecuperar, setNuevaPasswordRecuperar] = useState("");
  const [mensajeRecuperar, setMensajeRecuperar] = useState("");

  useEffect(() => {
    if (segundosBloqueo <= 0) return;

    const timer = setInterval(() => {
      setSegundosBloqueo((segundosActuales) => {
        if (segundosActuales <= 1) {
          setIntentosFallidos(0);
          setMensaje("El bloqueo temporal ha terminado. Ya puedes intentar de nuevo.");
          return 0;
        }
        return segundosActuales - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [segundosBloqueo]);

  function cambiarCaptcha() {
    setCaptcha((anterior) => crearCaptchaDistinto(anterior));
    setRespuestaCaptcha("");
  }

  function manejarFalloLocal(motivo) {
    const nuevosIntentos = intentosFallidos + 1;
    setIntentosFallidos(nuevosIntentos);
    cambiarCaptcha();
    registrarLogFrontend(correo.trim(), "intento_fallido");

    if (nuevosIntentos >= 3) {
      setSegundosBloqueo(60);
      registrarLogFrontend(correo.trim(), "bloqueo_temporal");
      setMensaje(
        "Has alcanzado el límite de 3 intentos fallidos. Acceso bloqueado por 60 segundos."
      );
    } else {
      setMensaje(`${motivo} Intento ${nuevosIntentos} de 3.`);
    }
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    if (segundosBloqueo > 0 || enviando) return;

    if (respuestaCaptcha.trim() !== captcha.respuesta) {
      manejarFalloLocal("CAPTCHA incorrecto.");
      return;
    }

    setEnviando(true);
    setMensaje("");

    const correoLimpio = correo.trim().toLowerCase();

    try {
      const resp = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: correoLimpio,
          password: contrasena,
        }),
      });

      const data = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        cambiarCaptcha();
        if (resp.status === 429) {
          setSegundosBloqueo(Number(data.segundosBloqueo || 60));
          registrarLogFrontend(correoLimpio, "bloqueo_temporal");
        } else {
          if (typeof data.intentosFallidos === "number") {
            setIntentosFallidos(data.intentosFallidos);
          }
          registrarLogFrontend(correoLimpio, "intento_fallido");
        }
        setMensaje(data.error || "Correo o contraseña incorrectos.");
        return;
      }

      if (data.token) {
        localStorage.setItem("boom-rich-token", data.token);
      }
      if (data.usuario) {
        localStorage.setItem("boom-rich-usuario", JSON.stringify(data.usuario));
      }
      window.dispatchEvent(new Event("boom-rich-auth-change"));

      setIntentosFallidos(0);
      setSegundosBloqueo(0);
      cambiarCaptcha();
      registrarLogFrontend(data.usuario?.correo || correoLimpio, "ingreso");
      setMensaje("¡Inicio de sesión exitoso! Redirigiendo...");

      const destino = data.usuario?.rol === "admin" ? "/gestion" : "/catalogo";
      setTimeout(() => {
        navigate(destino);
      }, 600);
    } catch {
      setMensaje(`No se pudo conectar con el servidor en ${API_BASE}.`);
    } finally {
      setEnviando(false);
    }
  }

  async function manejarRecuperacion(evento) {
    evento.preventDefault();
    if (!correoRecuperar.trim()) return;

    try {
      const payload = { correo: correoRecuperar.trim().toLowerCase() };
      if (nuevaPasswordRecuperar.trim()) {
        payload.nuevaPassword = nuevaPasswordRecuperar;
      }

      const resp = await fetch(`${API_BASE}/api/auth/recuperar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await resp.json().catch(() => ({}));
      setMensajeRecuperar(
        data.mensaje ||
          data.error ||
          "Si el correo existe en el sistema, se procesó la solicitud."
      );
    } catch {
      setMensajeRecuperar("Error al comunicarse con el servidor.");
    }
  }

  const bloqueado = segundosBloqueo > 0 || enviando;

  return (
    <main className="cuenta-pagina">
      <section className="cuenta-contenedor">
        <div className="cuenta-decoracion">
          <span className="cuenta-etiqueta">BOOM RICH · PASTELERÍA</span>
          <h1>
            Un dulce momento
            <br />
            comienza aquí
          </h1>
          <p>
            Ingresa a tu cuenta para disfrutar de una experiencia hecha a tu gusto.
          </p>
          <div className="cuenta-ilustracion" aria-hidden="true">
            🍰
          </div>
          <span className="cuenta-frase">Endulzamos tus momentos especiales</span>
        </div>

        <div className="cuenta-formulario-lado">
          <div className="cuenta-formulario-caja">
            {!modoRecuperar ? (
              <>
                <span className="cuenta-mini-titulo">
                  ¡Qué alegría tenerte de vuelta!
                </span>
                <h2>Iniciar sesión</h2>
                <p className="cuenta-descripcion">
                  Ingresa tus datos para continuar.
                </p>

                <form onSubmit={manejarEnvio} className="cuenta-formulario">
                  <label htmlFor="login-correo">Correo electrónico</label>
                  <input
                    id="login-correo"
                    type="email"
                    placeholder="tucorreo@ejemplo.com"
                    value={correo}
                    onChange={(evento) => setCorreo(evento.target.value)}
                    autoComplete="email"
                    disabled={bloqueado}
                    required
                  />

                  <label htmlFor="login-contrasena">Contraseña</label>
                  <div className="cuenta-campo-contrasena">
                    <input
                      id="login-contrasena"
                      type={mostrarContrasena ? "text" : "password"}
                      placeholder="Escribe tu contraseña"
                      value={contrasena}
                      onChange={(evento) => setContrasena(evento.target.value)}
                      autoComplete="current-password"
                      disabled={bloqueado}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarContrasena(!mostrarContrasena)}
                    >
                      {mostrarContrasena ? "Ocultar" : "Ver"}
                    </button>
                  </div>

                  <label htmlFor="login-captcha">
                    CAPTCHA: ¿Cuánto es {captcha.pregunta}?
                  </label>
                  <div className="cuenta-captcha-fila">
                    <input
                      id="login-captcha"
                      type="text"
                      inputMode="numeric"
                      placeholder="Escribe el resultado"
                      value={respuestaCaptcha}
                      onChange={(e) => setRespuestaCaptcha(e.target.value)}
                      disabled={bloqueado}
                      required
                    />
                    <button
                      type="button"
                      className="cuenta-btn-refrescar"
                      onClick={cambiarCaptcha}
                      disabled={bloqueado}
                    >
                      ↻ Nuevo
                    </button>
                  </div>

                  <div className="cuenta-opciones">
                    <label className="cuenta-recordarme">
                      <input type="checkbox" />
                      <span>Recordarme</span>
                    </label>
                    <button
                      type="button"
                      className="cuenta-btn-link"
                      onClick={() => {
                        setModoRecuperar(true);
                        setMensajeRecuperar("");
                      }}
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>

                  <button
                    className="cuenta-boton-principal"
                    type="submit"
                    disabled={bloqueado}
                  >
                    {segundosBloqueo > 0
                      ? `Bloqueado (${segundosBloqueo}s)`
                      : enviando
                      ? "Ingresando..."
                      : "Ingresar"}
                  </button>
                </form>

                {mensaje && (
                  <p className="cuenta-mensaje" role="status">
                    {mensaje}
                  </p>
                )}

                <p className="cuenta-cambio-pagina">
                  ¿Aún no tienes una cuenta? <Link to="/registro">Crear cuenta</Link>
                </p>
                <Link to="/" className="cuenta-volver">
                  ← Volver a la tienda
                </Link>
              </>
            ) : (
              <>
                <span className="cuenta-mini-titulo">Recuperación de acceso</span>
                <h2>Recuperar contraseña</h2>
                <p className="cuenta-descripcion">
                  Ingresa tu correo registrado (y opcionalmente una nueva clave de al menos 8 caracteres).
                </p>

                <form onSubmit={manejarRecuperacion} className="cuenta-formulario">
                  <label htmlFor="recuperar-correo">Correo registrado</label>
                  <input
                    id="recuperar-correo"
                    type="email"
                    placeholder="tucorreo@ejemplo.com"
                    value={correoRecuperar}
                    onChange={(e) => setCorreoRecuperar(e.target.value)}
                    required
                  />

                  <label htmlFor="recuperar-password">Nueva contraseña (opcional)</label>
                  <input
                    id="recuperar-password"
                    type="password"
                    placeholder="Mínimo 8 caracteres"
                    value={nuevaPasswordRecuperar}
                    onChange={(e) => setNuevaPasswordRecuperar(e.target.value)}
                  />

                  <button className="cuenta-boton-principal" type="submit">
                    Enviar instrucciones
                  </button>
                </form>

                {mensajeRecuperar && (
                  <p className="cuenta-mensaje" role="status">
                    {mensajeRecuperar}
                  </p>
                )}

                <p className="cuenta-cambio-pagina">
                  <button
                    type="button"
                    className="cuenta-btn-link"
                    onClick={() => setModoRecuperar(false)}
                  >
                    ← Volver a iniciar sesión
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default IniciarSesion;