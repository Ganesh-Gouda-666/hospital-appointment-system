package com.hospital.admin.controller;

import com.hospital.admin.entity.AvailabilitySlot;
import com.hospital.admin.service.AvailabilitySlotService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/availability-slots")
public class AvailabilitySlotController {

    private final AvailabilitySlotService slotService;

    public AvailabilitySlotController(AvailabilitySlotService slotService) {
        this.slotService = slotService;
    }

    @GetMapping
    public ResponseEntity<List<AvailabilitySlot>> getAll(
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(slotService.getAll(doctorId, date, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AvailabilitySlot> getById(@PathVariable Long id) {
        return ResponseEntity.ok(slotService.getById(id));
    }

    @PostMapping
    public ResponseEntity<AvailabilitySlot> create(@Valid @RequestBody AvailabilitySlot slot) {
        AvailabilitySlot created = slotService.create(slot);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AvailabilitySlot> update(@PathVariable Long id, @Valid @RequestBody AvailabilitySlot slot) {
        return ResponseEntity.ok(slotService.update(id, slot));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        slotService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
