import { useCallback, useEffect, useState } from "react";
import { API_BASE } from "../../config/api";
import "./LogAcceso.css";

const CLAVE_LOGS = "boom-rich-logs";

function leerUsuarioSesion() {
  try {
    const raw = localStorage.getItem("boom-rich-usuario");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function leerLogsLocales() {
  try {
    const raw = localStorage.getItem(CLAVE_LOGS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function normalizarLog(item) {
  const fechaCruda = item.fecha_hora || item.fechaHora;
  let fechaFormateada = "";
  if (fechaCruda) {
    const d = new Date(fechaCruda);
    fechaFormateada = Number.isNaN(d.getTime())
      ? String(fechaCruda)
      : d.toLocaleString("es-BO");
  }

  return {
    id: item.id ?? Date.now() + Math.random(),
    usuario: item.correo_usuario || item.usuario || "desconocido",
    evento: item.evento || "ingreso",
    ip: item.ip || "127.0.0.1",
    browser: item.browser || "Desconocido",
    fechaHora: fechaFormateada,
  };
}

function LogAcceso() {
  const [logs, setLogs] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [usuarioActual, setUsuarioActual] = useState(() => {
    const u = leerUsuarioSesion();
    return u?.correo || "admin@boom-rinch.com";
  });
  const [filtroEvento, setFiltroEvento] = useState("todos");

  const cargarLogs = useCallback(async () => {
    setCargando(true);
    const token = localStorage.getItem("boom-rich-token");

    try {
      const url =
        filtroEvento === "todos"
          ? `${API_BASE}/api/logs`
          : `${API_BASE}/api/logs?evento=${encodeURIComponent(filtroEvento)}`;

      const resp = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await resp.json().catch(() => []);
      if (!resp.ok || !Array.isArray(data)) {
        throw new Error("Error al leer logs del API");
      }
      setLogs(data.map(normalizarLog));
    } catch {
      const locales = leerLogsLocales().map(normalizarLog);
      setLogs(
        filtroEvento === "todos"
          ? locales
          : locales.filter((item) => item.evento === filtroEvento)
      );
    } finally {
      setCargando(false);
    }
  }, [filtroEvento]);

  useEffect(() => {
    cargarLogs();
  }, [cargarLogs]);

  useEffect(() => {
    const actualizarUsuario = () => {
      const u = leerUsuarioSesion();
      if (u?.correo) setUsuarioActual(u.correo);
      cargarLogs();
    };

    window.addEventListener("boom-rich-auth-change", actualizarUsuario);
    return () => {
      window.removeEventListener("boom-rich-auth-change", actualizarUsuario);
    };
  }, [cargarLogs]);

  async function registrarSalida() {
    const u = leerUsuarioSesion();
    const limpio = usuarioActual.trim() || u?.correo || "usuario_actual";
    const token = localStorage.getItem("boom-rich-token");

    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          correo: limpio,
          usuarioId: u?.id || null,
        }),
      });
      await cargarLogs();
    } catch {
      const nuevoRegistro = normalizarLog({
        usuario: limpio,
        evento: "salida",
        ip: "127.0.0.1 (frontend)",
        browser: navigator.userAgent.slice(0, 45),
        fechaHora: new Date().toLocaleString("es-BO"),
      });
      setLogs((prev) => [nuevoRegistro, ...prev]);
    }
  }

  return (
    <section className="log-seccion" id="log-acceso">
      <div className="log-cabecera">
        <div>
          <p className="log-etiqueta">✦ AUDITORÍA Y SEGURIDAD ✦</p>
          <h2>Log de acceso (ingreso y salida)</h2>
          <p>
            Registra eventos en MySQL con usuario, IP, tipo de evento, navegador y fecha/hora.
          </p>
        </div>

        <div className="log-controles-sesion">
          <input
            type="text"
            aria-label="Usuario para registrar salida"
            value={usuarioActual}
            onChange={(e) => setUsuarioActual(e.target.value)}
            placeholder="Correo o usuario"
          />
          <button
            type="button"
            className="log-btn-salida"
            onClick={registrarSalida}
          >
            Registrar salida
          </button>
          <button
            type="button"
            className="log-btn-limpiar"
            onClick={cargarLogs}
          >
            ↻ Actualizar
          </button>
        </div>
      </div>

      <div className="log-filtros">
        {["todos", "ingreso", "salida", "intento_fallido", "bloqueo_temporal"].map(
          (ev) => (
            <button
              key={ev}
              type="button"
              className={filtroEvento === ev ? "activo" : ""}
              onClick={() => setFiltroEvento(ev)}
            >
              {ev.replace("_", " ")}
            </button>
          )
        )}
      </div>

      {cargando ? (
        <p className="log-vacio">Cargando registros de acceso...</p>
      ) : logs.length === 0 ? (
        <p className="log-vacio">
          Aún no hay eventos registrados para este filtro. Prueba iniciar sesión o registrar una salida.
        </p>
      ) : (
        <div className="log-tabla-scroll">
          <table className="log-tabla">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Evento</th>
                <th>IP</th>
                <th>Browser</th>
                <th>Fecha y hora</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((item) => (
                <tr key={item.id}>
                  <td>{item.usuario}</td>
                  <td>
                    <span className={`log-badge ev-${item.evento}`}>
                      {item.evento}
                    </span>
                  </td>
                  <td>{item.ip}</td>
                  <td>{item.browser}</td>
                  <td>{item.fechaHora}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default LogAcceso;