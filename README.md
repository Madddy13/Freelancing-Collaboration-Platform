HEAD
# 🚀 CollabLance - Freelancing & Team Collaboration Platform

A comprehensive, microservices-driven freelancing and real-time team collaboration platform designed to seamlessly connect project owners, freelancers, and team members. Built using **Spring Boot microservices**, **Spring Cloud**, **MySQL**, **WebSocket/STOMP**, and a **React** single-page frontend.

---

## 📌 Repository Description (for GitHub About section)
> A full-stack microservices-based freelancing & team collaboration platform built with Spring Boot, Spring Cloud Eureka, API Gateway, MySQL, WebSocket, and React.

---

## 👥 Team Members

- **Madhav Saxena** — *Team Lead*
- **Anshita Aseri** — *Team Member*
- **Aniruddha Raut** — *Team Member*
- **Aditi Deo** — *Team Member*

---

## 🏗️ System Architecture

The application adopts a decoupled **Microservices Architecture** where services communicate via REST APIs and WebSocket, coordinated through Netflix Eureka Service Registry and unified by Spring Cloud API Gateway:

```
                      +-------------------+
                      |   React Frontend  |
                      |  (Port 3000)      |
                      +---------+---------+
                                |
                                v
                     +---------------------+
                     |  Spring API Gateway |
                     |     (Port 8080)     |
                     +----------+----------+
                                |
        +-----------------------+-----------------------+
        |                       |                       |
        v                       v                       v
+---------------+       +---------------+       +---------------+
| Auth Service  |       |Project Service|       | Collaboration |
|  (Port 8081)  |       |  (Port 8082)  |       |    Service    |
+-------+-------+       +-------+-------+       |  (Port 8083)  |
        |                       |               +-------+-------+
        +-----------------------+-----------------------+
                                |
                                v
                     +---------------------+
                     | Eureka Discovery    |
                     |    (Port 8761)      |
                     +---------------------+
```

---

## 🚀 Microservices Breakdown

| Service Name | Port | Description |
| :--- | :--- | :--- |
| **Eureka Server** | `8761` | Service discovery and registration server. |
| **API Gateway** | `8080` | Unified entry point, CORS handling, and load-balanced routing. |
| **Auth Service** | `8081` | Authentication, JWT token issuance, User Profiles, Email verification & Certification file uploads. |
| **Project Service** | `8082` | Project posting, Role requirements, Application tracking, Team forming & Reports. |
| **Collaboration Service** | `8083` | Real-time WebSocket/STOMP chat, Task Kanban board management & Chat file sharing. |
| **Frontend** | `3000` | Responsive single-page application built with React, React Router & Bootstrap. |

---

## ✨ Key Features

### 🔑 Authentication & User Management
- Secure User Registration & Login with **JWT (JSON Web Tokens)**.
- Email verification & Password reset functionality.
- Profile management with skill tagging, bio, and PDF certification upload.

### 📋 Project & Team Management
- Create, browse, search, and filter freelancing projects by skills and type.
- Post specific role requirements per project.
- Apply to projects, manage applicants (Accept/Reject), and automatically construct project teams.
- Project status workflow: Open $\rightarrow$ In Progress $\rightarrow$ Completed.

### 💬 Real-Time Collaboration & Tasks
- **Live Chat**: Real-time project messaging powered by WebSocket & STOMP.
- **File Sharing**: Upload and share documents/images directly within chat.
- **Kanban Board**: Drag-and-drop or status-driven task creation, assignment, and tracking (`TODO`, `IN_PROGRESS`, `DONE`).

### 🛡️ Admin Dashboard & Moderation
- Manage users and inspect system-wide activity.
- Moderate project postings and handle user reports.

---

## 🛠️ Tech Stack

- **Backend Framework**: Java 17, Spring Boot 3.x, Spring Data JPA, Hibernate, Spring Security.
- **Microservices & Cloud**: Spring Cloud Gateway, Netflix Eureka Discovery.
- **Database**: MySQL Server.
- **Real-Time Communication**: WebSocket, STOMP Protocol, SockJS.
- **Frontend**: React 19, React Router v7, Axios, Bootstrap 5, SockJS-Client, Stompjs.
- **Build Tools & Tools**: Maven Wrapper (`mvnw`), Git, npm.

