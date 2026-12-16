
import { Link } from "react-router-dom";
import { tortas } from "../../data/tortas";
import "./Principal.css";
import zorrita from "../../assets/zorrita.png";

function PRINCIPAL() {
  const tortasDestacadas = tortas.slice(0, 3);

  return (
    <main className="pagina-principal">

      {/* BIENVENIDA */}
      <section className="principal" id="principal">
        <div className="principal-contenido">

          <div className="principal-ilustracion">
            <img
              src={zorrita}
              alt="Zorrita pastelera de Boom Rich"
              className="principal-zorrita"
            />
          </div>

          <div className="principal-texto">
            <p className="principal-etiqueta">
              ✦ UN TOQUE DULCE PARA CADA MOMENTO ✦
            </p>

            <h1>
              Bienvenidos a
              <span>Boom Rich</span>
            </h1>

            <p className="principal-descripcion">
              Endulzamos tus momentos especiales.
              Descubre una pastelería donde cada detalle
              está hecho con cariño para celebrar contigo.
            </p>

            <Link to="/contactanos" className="principal-boton">
              Conócenos más <span>→</span>
            </Link>
          </div>

        </div>
      </section>

      {/* TORTAS FAVORITAS */}
      <section className="favoritos">

        <div className="seccion-encabezado">
          <p className="seccion-etiqueta">
            HECHAS PARA DISFRUTAR
          </p>

          <h2>Algunas de nuestras favoritas</h2>

          <p>
            Descubre algunas de las delicias que tenemos para ti.
          </p>
        </div>

        <div className="favoritos-grid">
          {tortasDestacadas.map((torta) => (
            <article className="favorito-card" key={torta.id}>

              <img
                src={torta.imagen}
                alt={torta.nombre}
              />

              <div className="favorito-info">
                <h3>{torta.nombre}</h3>

                <p>
                  {torta.tamano} · {torta.porciones}
                </p>

                <span>Bs {torta.precio}</span>
              </div>

            </article>
          ))}
        </div>

        <Link to="/catalogo" className="favoritos-boton">
          Ver todo el catálogo →
        </Link>

      </section>

      {/* INVITACIÓN A PERSONALIZAR */}
      <section className="invitacion">
        <div className="invitacion-contenido">

          <div>
            <p className="seccion-etiqueta">
              TU IDEA, NUESTRA INSPIRACIÓN
            </p>

            <h2>¿Imaginas una torta especial?</h2>

            <p>
              Cuéntanos cómo te gustaría y juntos podemos darle
              forma a una creación para tu celebración.
            </p>
          </div>

          <Link
            to="/personalizacion"
            className="invitacion-boton"
          >
            Personalizar mi torta →
          </Link>

        </div>
      </section>

    </main>
  );
}

export default PRINCIPAL;
