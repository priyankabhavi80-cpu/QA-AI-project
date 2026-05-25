-- Database Setup Script for AI-Powered Database Assistant
-- Run this script in your MySQL shell or work bench to initialize the database:
-- mysql -u root -p < setup.sql

CREATE DATABASE IF NOT EXISTS ai_demo;
USE ai_demo;

-- Drop tables if they exist (to allow clean re-runs)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Orders;
DROP TABLE IF EXISTS Customers;
DROP TABLE IF EXISTS RegistrationDetails;
DROP TABLE IF EXISTS UserNames;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Create Customers Table
CREATE TABLE Customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    city VARCHAR(50) NOT NULL,
    age INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Orders Table
CREATE TABLE Orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    order_date DATE NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES Customers(id) ON DELETE CASCADE
);

-- 3. Create UserNames Table
CREATE TABLE UserNames (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL,
    age INT NOT NULL
);

-- 4. Create RegistrationDetails Table
CREATE TABLE RegistrationDetails (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username_id INT NOT NULL,
    registration_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'Pending',
    ip_address VARCHAR(45),
    FOREIGN KEY (username_id) REFERENCES UserNames(id) ON DELETE CASCADE
);

-- Seed Data for Customers
INSERT INTO Customers (name, email, city, age) VALUES
('Alice Smith', 'alice@example.com', 'New York', 28),
('Bob Jones', 'bob@example.com', 'Los Angeles', 35),
('Charlie Brown', 'charlie@example.com', 'Chicago', 42),
('Diana Prince', 'diana@example.com', 'New York', 30),
('Evan Wright', 'evan@example.com', 'Boston', 25),
('Fiona Gallagher', 'fiona@example.com', 'Chicago', 31);

-- Seed Data for Orders
INSERT INTO Orders (customer_id, product_name, amount, order_date) VALUES
(1, 'Wireless Mouse', 25.50, '2026-05-10'),
(1, 'Mechanical Keyboard', 89.99, '2026-05-15'),
(2, '27-inch 4K Monitor', 299.99, '2026-05-12'),
(3, 'USB-C Hub', 19.99, '2026-05-08'),
(4, 'Noise Cancelling Headphones', 199.50, '2026-05-18'),
(5, 'Ergonomic Desk Chair', 150.00, '2026-05-20');

-- Seed Data for UserNames
INSERT INTO UserNames (username, email, age) VALUES
('tech_guru', 'guru@example.com', 29),
('code_ninja', 'ninja@example.com', 32),
('data_wizard', 'wizard@example.com', 45),
('cyber_shield', 'shield@example.com', 24);

-- Seed Data for RegistrationDetails
INSERT INTO RegistrationDetails (username_id, registration_date, status, ip_address) VALUES
(1, '2026-04-01', 'Active', '192.168.1.10'),
(2, '2026-04-15', 'Active', '192.168.1.12'),
(3, '2026-05-02', 'Pending', '10.0.0.5'),
(4, '2026-05-19', 'Suspended', '172.16.254.1');
