-- ==============================================================
-- Hospital Appointment and Patient Administration System
-- MySQL InnoDB Schema & Seed Data
-- ==============================================================

CREATE DATABASE IF NOT EXISTS hospital_admin_db;
USE hospital_admin_db;

-- 1. Department Table
CREATE TABLE IF NOT EXISTS department (
    department_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(100) NOT NULL UNIQUE,
    department_code VARCHAR(20) NOT NULL UNIQUE,
    location VARCHAR(150) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Doctor Table
CREATE TABLE IF NOT EXISTS doctor (
    doctor_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    doctor_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    qualification VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    department_id BIGINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_doctor_department FOREIGN KEY (department_id) REFERENCES department (department_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Patient Table
CREATE TABLE IF NOT EXISTS patient (
    patient_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(120) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(15) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    address VARCHAR(255) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Availability Slot Table
CREATE TABLE IF NOT EXISTS availability_slot (
    slot_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    doctor_id BIGINT NOT NULL,
    slot_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    slot_status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE', -- AVAILABLE, BOOKED, CANCELLED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_slot_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id) ON DELETE RESTRICT,
    CONSTRAINT uq_doctor_slot UNIQUE (doctor_id, slot_date, start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Appointment Table
CREATE TABLE IF NOT EXISTS appointment (
    appointment_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    appointment_number VARCHAR(40) NOT NULL UNIQUE,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT NOT NULL,
    slot_id BIGINT NOT NULL UNIQUE, -- Prevents two active bookings for the same slot
    appointment_date DATE NOT NULL,
    reason_for_visit VARCHAR(255) NOT NULL,
    status VARCHAR(25) NOT NULL DEFAULT 'CONFIRMED', -- CONFIRMED, RESCHEDULED, CANCELLED, COMPLETED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES patient (patient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_appt_doctor FOREIGN KEY (doctor_id) REFERENCES doctor (doctor_id) ON DELETE RESTRICT,
    CONSTRAINT fk_appt_slot FOREIGN KEY (slot_id) REFERENCES availability_slot (slot_id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==============================================================
-- Sample Baseline Data
-- ==============================================================
INSERT INTO department (department_id, department_name, department_code, location, active) VALUES
(1, 'Cardiology', 'CARD-01', 'Building A, 3rd Floor, Wing 1', TRUE),
(2, 'Neurology', 'NEUR-02', 'Building B, 2nd Floor, Wing 3', TRUE),
(3, 'Orthopedics', 'ORTH-03', 'Building A, 1st Floor, Wing 2', TRUE),
(4, 'Pediatrics', 'PED-04', 'Building C, Ground Floor', TRUE),
(5, 'General Medicine', 'GEN-05', 'Building A, Ground Floor, OPD', TRUE)
ON DUPLICATE KEY UPDATE department_name=VALUES(department_name);

INSERT INTO doctor (doctor_id, doctor_code, full_name, qualification, phone, email, department_id, active) VALUES
(1, 'DOC-101', 'Dr. Sarah Mitchell', 'MD, FACC (Cardiology)', '+1-555-019-2831', 's.mitchell@hospital.org', 1, TRUE),
(2, 'DOC-102', 'Dr. Arvind Sharma', 'DM, MD (Neurology)', '+1-555-014-9923', 'a.sharma@hospital.org', 2, TRUE),
(3, 'DOC-103', 'Dr. Elena Rostova', 'MS (Orthopedics)', '+1-555-018-7712', 'e.rostova@hospital.org', 3, TRUE),
(4, 'DOC-104', 'Dr. Marcus Vance', 'MD, FAAP (Pediatrics)', '+1-555-012-3481', 'm.vance@hospital.org', 4, TRUE),
(5, 'DOC-105', 'Dr. Priya Patel', 'MBBS, MD (Internal Medicine)', '+1-555-016-5544', 'p.patel@hospital.org', 5, TRUE)
ON DUPLICATE KEY UPDATE full_name=VALUES(full_name);

INSERT INTO patient (patient_id, patient_code, full_name, date_of_birth, gender, phone, email, address, active) VALUES
(1, 'PAT-1001', 'Arthur Pendelton', '1984-06-15', 'Male', '+1-555-201-8841', 'arthur.p@example.com', '742 Evergreen Terrace, Springfield', TRUE),
(2, 'PAT-1002', 'Beatrice Campbell', '1992-11-03', 'Female', '+1-555-202-9912', 'beatrice.c@example.com', '124 Conch Street, Pacifica', TRUE),
(3, 'PAT-1003', 'Carlos Mendoza', '1976-02-28', 'Male', '+1-555-203-7763', 'carlos.m@example.com', '456 Elmwood Ave, Riverdale', TRUE),
(4, 'PAT-1004', 'Diana Prince', '1989-09-19', 'Female', '+1-555-204-6634', 'diana.p@example.com', '88 Gateway Plaza, Metropolis', TRUE)
ON DUPLICATE KEY UPDATE full_name=VALUES(full_name);

INSERT INTO availability_slot (slot_id, doctor_id, slot_date, start_time, end_time, slot_status) VALUES
(1, 1, '2026-11-28', '09:00:00', '09:30:00', 'BOOKED'),
(2, 1, '2026-11-28', '09:30:00', '10:00:00', 'AVAILABLE'),
(3, 1, '2026-11-28', '10:00:00', '10:30:00', 'AVAILABLE'),
(4, 2, '2026-11-28', '10:00:00', '10:30:00', 'BOOKED'),
(5, 2, '2026-11-28', '10:30:00', '11:00:00', 'AVAILABLE'),
(6, 3, '2026-11-28', '11:00:00', '11:30:00', 'AVAILABLE'),
(7, 4, '2026-11-28', '14:00:00', '14:30:00', 'AVAILABLE'),
(8, 5, '2026-11-28', '09:00:00', '09:30:00', 'AVAILABLE'),
(9, 1, '2026-11-29', '09:00:00', '09:30:00', 'AVAILABLE')
ON DUPLICATE KEY UPDATE slot_status=VALUES(slot_status);

INSERT INTO appointment (appointment_id, appointment_number, patient_id, doctor_id, slot_id, appointmentDate, reason_for_visit, status) VALUES
(1, 'APT-20261128-001', 1, 1, 1, '2026-11-28', 'Routine hypertension follow-up', 'CONFIRMED'),
(2, 'APT-20261128-002', 2, 2, 4, '2026-11-28', 'Chronic migraine consultation', 'CONFIRMED')
ON DUPLICATE KEY UPDATE status=VALUES(status);
