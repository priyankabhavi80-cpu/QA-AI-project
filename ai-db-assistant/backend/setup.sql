-- =============================================================
-- AI Database Assistant — Database Setup Script
-- =============================================================
-- Run this script in MySQL to create the database, tables, 
-- and seed sample data.
--
-- Usage:
--   mysql -u root -p < setup.sql
-- =============================================================

-- Create database
CREATE DATABASE IF NOT EXISTS ai_demo;
USE ai_demo;

-- -----------------------------------------------------------
-- Table 1: RegistrationDetails
-- Stores user registration information
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS RegistrationDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    registration_date DATE DEFAULT (CURRENT_DATE),
    status ENUM('active', 'inactive', 'pending') DEFAULT 'active'
);

-- -----------------------------------------------------------
-- Table 2: UserNames
-- Stores usernames with age and city
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS UserNames (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    age INT,
    city VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------
-- Table 3: Customers
-- Stores customer details
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) UNIQUE,
    city VARCHAR(100),
    state VARCHAR(50),
    joined_date DATE DEFAULT (CURRENT_DATE)
);

-- -----------------------------------------------------------
-- Table 4: Orders
-- Stores order records linked to Customers
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS Orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    quantity INT DEFAULT 1,
    price DECIMAL(10, 2),
    order_date DATE DEFAULT (CURRENT_DATE),
    status ENUM('pending', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    FOREIGN KEY (customer_id) REFERENCES Customers(id) ON DELETE CASCADE
);

-- =============================================================
-- Seed Data
-- =============================================================

-- RegistrationDetails
INSERT INTO RegistrationDetails (full_name, email, phone, registration_date, status) VALUES
('Alice Smith', 'alice@example.com', '555-0101', '2025-01-15', 'active'),
('Bob Johnson', 'bob@example.com', '555-0102', '2025-02-20', 'active'),
('Charlie Brown', 'charlie@example.com', '555-0103', '2025-03-10', 'inactive'),
('Diana Prince', 'diana@example.com', '555-0104', '2025-04-05', 'active'),
('Eve Williams', 'eve@example.com', '555-0105', '2025-05-01', 'pending');

-- UserNames
INSERT INTO UserNames (username, age, city) VALUES
('alice_s', 25, 'New York'),
('bob_j', 35, 'Los Angeles'),
('charlie_b', 28, 'Chicago'),
('diana_p', 42, 'New York'),
('eve_w', 31, 'San Francisco'),
('frank_m', 22, 'Boston'),
('grace_h', 38, 'New York');

-- Customers
INSERT INTO Customers (first_name, last_name, email, city, state, joined_date) VALUES
('Alice', 'Smith', 'alice@shop.com', 'New York', 'NY', '2025-01-10'),
('Bob', 'Johnson', 'bob@shop.com', 'Los Angeles', 'CA', '2025-02-15'),
('Charlie', 'Brown', 'charlie@shop.com', 'Chicago', 'IL', '2025-03-20'),
('Diana', 'Prince', 'diana@shop.com', 'New York', 'NY', '2025-04-01'),
('Eve', 'Williams', 'eve@shop.com', 'San Francisco', 'CA', '2025-05-10');

-- Orders
INSERT INTO Orders (customer_id, product_name, quantity, price, order_date, status) VALUES
(1, 'Laptop', 1, 999.99, '2025-06-01', 'delivered'),
(1, 'Mouse', 2, 25.50, '2025-06-15', 'delivered'),
(2, 'Keyboard', 1, 75.00, '2025-07-01', 'shipped'),
(3, 'Monitor', 1, 450.00, '2025-07-10', 'pending'),
(4, 'Headphones', 3, 59.99, '2025-08-01', 'delivered'),
(4, 'Webcam', 1, 89.00, '2025-08-15', 'shipped'),
(5, 'Tablet', 1, 399.99, '2025-09-01', 'pending'),
(2, 'USB Hub', 2, 35.00, '2025-09-10', 'delivered');
