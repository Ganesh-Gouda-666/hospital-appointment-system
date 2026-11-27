package com.hospital.admin.repository;

import com.hospital.admin.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {
    List<Patient> findByActiveTrue();
    Optional<Patient> findByPatientCode(String patientCode);
    Optional<Patient> findByEmail(String email);
    boolean existsByPatientCodeAndPatientIdNot(String patientCode, Long patientId);
    boolean existsByEmailAndPatientIdNot(String email, Long patientId);
    List<Patient> findByFullNameContainingIgnoreCaseOrPatientCodeContainingIgnoreCaseOrPhoneContaining(String name, String code, String phone);
}
