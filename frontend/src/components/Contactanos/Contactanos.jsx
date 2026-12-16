import { useState } from "react";
import { Link } from "react-router-dom";
import "./Contactanos.css";

export default function Contactanos() {
  const [respuesta, setRespuesta] = useState("");

  function enviarFormulario(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);
    const nombre = String(datos.get("nombre") || "").trim();
    setRespuesta(`¡Gracias, ${nombre}! Tu formulario está completo.`);
    evento.currentTarget.reset();
  }

  return (
    <main className="dm-contacto">
      <section className="dm-contacto-banner">
        <div className="dm-contacto-banner-contenido">
          <p className="dm-contacto-etiqueta">ESTAMOS PARA TI</p>
          <h1>Contáctanos</h1>
          <p>¿Tienes alguna pregunta o una idea especial? Nos encantará ayudarte a crear algo delicioso.</p>
        </div>
      </section>

      <div className="dm-contacto-contenedor">
        <section className="dm-contacto-informacion" aria-label="Información de contacto">
          <div className="dm-contacto-tarjetas">
            <article className="dm-contacto-tarjeta"><div className="dm-contacto-icono">{'\u260E'}</div><h3>Teléfono</h3><p>+591 63216904</p></article>
            <article className="dm-contacto-tarjeta"><div className="dm-contacto-icono">{'\u2794'}</div><h3>WhatsApp</h3><p>Atención personalizada</p><a href="https://wa.me/59163216904" target="_blank" rel="noopener noreferrer">Escríbenos</a></article>
            <article className="dm-contacto-tarjeta"><div className="dm-contacto-icono">{'\u2709'}</div><h3>Correo</h3><p>BoomRich@gmail.com</p></article>
            <article className="dm-contacto-tarjeta"><div className="dm-contacto-icono">{'\u2302'}</div><h3>Tik Tok</h3><p>Nuestro usuario</p><a href="https://www.tiktok.com/@boomrich01?_r=1&_t=ZS-9CDjRG5ai3j" target="_blank" rel="noopener noreferrer">Siguenos</a></article>
          </div>
          <div className="dm-contacto-mapa">
            <iframe src="https://www.google.com/maps?q=Max+Paredes+873,+La+Paz,+Bolivia&output=embed" title="Mapa de referencia de La Paz, Bolivia" loading="lazy" allowFullScreen />
          </div>
          <p className="dm-contacto-nota-mapa"> El mapa muestra la ubicación de nuestra tienda La Paz, Bolivia.</p>
        </section>

        <section className="dm-contacto-formulario">
          <p className="dm-contacto-etiqueta">NOS ENCANTARÁ ESCUCHARTE</p>
          <h2>¡Hablemos!</h2>
          <p className="dm-contacto-descripcion">Déjanos tus datos y tu consulta. Nos pondremos en contacto contigo.</p>
          <form onSubmit={enviarFormulario}>
            <div className="dm-contacto-campo"><label htmlFor="dm-nombre">Nombre completo</label><input type="text" id="dm-nombre" name="nombre" placeholder="Escribe tu nombre" required /></div>
            <div className="dm-contacto-campo"><label htmlFor="dm-correo">Correo electrónico</label><input type="email" id="dm-correo" name="correo" placeholder="ejemplo@correo.com" required /></div>
            <div className="dm-contacto-campo"><label htmlFor="dm-asunto">Asunto</label><input type="text" id="dm-asunto" name="asunto" placeholder="¿En qué podemos ayudarte?" required /></div>
            <div className="dm-contacto-campo"><label htmlFor="dm-mensaje">Tu mensaje</label><textarea id="dm-mensaje" name="mensaje" placeholder="Cuéntanos qué necesitas..." rows="6" required /></div>
            <button type="submit" className="dm-contacto-boton">Enviar mensaje </button>
            <p className="dm-contacto-respuesta" role="status" aria-live="polite">{respuesta}</p>
          </form>
        </section>
      </div>

      <footer className="dm-contacto-pie">
        <div className="dm-contacto-pie-contenido">
          <div className="dm-contacto-pie-marca"><span className="dm-contacto-logo-pie">Boom Rich</span><p>Elaboramos tortas con amor para endulzar tus celebraciones y momentos especiales.</p></div>
          <div className="dm-contacto-pie-columna"><h3>Nuestra pastelería</h3><Link to="/">Inicio</Link><Link to="/personalizacion">Personaliza tu torta</Link><Link to="/contactanos">Contáctanos</Link></div>
          <div className="dm-contacto-pie-columna"><h3>Información</h3><Link to="/contactanos">Consultas</Link><Link to="/contactanos">Pedidos especiales</Link><Link to="/contactanos">Ubicación</Link></div>
          <div className="dm-contacto-pie-columna"><h3>Contacto</h3><p> La Paz, Bolivia</p><p> +591 63216904</p><p> BoomRich@gmail.com</p></div>
        </div>
        <div className="dm-contacto-copyright"><p>© 2026 Boom Rich · Hecho con amor </p></div>
      </footer>
    </main>
  );
}