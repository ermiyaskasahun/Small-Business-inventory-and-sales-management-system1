-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: sbisms_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `category_id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `active` bit(1) NOT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `UKt8o6pivur7nn124jehx7cygw5` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'yyyy','kjhkjlkg','2026-12-06 22:44:49',_binary ''),(2,'Fruits','Wow ','2026-12-07 18:38:47',_binary ''),(3,'vegetables','','2026-12-11 19:43:31',_binary '');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `credential_change_requests`
--

DROP TABLE IF EXISTS `credential_change_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `credential_change_requests` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `current_username` varchar(255) NOT NULL,
  `has_password_change` bit(1) NOT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `requested_at` datetime(6) DEFAULT NULL,
  `requested_password_hash` varchar(255) DEFAULT NULL,
  `requested_username` varchar(255) DEFAULT NULL,
  `review_note` varchar(500) DEFAULT NULL,
  `reviewed_at` datetime(6) DEFAULT NULL,
  `status` varchar(20) NOT NULL,
  `reviewed_by` bigint DEFAULT NULL,
  `user_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKpnvnh4oio7yq5wea3ch971ofu` (`reviewed_by`),
  KEY `FKgj0gwqsbwpbpw9ga4d0ctgap0` (`user_id`),
  CONSTRAINT `FKgj0gwqsbwpbpw9ga4d0ctgap0` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `FKpnvnh4oio7yq5wea3ch971ofu` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `credential_change_requests`
--

