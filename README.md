# Hospital Appointment and Patient Administration System

> **GitHub Repository Description (Copy for GitHub Repo Settings):**
> `Outpatient Hospital Appointment & Patient Administration System built with Angular 18, Spring Boot 3, Spring Data JPA, and MySQL — featuring department/doctor directories, patient registration, slot management, double-booking prevention, and atomic rescheduling/cancellation.`
>
> **Suggested GitHub Topics:** `angular` `spring-boot` `mysql` `java` `typescript` `healthcare-administration` `rest-api` `hospital-management`

---

## 1. Problem Statement & Scope

Clinics often rely on paper registers or disconnected spreadsheets for patient profiles, doctor schedules, and outpatient bookings, which leads to double-bookings and difficulty retrieving appointment history.

This application digitizes **outpatient clinic administration** for receptionists and clinic coordinators with strict scheduling conflict checks. In accordance with the project scope, it handles administrative workflows only (departments, doctors, patients, availability slots, and appointments) without clinical records, prescriptions, or billing.

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Angular 18 (Standalone Components, Angular Router, `HttpClient`, Reactive/Template Forms, Custom CSS) |
| **Backend** | Java 21, Spring Boot 3.3.4 (Spring Web MVC, Spring Data JPA, Hibernate, Jakarta Bean Validation) |
| **Database** | MySQL 8+ (InnoDB schema in `schema.sql`), plus H2 (MySQL compatibility mode) for zero-setup local & cloud demo |
| **Deployment** | Netlify (Frontend SPA) & Render via Docker (Spring Boot REST API) |
| **Testing** | Postman Collection (`postman_collection.json`), Angular DevTools, MySQL Workbench |

---

## 3. Core Modules & Business Rules

1. **Clinic Administration Dashboard (`/dashboard`)**
   - Displays live KPIs fetched from `/api/appointments/dashboard/stats`: confirmed appointments, slot utilization percentage, available slots, and cancelled/released slots.
   - Date picker for inspecting daily consultations and doctor-wise slot utilization.
2. **Department & Doctor Directory (`/directory`)**
   - Full CRUD for clinical departments and doctors with search and department filtering.
   - Enforces unique department codes, doctor codes, and email addresses.
   - **Deactivation Rule:** Doctors with existing appointment history are soft-deactivated (`active = false`) instead of hard-deleted to preserve appointment logs.
3. **Patient Registration & Search (`/patients`)**
   - Full CRUD for patient demographic records (patient code, full name, DOB, gender, phone, email, address).
   - Search by name, patient code, or phone number.
   - **Deactivation Rule:** Patients with appointment history are soft-deactivated rather than hard-deleted.
4. **Doctor Availability Slot Management (`/slots`)**
   - Create and filter doctor availability slots by date, doctor, and status (`AVAILABLE`, `BOOKED`, `CANCELLED`).
   - Validates that `endTime` is strictly after `startTime` and blocks duplicate `(doctor_id, slot_date, start_time)` entries.
   - Blocks deletion of slots that currently hold active bookings.
5. **Appointment Booking, Rescheduling & Cancellation (`/appointments`)**
   - **Double-Booking Prevention:** Rejects any booking attempt on a slot whose status is not `AVAILABLE` or that already has a non-cancelled appointment (`400 Bad Request`).
   - **Atomic Rescheduling:** Releases the old slot back to `AVAILABLE`, reserves the new slot as `BOOKED`, and updates the appointment status to `RESCHEDULED`.
   - **Cancellation:** Marks the appointment `CANCELLED` and immediately releases the slot back to `AVAILABLE`.

---

## 4. Database Schema & ER Diagram

Full MySQL InnoDB DDL and baseline sample data are provided in [`schema.sql`](./schema.sql).

### Entity-Relationship Diagram

