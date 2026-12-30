# TCMA School Management System

A full-stack school management system with student admissions, digital ID cards, and an admin panel. The frontend is built with HTML, CSS and JavaScript, and the backend is a Laravel + MySQL REST API.

**Live demo:** https://tcma-school.netlify.app

## Features

- **Student admission** — admission form saves the student record and photo to the database through the API
- **Digital ID card** — students can look up their ID card with their name, father's name and phone number, and download it
- **Admin panel** — secure admin login through the backend (no password stored in frontend code), with a students list
- **Class updates** — admin can publish class updates that students can view
- **Timetable** — class timetable managed from the admin side

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript (Fetch API)
- **Backend:** PHP, Laravel, Laravel Sanctum (token authentication)
- **Database:** MySQL

## How to Run Locally

1. Start MySQL (for example, from XAMPP).
2. In the `backend` folder, copy `.env.example` to `.env` and set your database and admin details.
3. Run:

   ```bash
   composer install
   php artisan migrate
   php artisan storage:link
   php artisan serve
   ```

4. In the project root folder, start a local server for the frontend:

   ```bash
   php -S localhost:5500
   ```

5. Open `http://localhost:5500/student.html` in your browser.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/students` | Submit admission |
| POST | `/api/students/lookup` | Look up student ID card |
| POST | `/api/login` | Admin login |
| POST | `/api/logout` | Admin logout |
| GET | `/api/students` | List students (admin) |
| GET | `/api/class-updates` | List class updates |
| GET | `/api/timetables` | Get timetable |

## Team

- Frontend: Muhammad Wasif
- Backend (Laravel + MySQL API): Malik Zulqarnain Rasheed