---

## ⚙️ Local Setup Instructions

### Prerequisites
- **Java 17** or higher installed.
- **Node.js v18+** & `npm` installed.
- **MySQL Server** running on port `3306` with credentials configured (default database: `freelancing_platform`).

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/Madddy13/Freelancing-Collaboration-Platform.git
cd Freelancing-Collaboration-Platform
```

---

### Step 2: Database Setup
Ensure MySQL is running locally:
```sql
CREATE DATABASE IF NOT EXISTS freelancing_platform;
```
*(Update `auth-service`, `project-service`, and `collaboration-service` `application.properties` files with your local MySQL password if needed).*

---

### Step 3: Run Microservices (In Order)

Open terminal windows and start each service using the Maven wrapper:

1. **Eureka Server**:
   ```bash
   cd eureka-server
   ./mvnw spring-boot:run
   ```
2. **API Gateway**:
   ```bash
   cd api-gateway
   ./mvnw spring-boot:run
   ```
3. **Auth Service**:
   ```bash
   cd auth-service
   ./mvnw spring-boot:run
   ```
4. **Project Service**:
   ```bash
   cd project-service
   ./mvnw spring-boot:run
   ```
5. **Collaboration Service**:
   ```bash
   cd collaboration-service
   ./mvnw spring-boot:run
   ```

---

### Step 4: Run Frontend Application
Open a terminal in the `frontend` directory:
```bash
cd frontend
npm install
npm start
```
Access the application in your browser at `http://localhost:3000`.

---

## 📜 License
This project is developed as part of a collaborative development effort. All rights reserved.


CollabLance - Freelancing & Real-Time Team Collaboration Platform
JavaSpring BootSpring CloudReactMySQLWebSocket

CollabLance is an enterprise-grade, microservices-driven freelancing and real-time team collaboration platform. It bridges the gap between project owners and freelancers by providing seamless project management, role-based hiring, real-time WebSocket chat with file sharing, and interactive Kanban boards for task management.

Table of Contents
Team Members
Key Features
System Architecture
Microservices Breakdown
Tech Stack
Getting Started & Installation
API Route Mapping
License

Team Members

Name Role	Responsibilities

Madhav Saxena	Team Lead	Project Architecture, Gateway & Service Routing, Core Features, Microservices Development, JwtAuthentication

Anshita Aseri	Team Member Frontend Integration

Aniruddha Raut	Team Member	Backend API & Database Management

Aditi Deo	 Team Member	UI/UX & Frontend Components


Key Features

Auth & User Management (auth-service)
Secure Authentication: JWT-based login, registration, email verification, and password reset tokens.
Developer Profiles: Bio management, skill tagging, and PDF resume/certification uploads.

Project Management (project-service)
Project Marketplace: Create, search, filter, and apply to freelancing projects.
Role Requirements: Define custom role openings per project (e.g., Frontend Developer, Backend Dev).
Application Tracking: Accept/Reject applicant workflows and automatic team formation.
Reports & Moderation: User reporting system and project moderation.

Real-Time Collaboration & Tasks (collaboration-service)
Real-Time Live Chat: Powered by WebSocket and STOMP protocol with SockJS fallback.
File Sharing: Upload and exchange images, notes, and documentation inside project chat rooms.
Kanban Board: Drag-and-drop task status tracking (TODO, IN_PROGRESS, DONE).

Admin Management
Platform activity monitoring, user moderation, and category management.

System Architecture
The project follows a decoupled Microservices Architecture coordinated by Netflix Eureka Service Registry and unified under Spring Cloud API Gateway:

=>Microservices Breakdown
Service	Port	Description
Eureka Server	8761	Service Registry & Discovery Server
API Gateway	8080	Unified API entry point with CORS configuration & load balancing
Auth Service	8081	Authentication, User Profiles, JWT Tokens, Email Services
Project Service	8082	Projects, Categories, Role Requirements & Applications
Collaboration Service	8083	Real-time WebSocket Chat, Task Management (Kanban), File Uploads
Frontend	3000	Single Page Application built with React 19 & Bootstrap

