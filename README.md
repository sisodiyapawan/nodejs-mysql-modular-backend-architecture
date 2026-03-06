# Node.js + MySQL Modular Backend Architecture

A scalable and modular backend architecture built using **Node.js**, **Express**, and **MySQL**.  
This repository demonstrates a clean and maintainable backend structure suitable for production-level applications.

The project follows a **modular architecture**, separating concerns like controllers, services, models, validations, and middleware.

---

# Features

- Modular project structure
- JWT Authentication
- MySQL database integration
- Knex.js migrations & seeds
- Environment based configuration
- Email service integration
- Firebase integration
- Stripe payment integration
- Twilio SMS integration
- API validation layer
- Centralized error handling
- Logging utility
- Reusable helper utilities

---

# Tech Stack

- Node.js
- Express.js
- MySQL
- Knex.js (Query Builder & Migration)
- JWT Authentication
- Handlebars (Email Templates)
- Firebase
- Stripe
- Twilio

---

# Installation

Clone the repository

``git clone https://github.com/sisodiyapawan/nodejs-mysql-modular-backend-architecture.git``


Navigate to project directory

``cd nodejs-mysql-modular-backend-architecture``

Install dependencies

``npm install``

---

# Environment Configuration

Rename .env.default to .env and change the env variable according to your need

---


# Database Setup

**Run migrations**

``npm run knexmigrate``

Enter "latest" when asked



**Run seeds**

``npm run knexmigrate``

Enter "run" when asked

---

# Build Api Doc(Swagger)

``npm run openapi``

---

# Start the Server

``npm start``



---

# API Modules

Current implemented module:

User Module

- Authentication
- Profile Management

---

# Purpose of this Repository

This project demonstrates:

- Clean backend architecture
- Scalable Node.js project structure
- Best practices for building production-ready APIs

It can be used as a **starter template for building scalable Node.js applications.**

---

# Author

**Pawan Sisodiya**

Lead Backend Engineer  
Email: sisodiya.pawan85@gmail.com
Contact: +91-8871164494