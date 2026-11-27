package com.hospital.admin.repository;

import com.hospital.admin.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    List<Department> findByActiveTrue();
    Optional<Department> findByDepartmentCode(String departmentCode);
    boolean existsByDepartmentCodeAndDepartmentIdNot(String departmentCode, Long departmentId);
    boolean existsByDepartmentNameAndDepartmentIdNot(String departmentName, Long departmentId);
}
