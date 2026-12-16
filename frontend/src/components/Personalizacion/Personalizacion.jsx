import { useState } from "react";
import "./Personalizacion.css";
import elegante from "../../assets/torta1.jpg";
import floral from "../../assets/torta2.jpg";
import minimalista from "../../assets/torta3.jpg";

const opcionesOcasion = [
  ["Cumpleaños", "Cumpleaños"],
  ["Boda", "Boda"],
  ["Aniversario", "Aniversario"],
  ["Graduación", "Graduación"],
];

const opcionesSabor = [
  ["Chocolate", "Chocolate"],
  ["Vainilla", "Vainilla"],
  ["Frutilla", "Frutilla"],
  ["Red Velvet", "Red Velvet"],
];

const opcionesDiseno = [
  { nombre: "Elegante", imagen: elegante },
  { nombre: "Floral", imagen: floral },
  { nombre: "Minimalista", imagen: minimalista },
];

const tamanosInfo = {
  Pequeña: { porciones: "10 porciones", precio: 100 },
  Mediana: { porciones: "15 porciones", precio: 180 },
  Grande: { porciones: "20 porciones", precio: 250 },
};

function GrupoOpciones({ titulo, numero, tipo, opciones, valor, onChange }) {
  return (
    <div className="dm-paso">
      <h3>
        <span>{numero}</span> {titulo}
      </h3>
      <div className={`dm-opciones ${tipo === "diseno" ? "dm-disenos" : ""}`}>
        {opciones.map((opcion) => {
          const nombre = Array.isArray(opcion) ? opcion[1] : opcion.nombre;
          const etiquetaVisible = Array.isArray(opcion) ? opcion[0] : opcion.nombre;
          return (
            <button
              type="button"
              key={nombre}
              className={`dm-opcion ${valor === nombre ? "seleccionada" : ""}`}
              onClick={() => onChange(nombre)}
              aria-pressed={valor === nombre}
            >
              {tipo === "diseno" ? (
                <>
                  <img src={opcion.imagen} alt={`Torta ${nombre.toLowerCase()}`} />
                  <span>{nombre}</span>
                </>
              ) : (
                etiquetaVisible
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Personalizacion() {
  const [ocasion, setOcasion] = useState("Cumpleaños");
  const [sabor, setSabor] = useState("Chocolate");
  const [diseno, setDiseno] = useState("Elegante");
  const [tamano, setTamano] = useState("Pequeña");
  const [mensaje, setMensaje] = useState("");
  const [confirmacion, setConfirmacion] = useState("");

  const detalleTamano = tamanosInfo[tamano] || tamanosInfo.Pequeña;
  const imagenDiseno =
    opcionesDiseno.find((item) => item.nombre === diseno)?.imagen || elegante;

  function confirmarSeleccion() {
    const textoMensaje = mensaje.trim() ? `"${mensaje.trim()}"` : "Sin dedicatoria";
    setConfirmacion(
      `Selección lista: ${ocasion}, sabor ${sabor}, diseño ${diseno}, tamaño ${tamano} (${detalleTamano.porciones}) · Total estimado: Bs ${detalleTamano.precio} · Dedicatoria: ${textoMensaje}.`
    );
  }

  return (
    <main className="dm-pagina">
      <section className="dm-personalizador" id="personalizar">
        <div className="dm-titulo-seccion">
          <p className="dm-etiqueta">TU IDEA, NUESTRA CREACIÓN</p>
          <h1>Personaliza tu torta</h1>
          <p>Elige cada detalle para crear una torta única.</p>
        </div>

        <GrupoOpciones
          titulo="¿Para qué ocasión?"
          numero="01"
          tipo="ocasion"
          opciones={opcionesOcasion}
          valor={ocasion}
          onChange={(v) => {
            setOcasion(v);
            setConfirmacion("");
          }}
        />

        <GrupoOpciones
          titulo="Elige el sabor"
          numero="02"
          tipo="sabor"
          opciones={opcionesSabor}
          valor={sabor}
          onChange={(v) => {
            setSabor(v);
            setConfirmacion("");
          }}
        />

        <GrupoOpciones
          titulo="Escoge el diseño"
          numero="03"
          tipo="diseno"
          opciones={opcionesDiseno}
          valor={diseno}
          onChange={(v) => {
            setDiseno(v);
            setConfirmacion("");
          }}
        />

        <div className="dm-paso">
          <h3>
            <span>04</span> ¿Qué tamaño necesitas?
          </h3>
          <select
            value={tamano}
            onChange={(e) => {
              setTamano(e.target.value);
              setConfirmacion("");
            }}
          >
            {Object.entries(tamanosInfo).map(([nombreTam, info]) => (
              <option key={nombreTam} value={nombreTam}>
                {nombreTam} · {info.porciones} — Bs. {info.precio}
              </option>
            ))}
          </select>
        </div>

        <div className="dm-paso">
          <h3>
            <span>05</span> Escribe un mensaje especial
          </h3>
          <input
            value={mensaje}
            onChange={(e) => {
              setMensaje(e.target.value);
              setConfirmacion("");
            }}
            placeholder="Ej.: ¡Feliz cumpleaños, Ana!"
            maxLength={50}
          />
        </div>

        <div className="dm-paso dm-resumen-box">
          <img
            src={imagenDiseno}
            alt={`Vista previa diseño ${diseno}`}
            className="dm-resumen-img"
          />
          <div className="dm-resumen-datos">
            <h3>Resumen estimado</h3>
            <p>
              <strong>Ocasión:</strong> {ocasion} · <strong>Sabor:</strong> {sabor}
            </p>
            <p>
              <strong>Diseño:</strong> {diseno} · <strong>Tamaño:</strong> {tamano} (
              {detalleTamano.porciones})
            </p>
            <p className="dm-resumen-precio">Precio estimado: Bs {detalleTamano.precio}</p>
          </div>
        </div>

        <div className="dm-confirmar-pedido">
          <button className="dm-boton" type="button" onClick={confirmarSeleccion}>
            Confirmar mi selección
          </button>
          <p className="dm-confirmacion" role="status" aria-live="polite">
            {confirmacion}
          </p>
        </div>
      </section>
    </main>
  );
}