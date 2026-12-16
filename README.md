# 🎂 Boom Rich · Pastelería & Repostería Artesanal

Aplicación web full-stack para la gestión y venta online de tortas artesanales de **Boom Rich**. Permite a los clientes explorar el catálogo, personalizar pedidos y gestionar su carrito de compras, mientras ofrece a los administradores un panel protegido para el control de inventario (CRUD con eliminación lógica), generación de reportes en PDF y auditoría de accesos.

🌐 **Demo en línea (Vercel):** [https://boom-rich.vercel.app](https://boom-rich.vercel.app)

---

## ✨ Características Principales

### 🛍️ Experiencia del Cliente y Visitante
* **Catálogo Interactivo:** Búsqueda en tiempo real por nombre y filtrado dinámico por categorías (*Frutales*, *Chocolate*, *Oreo*, *Especiales*, *Clásicas*).
* **Ficha Detallada de Producto:** Visualización de tamaño, porciones, masa, relleno, cobertura, precio en Bolivianos (Bs) y sugerencias de tortas relacionadas.
* **Carrito de Compras:** Gestión de cantidades, cálculo de totales y flujo de pago.
* **Personalización y Contacto:** Secciones dedicadas para consultar tortas personalizadas, ver decoraciones y contactar a la pastelería.

### 🔐 Seguridad y Control de Roles (RBAC)
* **Separación estricta de roles (`admin` vs `cliente`):**
  * Los visitantes y clientes (`rol: cliente`) pueden navegar por toda la tienda y comprar sin acceso al panel administrativo.
  * El administrador (`admin@boom-rich.com`, `rol: admin`) tiene acceso exclusivo a la ruta protegida `/gestion` y a los endpoints administrativos.
* **Autenticación Robusta:**
  * Contraseñas encriptadas con **bcrypt**.
  * Sesiones autenticadas mediante **JSON Web Tokens (JWT)**.
  * **CAPTCHA** aritmético en el inicio de sesión y bloqueo temporal automático (60s) tras 3 intentos fallidos.
  * Flujo de registro con medidor de fortaleza de contraseña y recuperación de acceso.
* **Auditoría de Accesos (`log_accesos`):** Registro histórico en base de datos de ingresos, salidas, intentos fallidos y bloqueos temporales con usuario, IP, navegador y fecha/hora.

### 📊 Panel Administrativo (`/gestion`)
* **CRUD Completo de Tortas:** Registro, edición y actualización sincronizada con MySQL.
* **Eliminación Lógica (Soft Delete):** Desactivación y restauración de productos mediante bandera `activo` sin pérdida de historial.
* **KPIs y Estadísticas:** Indicadores de productos activos, eliminados lógicamente, precio promedio y distribución por categoría.
* **Exportación a PDF:** Generación instantánea de reportes del catálogo filtrado usando `jsPDF` y `jspdf-autotable`.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React, Vite, React Router DOM, CSS3, jsPDF, jspdf-autotable |
| **Backend** | Node.js, Express, CORS, bcrypt, jsonwebtoken (JWT), Swagger UI |
| **Base de Datos** | MySQL (`mysql2/promise`) |
| **Despliegue** | Vercel (Frontend) · Servidor Node.js / Red Local LAN (`0.0.0.0:4000`) |

---

## 📁 Estructura del Proyecto

```text
Boom-Rich/
├── src/
│   ├── assets/                 # Logotipo e imágenes de productos
│   ├── components/
│   │   ├── Carrito/            # Carrito de compras
│   │   ├── Catalogo/           # Catálogo con filtros y búsqueda
│   │   ├── Contactanos/        # Información de la pastelería
│   │   ├── Cuenta/             # IniciarSesion.jsx y Registro.jsx (JWT + CAPTCHA)
│   │   ├── Decoraciones/       # Galería de estilos y decoraciones
│   │   ├── Gestion/            # Panel CRUD de administración y reportes PDF
│   │   ├── LogAcceso/          # Tabla de auditoría de ingresos y salidas
│   │   ├── Navbar/             # Navegación dinámica según rol
│   │   ├── Pagos/              # Métodos y confirmación de pago
│   │   ├── Personalizacion/    # Formulario de pedidos a medida
│   │   ├── Principal/          # Página de inicio
│   │   └── ProductoDetalle/    # Vista individual de cada torta
│   ├── config/
│   │   └── api.js              # Resolución dinámica de API_BASE (LAN / Producción)
│   ├── context/
│   │   └── CarritoContext.jsx  # Estado global del carrito
│   ├── data/
│   │   └── tortas.js           # Datos base y respaldo local
│   ├── App.jsx                 # Enrutamiento y guardia RutaSoloAdmin
│   └── main.jsx                # Punto de entrada React
├── server.cjs                  # Servidor Express, API REST, JWT y Swagger
├── .env                        # Variables de entorno (no versionado)
├── package.json
└── README.md
```

---

## 🚀 Instalación y Ejecución Local

### 1. Clonar el repositorio e instalar dependencias
```bash
git clone <URL_DE_TU_REPOSITORIO>
cd Boom-Rich
npm install
```

### 2. Configurar variables de entorno
Crea un archivo `.env` en la raíz del proyecto con los parámetros de tu base de datos MySQL y servidor:

```env
HOST=0.0.0.0
PORT=4000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=boom_rich
JWT_SECRET=clave_secreta_boom_rich_2026

# Opcional: URL del backend en producción para Vercel
VITE_API_URL=http://localhost:4000
```

### 3. Estructura base en MySQL (`boom_rich`)
Asegúrate de contar con las tablas `usuarios`, `tortas` y `log_accesos` en tu base de datos `boom_rich`. Para asignar el rol administrador a `admin@boom-rich.com`:

```sql
UPDATE usuarios SET rol = 'admin' WHERE correo = 'admin@boom-rich.com';
```

### 4. Iniciar el proyecto (Frontend + Backend)
```bash
npm run dev
```
* **Frontend local:** `http://localhost:5173`
* **API Backend:** `http://localhost:4000`
* **Documentación Swagger:** `http://localhost:4000/api-docs`
* **Producción (Vercel):** [https://boom-rich.vercel.app](https://boom-rich.vercel.app)

---

## 🔌 Endpoints Principales de la API

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Público | Verifica estado del servidor y conexión a MySQL |
| `POST` | `/api/auth/registro` | Público | Registra un nuevo usuario con rol `cliente` |
| `POST` | `/api/auth/login` | Público | Autentica credenciales, registra log y devuelve JWT |
| `POST` | `/api/auth/logout` | Autenticado | Registra evento de salida en `log_accesos` |
| `POST` | `/api/auth/recuperar` | Público | Genera token o actualiza contraseña |
| `GET` | `/api/tortas` | Público / Admin | Lista tortas activas (o todas si es `admin`) |
| `POST` | `/api/tortas` | **Solo Admin** | Registra una nueva torta en el catálogo |
| `PUT` | `/api/tortas/:id` | **Solo Admin** | Actualiza los datos de una torta existente |
| `PATCH` | `/api/tortas/:id/estado` | **Solo Admin** | Activa o desactiva lógicamente una torta |
| `GET` | `/api/logs` | **Solo Admin** | Consulta el historial de auditoría de accesos |

---

## 📄 Licencia

Proyecto desarrollado para **Boom Rich · Pastelería**. Todos los derechos reservados.
