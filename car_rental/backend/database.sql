
-- 1. USERS TABLE
-- Enforces that a username/email is unique globally, so agency's email/username cannot register as customer and vice versa
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('customer', 'agency') NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. CARS TABLE
-- Details: Vehicle model, Vehicle number, seating capacity, rent per day
-- Restricts access: Owned by a specific agency (user id with role = 'agency')
CREATE TABLE IF NOT EXISTS `cars` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `agency_id` INT NOT NULL,
  `vehicle_model` VARCHAR(100) NOT NULL,
  `vehicle_number` VARCHAR(50) NOT NULL UNIQUE,
  `seating_capacity` INT NOT NULL,
  `rent_per_day` DECIMAL(10, 2) NOT NULL,
  `image_url` VARCHAR(500) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`agency_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. BOOKINGS TABLE
-- Details: booking associations, dates, number of days, total calculated rent
-- Only customer can book, agency sees their bookings
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `car_id` INT NOT NULL,
  `customer_id` INT NOT NULL,
  `start_date` DATE NOT NULL,
  `num_days` INT NOT NULL,
  `total_price` DECIMAL(10, 2) NOT NULL,
  `booking_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`car_id`) REFERENCES `cars` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`customer_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. SEED DATA (For convenient initial testing and replica validation)
-- Passwords are hashed versions of 'password123' using bcrypt/password_hash in PHP
-- Hashed 'password123' = $2y$10$wH2l6dNDh/vTlyKzOQEqe.3iOqKqU1gqK3p5oY94.V/J4F3rDq3G2
INSERT INTO `users` (`id`, `username`, `email`, `password`, `role`) VALUES
(1, 'premium_agency', 'agency@premiumcars.com', '$2y$10$wH2l6dNDh/vTlyKzOQEqe.3iOqKqU1gqK3p5oY94.V/J4F3rDq3G2', 'agency'),
(2, 'apex_rental', 'info@apexrentals.com', '$2y$10$wH2l6dNDh/vTlyKzOQEqe.3iOqKqU1gqK3p5oY94.V/J4F3rDq3G2', 'agency'),
(3, 'john_customer', 'john.doe@gmail.com', '$2y$10$wH2l6dNDh/vTlyKzOQEqe.3iOqKqU1gqK3p5oY94.V/J4F3rDq3G2', 'customer'),
(4, 'sarah_smith', 'sarah.smith@yahoo.com', '$2y$10$wH2l6dNDh/vTlyKzOQEqe.3iOqKqU1gqK3p5oY94.V/J4F3rDq3G2', 'customer')
ON DUPLICATE KEY UPDATE `id` = VALUES(`id`);

INSERT INTO `cars` (`id`, `agency_id`, `vehicle_model`, `vehicle_number`, `seating_capacity`, `rent_per_day`, `image_url`) VALUES
(1, 1, 'Tesla Model 3', 'KA-01-MJ-1234', 5, 120.00, 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&h=400&q=80'),
(2, 1, 'Toyota Fortuner', 'KA-03-TR-5678', 7, 95.00, 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=600&h=400&q=80'),
(3, 2, 'Hyundai i20', 'DL-04-CA-9012', 5, 45.00, 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=600&h=400&q=80'),
(4, 2, 'Honda Civic', 'MH-12-PQ-3456', 5, 65.00, 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=600&h=400&q=80')
ON DUPLICATE KEY UPDATE `id` = VALUES(`id`);

INSERT INTO `bookings` (`id`, `car_id`, `customer_id`, `start_date`, `num_days`, `total_price`) VALUES
(1, 1, 3, '2026-06-01', 3, 360.00),
(2, 3, 4, '2026-06-05', 5, 225.00)
ON DUPLICATE KEY UPDATE `id` = VALUES(`id`);
