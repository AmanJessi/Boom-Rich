import "./EstiloDecoraciones.css";
import imagen1 from "./evento1.jpeg";
import imagen2 from "./evento2.jpeg";
import imagen3 from "./evento3.jpeg";

const listaDecoraciones = [
  {
    id: 1,
    nombre: "Torres de Cristal para Graduación",
    descripcion: "Elegante estructura escalonada de cilindros de acrílico transparente con iluminación LED interna y pedestales de cristal, ideal para destacar tortas ceremoniales.",
    imagen: imagen1
  },
  {
    id: 2,
    nombre: "Set Romántico de Cisnes (Bodas)",
    descripcion: "Impresionante montaje escenográfico con figuras monumentales de cisnes iluminados formando un corazón central, acompañado de pedestales de cristal para bodas y aniversarios.",
    imagen: imagen2
  },
  {
    id: 3,
    nombre: "Temática Mágica de Hadas y Aros LED (Quince Años)",
    descripcion: "Delicado montaje en tonos lilas con aros de luz LED circulares, figuras de hadas artesanales y pedestales luminosos para dar un toque de fantasía inolvidable.",
    imagen: imagen3
  }
];

const Decoraciones = () => {
  return (
    <section className="catalogo" id="decoraciones">
      <div className="catalogo-portada">
        <div className="catalogo-portada-texto">
          <h2>Decoraciones Especiales</h2>
          <p>Elegancia y magia para tus eventos</p>
        </div>
      </div>

      <div className="catalogo-contenido">
        <div className="catalogo-grid">
          {listaDecoraciones.map((deco) => (
            <article className="torta-tarjeta" key={deco.id}>
              <div className="torta-imagen-contenedor">
                <img
                  src={deco.imagen}
                  alt={deco.nombre}
                  className="torta-imagen"
                />
              </div>

              <div className="torta-informacion">
                <h3>{deco.nombre}</h3>
                <p className="catalogo-descripcion" style={{ fontSize: "14px", lineHeight: "1.7", color: "#3C3C3C", margin: 0 }}>
                  {deco.descripcion}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="catalogo-nota">
          Todas las decoraciones se personalizan según la temática y el tamaño de tu celebración.
        </p>
      </div>
    </section>
  );
};

export default Decoraciones;