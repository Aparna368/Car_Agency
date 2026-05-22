🚗 Car Rental Management System

A full-stack Car Rental Web Application built using React + TypeScript (Frontend) and PHP + MySQL (Backend).
This project allows users to browse rental cars, book vehicles, and manage authentication securely with a modern responsive interface.

✨ Features
👤 User Features
User Registration & Login
Browse Available Cars
View Car Details
Book Rental Cars
Responsive User Interface
Authentication & Session Handling
🏢 Agency/Admin Features
Manage Car Listings
Booking Management
Dashboard Access
Role-Based Authentication
⚙️ Backend Features
PHP REST APIs
MySQL Database Integration
Secure Authentication Flow
Modular Backend Structure
JSON API Responses
🛠️ Tech Stack
Frontend
⚛️ React
🟦 TypeScript
⚡ Vite
🎨 CSS
Backend
🐘 PHP
🗄️ MySQL
🌐 Apache (XAMPP)
📁 Project Structure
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
🚀 Installation & Setup Guide
1️⃣ Clone Repository
git clone https://github.com/Aparna368/Car_Agency/
cd car_rental
2️⃣ Backend Setup (PHP + XAMPP)
Move Project Folder

Place the complete project inside:

C:\xampp\htdocs\

Final structure:

C:\xampp\htdocs\car_rental
3️⃣ Start XAMPP Services

Open XAMPP Control Panel and start:

✅ Apache
✅ MySQL
4️⃣ Create Database

Open:

http://localhost/phpmyadmin

Create a database named:

car_rental

Import:

backend/database.sql
5️⃣ Database Configuration

File:

backend/config/database.php

Default configuration:

<?php

$host = "localhost";
$dbname = "car_rental";
$username = "root";
$password = "";

?>

Update credentials only if your local MySQL configuration is different.

6️⃣ Frontend Setup

Go to frontend folder:

cd frontend

Install dependencies:

npm install
7️⃣ Environment Variable Setup

Create a .env file inside frontend folder:

VITE_API_BASE_URL=http://localhost/car_rental/backend/api
8️⃣ Start Frontend
npm run dev

Frontend runs on:

http://localhost:5173
| Endpoint        | Method | Description          |
| --------------- | ------ | -------------------- |
| `/cars.php`     | GET    | Fetch all cars       |
| `/login.php`    | POST   | User login           |
| `/register.php` | POST   | User registration    |
| `/bookings.php` | POST   | Create booking       |
| `/auth.php`     | GET    | Authentication check |

🌐 CORS Configuration

Since the frontend and backend run on different ports during development, CORS headers are required.

Example:

<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
?>
📸 Screenshots

Add project screenshots here.

Example:

![Home Page](./screenshots/home.png)
![Dashboard](./screenshots/dashboard.png)
🔒 Authentication Flow
User logs in using email/password
Backend validates credentials
Session/token is generated
Protected routes become accessible
🧪 Available Scripts
Frontend
npm run dev

Runs the development server.

npm run build

Builds the app for production.

npm run preview

Preview production build locally.

🌟 Future Improvements
Payment Gateway Integration
Real-time Car Availability
Email Notifications
Admin Analytics Dashboard
Image Upload Support
Advanced Search & Filters
Booking History
🤝 Contributing

Contributions are welcome.

Fork the repository
Create your feature branch
Commit your changes
Push to your branch
Open a Pull Request
📄 License

This project is licensed under the MIT License.

👩‍💻 Author
Aparna Tiwari
Full Stack Developer
Passionate about Web Development & Scalable Applications
⭐ Support

If you liked this project:

⭐ Star the repository
🍴 Fork the project
📢 Share with others
💡 Notes
This project was developed for learning and assessment purposes.
Make sure XAMPP Apache & MySQL services are running before testing APIs.
Update .env configuration if your folder name differs from car_rental.
✅ Quick Start Summary
# Clone Project
git clone <repo-url>

# Move project to htdocs
C:\xampp\htdocs\car_rental

# Start Apache & MySQL

# Import database.sql

# Frontend setup
cd frontend
npm install

# Create .env
VITE_API_BASE_URL=http://localhost/car_rental/backend/api

# Run frontend
npm run dev