```mermaid
erDiagram
    DEPARTMENT ||--o{ DOCTOR : "has many (1:N)"
    DOCTOR ||--o{ AVAILABILITY_SLOT : "defines (1:N)"
    DOCTOR ||--o{ APPOINTMENT : "assigned to (1:N)"
    PATIENT ||--o{ APPOINTMENT : "books (1:N)"
    AVAILABILITY_SLOT ||--o{ APPOINTMENT : "reserved by (0..N historical, 1 active)"

    DEPARTMENT {
        BIGINT department_id PK
        VARCHAR department_name UK
        VARCHAR department_code UK
        VARCHAR location
        BOOLEAN active
    }

    DOCTOR {
        BIGINT doctor_id PK
        VARCHAR doctor_code UK
        VARCHAR full_name
        VARCHAR qualification
        VARCHAR phone
        VARCHAR email UK
        BIGINT department_id FK
        BOOLEAN active
    }

    PATIENT {
        BIGINT patient_id PK
        VARCHAR patient_code UK
        VARCHAR full_name
        DATE date_of_birth
        VARCHAR gender
        VARCHAR phone
        VARCHAR email UK
        VARCHAR address
        BOOLEAN active
    }

    AVAILABILITY_SLOT {
        BIGINT slot_id PK
        BIGINT doctor_id FK
        DATE slot_date
        TIME start_time
        TIME end_time
        VARCHAR slot_status
    }

    APPOINTMENT {
        BIGINT appointment_id PK
        VARCHAR appointment_number UK
        BIGINT patient_id FK
        BIGINT doctor_id FK
        BIGINT slot_id FK
        DATE appointment_date
        VARCHAR reason_for_visit
        VARCHAR status
    }
```

---

## 5. REST API Endpoint Summary

Base URL (local): `http://localhost:8080/api`

| Resource | Method | Endpoint | Description |
|---|---|---|---|
| **Departments** | `GET` | `/api/departments` | List all departments (`?activeOnly=true`) |
| | `GET` | `/api/departments/{id}` | Get department by ID |
| | `POST` | `/api/departments` | Create a new department |
| | `PUT` | `/api/departments/{id}` | Update department details |
| | `DELETE` | `/api/departments/{id}` | Delete or soft-deactivate if doctors exist |
| **Doctors** | `GET` | `/api/doctors` | List/search doctors (`?activeOnly=&departmentId=&search=`) |
| | `GET` | `/api/doctors/{id}` | Get doctor by ID |
| | `POST` | `/api/doctors` | Register a new doctor |
| | `PUT` | `/api/doctors/{id}` | Update doctor record |
| | `DELETE` | `/api/doctors/{id}` | Delete or soft-deactivate if appointment history exists |
| **Patients** | `GET` | `/api/patients` | List/search patients (`?activeOnly=&search=`) |
| | `GET` | `/api/patients/{id}` | Get patient by ID |
| | `POST` | `/api/patients` | Register a new patient |
| | `PUT` | `/api/patients/{id}` | Update patient profile |
| | `DELETE` | `/api/patients/{id}` | Delete or soft-deactivate if appointment history exists |
| **Availability Slots** | `GET` | `/api/availability-slots` | List/filter slots (`?doctorId=&date=&status=`) |
| | `GET` | `/api/availability-slots/{id}` | Get slot by ID |
| | `POST` | `/api/availability-slots` | Create a new availability slot |
| | `PUT` | `/api/availability-slots/{id}` | Update slot details |
| | `DELETE` | `/api/availability-slots/{id}` | Delete slot (blocked if `BOOKED`) |
| **Appointments** | `GET` | `/api/appointments` | List appointments (`?date=&doctorId=&patientId=`) |
| | `GET` | `/api/appointments/{id}` | Get appointment details |
| | `GET` | `/api/appointments/dashboard/stats` | Get daily counts & slot utilization (`?date=YYYY-MM-DD`) |
| | `POST` | `/api/appointments` | Book an appointment (enforces double-booking check) |
| | `PUT` | `/api/appointments/{id}` | Update appointment details |
| | `POST` | `/api/appointments/{id}/reschedule` | Reschedule to `newSlotId` & release previous slot |
| | `POST` | `/api/appointments/{id}/cancel` | Cancel appointment & release slot back to `AVAILABLE` |
| | `DELETE` | `/api/appointments/{id}` | Delete appointment & release slot |

