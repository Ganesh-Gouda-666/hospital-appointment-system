package com.hospital.admin.config;

import com.hospital.admin.entity.*;
import com.hospital.admin.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.time.LocalTime;

@Configuration
@ConditionalOnProperty(name = "app.seed-sample-data", havingValue = "true", matchIfMissing = true)
public class DataLoader {

    @Bean
    CommandLineRunner initDatabase(
            DepartmentRepository departmentRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            AvailabilitySlotRepository slotRepository,
            AppointmentRepository appointmentRepository) {
        return args -> {
            if (departmentRepository.count() > 0) {
                return; // Already initialized
            }

            // 1. 3 Departments
            Department card = departmentRepository.save(new Department(null, "Cardiology", "CARD-01", "Building A, 3rd Floor, Wing 1", true));
            Department neur = departmentRepository.save(new Department(null, "Neurology", "NEUR-02", "Building B, 2nd Floor, Wing 3", true));
            Department orth = departmentRepository.save(new Department(null, "Orthopedics", "ORTH-03", "Building A, 1st Floor, Wing 2", true));

            // 2. 2 Doctors per Department (6 Doctors total)
            Doctor doc1 = createDoctor(doctorRepository, "DOC-101", "Dr. Sarah Mitchell", "MD, FACC (Cardiology)", "+1-555-019-2831", "s.mitchell@hospital.org", card.getDepartmentId());
            Doctor doc2 = createDoctor(doctorRepository, "DOC-102", "Dr. Lucas Bennett", "MD, FSCAI (Interventional Cardiology)", "+1-555-019-4411", "l.bennett@hospital.org", card.getDepartmentId());

            Doctor doc3 = createDoctor(doctorRepository, "DOC-103", "Dr. Arvind Sharma", "DM, MD (Neurology)", "+1-555-014-9923", "a.sharma@hospital.org", neur.getDepartmentId());
            Doctor doc4 = createDoctor(doctorRepository, "DOC-104", "Dr. Claire Moreau", "MD, PhD (Clinical Neurology)", "+1-555-014-7782", "c.moreau@hospital.org", neur.getDepartmentId());

            Doctor doc5 = createDoctor(doctorRepository, "DOC-105", "Dr. Elena Rostova", "MS (Orthopedics)", "+1-555-018-7712", "e.rostova@hospital.org", orth.getDepartmentId());
            Doctor doc6 = createDoctor(doctorRepository, "DOC-106", "Dr. Vikram Nair", "MS, MCh (Joint & Spine Surgery)", "+1-555-018-6609", "v.nair@hospital.org", orth.getDepartmentId());

            // 3. 5 Patients
            Patient p1 = createPatient(patientRepository, "PAT-1001", "Arthur Pendelton", LocalDate.of(1984, 6, 15), "Male", "+1-555-201-8841", "arthur.p@example.com", "742 Evergreen Terrace, Springfield");
            Patient p2 = createPatient(patientRepository, "PAT-1002", "Beatrice Campbell", LocalDate.of(1992, 11, 3), "Female", "+1-555-202-9912", "beatrice.c@example.com", "124 Conch Street, Pacifica");
            Patient p3 = createPatient(patientRepository, "PAT-1003", "Carlos Mendoza", LocalDate.of(1976, 2, 28), "Male", "+1-555-203-7763", "carlos.m@example.com", "456 Elmwood Ave, Riverdale");
            Patient p4 = createPatient(patientRepository, "PAT-1004", "Diana Prince", LocalDate.of(1989, 9, 19), "Female", "+1-555-204-6634", "diana.p@example.com", "88 Gateway Plaza, Metropolis");
            Patient p5 = createPatient(patientRepository, "PAT-1005", "Ethan Brooks", LocalDate.of(1995, 4, 22), "Male", "+1-555-205-5520", "ethan.b@example.com", "310 Oakridge Blvd, Brookside");

            // 4. Availability Slots for today (2 slots per doctor = 12 slots: 5 BOOKED, 7 AVAILABLE)
            LocalDate today = LocalDate.now();
            AvailabilitySlot s1 = createSlot(slotRepository, doc1.getDoctorId(), today, LocalTime.of(9, 0), LocalTime.of(9, 30), "BOOKED");
            createSlot(slotRepository, doc1.getDoctorId(), today, LocalTime.of(9, 30), LocalTime.of(10, 0), "AVAILABLE");

            AvailabilitySlot s3 = createSlot(slotRepository, doc2.getDoctorId(), today, LocalTime.of(14, 0), LocalTime.of(14, 30), "BOOKED");
            createSlot(slotRepository, doc2.getDoctorId(), today, LocalTime.of(14, 30), LocalTime.of(15, 0), "AVAILABLE");

            AvailabilitySlot s5 = createSlot(slotRepository, doc3.getDoctorId(), today, LocalTime.of(10, 0), LocalTime.of(10, 30), "BOOKED");
            createSlot(slotRepository, doc3.getDoctorId(), today, LocalTime.of(10, 30), LocalTime.of(11, 0), "AVAILABLE");

            createSlot(slotRepository, doc4.getDoctorId(), today, LocalTime.of(11, 30), LocalTime.of(12, 0), "AVAILABLE");
            createSlot(slotRepository, doc4.getDoctorId(), today, LocalTime.of(12, 0), LocalTime.of(12, 30), "AVAILABLE");

            AvailabilitySlot s9 = createSlot(slotRepository, doc5.getDoctorId(), today, LocalTime.of(11, 0), LocalTime.of(11, 30), "BOOKED");
            createSlot(slotRepository, doc5.getDoctorId(), today, LocalTime.of(11, 30), LocalTime.of(12, 0), "AVAILABLE");

            AvailabilitySlot s11 = createSlot(slotRepository, doc6.getDoctorId(), today, LocalTime.of(15, 0), LocalTime.of(15, 30), "BOOKED");
            createSlot(slotRepository, doc6.getDoctorId(), today, LocalTime.of(15, 30), LocalTime.of(16, 0), "AVAILABLE");

            // 5. 5 Appointments for the 5 Patients across different Doctors
            createAppointment(appointmentRepository, "APT-20261201-001", p1.getPatientId(), doc1.getDoctorId(), s1.getSlotId(), today, "Routine hypertension follow-up and ECG review");
            createAppointment(appointmentRepository, "APT-20261201-002", p2.getPatientId(), doc3.getDoctorId(), s5.getSlotId(), today, "Chronic migraine management consultation");
            createAppointment(appointmentRepository, "APT-20261201-003", p3.getPatientId(), doc5.getDoctorId(), s9.getSlotId(), today, "Left knee mobility and post-physio checkup");
            createAppointment(appointmentRepository, "APT-20261201-004", p4.getPatientId(), doc2.getDoctorId(), s3.getSlotId(), today, "Annual cardiac stress evaluation");
            createAppointment(appointmentRepository, "APT-20261201-005", p5.getPatientId(), doc6.getDoctorId(), s11.getSlotId(), today, "Lower back posture and orthopedic consultation");
        };
    }

