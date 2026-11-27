package com.hospital.admin.service;

import com.hospital.admin.entity.Patient;
import com.hospital.admin.exception.BusinessRuleViolationException;
import com.hospital.admin.exception.ResourceNotFoundException;
import com.hospital.admin.repository.AppointmentRepository;
import com.hospital.admin.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class PatientService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;

    public PatientService(PatientRepository patientRepository, AppointmentRepository appointmentRepository) {
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public List<Patient> getAll(boolean activeOnly, String search) {
        if (search != null && !search.trim().isEmpty()) {
            return patientRepository.findByFullNameContainingIgnoreCaseOrPatientCodeContainingIgnoreCaseOrPhoneContaining(
                    search.trim(), search.trim(), search.trim());
        }
        return activeOnly ? patientRepository.findByActiveTrue() : patientRepository.findAll();
    }

    public Patient getById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + id));
    }

    public Patient create(Patient patient) {
        patient.setPatientId(null);
        if (patient.getActive() == null) patient.setActive(true);
        if (patientRepository.existsByPatientCodeAndPatientIdNot(patient.getPatientCode(), -1L)) {
            throw new BusinessRuleViolationException("Patient code already registered: " + patient.getPatientCode());
        }
        if (patientRepository.existsByEmailAndPatientIdNot(patient.getEmail(), -1L)) {
            throw new BusinessRuleViolationException("Patient email already registered: " + patient.getEmail());
        }
        return patientRepository.save(patient);
    }

    public Patient update(Long id, Patient patient) {
        Patient existing = getById(id);
        if (patientRepository.existsByPatientCodeAndPatientIdNot(patient.getPatientCode(), id)) {
            throw new BusinessRuleViolationException("Patient code already in use: " + patient.getPatientCode());
        }
        if (patientRepository.existsByEmailAndPatientIdNot(patient.getEmail(), id)) {
            throw new BusinessRuleViolationException("Patient email already in use: " + patient.getEmail());
        }
        existing.setPatientCode(patient.getPatientCode());
        existing.setFullName(patient.getFullName());
        existing.setDateOfBirth(patient.getDateOfBirth());
        existing.setGender(patient.getGender());
        existing.setPhone(patient.getPhone());
        existing.setEmail(patient.getEmail());
        existing.setAddress(patient.getAddress());
        if (patient.getActive() != null) {
            existing.setActive(patient.getActive());
        }
        return patientRepository.save(existing);
    }

    public void deactivateOrDelete(Long id) {
        Patient patient = getById(id);
        // Rule: Patient and doctor records with appointment history should be deactivated rather than hard deleted.
        boolean hasAppointments = appointmentRepository.existsByPatientId(id);
        if (hasAppointments) {
            patient.setActive(false);
            patientRepository.save(patient);
        } else {
            patientRepository.delete(patient);
        }
    }
}
