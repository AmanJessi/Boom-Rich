CREATE DATABASE IF NOT EXISTS `boom_rich`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `boom_rich`;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

START TRANSACTION;

-- =====================================
-- TABLA: USUARIOS
-- =====================================

CREATE TABLE IF NOT EXISTS boom_rich.usuarios (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `telefono` varchar(25) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('admin','cliente') NOT NULL DEFAULT 'cliente',
  `intentos_fallidos` int(11) NOT NULL DEFAULT 0,
  `bloqueado_hasta` datetime DEFAULT NULL,
  `token_recuperacion` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA: TORTAS
-- =====================================

CREATE TABLE IF NOT EXISTS boom_rich.tortas (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) NOT NULL,
  `categoria` varchar(60) NOT NULL,
  `tamano` varchar(40) NOT NULL,
  `porciones` varchar(60) NOT NULL,
  `masa` varchar(60) DEFAULT 'Vainilla',
  `relleno` varchar(80) DEFAULT 'Dulce de leche',
  `cobertura` varchar(80) DEFAULT 'Crema',
  `detalles` text DEFAULT NULL,
  `precio` decimal(10,2) NOT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA: PEDIDOS
-- =====================================

CREATE TABLE IF NOT EXISTS boom_rich.pedidos (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) NOT NULL,
  `fecha` timestamp NOT NULL DEFAULT current_timestamp(),
  `total` decimal(10,2) NOT NULL,
  `estado` enum('pendiente','en_preparacion','entregado','cancelado') DEFAULT 'pendiente',
  PRIMARY KEY (`id`),
  KEY `usuario_id` (`usuario_id`),
  CONSTRAINT `pedidos_ibfk_1`
    FOREIGN KEY (`usuario_id`)
    REFERENCES `usuarios` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA: DETALLE_PEDIDOS
-- =====================================

CREATE TABLE IF NOT EXISTS boom_rich.detalle_pedidos (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `pedido_id` int(11) NOT NULL,
  `producto_id` int(11) NOT NULL,
  `cantidad` int(11) NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `pedido_id` (`pedido_id`),
  KEY `producto_id` (`producto_id`),
  CONSTRAINT `detalle_pedidos_ibfk_1`
    FOREIGN KEY (`pedido_id`)
    REFERENCES `pedidos` (`id`)
    ON DELETE CASCADE,
  CONSTRAINT `detalle_pedidos_ibfk_2`
    FOREIGN KEY (`producto_id`)
    REFERENCES `tortas` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA: PERSONALIZACIONES
-- =====================================

CREATE TABLE IF NOT EXISTS boom_rich.personalizaciones (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) DEFAULT NULL,
  `ocasion` varchar(60) NOT NULL,
  `sabor` varchar(60) NOT NULL,
  `diseno` varchar(60) NOT NULL,
  `tamano` varchar(40) NOT NULL,
  `mensaje_dedicatoria` varchar(100) DEFAULT NULL,
  `total_estimado` decimal(10,2) NOT NULL,
  `estado` varchar(40) NOT NULL DEFAULT 'pendiente',
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `creado_en` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_pers_usuario` (`usuario_id`),
  CONSTRAINT `fk_pers_usuario`
    FOREIGN KEY (`usuario_id`)
    REFERENCES `usuarios` (`id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA: LOG_ACCESOS
-- =====================================

CREATE TABLE IF NOT EXISTS boom_rich.log_accesos (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `usuario_id` int(11) DEFAULT NULL,
  `correo_usuario` varchar(150) NOT NULL,
  `ip` varchar(60) NOT NULL,
  `evento` enum('ingreso','salida','intento_fallido','bloqueo_temporal') NOT NULL,
  `browser` varchar(255) NOT NULL,
  `fecha_hora` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_log_usuario` (`usuario_id`),
  CONSTRAINT `fk_log_usuario`
    FOREIGN KEY (`usuario_id`)
    REFERENCES `usuarios` (`id`)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- DATOS DE PRUEBA: USUARIOS
-- =====================================

INSERT INTO boom_rich.usuarios (
  `id`, `nombre`, `correo`, `telefono`, `password_hash`, `rol`,
  `intentos_fallidos`, `bloqueado_hasta`, `token_recuperacion`,
  `activo`, `creado_en`
) VALUES
(1, 'Luis', 'luis@gmail.com', '7894561',
 '$2b$10$rnTlaafXfxz6/uMsk.H2peLWKEXwrbzpA3tBzRQd7yl8xgkJBHtau',
 'cliente', 0, NULL, NULL, 1, '2026-12-11 22:39:22'),

(2, 'amanda', 'amanda@gmail.com', '7894561',
 '$2b$10$9DsoKtw0yi.Hk4K2A1FEe.IqzXl69LevYQcc8JEvAac4pukW/ZGPy',
 'cliente', 0, NULL, NULL, 1, '2026-12-11 22:40:44'),

(3, 'brenda', 'brenda@gmail.com', '7894561',
 '$2b$10$ywjhbx9.9carKB3O3gDuKeXbUXv3y6E4QtcQ62ShXzPEidNhHv/q2',
 'cliente', 0, NULL, NULL, 1, '2026-12-12 00:34:15'),

(4, 'Jessica', 'jessi@gmail.com', '12365478',
 '$2b$10$2HUlF.KAUauQw96ddeTbsuOm41wmHqylUp./PANAr0r7VfPlUYxee',
 'cliente', 0, NULL, NULL, 1, '2026-12-12 00:52:43'),

(5, 'Administrador Boom Rich', 'admin@boom-rich.com', '70000000',
 '$2a$10$JbpPr0WNi1aorqKpISkO1.xvHNHWt4V5N0WMPi5IdYmzz4wBvlHee',
 'admin', 0, NULL, NULL, 1, '2026-12-12 04:52:55'),

(6, 'christian soria', 'correo@boomrich.com', '79100000',
 '$2b$10$j78QgFrl8HZani6zv1ns3.DBom0Zx42CeKz6c64HWmi3FnTJNVY/W',
 'admin', 0, NULL, NULL, 1, '2026-12-14 13:59:02');

-- =====================================
-- DATOS DE PRUEBA: TORTAS
-- =====================================

INSERT INTO boom_rich.tortas (
  `id`, `nombre`, `categoria`, `tamano`, `porciones`, `masa`, `relleno`,
  `cobertura`, `detalles`, `precio`, `imagen`, `activo`, `creado_en`
) VALUES
(19, 'Dulce de Durazno', 'Frutales', 'Mediana',
 '20 a 25 personas', 'Vainilla', 'Dulce de leche',
 'Crema blanca', 'Decoración con duraznos y cerezas.',
 85.00, NULL, 0, '2026-12-11 22:22:41'),

(20, 'Tentación de Fresas', 'Frutales', 'Mediana',
 '20 a 25 personas', 'Chocolate', 'Fruta',
 'Crema blanca y chocolate', 'Fresas, cerezas y galletas de chocolate.',
 85.00, NULL, 1, '2026-12-11 22:22:41'),

(21, 'Chocolate con Fresas', 'Chocolate', 'Pequeña',
 '10 a 15 personas', 'Chocolate', 'Dulce de leche',
 'Chocolate', 'Fresas cubiertas de chocolate y detalles de crema.',
 65.00, NULL, 1, '2026-12-11 22:22:41'),

(22, 'Jardín de Fresas', 'Frutales', 'Grande',
 '30 a 35 personas', 'Vainilla', 'Frutas',
 'Crema rosada y blanca', 'Decoración con fresas frescas y flores de crema.',
 95.00, NULL, 1, '2026-12-11 22:22:41'),

(23, 'Oreo Chocolate', 'Chocolate', 'Mediana',
 '20 a 25 personas', 'Frutilla', 'Crema de leche',
 'Crema de chocolate', 'Decoración con galletas de chocolate y fresas.',
 85.00, NULL, 1, '2026-12-11 22:22:41'),

(24, 'Fresas & Oreo', 'Oreo', 'Mediana',
 '20 a 25 personas', 'Vainilla', 'Crema de leche',
 'Crema blanca y chocolate', 'Fresas, galletas de chocolate y lluvia de chocolate.',
 85.00, NULL, 1, '2026-12-11 22:22:41'),

(25, 'Trufa de Chocolate', 'Chocolate', 'Grande',
 '30 a 35 personas', 'Chocolate', 'Ganache',
 'Chocolate semiamargo', 'Virutas de chocolate',
 190.00, NULL, 1, '2026-12-11 23:55:09'),

(26, 'Selva Negra', 'Chocolate', 'Grande',
 '20 a 25 personas', 'Vainilla', 'Dulce de leche',
 'Crema', 'Sabor incomparable con toque a chocolate y mezcla de café.',
 80.00, NULL, 1, '2026-12-12 04:26:29'),

(27, 'Selva Negra', 'Chocolate', 'Grande',
 '20 a 25 personas', 'Vainilla', 'Dulce de leche',
 'Crema', 'Sabor incomparable con toque a chocolate y mezcla de café.',
 80.00, NULL, 1, '2026-12-12 04:32:53'),

(28, 'Tomicho', 'Chocolate', 'Pequeña',
 '20 a 25 personas', 'Vainilla', 'Dulce de leche',
 'Crema', 'Especial de michis',
 40.00, NULL, 1, '2026-12-12 05:01:54');

-- =====================================
-- DATOS DE PRUEBA: PEDIDOS
-- =====================================

INSERT INTO boom_rich.pedidos (`id`, `usuario_id`, `fecha`, `total`, `estado`) VALUES
(1, 6, '2026-12-14 14:00:14', 130.00, 'pendiente'),
(2, 6, '2026-12-14 14:03:16', 180.00, 'pendiente'),
(3, 6, '2026-12-14 14:17:20', 85.00, 'pendiente');

-- =====================================
-- DATOS DE PRUEBA: DETALLE_PEDIDOS
-- =====================================

INSERT INTO boom_rich.detalle_pedidos (`id`, `pedido_id`, `producto_id`, `cantidad`, `precio_unitario`) VALUES
(1, 1, 21, 2, 65.00),
(2, 2, 22, 1, 95.00),
(3, 2, 23, 1, 85.00),
(4, 3, 20, 1, 85.00);

-- =====================================
-- DATOS DE PRUEBA: LOG_ACCESOS
-- =====================================

INSERT INTO boom_rich.log_accesos (
  `id`, `usuario_id`, `correo_usuario`, `ip`, `evento`, `browser`, `fecha_hora`
) VALUES
(1, 1, 'luis@gmail.com', '::1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-11 22:39:48'),

(2, 2, 'amanda@gmail.com', '::1', 'intento_fallido',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:14:45'),

(3, 2, 'amanda@gmail.com', '::1', 'intento_fallido',
 'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36',
 '2026-12-12 00:23:37'),

(4, 2, 'amanda@gmail.com', '::1', 'ingreso',
 'Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36',
 '2026-12-12 00:27:44'),

(5, 2, 'amanda@gmail.com', '::1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:28:36'),

(6, 2, 'amanda@gmail.com', '::1', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:30:27'),

(7, 3, 'brenda@gmail.com', '::1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:34:34'),

(8, 3, 'brenda@gmail.com', '::1', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:35:02'),

(9, 2, 'amanda@gmail.com', '192.168.1.3', 'ingreso',
 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36',
 '2026-12-12 00:48:09'),

(10, 2, 'amanda@gmail.com', '192.168.1.3', 'salida',
 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Mobile Safari/537.36',
 '2026-12-12 00:48:16'),

(11, 2, 'amanda@gmail.com', '192.168.1.10', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:49:04'),

(12, 2, 'amanda@gmail.com', '192.168.1.10', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:50:04'),

(13, 4, 'jessi@gmail.com', '192.168.1.10', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 00:53:31'),

(14, 2, 'amanda@gmail.com', '127.0.0.1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:24:35'),

(15, 2, 'amanda@gmail.com', '127.0.0.1', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:47:41'),

(16, 5, 'admin@boom-rinch.com', '127.0.0.1', 'intento_fallido',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:49:05'),

(17, 6, 'admin@boom-rich.com', '127.0.0.1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:53:16'),

(18, 6, 'admin@boom-rich.com', '127.0.0.1', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:53:37'),

(19, 6, 'admin@boom-rich.com', '127.0.0.1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:54:43'),

(20, 6, 'admin@boom-rich.com', '127.0.0.1', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:57:03'),

(21, 2, 'amanda@gmail.com', '127.0.0.1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:57:28'),

(22, 4, 'jessi@gmail.com', '192.168.1.10', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:58:45'),

(23, 6, 'admin@boom-rich.com', '192.168.1.10', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:59:21'),

(24, 6, 'admin@boom-rich.com', '192.168.1.10', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:59:37'),

(25, 2, 'amanda@gmail.com', '192.168.1.10', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 04:59:54'),

(26, 2, 'amanda@gmail.com', '192.168.1.10', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 05:00:25'),

(27, 6, 'admin@boom-rich.com', '192.168.1.10', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 05:00:56'),

(28, 6, 'admin@boom-rich.com', '192.168.1.10', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 05:04:16'),

(29, 6, 'amanda@gmail.com', '192.168.1.10', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36',
 '2026-12-12 05:04:31'),

(30, 2, 'correo@boomrich.com', '::1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
 '2026-12-14 13:59:33'),

(31, 2, 'correo@boomrich.com', '::1', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
 '2026-12-14 14:04:10'),

(32, 2, 'correo@boomrich.com', '::1', 'ingreso',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
 '2026-12-14 14:04:20'),

(33, 2, 'correo@boomrich.com', '::1', 'salida',
 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
 '2026-12-14 14:28:54');

COMMIT;