LOCK TABLES `credential_change_requests` WRITE;
/*!40000 ALTER TABLE `credential_change_requests` DISABLE KEYS */;
INSERT INTO `credential_change_requests` VALUES (1,'melak',_binary '','new','2026-12-11 21:55:41.988181','$2a$10$TFQtcLQeg0qUU4e9J9g7pOj9iPLCHAk2K6BgIrOlxOBTGTIAfaFG6','melak w',NULL,'2026-12-11 21:56:36.130976','REJECTED',5,7),(2,'cashier',_binary '\0','Test request','2026-12-11 22:12:23.737529',NULL,'cashier_req',NULL,'2026-12-11 22:13:34.522217','REJECTED',1,2),(3,'tempstaff',_binary '\0','E2E approval test','2026-12-11 22:14:20.872940',NULL,'tempstaff2',NULL,'2026-12-11 22:14:46.965587','APPROVED',1,9);
/*!40000 ALTER TABLE `credential_change_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `customer_id` bigint NOT NULL AUTO_INCREMENT,
  `phone` varchar(255) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `credit_balance` decimal(12,2) DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `email` varchar(255) DEFAULT NULL,
  `full_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `barcode` varchar(255) DEFAULT NULL,
  `cost_price` decimal(38,2) DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `quantity` int NOT NULL,
  `reorder_level` int NOT NULL,
  `selling_price` decimal(38,2) DEFAULT NULL,
  `sku` varchar(255) DEFAULT NULL,
  `category_id` bigint DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKqfr8vf85k3q1xinifvsl1eynf` (`barcode`),
  UNIQUE KEY `UKfhmd06dsmj6k0n90swsh8ie9g` (`sku`),
  KEY `FKog2rp4qthbtt2lfyhfo32lsw9` (`category_id`),
  CONSTRAINT `FKog2rp4qthbtt2lfyhfo32lsw9` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,_binary '','62131486590',90.00,'2026-12-10','Banana',58,6,130.00,'F1',2,NULL),(2,_binary '','62130922656',1888.00,'2026-12-05','werwerr',3,5,3000.00,'2344325',2,NULL),(3,_binary '','123456789',30000.00,NULL,'Laptop',9,2,35000.00,'LAP001',NULL,NULL),(4,_binary '','62114278208',1000.00,'2026-12-18','apple',10,3,1500.00,'001',2,NULL),(5,_binary '','62160962016',4000.00,NULL,'Teff Grain Test',11,2,5000.00,'TEFF-Q1',2,'quintal'),(6,_binary '','62173986932',100.00,NULL,'E2E Flour',24,5,150.00,'E2E-FLR1',2,'bag');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchase_items`
--

DROP TABLE IF EXISTS `purchase_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchase_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `quantity` int NOT NULL,
  `subtotal` decimal(38,2) DEFAULT NULL,
  `unit_cost` decimal(38,2) DEFAULT NULL,
  `product_id` bigint DEFAULT NULL,
  `purchase_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKbwtjp8gfcre77l1mxverb6up0` (`product_id`),
  KEY `FKhcski0jcuja0o3vhb7o15yqvi` (`purchase_id`),
  CONSTRAINT `FKbwtjp8gfcre77l1mxverb6up0` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `FKhcski0jcuja0o3vhb7o15yqvi` FOREIGN KEY (`purchase_id`) REFERENCES `purchases` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchase_items`
--

LOCK TABLES `purchase_items` WRITE;
/*!40000 ALTER TABLE `purchase_items` DISABLE KEYS */;
INSERT INTO `purchase_items` VALUES (1,10,900.00,90.00,1,1),(2,13,1170.00,90.00,1,2),(3,15,1350.00,90.00,1,3);
/*!40000 ALTER TABLE `purchase_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `purchases`
--

DROP TABLE IF EXISTS `purchases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `purchases` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `purchase_date` datetime(6) DEFAULT NULL,
  `purchase_number` varchar(255) DEFAULT NULL,
  `total_amount` decimal(38,2) DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `supplier_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKm0ndjymn9p747pfp4515pio8i` (`user_id`),
  KEY `FK9ho3w23v5du4x0hrp6rqs1wmh` (`supplier_id`),
  CONSTRAINT `FK9ho3w23v5du4x0hrp6rqs1wmh` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`),
  CONSTRAINT `FKm0ndjymn9p747pfp4515pio8i` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `purchases`
--

LOCK TABLES `purchases` WRITE;
/*!40000 ALTER TABLE `purchases` DISABLE KEYS */;
INSERT INTO `purchases` VALUES (1,'2026-12-07 18:44:51.786988','PO-1001',900.00,3,2),(2,'2026-12-07 20:32:58.880910','PO-1002',1170.00,3,2),(3,'2026-12-11 19:47:13.895973','PO-1003',1350.00,5,2);
/*!40000 ALTER TABLE `purchases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `return_items`
--

DROP TABLE IF EXISTS `return_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `return_items` (
  `return_item_id` bigint NOT NULL AUTO_INCREMENT,
  `quantity` int NOT NULL,
  `refund_amount` decimal(38,2) DEFAULT NULL,
  `restock_flag` bit(1) DEFAULT NULL,
  `product_id` bigint DEFAULT NULL,
  `return_id` bigint DEFAULT NULL,
  PRIMARY KEY (`return_item_id`),
  KEY `FKqhmywyq6yw2l17f20ejedaaq9` (`product_id`),
  KEY `FK99oe8gkfupuvmek8iw2ifnnrt` (`return_id`),
  CONSTRAINT `FK99oe8gkfupuvmek8iw2ifnnrt` FOREIGN KEY (`return_id`) REFERENCES `sales_returns` (`return_id`),
  CONSTRAINT `FKqhmywyq6yw2l17f20ejedaaq9` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `return_items`
--

LOCK TABLES `return_items` WRITE;
/*!40000 ALTER TABLE `return_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `return_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_items`
--

DROP TABLE IF EXISTS `sale_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `quantity` int NOT NULL,
  `subtotal` decimal(38,2) DEFAULT NULL,
  `unit_price` decimal(38,2) DEFAULT NULL,
  `product_id` bigint DEFAULT NULL,
  `sale_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK8g0sjiqs7tg055o06p6wawu39` (`product_id`),
  KEY `FK7tcpbc5c5mpnm8fl2phl8ep7l` (`sale_id`),
  CONSTRAINT `FK7tcpbc5c5mpnm8fl2phl8ep7l` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`),
  CONSTRAINT `FK8g0sjiqs7tg055o06p6wawu39` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_items`
--

LOCK TABLES `sale_items` WRITE;
/*!40000 ALTER TABLE `sale_items` DISABLE KEYS */;
INSERT INTO `sale_items` VALUES (1,1,130.00,130.00,1,1),(2,1,3000.00,3000.00,2,2),(3,1,130.00,130.00,1,3),(4,2,6000.00,3000.00,2,4),(5,1,130.00,130.00,1,4),(6,1,35000.00,35000.00,3,5),(7,1,5000.00,5000.00,5,6),(8,1,130.00,130.00,1,7),(9,1,150.00,150.00,6,8);
/*!40000 ALTER TABLE `sale_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales`
--

DROP TABLE IF EXISTS `sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `discount` decimal(38,2) DEFAULT NULL,
  `final_amount` decimal(38,2) DEFAULT NULL,
  `payment_method` varchar(255) DEFAULT NULL,
  `receipt_number` varchar(255) DEFAULT NULL,
  `sale_date` datetime(6) DEFAULT NULL,
  `total_amount` decimal(38,2) DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `customer_id` bigint DEFAULT NULL,
  `amount_tendered` decimal(38,2) DEFAULT NULL,
  `change_amount` decimal(38,2) DEFAULT NULL,
  `payment_notes` varchar(255) DEFAULT NULL,
  `payment_phone` varchar(255) DEFAULT NULL,
  `payment_reference` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK5bgaw8g0rrbqdvafq36g58smk` (`user_id`),
  KEY `FKd94vrikapjd2ews1k4lb71sfg` (`customer_id`),
  CONSTRAINT `FK5bgaw8g0rrbqdvafq36g58smk` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `FKd94vrikapjd2ews1k4lb71sfg` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`customer_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales`
--

LOCK TABLES `sales` WRITE;
/*!40000 ALTER TABLE `sales` DISABLE KEYS */;
INSERT INTO `sales` VALUES (1,0.00,130.00,'CASH','RCP-1001','2026-12-07 20:06:54.357107',130.00,1,NULL,NULL,NULL,NULL,NULL,NULL),(2,0.00,3000.00,'CREDIT','RCP-1002','2026-12-07 20:41:22.363445',3000.00,5,NULL,NULL,NULL,NULL,NULL,NULL),(3,0.00,130.00,'CASH','RCP-1003','2026-12-07 20:43:35.624994',130.00,5,NULL,NULL,NULL,NULL,NULL,NULL),(4,0.00,6130.00,'CASH','RCP-1004','2026-12-11 18:25:43.844879',6130.00,4,NULL,NULL,NULL,NULL,NULL,NULL),(5,0.00,35000.00,'CREDIT','RCP-1005','2026-12-11 19:48:43.462527',35000.00,5,NULL,NULL,NULL,NULL,NULL,NULL),(6,0.00,5000.00,'MOBILE_MONEY','RCP-1006','2026-12-11 21:35:04.791425',5000.00,1,NULL,NULL,NULL,NULL,'+251911223344','TB-998877'),(7,0.02,129.98,'MOBILE_MONEY','RCP-1007','2026-12-11 21:53:10.972027',130.00,7,NULL,NULL,NULL,NULL,'0977107880','hjgvgvyg'),(8,0.00,150.00,'MOBILE_MONEY','RCP-1008','2026-12-11 22:09:06.329646',150.00,1,NULL,NULL,NULL,NULL,'+251911223344','TB-998877');
/*!40000 ALTER TABLE `sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales_returns`
--

DROP TABLE IF EXISTS `sales_returns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales_returns` (
  `return_id` bigint NOT NULL AUTO_INCREMENT,
  `reason` varchar(255) DEFAULT NULL,
  `refund_amount` decimal(38,2) DEFAULT NULL,
  `return_date` datetime(6) DEFAULT NULL,
  `return_number` varchar(255) DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `sale_id` bigint DEFAULT NULL,
  PRIMARY KEY (`return_id`),
  KEY `FKanhs9rkwalt8xa7iagf57na3n` (`user_id`),
  KEY `FKn8atq3tjkd3vwoh8bbl6gi5ox` (`sale_id`),
  CONSTRAINT `FKanhs9rkwalt8xa7iagf57na3n` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `FKn8atq3tjkd3vwoh8bbl6gi5ox` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales_returns`
--

LOCK TABLES `sales_returns` WRITE;
/*!40000 ALTER TABLE `sales_returns` DISABLE KEYS */;
/*!40000 ALTER TABLE `sales_returns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_movements`
--

DROP TABLE IF EXISTS `stock_movements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_movements` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `movement_date` datetime(6) DEFAULT NULL,
  `movement_type` varchar(255) DEFAULT NULL,
  `quantity` int NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `user_id` bigint DEFAULT NULL,
  `product_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKfqq1iu0gt0la6ruk2o62bry5v` (`user_id`),
  KEY `FKjcaag8ogfjxpwmqypi1wfdaog` (`product_id`),
  CONSTRAINT `FKfqq1iu0gt0la6ruk2o62bry5v` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `FKjcaag8ogfjxpwmqypi1wfdaog` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES (1,'2026-12-07 18:44:51.852291','STOCK_IN',10,'Purchase from Melak PLC',3,1),(2,'2026-12-07 20:06:54.672314','SALE',-1,'Sale',1,1),(3,'2026-12-07 20:29:33.194250','STOCK_IN',5,'Supplier delivery',3,1),(4,'2026-12-07 20:30:11.269787','STOCK_IN',10,'Restock',3,1),(5,'2026-12-07 20:32:59.006016','STOCK_IN',13,'Purchase from Melak PLC',3,1),(6,'2026-12-07 20:41:22.508144','SALE',-1,'Sale',5,2),(7,'2026-12-07 20:43:35.692726','SALE',-1,'Sale',5,1),(8,'2026-12-11 18:25:44.226342','SALE',-2,'Sale',4,2),(9,'2026-12-11 18:25:44.691203','SALE',-1,'Sale',4,1),(10,'2026-12-11 19:45:17.578515','STOCK_OUT',-5,'Expired batch',5,4),(11,'2026-12-11 19:47:13.970003','STOCK_IN',15,'Purchase from Melak PLC',5,1),(12,'2026-12-11 19:48:43.906187','SALE',-1,'Sale',5,3),(13,'2026-12-11 21:35:04.920230','SALE',-1,'Sale',1,5),(14,'2026-12-11 21:53:11.076318','SALE',-1,'Sale',7,1),(15,'2026-12-11 22:09:06.370871','SALE',-1,'Sale',1,6);
/*!40000 ALTER TABLE `stock_movements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `suppliers`
--

DROP TABLE IF EXISTS `suppliers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `suppliers` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `address` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `suppliers`
--

LOCK TABLES `suppliers` WRITE;
/*!40000 ALTER TABLE `suppliers` DISABLE KEYS */;
INSERT INTO `suppliers` VALUES (2,'Addis ababa','mela23@gmail.com','Melak PLC','098766354');
/*!40000 ALTER TABLE `suppliers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` bigint NOT NULL AUTO_INCREMENT,
  `active` bit(1) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `full_name` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `UKr43af9ap4edm43mmtq01oddj6` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,_binary '','2026-12-06 22:18:20.684873','System Owner','$2a$10$NEQTU7MJUcRSeyke/PawO.yX85vut1RAfhXRrquzCC9QSrqLVO.Hy','OWNER','owner'),(2,_binary '','2026-12-06 22:18:20.899179','Halima Cashier','$2a$10$waMSpW5Ijhuj.NEBfty0j.JMHkxKwv8SgB50q1lCHXA6lIklEI2PO','CASHIER','cashier'),(3,_binary '','2026-12-06 22:18:21.031475','Khalid Stockman','$2a$10$6PV2N4Z.kXx.ffar5kkdueZuBjkOhuA3mGCmv/5WYJkN2vDfbVl8G','INVENTORY_MANAGER','inventory'),(4,_binary '\0','2026-12-06 22:27:00.835032','Yonas the king','$2a$10$bvQBAeJnKXwbTFEjRyQcieOgzd7mM82Or9SCYhhngLYTkxmOJZf/S','INVENTORY_MANAGER','yonas'),(5,_binary '','2026-12-07 18:29:46.669870','Dawit','$2a$10$VNeAV.6T14RBLTMbfBo4neWWlsK3PNE.EvtRmt3LEOlREMSoxiRv.','OWNER','dawit'),(6,_binary '\0','2026-12-07 20:25:20.520397','germa','$2a$10$IYmZXbVk/spAoPP6fbIaKOkPj7YgLxQK/y2l.n9fgbtjykJf5NkUW','OWNER','germa'),(7,_binary '','2026-12-11 19:57:57.773801','melak w','$2a$10$KxP3t.bE5f//j1iGsmnpV.hozgAdLjSZiia/lKcZ9AP7bu738nmOm','CASHIER','melak'),(8,_binary '','2026-12-11 19:59:30.125201','yosef a','$2a$10$8PyeNMSg48qNjDcW5OXMIesvACt6FSIVnr9xx.mcmBZV4CJtsXjWO','INVENTORY_MANAGER','yosef'),(9,_binary '','2026-12-11 22:14:06.395548','Temp Staff','$2a$10$ANbAMAehBNJymEEiQW95TeohCmXkRIVrWItw5kaoSuorwJQ5hpkrC','CASHIER','tempstaff2');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-12 10:13:52
