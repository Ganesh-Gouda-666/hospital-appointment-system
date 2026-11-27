package com.hospital.admin.repository;

import com.hospital.admin.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByAppointmentDate(LocalDate appointmentDate);
    List<Appointment> findByDoctorId(Long doctorId);
    List<Appointment> findByDoctorIdAndAppointmentDate(Long doctorId, LocalDate appointmentDate);
    List<Appointment> findByPatientId(Long patientId);
    Optional<Appointment> findByAppointmentNumber(String appointmentNumber);
    Optional<Appointment> findBySlotId(Long slotId);
    boolean existsBySlotIdAndStatusNot(Long slotId, String status);
    boolean existsByDoctorId(Long doctorId);
    boolean existsByPatientId(Long patientId);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate = :date AND a.status = 'CONFIRMED'")
    long countConfirmedByDate(@Param("date") LocalDate date);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.appointmentDate = :date")
    long countTotalByDate(@Param("date") LocalDate date);
}
