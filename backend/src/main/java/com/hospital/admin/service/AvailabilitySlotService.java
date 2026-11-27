package com.hospital.admin.service;

import com.hospital.admin.entity.AvailabilitySlot;
import com.hospital.admin.exception.BusinessRuleViolationException;
import com.hospital.admin.exception.ResourceNotFoundException;
import com.hospital.admin.repository.AppointmentRepository;
import com.hospital.admin.repository.AvailabilitySlotRepository;
import com.hospital.admin.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class AvailabilitySlotService {

    private final AvailabilitySlotRepository slotRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;

    public AvailabilitySlotService(AvailabilitySlotRepository slotRepository,
                                   DoctorRepository doctorRepository,
                                   AppointmentRepository appointmentRepository) {
        this.slotRepository = slotRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public List<AvailabilitySlot> getAll(Long doctorId, LocalDate date, String status) {
        if (doctorId != null && date != null && status != null) {
            return slotRepository.findByDoctorIdAndSlotDateAndSlotStatus(doctorId, date, status);
        }
        if (doctorId != null && date != null) {
            return slotRepository.findByDoctorIdAndSlotDate(doctorId, date);
        }
        if (doctorId != null) {
            return slotRepository.findByDoctorId(doctorId);
        }
        if (date != null) {
            return slotRepository.findBySlotDate(date);
        }
        return slotRepository.findAll();
    }

    public AvailabilitySlot getById(Long id) {
        return slotRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability slot not found with ID: " + id));
    }

    public AvailabilitySlot create(AvailabilitySlot slot) {
        slot.setSlotId(null);
        if (!doctorRepository.existsById(slot.getDoctorId())) {
            throw new ResourceNotFoundException("Doctor ID does not exist: " + slot.getDoctorId());
        }
        if (slot.getEndTime().isBefore(slot.getStartTime()) || slot.getEndTime().equals(slot.getStartTime())) {
            throw new BusinessRuleViolationException("End time must be strictly after start time.");
        }
        if (slotRepository.findByDoctorIdAndSlotDateAndStartTime(slot.getDoctorId(), slot.getSlotDate(), slot.getStartTime()).isPresent()) {
            throw new BusinessRuleViolationException("Slot already configured for this doctor at the selected date and time.");
        }
        if (slot.getSlotStatus() == null || slot.getSlotStatus().trim().isEmpty()) {
            slot.setSlotStatus("AVAILABLE");
        }
        return slotRepository.save(slot);
    }

    public AvailabilitySlot update(Long id, AvailabilitySlot slot) {
        AvailabilitySlot existing = getById(id);
        if (!doctorRepository.existsById(slot.getDoctorId())) {
            throw new ResourceNotFoundException("Doctor ID does not exist: " + slot.getDoctorId());
        }
        if (slot.getEndTime().isBefore(slot.getStartTime()) || slot.getEndTime().equals(slot.getStartTime())) {
            throw new BusinessRuleViolationException("End time must be strictly after start time.");
        }
        existing.setDoctorId(slot.getDoctorId());
        existing.setSlotDate(slot.getSlotDate());
        existing.setStartTime(slot.getStartTime());
        existing.setEndTime(slot.getEndTime());
        if (slot.getSlotStatus() != null) {
            existing.setSlotStatus(slot.getSlotStatus());
        }
        return slotRepository.save(existing);
    }

    public void delete(Long id) {
        AvailabilitySlot slot = getById(id);
        boolean isBookedInAppointment = appointmentRepository.existsBySlotIdAndStatusNot(id, "CANCELLED");
        if (isBookedInAppointment || "BOOKED".equalsIgnoreCase(slot.getSlotStatus())) {
            throw new BusinessRuleViolationException("Cannot delete slot with active booking. Reschedule or cancel the appointment first.");
        }
        slotRepository.delete(slot);
    }
}
