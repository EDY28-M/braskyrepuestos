-- MySQL dump 10.13  Distrib 8.4.11, for Linux (x86_64)
--
-- Host: localhost    Database: BraskyDb
-- ------------------------------------------------------
-- Server version	8.4.11

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `__EFMigrationsHistory`
--

DROP TABLE IF EXISTS `__EFMigrationsHistory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `__EFMigrationsHistory` (
  `MigrationId` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `ProductVersion` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  PRIMARY KEY (`MigrationId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `__EFMigrationsHistory`
--

LOCK TABLES `__EFMigrationsHistory` WRITE;
/*!40000 ALTER TABLE `__EFMigrationsHistory` DISABLE KEYS */;
INSERT INTO `__EFMigrationsHistory` VALUES ('20261024003750_InitialCreate','9.0.0'),('20261024020727_SnakeCaseColumns','9.0.0');
/*!40000 ALTER TABLE `__EFMigrationsHistory` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `brands`
--

DROP TABLE IF EXISTS `brands`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `brands` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_brands_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `brands`
--

LOCK TABLES `brands` WRITE;
/*!40000 ALTER TABLE `brands` DISABLE KEYS */;
INSERT INTO `brands` VALUES (1,'Hyundai',1,'2026-10-24 00:43:48.561134',NULL),(2,'Toyota',1,'2026-10-24 00:44:48.582354',NULL),(3,'Isuzu',1,'2026-10-24 00:45:48.582444',NULL),(4,'JAC',1,'2026-10-24 00:46:48.582474',NULL),(5,'Foton',1,'2026-10-24 00:47:48.582499',NULL),(6,'Nissan',1,'2026-10-24 00:48:48.582524',NULL);
/*!40000 ALTER TABLE `brands` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `description` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `image_url` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `overlay_image_url` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_categories_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Motor','Repuestos y componentes de motor.',NULL,NULL,1,'2026-10-24 00:43:48.483887',NULL),(2,'Sistema de frenos','Repuestos y componentes de sistema de frenos.',NULL,NULL,1,'2026-10-24 00:44:48.516152',NULL),(3,'Suspensión','Repuestos y componentes de suspensión.',NULL,NULL,1,'2026-10-24 00:45:48.516399',NULL),(4,'Transmisión','Repuestos y componentes de transmisión.',NULL,NULL,1,'2026-10-24 00:46:48.516440',NULL),(5,'Sistema eléctrico','Repuestos y componentes de sistema eléctrico.',NULL,NULL,1,'2026-10-24 00:47:48.516481',NULL);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(140) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `email` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `phone` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `subject` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `message` varchar(4000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `is_read` tinyint(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `ix_contact_messages_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
INSERT INTO `contact_messages` VALUES (1,'Cliente','cliente@example.com',NULL,NULL,'Consulta de prueba',0,'2026-10-24 00:54:20.700803');
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `codigo_comer` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `producto` varchar(220) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `descripcion` varchar(5000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ficha_tecnica` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `imagen_principal` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `imagen2` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `imagen3` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `imagen4` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL,
  `is_featured` tinyint(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `category_id` int NOT NULL,
  `marca_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_products_codigo` (`codigo`),
  UNIQUE KEY `ix_products_codigo_comer` (`codigo_comer`),
  KEY `ix_products_category_id` (`category_id`),
  KEY `ix_products_is_active_is_featured` (`is_active`,`is_featured`),
  KEY `ix_products_marca_id` (`marca_id`),
  CONSTRAINT `fk_products_brands_marca_id` FOREIGN KEY (`marca_id`) REFERENCES `brands` (`id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_products_categories_category_id` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'BK-00001','RP-1001','Filtro de aceite','Filtro de aceite para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-piston.jpg',NULL,NULL,NULL,1,1,'2026-10-24 00:43:48.691905',NULL,1,1),(2,'BK-00002','RP-1002','Pastillas de freno','Pastillas de freno para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-hardware.jpg',NULL,NULL,NULL,1,1,'2026-10-23 23:43:48.692297',NULL,2,2),(3,'BK-00003','RP-1003','Amortiguador delantero','Amortiguador delantero para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-tools.jpg',NULL,NULL,NULL,1,1,'2026-10-23 22:43:48.692318',NULL,3,3),(4,'BK-00004','RP-1004','Kit de embrague','Kit de embrague para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-wrench.jpg',NULL,NULL,NULL,0,1,'2026-10-23 21:43:48.692334',NULL,4,4),(5,'BK-00005','RP-1005','Alternador','Alternador para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-piston.jpg',NULL,NULL,NULL,1,0,'2026-10-23 20:43:48.692353',NULL,5,5),(6,'BK-00006','RP-1006','Empaque de culata','Empaque de culata para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-hardware.jpg',NULL,NULL,NULL,1,0,'2026-10-23 19:43:48.692366',NULL,1,6),(7,'BK-00007','RP-1007','Disco de freno','Disco de freno para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-tools.jpg',NULL,NULL,NULL,1,0,'2026-10-23 18:43:48.692384',NULL,2,1),(8,'BK-00008','RP-1008','Terminal de dirección','Terminal de dirección para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-wrench.jpg',NULL,NULL,NULL,1,0,'2026-10-23 17:43:48.692393',NULL,3,2),(9,'BK-00009','RP-1009','Rodamiento de caja','Rodamiento de caja para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-piston.jpg',NULL,NULL,NULL,0,0,'2026-10-23 16:43:48.692400',NULL,4,3),(10,'BK-00010','RP-1010','Motor de arranque','Motor de arranque para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-hardware.jpg',NULL,NULL,NULL,1,0,'2026-10-23 15:43:48.692412',NULL,5,4),(11,'BK-00011','RP-1011','Filtro de combustible','Filtro de combustible para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-tools.jpg',NULL,NULL,NULL,1,0,'2026-10-23 14:43:48.692426',NULL,1,5),(12,'BK-00012','RP-1012','Cilindro de freno','Cilindro de freno para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-wrench.jpg',NULL,NULL,NULL,1,0,'2026-10-23 13:43:48.692432',NULL,2,6),(13,'BK-00013','RP-1013','Buje de suspensión','Buje de suspensión para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-piston.jpg',NULL,NULL,NULL,1,0,'2026-10-23 12:43:48.692441',NULL,3,1),(14,'BK-00014','RP-1014','Cruceta de cardán','Cruceta de cardán para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-hardware.jpg',NULL,NULL,NULL,0,0,'2026-10-23 11:43:48.692448',NULL,4,2),(15,'BK-00015','RP-1015','Sensor de temperatura','Sensor de temperatura para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-tools.jpg',NULL,NULL,NULL,1,0,'2026-10-23 10:43:48.692460',NULL,5,3),(16,'BK-00016','RP-1016','Anillo de pistón','Anillo de pistón para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-wrench.jpg',NULL,NULL,NULL,1,0,'2026-10-23 09:43:48.692468',NULL,1,4),(17,'BK-00017','RP-1017','Bomba de agua','Bomba de agua para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-piston.jpg',NULL,NULL,NULL,1,0,'2026-10-23 08:43:48.692477',NULL,2,5),(18,'BK-00018','RP-1018','Correa de distribución','Correa de distribución para transporte liviano y pesado. Stock de demostración de BRAKSY.','[{\"label\":\"Aplicaci\\u00F3n\",\"value\":\"Transporte liviano y pesado\"},{\"label\":\"Material\",\"value\":\"Consultar ficha del fabricante\"},{\"label\":\"Garant\\u00EDa\",\"value\":\"Seg\\u00FAn fabricante\"}]','/images/parts-finder-hardware.jpg',NULL,NULL,NULL,1,0,'2026-10-23 07:43:48.692484',NULL,3,6),(20,'BK-00020','RP-1020','Bomba de dirección hidráulica','Bomba de dirección para transporte pesado.',NULL,'/images/parts-finder-wrench.jpg',NULL,NULL,NULL,1,0,'2026-10-24 00:54:10.622320','2026-10-24 01:34:44.068982',3,1),(21,'BK-00021','RP-1021','Sensor de oxígeno','Sensor de oxígeno universal.',NULL,'/images/parts-finder-hardware.jpg',NULL,NULL,NULL,1,0,'2026-10-24 00:54:10.674096','2026-10-24 01:36:04.923721',5,2);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `description` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `created_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_roles_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Administrador','Acceso completo al catálogo, al equipo y a la configuración.','2026-10-24 00:43:46.593546'),(2,'Vendedor','Consulta del catálogo y de los productos disponibles.','2026-10-24 00:43:46.593635');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `site_settings`
--

DROP TABLE IF EXISTS `site_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `site_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `logo_url` varchar(2000) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `showcase_shape` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `updated_at` datetime(6) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `site_settings`
--

LOCK TABLES `site_settings` WRITE;
/*!40000 ALTER TABLE `site_settings` DISABLE KEYS */;
INSERT INTO `site_settings` VALUES (1,'/brand/braksy-original.png','plate','2026-10-24 02:14:28.327313');
/*!40000 ALTER TABLE `site_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `email` varchar(180) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password_hash` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `password_reset_token_hash` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `password_reset_token_expires_at` datetime(6) DEFAULT NULL,
  `role_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ix_users_email` (`email`),
  UNIQUE KEY `ix_users_username` (`username`),
  KEY `ix_users_password_reset_token_hash` (`password_reset_token_hash`),
  KEY `ix_users_role_id` (`role_id`),
  CONSTRAINT `fk_users_roles_role_id` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','admin@brasky.pe','$2a$12$E6D.dSLOL.jon74gL77jyOEdF4Lp40VY8erPG0Kca.AlLbQaS9dMW',1,'2026-10-24 00:43:47.991033',NULL,NULL,NULL,1),(2,'vendedor','vendedor@brasky.pe','$2a$12$3tNIU.WL4EJ7E.sy9.AS3eDWhOuxxUg4dri2EcM/ayj.9fNLH5IPi',1,'2026-10-24 00:43:48.363560',NULL,NULL,NULL,2);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'BraskyDb'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-23 21:30:32