Import [`postman_collection.json`](./postman_collection.json) into Postman to test every endpoint, including negative validation and double-booking conflict cases.

---

## 6. Project Structure

```text
hospital-system/
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/hospital/admin/
│       │   ├── HospitalAdminApplication.java
│       │   ├── config/ (CorsConfig, DataLoader)
│       │   ├── controller/ (Department, Doctor, Patient, AvailabilitySlot, Appointment)
│       │   ├── entity/ (Department, Doctor, Patient, AvailabilitySlot, Appointment)
│       │   ├── exception/ (GlobalExceptionHandler, BusinessRuleViolationException, ResourceNotFoundException)
│       │   ├── repository/ (Spring Data JPA Repositories)
│       │   └── service/ (Business rules & transactional workflows)
│       └── resources/
│           ├── application.properties (Default H2 in MySQL mode)
│           ├── application-mysql.properties (MySQL via env vars)
│           └── application-prod.properties (Render production profile)
├── frontend/
│   ├── angular.json
│   ├── netlify.toml
│   ├── package.json
│   └── src/
│       ├── environments/ (environment.ts, environment.prod.ts)
│       └── app/
│           ├── models/clinic.models.ts
│           ├── services/clinic-api.service.ts
│           └── pages/ (dashboard, directory, patients, slots, appointments)
├── .env.example
├── .gitignore
├── postman_collection.json
├── render.yaml
├── schema.sql
└── README.md
```

---

## 7. Local Setup & Running Instructions

### Prerequisites
- **Java 21+** and **Maven 3.9+**
- **Node.js 20+** and **npm**
- **MySQL 8+** *(optional — defaults to embedded H2 in MySQL compatibility mode if not specified)*

### Option A: Quick Start (Zero-Setup Embedded Database)
1. **Start the Spring Boot Backend (Port `8080`):**
   ```bash
   cd backend
   mvn spring-boot:run
   ```
2. **Start the Angular Frontend (Port `4200`):**
   ```bash
   cd frontend
   npm install
   npm start
   ```
3. Open **http://localhost:4200** in your browser.

### Option B: Running with Local MySQL
1. Execute [`schema.sql`](./schema.sql) in MySQL Workbench or CLI to create `hospital_admin_db` and baseline data.
2. Export your database credentials as environment variables (see [`.env.example`](./.env.example); never commit real passwords):
   ```bash
   export MYSQL_URL="jdbc:mysql://localhost:3306/hospital_admin_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true"
   export MYSQL_USERNAME="your_user"
   export MYSQL_PASSWORD="your_password"
   ```
3. Run the backend with the `mysql` profile:
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=mysql
   ```

---

## 8. Deployment (Render + Netlify)

- **Backend on Render:** Uses [`render.yaml`](./render.yaml) and [`backend/Dockerfile`](./backend/Dockerfile). Connect this GitHub repository to Render as a Docker Web Service (port `8080`).
- **Frontend on Netlify:** Build using `cd frontend && npm run build -- --configuration production` and publish `frontend/dist/hospital-admin-frontend`. Update `frontend/src/environments/environment.prod.ts` with your Render backend URL before building.

---

## 9. Verification Scenarios (Test Checklist)

- [x] Register a patient and create a doctor availability slot.
- [x] Book an appointment and verify the slot transitions from `AVAILABLE` to `BOOKED`.
- [x] Attempt a second booking for the same slot and verify `400 Bad Request` conflict rejection.
- [x] Reschedule an appointment and confirm the old slot becomes `AVAILABLE` and the new slot becomes `BOOKED`.
- [x] Cancel an appointment and confirm the appointment status becomes `CANCELLED` and the slot returns to `AVAILABLE`.
