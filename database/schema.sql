-- ============================================================================
-- ServiceConnect — Online Service Booking Platform
-- MySQL 8.x Database Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS serviceconnect_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE serviceconnect_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS providers;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users (Customers, Service Providers, Admins)
CREATE TABLE users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  role ENUM('CUSTOMER', 'PROVIDER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  city VARCHAR(80) NOT NULL DEFAULT 'Chennai',
  status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_city (city)
) ENGINE=InnoDB;

-- 2. Service Categories (Electrician, Plumber, Home Cleaning, etc.)
CREATE TABLE categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  icon VARCHAR(16) NOT NULL DEFAULT '🛠️',
  description VARCHAR(255) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

-- 3. Provider Profiles & Availability
CREATE TABLE providers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  category_id BIGINT NOT NULL,
  bio TEXT NOT NULL,
  experience_years INT NOT NULL DEFAULT 1,
  city VARCHAR(80) NOT NULL,
  area VARCHAR(140) NOT NULL,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  working_hours VARCHAR(80) NOT NULL DEFAULT '09:00 AM – 07:00 PM',
  approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  completed_jobs INT NOT NULL DEFAULT 0,
  rating_avg DECIMAL(3, 1) NOT NULL DEFAULT 0.0,
  review_count INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_providers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_providers_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_providers_cat_approval (category_id, approval_status),
  INDEX idx_providers_city (city)
) ENGINE=InnoDB;

-- 4. Services & Base Pricing Offered by Providers
CREATE TABLE services (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  provider_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  name VARCHAR(140) NOT NULL,
  description VARCHAR(255) NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  duration_mins INT NOT NULL DEFAULT 60,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT fk_services_provider FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE,
  CONSTRAINT fk_services_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_services_provider (provider_id)
) ENGINE=InnoDB;

-- 5. Bookings (Pending -> Accepted -> In Progress -> Completed | Rejected / Cancelled)
CREATE TABLE bookings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_code VARCHAR(24) NOT NULL UNIQUE,
  customer_id BIGINT NOT NULL,
  provider_id BIGINT NOT NULL,
  service_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  service_date DATE NOT NULL,
  time_slot VARCHAR(60) NOT NULL,
  address VARCHAR(255) NOT NULL,
  notes VARCHAR(255) NULL,
  status ENUM('PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id) REFERENCES users(id),
  CONSTRAINT fk_bookings_provider FOREIGN KEY (provider_id) REFERENCES providers(id),
  CONSTRAINT fk_bookings_service FOREIGN KEY (service_id) REFERENCES services(id),
  CONSTRAINT fk_bookings_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_bookings_customer (customer_id),
  INDEX idx_bookings_provider (provider_id),
  INDEX idx_bookings_status (status)
) ENGINE=InnoDB;

-- 6. Payments & Platform Commission Tracking
CREATE TABLE payments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id BIGINT NOT NULL UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  commission_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  method ENUM('UPI', 'CASH', 'CARD') NOT NULL DEFAULT 'UPI',
  status ENUM('PENDING', 'PAID', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
  paid_at TIMESTAMP NULL,
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Customer Reviews & Ratings
CREATE TABLE reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id BIGINT NULL,
  customer_id BIGINT NOT NULL,
  provider_id BIGINT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
  CONSTRAINT fk_reviews_customer FOREIGN KEY (customer_id) REFERENCES users(id),
  CONSTRAINT fk_reviews_provider FOREIGN KEY (provider_id) REFERENCES providers(id),
  INDEX idx_reviews_provider (provider_id)
) ENGINE=InnoDB;

-- 8. Support Tickets / Complaints Handled by Admin
CREATE TABLE complaints (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_id BIGINT NOT NULL,
  raised_by_user_id BIGINT NOT NULL,
  subject VARCHAR(160) NOT NULL,
  description VARCHAR(500) NOT NULL,
  status ENUM('OPEN', 'IN_REVIEW', 'RESOLVED') NOT NULL DEFAULT 'OPEN',
  resolution_note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaints_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  CONSTRAINT fk_complaints_user FOREIGN KEY (raised_by_user_id) REFERENCES users(id)
) ENGINE=InnoDB;
