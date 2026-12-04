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
| **Project Service** | `8082` | Project posting, Category management, Role requirements, Application tracking, Team forming & Reports. |
| **Collaboration Service** | `8083` | Real-time WebSocket/STOMP chat, Task Kanban board management & Chat file sharing. |
| **Frontend** | `3000` | Responsive single-page application built with React, React Router & Bootstrap. |

---

## ✨ Key Features

### 🔑 Authentication & User Management
- Secure User Registration & Login with **JWT (JSON Web Tokens)**.
- Email verification & Password reset functionality.
- Profile management with skill tagging, bio, and PDF certification upload.

### 📋 Project & Team Management
- Create, browse, search, and filter freelancing projects by category and type.
- Post specific role requirements per project.
- Apply to projects, manage applicants (Accept/Reject), and automatically construct project teams.
- Project status workflow: Open $\rightarrow$ In Progress $\rightarrow$ Completed.

### 💬 Real-Time Collaboration & Tasks
- **Live Chat**: Real-time project messaging powered by WebSocket & STOMP.
- **File Sharing**: Upload and share documents/images directly within chat.
- **Kanban Board**: Drag-and-drop or status-driven task creation, assignment, and tracking (`TODO`, `IN_PROGRESS`, `DONE`).

### 🛡️ Admin Dashboard & Moderation
- Manage categories and inspect system-wide activity.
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
