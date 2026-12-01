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
@ConditionalOnProperty(name = "app.seed-sample-data", havingValue = "true", matchIfMissing = false)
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

            // Departments
            Department d1 = departmentRepository.save(new Department(null, "Cardiology", "CARD-01", "Building A, 3rd Floor, Wing 1", true));
            Department d2 = departmentRepository.save(new Department(null, "Neurology", "NEUR-02", "Building B, 2nd Floor, Wing 3", true));
            Department d3 = departmentRepository.save(new Department(null, "Orthopedics", "ORTH-03", "Building A, 1st Floor, Wing 2", true));
            Department d4 = departmentRepository.save(new Department(null, "Pediatrics", "PED-04", "Building C, Ground Floor", true));
            Department d5 = departmentRepository.save(new Department(null, "General Medicine", "GEN-05", "Building A, Ground Floor, OPD", true));

            // Doctors
            Doctor doc1 = new Doctor();
            doc1.setDoctorCode("DOC-101");
            doc1.setFullName("Dr. Sarah Mitchell");
            doc1.setQualification("MD, FACC (Cardiology)");
            doc1.setPhone("+1-555-019-2831");
            doc1.setEmail("s.mitchell@hospital.org");
            doc1.setDepartmentId(d1.getDepartmentId());
            doc1.setActive(true);
            doc1 = doctorRepository.save(doc1);

            Doctor doc2 = new Doctor();
            doc2.setDoctorCode("DOC-102");
            doc2.setFullName("Dr. Arvind Sharma");
            doc2.setQualification("DM, MD (Neurology)");
            doc2.setPhone("+1-555-014-9923");
            doc2.setEmail("a.sharma@hospital.org");
            doc2.setDepartmentId(d2.getDepartmentId());
            doc2.setActive(true);
            doc2 = doctorRepository.save(doc2);

            Doctor doc3 = new Doctor();
            doc3.setDoctorCode("DOC-103");
            doc3.setFullName("Dr. Elena Rostova");
            doc3.setQualification("MS (Orthopedics)");
            doc3.setPhone("+1-555-018-7712");
            doc3.setEmail("e.rostova@hospital.org");
            doc3.setDepartmentId(d3.getDepartmentId());
            doc3.setActive(true);
            doc3 = doctorRepository.save(doc3);

            Doctor doc4 = new Doctor();
            doc4.setDoctorCode("DOC-104");
            doc4.setFullName("Dr. Marcus Vance");
            doc4.setQualification("MD, FAAP (Pediatrics)");
            doc4.setPhone("+1-555-012-3481");
            doc4.setEmail("m.vance@hospital.org");
            doc4.setDepartmentId(d4.getDepartmentId());
            doc4.setActive(true);
            doc4 = doctorRepository.save(doc4);

            Doctor doc5 = new Doctor();
            doc5.setDoctorCode("DOC-105");
            doc5.setFullName("Dr. Priya Patel");
            doc5.setQualification("MBBS, MD (Internal Medicine)");
            doc5.setPhone("+1-555-016-5544");
            doc5.setEmail("p.patel@hospital.org");
            doc5.setDepartmentId(d5.getDepartmentId());
            doc5.setActive(true);
            doc5 = doctorRepository.save(doc5);

            // Patients
            Patient p1 = new Patient();
            p1.setPatientCode("PAT-1001");
            p1.setFullName("Arthur Pendelton");
            p1.setDateOfBirth(LocalDate.of(1984, 6, 15));
            p1.setGender("Male");
            p1.setPhone("+1-555-201-8841");
            p1.setEmail("arthur.p@example.com");
            p1.setAddress("742 Evergreen Terrace, Springfield");
            p1.setActive(true);
            p1 = patientRepository.save(p1);

            Patient p2 = new Patient();
            p2.setPatientCode("PAT-1002");
            p2.setFullName("Beatrice Campbell");
            p2.setDateOfBirth(LocalDate.of(1992, 11, 3));
            p2.setGender("Female");
            p2.setPhone("+1-555-202-9912");
            p2.setEmail("beatrice.c@example.com");
            p2.setAddress("124 Conch Street, Pacifica");
            p2.setActive(true);
            p2 = patientRepository.save(p2);

            Patient p3 = new Patient();
            p3.setPatientCode("PAT-1003");
            p3.setFullName("Carlos Mendoza");
            p3.setDateOfBirth(LocalDate.of(1976, 2, 28));
            p3.setGender("Male");
            p3.setPhone("+1-555-203-7763");
            p3.setEmail("carlos.m@example.com");
            p3.setAddress("456 Elmwood Ave, Riverdale");
            p3.setActive(true);
            p3 = patientRepository.save(p3);

            Patient p4 = new Patient();
            p4.setPatientCode("PAT-1004");
            p4.setFullName("Diana Prince");
            p4.setDateOfBirth(LocalDate.of(1989, 9, 19));
            p4.setGender("Female");
            p4.setPhone("+1-555-204-6634");
            p4.setEmail("diana.p@example.com");
            p4.setAddress("88 Gateway Plaza, Metropolis");
            p4.setActive(true);
            p4 = patientRepository.save(p4);

            // Availability Slots
            LocalDate today = LocalDate.now();
            AvailabilitySlot s1 = new AvailabilitySlot();
            s1.setDoctorId(doc1.getDoctorId());
            s1.setSlotDate(today);
            s1.setStartTime(LocalTime.of(9, 0));
            s1.setEndTime(LocalTime.of(9, 30));
            s1.setSlotStatus("BOOKED");
            s1 = slotRepository.save(s1);

            AvailabilitySlot s2 = new AvailabilitySlot();
            s2.setDoctorId(doc1.getDoctorId());
            s2.setSlotDate(today);
            s2.setStartTime(LocalTime.of(9, 30));
            s2.setEndTime(LocalTime.of(10, 0));
            s2.setSlotStatus("AVAILABLE");
            s2 = slotRepository.save(s2);

            AvailabilitySlot s3 = new AvailabilitySlot();
            s3.setDoctorId(doc1.getDoctorId());
            s3.setSlotDate(today);
            s3.setStartTime(LocalTime.of(10, 0));
            s3.setEndTime(LocalTime.of(10, 30));
            s3.setSlotStatus("AVAILABLE");
            s3 = slotRepository.save(s3);

            AvailabilitySlot s4 = new AvailabilitySlot();
            s4.setDoctorId(doc2.getDoctorId());
            s4.setSlotDate(today);
            s4.setStartTime(LocalTime.of(10, 0));
            s4.setEndTime(LocalTime.of(10, 30));
            s4.setSlotStatus("BOOKED");
            s4 = slotRepository.save(s4);

            AvailabilitySlot s5 = new AvailabilitySlot();
            s5.setDoctorId(doc2.getDoctorId());
            s5.setSlotDate(today);
            s5.setStartTime(LocalTime.of(10, 30));
            s5.setEndTime(LocalTime.of(11, 0));
            s5.setSlotStatus("AVAILABLE");
            s5 = slotRepository.save(s5);

            AvailabilitySlot s6 = new AvailabilitySlot();
            s6.setDoctorId(doc3.getDoctorId());
            s6.setSlotDate(today);
            s6.setStartTime(LocalTime.of(11, 0));
            s6.setEndTime(LocalTime.of(11, 30));
            s6.setSlotStatus("AVAILABLE");
            s6 = slotRepository.save(s6);

            AvailabilitySlot s7 = new AvailabilitySlot();
            s7.setDoctorId(doc4.getDoctorId());
            s7.setSlotDate(today);
            s7.setStartTime(LocalTime.of(14, 0));
            s7.setEndTime(LocalTime.of(14, 30));
            s7.setSlotStatus("AVAILABLE");
            s7 = slotRepository.save(s7);

            AvailabilitySlot s8 = new AvailabilitySlot();
            s8.setDoctorId(doc5.getDoctorId());
            s8.setSlotDate(today);
            s8.setStartTime(LocalTime.of(9, 0));
            s8.setEndTime(LocalTime.of(9, 30));
            s8.setSlotStatus("AVAILABLE");
            s8 = slotRepository.save(s8);

            // Seed Appointments
            Appointment a1 = new Appointment();
            a1.setAppointmentNumber("APT-20261128-001");
            a1.setPatientId(p1.getPatientId());
            a1.setDoctorId(doc1.getDoctorId());
            a1.setSlotId(s1.getSlotId());
            a1.setAppointmentDate(today);
            a1.setReasonForVisit("Routine hypertension check-up and blood pressure review");
            a1.setStatus("CONFIRMED");
            appointmentRepository.save(a1);

            Appointment a2 = new Appointment();
            a2.setAppointmentNumber("APT-20261128-002");
            a2.setPatientId(p2.getPatientId());
            a2.setDoctorId(doc2.getDoctorId());
            a2.setSlotId(s4.getSlotId());
            a2.setAppointmentDate(today);
            a2.setReasonForVisit("Chronic migraine management consultation");
            a2.setStatus("CONFIRMED");
            appointmentRepository.save(a2);
        };
    }
}
