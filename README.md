# Anyartech Technical Assessment

## Overview

This project is a microservice-based HRIS and Purchasing System developed as part of the Anyartech Fullstack Developer Technical Assessment.

The application consists of three backend microservices, three isolated MySQL databases, and a single React Single Page Application (SPA).

---

## Tech Stack

### Backend

* Laravel
* MySQL
* JWT Authentication
* REST API

### Frontend

* React
* React Router
* Ant Design
* Axios

### Infrastructure

* Docker
* Docker Compose

---

## System Architecture

### Auth Service

Responsible for:

* Authentication
* Refresh Token
* Logout
* User Management
* Role Based Access Control (RBAC)

Database:

```text
db_auth
```

Default Port:

```text
8001
```

---

### Employee Service (HRIS)

Responsible for:

* Branch Management
* Position Management
* Employee Management
* Organization Structure

Database:

```text
db_hrm
```

Default Port:

```text
8002
```

---

### Purchasing Service

Responsible for:

* Vendor Management
* Item Management
* Purchase Order Workflow

Database:

```text
db_purchasing
```

Default Port:

```text
8003
```

---

### Frontend SPA

Single Page Application containing:

* HRIS Module
* Purchasing Module
* Dashboard
* Route Guard
* Role Based Navigation

Default Port:

```text
5173
```

---

## Service Communication

### Authentication Validation

```text
Employee Service  ---> Auth Service
Purchasing Service ---> Auth Service
```

Both services validate JWT tokens through Auth Service.

---

### Branch Integration

```text
Purchasing Service ---> Employee Service
```

Purchasing Service retrieves active branch data from Employee Service when creating Purchase Orders.

---

### Frontend Communication

```text
Frontend ---> Auth Service
Frontend ---> Employee Service
Frontend ---> Purchasing Service
```

---

## User Roles

Supported roles:

* superadmin
* admin_hrd
* admin_purchasing
* admin_cabang
* staff_purchasing
* karyawan

---

## Project Structure

```text
.
├── auth-service
├── employee-service
├── purchasing-service
├── frontend
├── docker-compose.yml
└── README.md
```

---

## Environment Variables

Each service provides its own:

```text
.env.example
```

file containing the required environment variables.

Available locations:

```text
auth-service/.env.example
employee-service/.env.example
purchasing-service/.env.example
frontend/.env.example
```

---

## Running the Application

### Start All Services

```bash
docker compose up -d
```

---

### Stop All Services

```bash
docker compose down
```

---

### View Running Containers

```bash
docker ps
```

---

## Database Services

### Auth Database

```text
db_auth
```

---

### Employee Database

```text
db_hrm
```

---

### Purchasing Database

```text
db_purchasing
```

---

## Main Features

### HRIS

* Dashboard HRIS
* Employee Management
* Branch Management
* Position Management
* User Management
* Organization Hierarchy

### Purchasing

* Dashboard Purchasing
* Vendor Management
* Item Management
* Purchase Order Management
* Purchase Order Approval Workflow

---

## Purchase Order Workflow

```text
draft
  ↓
submitted
  ↓
approved / rejected
  ↓
received
```

Additional status:

```text
cancelled
```

---

## Role-Based Access

### HRIS

* superadmin
* admin_hrd

### Purchasing

* superadmin
* admin_purchasing
* admin_cabang
* staff_purchasing

### Employee

* karyawan

---

## Notes

* Databases are isolated between services.
* Cross-service references use logical references only.
* Purchase Orders store branch snapshots (`branch_name` and `branch_code`) to preserve historical data.
* Service communication uses synchronous HTTP REST requests.
