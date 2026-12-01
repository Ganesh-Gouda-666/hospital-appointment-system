package com.hospital.admin.service;

import com.hospital.admin.entity.Department;
import com.hospital.admin.exception.BusinessRuleViolationException;
import com.hospital.admin.exception.ResourceNotFoundException;
import com.hospital.admin.repository.DepartmentRepository;
import com.hospital.admin.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;

    public DepartmentService(DepartmentRepository departmentRepository, DoctorRepository doctorRepository) {
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<Department> getAll(boolean activeOnly) {
        return activeOnly ? departmentRepository.findByActiveTrue() : departmentRepository.findAll();
    }

    public Department getById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));
    }

    public Department create(Department dept) {
        dept.setDepartmentId(null);
        if (dept.getActive() == null) dept.setActive(true);
        if (departmentRepository.existsByDepartmentCodeAndDepartmentIdNot(dept.getDepartmentCode(), -1L)) {
            throw new BusinessRuleViolationException("Department code already exists: " + dept.getDepartmentCode());
        }
        if (departmentRepository.existsByDepartmentNameAndDepartmentIdNot(dept.getDepartmentName(), -1L)) {
            throw new BusinessRuleViolationException("Department name already exists: " + dept.getDepartmentName());
        }
        return departmentRepository.save(dept);
    }

    public Department update(Long id, Department dept) {
        Department existing = getById(id);
        if (departmentRepository.existsByDepartmentCodeAndDepartmentIdNot(dept.getDepartmentCode(), id)) {
            throw new BusinessRuleViolationException("Department code already in use by another department: " + dept.getDepartmentCode());
        }
        if (departmentRepository.existsByDepartmentNameAndDepartmentIdNot(dept.getDepartmentName(), id)) {
            throw new BusinessRuleViolationException("Department name already in use by another department: " + dept.getDepartmentName());
        }
        existing.setDepartmentName(dept.getDepartmentName());
        existing.setDepartmentCode(dept.getDepartmentCode());
        existing.setLocation(dept.getLocation());
        if (dept.getActive() != null) {
            existing.setActive(dept.getActive());
        }
        return departmentRepository.save(existing);
    }

    public void deactivateOrDelete(Long id) {
        Department existing = getById(id);
        boolean hasAnyDoctors = doctorRepository.existsByDepartmentId(id);
        if (hasAnyDoctors) {
            // Soft deactivate when active or inactive doctors reference this department
            existing.setActive(false);
            departmentRepository.save(existing);
        } else {
            departmentRepository.delete(existing);
        }
    }
}
