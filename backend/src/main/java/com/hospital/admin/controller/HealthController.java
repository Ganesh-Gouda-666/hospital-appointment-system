package com.hospital.admin.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
public class HealthController {

    @GetMapping({"/", "/health"})
    public ResponseEntity<Map<String, Object>> root() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "UP");
        response.put("service", "Hospital Appointment and Patient Administration System API");
        response.put("endpoints", List.of(
                "/api/departments",
                "/api/doctors",
                "/api/patients",
                "/api/availability-slots",
                "/api/appointments",
                "/api/appointments/dashboard/stats"
        ));
        return ResponseEntity.ok(response);
    }
}
