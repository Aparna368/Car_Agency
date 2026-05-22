# 🚗 Car Agency Rental System

A full-stack Car Rental Management System built using React + TypeScript for the frontend and Core PHP + MySQL for the backend.

This project was developed as part of the Associate SDE (Web) assignment and simulates a real-world car rental platform with two types of users:

- Customers
- Car Rental Agencies

The application allows agencies to manage cars and customers to rent available vehicles through a clean and responsive interface.

---

# 🔗 GitHub Repository

Repository Link:

https://github.com/Aparna368/Car_Agency

---

# ✨ Features

## 👤 Customer Features

- Customer Registration & Login
- Browse Available Cars
- View Car Details
- Rent Available Cars
- Select Rental Days
- Select Start Date
- Authentication-based Booking Access

---

## 🏢 Car Agency Features

- Agency Registration & Login
- Add New Cars
- Edit Car Details
- View Booked Cars
- View Customers Who Booked Their Cars
- Protected Agency Dashboard

---

## 🚘 Car Details Managed

- Vehicle Model
- Vehicle Number
- Seating Capacity
- Rent Per Day

---

# ⚙️ Core Functionalities

- Cars visible to all users
- Only agencies can add/edit cars
- Only customers can rent cars
- Agencies cannot rent vehicles
- Agencies can only view bookings related to their own cars
- Separate authentication system for agencies & customers

---

# 🛠️ Tech Stack

## Frontend

- ReactJS
- TypeScript
- Vite
- CSS

## Backend

- Core PHP
- MySQL
- Apache (XAMPP)

---

# 📁 Project Structure

```bash
car_rental/
│
├── backend/
│   │
│   ├── api/
│   │   ├── auth.php
│   │   ├── bookings.php
│   │   ├── cars.php
│   │   ├── login.php
│   │   ├── register.php
│   │   └── cors.php
│   │
│   ├── config/
│   │   └── database.php
│   │
│   └── database.sql
│
├── frontend/
│   │
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

# 🚀 Installation & Setup Guide

## 1️⃣ Clone Repository

```bash
git clone https://github.com/Aparna368/Car_Agency.git
cd Car_Agency
```

---

## 2️⃣ Move Project to XAMPP

Place the project inside:

```bash
C:\xampp\htdocs\
```

Final folder structure:

```bash
C:\xampp\htdocs\car_rental
```

---

## 3️⃣ Start XAMPP Services

Open XAMPP Control Panel and start:

- Apache
- MySQL

---

# 🗄️ Database Setup

## Create Database

Open:

```bash
http://localhost/phpmyadmin
```

Create database:

```sql
car_rental
```

---

## Import SQL File

Import:

```bash
backend/database.sql
```

---

# ⚙️ Database Configuration

File:

```bash
backend/config/database.php
```

Default configuration:

```php
<?php

$host = "localhost";
$dbname = "car_rental";
$username = "root";
$password = "";

?>
```

Update credentials only if your local MySQL configuration is different.

---

# 🌐 Environment Variable Setup

Go to frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside frontend folder:

```env
VITE_API_BASE_URL=http://localhost/car_rental/backend/api
```

---

# ▶️ Run Frontend

```bash
npm run dev
```

Frontend runs on:

```bash
http://localhost:5173
```

---

# 🔗 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/cars.php` | GET | Fetch available cars |
| `/login.php` | POST | Login user |
| `/register.php` | POST | Register customer/agency |
| `/bookings.php` | POST | Book a car |
| `/auth.php` | GET | Authentication validation |

---

# 🌐 CORS Configuration

Since frontend and backend run on different ports during development, CORS headers are required.

Example:

```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
```

---

# 🔒 Authentication & Authorization

- Separate login systems for customers & agencies
- Only agencies can manage cars
- Only customers can rent cars
- Protected routes implemented
- Role-based access handling

---

# 🧪 Available Scripts

## Frontend

Run development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

---

# 📸 Screenshots

Add project screenshots here.

Example:

```md
![Home Page](./screenshots/home.png)
![Dashboard](./screenshots/dashboard.png)
```

---

# 🌟 Future Improvements

- Payment Gateway Integration
- Real-time Availability
- Email Notifications
- Admin Dashboard
- Car Image Upload
- Search & Filters
- Booking History

---

# 🧠 Evaluation Focus

This project focuses on:

- Clean UI Design
- Proper Database Architecture
- Modular Code Structure
- Readable Naming Conventions
- Authentication & Authorization
- Role-based Access Control

---

# 🤝 Contributing

Contributions are welcome.

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

---

# 📄 License

This project is licensed under the MIT License.

---

# 👩‍💻 Author

### Aparna Tiwari

- Full Stack Developer
- Passionate about Web Development & Scalable Applications

GitHub:
https://github.com/Aparna368

---

# 💡 Notes

- This project was created for assessment and learning purposes.
- Ensure Apache & MySQL are running before testing APIs.
- Update `.env` configuration if your folder name differs from `car_rental`.

---

# ⭐ Support

If you liked this project:

- Star the repository
- Fork the project
- Share with others

---

# ✅ Quick Start Summary

```bash
# Clone Project
git clone https://github.com/Aparna368/Car_Agency.git

# Move to XAMPP htdocs
C:\xampp\htdocs\car_rental

# Start Apache & MySQL

# Import database.sql

# Frontend setup
cd frontend
npm install

# Create .env file
VITE_API_BASE_URL=http://localhost/car_rental/backend/api

# Run frontend
npm run dev
```
