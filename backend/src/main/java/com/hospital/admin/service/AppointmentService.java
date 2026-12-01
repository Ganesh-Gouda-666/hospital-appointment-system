package com.hospital.admin.service;

import com.hospital.admin.entity.Appointment;
import com.hospital.admin.entity.AvailabilitySlot;
import com.hospital.admin.exception.BusinessRuleViolationException;
import com.hospital.admin.exception.ResourceNotFoundException;
import com.hospital.admin.repository.AppointmentRepository;
import com.hospital.admin.repository.AvailabilitySlotRepository;
import com.hospital.admin.repository.DepartmentRepository;
import com.hospital.admin.repository.DoctorRepository;
import com.hospital.admin.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              AvailabilitySlotRepository slotRepository,
                              DepartmentRepository departmentRepository,
                              DoctorRepository doctorRepository,
                              PatientRepository patientRepository) {
        this.appointmentRepository = appointmentRepository;
        this.slotRepository = slotRepository;
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
    }

    public List<Appointment> getAll(LocalDate date, Long doctorId, Long patientId) {
        if (date != null && doctorId != null) {
            return appointmentRepository.findByDoctorIdAndAppointmentDate(doctorId, date);
        }
        if (date != null) {
            return appointmentRepository.findByAppointmentDate(date);
        }
        if (doctorId != null) {
            return appointmentRepository.findByDoctorId(doctorId);
        }
        if (patientId != null) {
            return appointmentRepository.findByPatientId(patientId);
        }
        return appointmentRepository.findAll();
    }

    public Appointment getById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
    }

    /**
     * Book an appointment with business rule validations:
     * - Verify doctor and patient exist and are active
     * - Verify slot exists and belongs to doctor
     * - Prevent two active appointments for the same doctor/slot (double-booking check)
     * - Reserve slot (mark as BOOKED)
     */
    public Appointment book(Appointment appointment) {
        appointment.setAppointmentId(null);

        // Check patient
        patientRepository.findById(appointment.getPatientId())
                .filter(p -> Boolean.TRUE.equals(p.getActive()))
                .orElseThrow(() -> new BusinessRuleViolationException("Valid active patient is required to book an appointment."));

        // Check doctor
        doctorRepository.findById(appointment.getDoctorId())
                .filter(d -> Boolean.TRUE.equals(d.getActive()))
                .orElseThrow(() -> new BusinessRuleViolationException("Valid active doctor is required to book an appointment."));

        // Check slot
        AvailabilitySlot slot = slotRepository.findById(appointment.getSlotId())
                .orElseThrow(() -> new ResourceNotFoundException("Slot not found with ID: " + appointment.getSlotId()));

        if (!slot.getDoctorId().equals(appointment.getDoctorId())) {
            throw new BusinessRuleViolationException("Slot does not belong to the selected doctor.");
        }

        // Business rule: Prevent two active appointments for the same doctor/slot
        if (!"AVAILABLE".equalsIgnoreCase(slot.getSlotStatus())) {
            throw new BusinessRuleViolationException("Slot is already booked or unavailable. Double-booking is rejected.");
        }

        boolean activeApptExists = appointmentRepository.existsBySlotIdAndStatusNot(slot.getSlotId(), "CANCELLED");
        if (activeApptExists) {
            throw new BusinessRuleViolationException("An active appointment already exists for this slot.");
        }

        if (appointment.getAppointmentNumber() == null || appointment.getAppointmentNumber().trim().isEmpty()) {
            String dateStr = slot.getSlotDate().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
            String suffix = UUID.randomUUID().toString().substring(0, 4).toUpperCase();
            appointment.setAppointmentNumber("APT-" + dateStr + "-" + suffix);
        }

        appointment.setAppointmentDate(slot.getSlotDate());
        appointment.setStatus("CONFIRMED");

        // Reserve slot
        slot.setSlotStatus("BOOKED");
        slotRepository.save(slot);

        return appointmentRepository.save(appointment);
    }

    /**
     * Reschedule appointment:
     * - Releases the old slot (mark AVAILABLE)
     * - Reserves the new slot (mark BOOKED)
     * - Updates doctor and date if changed
     */
    public Appointment reschedule(Long appointmentId, Long newSlotId, String reason) {
        Appointment appointment = getById(appointmentId);

        if ("CANCELLED".equalsIgnoreCase(appointment.getStatus())) {
            throw new BusinessRuleViolationException("Cannot reschedule a cancelled appointment.");
        }

        if (appointment.getSlotId().equals(newSlotId)) {
            // Nothing to change slot-wise, just update reason if given
            if (reason != null && !reason.trim().isEmpty()) {
                appointment.setReasonForVisit(reason);
            }
            return appointmentRepository.save(appointment);
        }

        AvailabilitySlot newSlot = slotRepository.findById(newSlotId)
                .orElseThrow(() -> new ResourceNotFoundException("New slot not found with ID: " + newSlotId));

        if (!"AVAILABLE".equalsIgnoreCase(newSlot.getSlotStatus())) {
            throw new BusinessRuleViolationException("Requested new slot is not available.");
        }

        // Release old slot
        AvailabilitySlot oldSlot = slotRepository.findById(appointment.getSlotId()).orElse(null);
        if (oldSlot != null) {
            oldSlot.setSlotStatus("AVAILABLE");
            slotRepository.save(oldSlot);
        }

        // Reserve new slot
        newSlot.setSlotStatus("BOOKED");
        slotRepository.save(newSlot);

        appointment.setSlotId(newSlot.getSlotId());
        appointment.setDoctorId(newSlot.getDoctorId());
        appointment.setAppointmentDate(newSlot.getSlotDate());
        appointment.setStatus("RESCHEDULED");
        if (reason != null && !reason.trim().isEmpty()) {
            appointment.setReasonForVisit(reason);
        }

        return appointmentRepository.save(appointment);
    }

    /**
     * Cancel appointment:
     * - Confirms status CANCELLED
     * - Releases slot back to AVAILABLE
     */
    public Appointment cancel(Long appointmentId) {
        Appointment appointment = getById(appointmentId);
        appointment.setStatus("CANCELLED");

        // Release slot
        AvailabilitySlot slot = slotRepository.findById(appointment.getSlotId()).orElse(null);
        if (slot != null) {
            slot.setSlotStatus("AVAILABLE");
            slotRepository.save(slot);
        }

        return appointmentRepository.save(appointment);
    }

    public Appointment update(Long id, Appointment updated) {
        Appointment existing = getById(id);
        existing.setReasonForVisit(updated.getReasonForVisit());
        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }
        return appointmentRepository.save(existing);
    }

    public void delete(Long id) {
        Appointment existing = getById(id);
        // Release slot if appointment is removed
        AvailabilitySlot slot = slotRepository.findById(existing.getSlotId()).orElse(null);
        if (slot != null && !"CANCELLED".equalsIgnoreCase(existing.getStatus())) {
            slot.setSlotStatus("AVAILABLE");
            slotRepository.save(slot);
        }
        appointmentRepository.delete(existing);
    }

    public Map<String, Object> getDashboardStats(LocalDate today) {
        if (today == null) today = LocalDate.now();

        List<AvailabilitySlot> todaySlots = slotRepository.findBySlotDate(today);
        long totalSlotsToday = todaySlots.size();
        long bookedSlotsToday = todaySlots.stream().filter(s -> "BOOKED".equalsIgnoreCase(s.getSlotStatus())).count();
        long availableSlotsToday = todaySlots.stream().filter(s -> "AVAILABLE".equalsIgnoreCase(s.getSlotStatus())).count();

        List<Appointment> todayAppts = appointmentRepository.findByAppointmentDate(today);
        long confirmedApptsToday = todayAppts.stream().filter(a -> "CONFIRMED".equalsIgnoreCase(a.getStatus()) || "RESCHEDULED".equalsIgnoreCase(a.getStatus())).count();
        long cancelledApptsToday = todayAppts.stream().filter(a -> "CANCELLED".equalsIgnoreCase(a.getStatus())).count();

        double slotUtilization = totalSlotsToday > 0 ? ((double) bookedSlotsToday / totalSlotsToday) * 100.0 : 0.0;

        Map<String, Object> stats = new HashMap<>();
        stats.put("queryDate", today);
        stats.put("totalDoctors", doctorRepository.count());
        stats.put("totalPatients", patientRepository.count());
        stats.put("totalDepartments", departmentRepository.count());
        stats.put("totalSlotsToday", totalSlotsToday);
        stats.put("bookedSlotsToday", bookedSlotsToday);
        stats.put("availableSlotsToday", availableSlotsToday);
        stats.put("confirmedAppointmentsToday", confirmedApptsToday);
        stats.put("cancelledAppointmentsToday", cancelledApptsToday);
        stats.put("slotUtilizationPercentage", Math.round(slotUtilization * 10.0) / 10.0);

        return stats;
    }
}
