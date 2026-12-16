import { useState } from "react";
import "./EstiloPagos.css";
import imagen1 from "../../assets/pagoqr.jpg";
import imagen2 from "../../assets/pagoefectivo.jpg";
import imagen3 from "../../assets/pagotarjeta.png";

const listaPagos = [
  {
    id: 1,
    imagen: imagen1,
    titulo: "Pago por QR / Transferencia",
    descripcion:
      "Escanea nuestro código QR desde tu aplicación bancaria favorita o realiza una transferencia directa a nuestra cuenta oficial.",
    accion: "Ver Datos / QR",
    detalle:
      "Titular: Boom Rich Pastelería · Banco: Cuenta de referencia La Paz · Envía tu comprobante con tu nombre y fecha de entrega.",
  },
  {
    id: 2,
    imagen: imagen2,
    titulo: "Efectivo / Anticipo",
    descripcion:
      "Aceptamos pagos en efectivo directamente en sucursal o un adelanto del 50% para asegurar la fecha de tu evento y reservas.",
    accion: "Consultar Políticas",
    detalle:
      "Se solicita 50% de anticipo para confirmar tortas personalizadas o reservas de evento; el saldo restante se cancela al recojo o entrega.",
  },
  {
    id: 3,
    imagen: imagen3,
    titulo: "Tarjetas de Crédito / Débito",
    descripcion:
      "Próximamente disponible pasarela de pagos segura en línea para procesar tarjetas Visa y Mastercard de forma directa.",
    accion: "Próximamente",
    detalle:
      "Este canal estará disponible en una siguiente etapa cuando se habilite la pasarela en línea.",
  },
];

const Pagos = () => {
  const [seleccionado, setSeleccionado] = useState(null);

  return (
    <section className="catalogo" id="pagos">
      <div className="catalogo-portada">
        <div className="catalogo-portada-texto">
          <h2>Métodos de Pago</h2>
          <p>Opciones seguras para tus pedidos</p>
        </div>
      </div>

      <div className="catalogo-contenido">
        <div className="catalogo-grid">
          {listaPagos.map((pago) => {
            const noDisponible = pago.accion === "Próximamente";
            return (
              <article
                className="torta-tarjeta p-4 text-center d-flex flex-column"
                key={pago.id}
              >
                <div className="pago-miniatura">
                  <img src={pago.imagen} alt={pago.titulo} />
                </div>

                <h3 className="pago-titulo">{pago.titulo}</h3>
                <p className="pago-descripcion">{pago.descripcion}</p>

                <button
                  type="button"
                  className="pago-boton"
                  disabled={noDisponible}
                  onClick={() => setSeleccionado(pago)}
                >
                  {pago.accion}
                </button>
              </article>
            );
          })}
        </div>

        {seleccionado && (
          <div className="pago-detalle-panel" role="status" aria-live="polite">
            <div>
              <h3>{seleccionado.titulo}</h3>
              <p>{seleccionado.detalle}</p>
            </div>
            <button
              type="button"
              className="pago-cerrar"
              onClick={() => setSeleccionado(null)}
            >
              Cerrar
            </button>
          </div>
        )}

        <p className="catalogo-nota">
          Recuerda enviar tu comprobante de pago por WhatsApp para confirmar
          formalmente tu pedido.
        </p>
      </div>
    </section>
  );
};

export default Pagos;