    private Doctor createDoctor(DoctorRepository repo, String code, String name, String qual, String phone, String email, Long deptId) {
        Doctor doc = new Doctor();
        doc.setDoctorCode(code);
        doc.setFullName(name);
        doc.setQualification(qual);
        doc.setPhone(phone);
        doc.setEmail(email);
        doc.setDepartmentId(deptId);
        doc.setActive(true);
        return repo.save(doc);
    }

    private Patient createPatient(PatientRepository repo, String code, String name, LocalDate dob, String gender, String phone, String email, String address) {
        Patient p = new Patient();
        p.setPatientCode(code);
        p.setFullName(name);
        p.setDateOfBirth(dob);
        p.setGender(gender);
        p.setPhone(phone);
        p.setEmail(email);
        p.setAddress(address);
        p.setActive(true);
        return repo.save(p);
    }

    private AvailabilitySlot createSlot(AvailabilitySlotRepository repo, Long docId, LocalDate date, LocalTime start, LocalTime end, String status) {
        AvailabilitySlot s = new AvailabilitySlot();
        s.setDoctorId(docId);
        s.setSlotDate(date);
        s.setStartTime(start);
        s.setEndTime(end);
        s.setSlotStatus(status);
        return repo.save(s);
    }

    private void createAppointment(AppointmentRepository repo, String number, Long patientId, Long doctorId, Long slotId, LocalDate date, String reason) {
        Appointment a = new Appointment();
        a.setAppointmentNumber(number);
        a.setPatientId(patientId);
        a.setDoctorId(doctorId);
        a.setSlotId(slotId);
        a.setAppointmentDate(date);
        a.setReasonForVisit(reason);
        a.setStatus("CONFIRMED");
        repo.save(a);
    }
}