🛠️ Tech Stack
Backend
Core: Java 17, Spring Boot 3.x, Spring Cloud 2023
Security: Spring Security, JWT (JSON Web Tokens)
Data Access: Spring Data JPA, Hibernate, MySQL 8.0
Real-Time: Spring WebSocket, STOMP Protocol, SockJS
Service Discovery & Gateway: Netflix Eureka, Spring Cloud Gateway

Frontend
Framework: React 19, React Router v7
Styling: Bootstrap 5, Custom CSS Modules
HTTP Client: Axios
Real-time: @stomp/stompjs, sockjs-client
⚙️ Getting Started & Installation

Prerequisites
JDK 17 or higher
Node.js v18+ & npm
MySQL 8.0 running on port 3306

Step 1: Clone Repository
bash
git clone https://github.com/Madddy13/Freelancing-Collaboration-Platform.git
cd Freelancing-Collaboration-Platform

Step 2: Configure Database
Create the MySQL database:
sql

CREATE DATABASE IF NOT EXISTS freelancing_platform;

Step 3: Run Microservices
Open separate terminal windows and launch services using the Maven wrapper:

bash

# 1. Start Eureka Server (Port 8761)
cd eureka-server
./mvnw spring-boot:run
# 2. Start API Gateway (Port 8080)
cd ../api-gateway
./mvnw spring-boot:run
# 3. Start Auth Service (Port 8081)
cd ../auth-service
./mvnw spring-boot:run
# 4. Start Project Service (Port 8082)
cd ../project-service
./mvnw spring-boot:run
# 5. Start Collaboration Service (Port 8083)
cd ../collaboration-service
./mvnw spring-boot:run
Step 4: Run Frontend
bash

cd frontend
npm install
npm start
Visit http://localhost:3000 in your browser!

API Route Mapping
All frontend requests route through API Gateway on http://localhost:8080:

Route Pattern	Target Microservice	Functionality
/api/auth/**	AUTH-SERVICE	Login, Register, JWT, Password Reset
/api/admin/**	AUTH-SERVICE / PROJECT-SERVICE	Admin Moderation & Activity
/api/projects/**	PROJECT-SERVICE	Project CRUD, Filters, Roles
/api/applications/**	PROJECT-SERVICE	Application acceptance/rejection
/api/tasks/**	COLLABORATION-SERVICE	Kanban board task management
/api/chat/**	COLLABORATION-SERVICE	Real-time messaging & history

License
This project is created and maintained by Madhav Saxena and team for academic & software engineering demonstration purposes. All rights reserved.
<img width="1917" height="897" alt="Screenshot 2026-11-29 114401" src="https://github.com/user-attachments/assets/e73fc28e-c53c-4c3d-9b12-ba362ae2c33c" />

<img width="1917" height="870" alt="Screenshot 2026-11-29 114412" src="https://github.com/user-attachments/assets/d1dfbb5e-5ff0-4f98-bc3d-1c548e382d99" />

<img width="1917" height="910" alt="Screenshot 2026-11-29 114421" src="https://github.com/user-attachments/assets/94ceacdf-a760-4755-ba22-1dcefcd8a4c4" />

<img width="1917" height="890" alt="Screenshot 2026-11-29 114433" src="https://github.com/user-attachments/assets/aaef8b9f-e06c-4ee1-b589-9dd1bc479b20" />

<img width="1917" height="892" alt="Screenshot 2026-11-29 115033" src="https://github.com/user-attachments/assets/f0961bd4-b40b-4264-91e6-a5f9fb3ca608" />

<img width="1917" height="906" alt="Screenshot 2026-11-29 115041" src="https://github.com/user-attachments/assets/e8a58de9-660c-4567-960e-11615a1fb3d0" />

<img width="1917" height="901" alt="Screenshot 2026-11-29 115055" src="https://github.com/user-attachments/assets/cd16b872-2ad6-4403-b8e6-4c922d17657d" />
 07465c775797af61c8d54d532488c62cd400ae07
