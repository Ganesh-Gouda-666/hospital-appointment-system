package com.hospital.admin.repository;

import com.hospital.admin.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    List<Doctor> findByActiveTrue();
    List<Doctor> findByDepartmentIdAndActiveTrue(Long departmentId);
    boolean existsByDepartmentId(Long departmentId);
    Optional<Doctor> findByDoctorCode(String doctorCode);
    Optional<Doctor> findByEmail(String email);
    boolean existsByDoctorCodeAndDoctorIdNot(String doctorCode, Long doctorId);
    boolean existsByEmailAndDoctorIdNot(String email, Long doctorId);
    List<Doctor> findByFullNameContainingIgnoreCaseOrDoctorCodeContainingIgnoreCase(String name, String code);
}
