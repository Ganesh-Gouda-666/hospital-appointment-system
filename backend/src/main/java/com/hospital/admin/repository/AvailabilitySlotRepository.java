package com.hospital.admin.repository;

import com.hospital.admin.entity.AvailabilitySlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, Long> {
    List<AvailabilitySlot> findByDoctorIdAndSlotDate(Long doctorId, LocalDate slotDate);
    List<AvailabilitySlot> findByDoctorId(Long doctorId);
    boolean existsByDoctorId(Long doctorId);
    List<AvailabilitySlot> findBySlotDate(LocalDate slotDate);
    List<AvailabilitySlot> findByDoctorIdAndSlotDateAndSlotStatus(Long doctorId, LocalDate slotDate, String slotStatus);
    Optional<AvailabilitySlot> findByDoctorIdAndSlotDateAndStartTime(Long doctorId, LocalDate slotDate, LocalTime startTime);
}
