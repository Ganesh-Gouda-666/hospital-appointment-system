# Hospital Appointment and Patient Administration System

Comprehensive full-stack healthcare administrative outpatient appointment scheduling system adhering to enterprise architecture requirements.

---

## 1. Technology Stack & Architecture

- **Backend:** Java 21, Spring Boot 3.3.4 (Spring Data JPA, Hibernate, Jakarta Validation, Spring Web MVC)
- **Frontend:** Angular 18 (Standalone Components, TypeScript, Reactive/Template forms, Angular Router, HttpClient)
- **Database:** MySQL InnoDB compatible schema (`schema.sql`), with H2 in MySQL-mode for instant zero-dependency execution and testing
- **API Style:** RESTful JSON endpoints with standardized error responses (`GlobalExceptionHandler`)

---

## 2. Implemented Features & Business Rules

1. **Department & Doctor Directory:**
   - Full CRUD for hospital clinical departments and medical practitioners.
   - Unique constraints on codes and email addresses.
   - Deactivation policy: doctors or patients with appointment history are soft-deactivated to preserve historical logs.

2. **Patient Registration & Directory:**
   - Patient profiling with DOB, gender, phone, email, and address.
   - Patient search by name, code, or phone number.

3. **Doctor Availability Slot Management:**
   - Specific consultation slot generation per doctor and date.
   - Strict validation preventing overlapping or inverted time ranges (end time must be strictly after start time).

4. **Appointment Booking, Rescheduling & Cancellation:**
   - **Double-booking prevention:** Real-time lock rejecting duplicate bookings on the same doctor/slot.
   - **Atomic rescheduling:** Automatically releases previous slot back to `AVAILABLE` and marks new slot `BOOKED`.
   - **Cancellation flow:** Reverts slot status back to `AVAILABLE`.

5. **Clinic Admin Dashboard:**
   - Live KPI metrics: today's confirmed appointments, slot utilization percentage, available slots, and cancellations.
   - Interactive date selection and live status updates.

---

## 3. Database Schema

Schema script available in [schema.sql](file:///e:/Shorts_Automation/hospital-system/schema.sql).

- `department`: `department_id (PK)`, `department_name`, `department_code`, `location`, `active`
- `doctor`: `doctor_id (PK)`, `doctor_code`, `full_name`, `qualification`, `phone`, `email`, `department_id (FK)`, `active`
- `patient`: `patient_id (PK)`, `patient_code`, `full_name`, `date_of_birth`, `gender`, `phone`, `email`, `address`, `active`
- `availability_slot`: `slot_id (PK)`, `doctor_id (FK)`, `slot_date`, `start_time`, `end_time`, `slot_status`
- `appointment`: `appointment_id (PK)`, `appointment_number`, `patient_id (FK)`, `doctor_id (FK)`, `slot_id (FK)`, `appointment_date`, `reason_for_visit`, `status`

---

## 4. REST API Endpoint Catalog

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/departments` | List departments (`?activeOnly=true`) |
| `POST` | `/api/departments` | Create department |
| `PUT` | `/api/departments/{id}` | Update department |
| `DELETE` | `/api/departments/{id}` | Deactivate or delete department |
| `GET` | `/api/doctors` | List doctors (`?departmentId=&search=`) |
| `POST` | `/api/doctors` | Register doctor |
| `PUT` | `/api/doctors/{id}` | Update doctor |
| `DELETE` | `/api/doctors/{id}` | Deactivate doctor |
| `GET` | `/api/patients` | List patients (`?search=`) |
| `POST` | `/api/patients` | Register patient |
| `PUT` | `/api/patients/{id}` | Update patient |
| `DELETE` | `/api/patients/{id}` | Deactivate patient |
| `GET` | `/api/availability-slots` | List slots (`?doctorId=&date=&status=`) |
| `POST` | `/api/availability-slots` | Create slot |
| `DELETE` | `/api/availability-slots/{id}` | Delete slot (blocked if booked) |
| `GET` | `/api/appointments` | List appointments (`?date=&doctorId=`) |
| `GET` | `/api/appointments/dashboard/stats`| Live dashboard metrics & utilization |
| `POST` | `/api/appointments` | Book appointment (prevents double-booking) |
| `POST` | `/api/appointments/{id}/reschedule`| Reschedule appointment & release old slot |
| `POST` | `/api/appointments/{id}/cancel` | Cancel appointment & release slot |

---

## 5. How to Run

### Spring Boot Backend (Port 8080)
```powershell
cd e:\Shorts_Automation\hospital-system\backend
..\apache-maven-3.9.6\bin\mvn spring-boot:run
```

### Angular Frontend (Port 4200)
```powershell
cd e:\Shorts_Automation\hospital-system\frontend
npm run start
```
Access the application at [http://localhost:4200](http://localhost:4200).
