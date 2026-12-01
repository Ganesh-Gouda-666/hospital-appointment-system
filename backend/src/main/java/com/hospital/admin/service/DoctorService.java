package com.hospital.admin.service;

import com.hospital.admin.entity.Doctor;
import com.hospital.admin.exception.BusinessRuleViolationException;
import com.hospital.admin.exception.ResourceNotFoundException;
import com.hospital.admin.repository.AppointmentRepository;
import com.hospital.admin.repository.AvailabilitySlotRepository;
import com.hospital.admin.repository.DepartmentRepository;
import com.hospital.admin.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final AvailabilitySlotRepository slotRepository;

    public DoctorService(DoctorRepository doctorRepository,
                         DepartmentRepository departmentRepository,
                         AppointmentRepository appointmentRepository,
                         AvailabilitySlotRepository slotRepository) {
        this.doctorRepository = doctorRepository;
        this.departmentRepository = departmentRepository;
        this.appointmentRepository = appointmentRepository;
        this.slotRepository = slotRepository;
    }

    public List<Doctor> getAll(boolean activeOnly, Long departmentId, String search) {
        if (search != null && !search.trim().isEmpty()) {
            return doctorRepository.findByFullNameContainingIgnoreCaseOrDoctorCodeContainingIgnoreCase(search.trim(), search.trim());
        }
        if (departmentId != null) {
            return doctorRepository.findByDepartmentIdAndActiveTrue(departmentId);
        }
        return activeOnly ? doctorRepository.findByActiveTrue() : doctorRepository.findAll();
    }

    public Doctor getById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + id));
    }

    public Doctor create(Doctor doctor) {
        doctor.setDoctorId(null);
        if (doctor.getActive() == null) doctor.setActive(true);
        if (!departmentRepository.existsById(doctor.getDepartmentId())) {
            throw new ResourceNotFoundException("Department ID does not exist: " + doctor.getDepartmentId());
        }
        if (doctorRepository.existsByDoctorCodeAndDoctorIdNot(doctor.getDoctorCode(), -1L)) {
            throw new BusinessRuleViolationException("Doctor code already exists: " + doctor.getDoctorCode());
        }
        if (doctorRepository.existsByEmailAndDoctorIdNot(doctor.getEmail(), -1L)) {
            throw new BusinessRuleViolationException("Doctor email already registered: " + doctor.getEmail());
        }
        return doctorRepository.save(doctor);
    }

    public Doctor update(Long id, Doctor doctor) {
        Doctor existing = getById(id);
        if (!departmentRepository.existsById(doctor.getDepartmentId())) {
            throw new ResourceNotFoundException("Department ID does not exist: " + doctor.getDepartmentId());
        }
        if (doctorRepository.existsByDoctorCodeAndDoctorIdNot(doctor.getDoctorCode(), id)) {
            throw new BusinessRuleViolationException("Doctor code already in use: " + doctor.getDoctorCode());
        }
        if (doctorRepository.existsByEmailAndDoctorIdNot(doctor.getEmail(), id)) {
            throw new BusinessRuleViolationException("Doctor email already in use: " + doctor.getEmail());
        }
        existing.setDoctorCode(doctor.getDoctorCode());
        existing.setFullName(doctor.getFullName());
        existing.setQualification(doctor.getQualification());
        existing.setPhone(doctor.getPhone());
        existing.setEmail(doctor.getEmail());
        existing.setDepartmentId(doctor.getDepartmentId());
        if (doctor.getActive() != null) {
            existing.setActive(doctor.getActive());
        }
        return doctorRepository.save(existing);
    }

    public void deactivateOrDelete(Long id) {
        Doctor doctor = getById(id);
        // Rule: Deactivate rather than hard delete if referenced by appointments or availability slots.
        boolean hasReferences = appointmentRepository.existsByDoctorId(id) || slotRepository.existsByDoctorId(id);
        if (hasReferences) {
            doctor.setActive(false);
            doctorRepository.save(doctor);
        } else {
            doctorRepository.delete(doctor);
        }
    }
}
