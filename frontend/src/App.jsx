import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import PRINCIPAL from "./components/Principal/Principal";
import CATALOGO from "./components/Catalogo/Catalogo";
import Decoraciones from "./components/Decoraciones/Decoraciones";
import Pagos from "./components/Pagos/Pagos";
import Personalizacion from "./components/Personalizacion/Personalizacion";
import Contactanos from "./components/Contactanos/Contactanos";
import ProductoDetalle from "./components/ProductoDetalle/ProductoDetalle";
import Carrito from "./components/Carrito/Carrito";
import IniciarSesion from "./components/Cuenta/IniciarSesion";
import Registro from "./components/Cuenta/Registro";
import Gestion from "./components/Gestion/Gestion";

import { CarritoProvider } from "./context/CarritoContext";

function leerUsuarioActual() {
  try {
    const raw = localStorage.getItem("boom-rich-usuario");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function RutaSoloAdmin({ children }) {
  const [usuario, setUsuario] = useState(() => leerUsuarioActual());

  useEffect(() => {
    const actualizar = () => setUsuario(leerUsuarioActual());
    window.addEventListener("boom-rich-auth-change", actualizar);
    window.addEventListener("storage", actualizar);
    return () => {
      window.removeEventListener("boom-rich-auth-change", actualizar);
      window.removeEventListener("storage", actualizar);
    };
  }, []);

  if (!usuario) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  if (usuario.rol !== "admin") {
    return <Navigate to="/catalogo" replace />;
  }

  return children;
}

function App() {
  return (
    <CarritoProvider>
      <BrowserRouter>
        <Navbar />

        <Routes>
          <Route path="/" element={<PRINCIPAL />} />
          <Route path="/catalogo" element={<CATALOGO />} />
          <Route path="/catalogo/:id" element={<ProductoDetalle />} />
          <Route path="/carrito" element={<Carrito />} />
          <Route path="/iniciar-sesion" element={<IniciarSesion />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/decoraciones" element={<Decoraciones />} />
          <Route path="/personalizacion" element={<Personalizacion />} />
          <Route path="/pagos" element={<Pagos />} />
          <Route path="/contactanos" element={<Contactanos />} />
          <Route
            path="/gestion"
            element={
              <RutaSoloAdmin>
                <Gestion />
              </RutaSoloAdmin>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CarritoProvider>
  );
}

export default App;