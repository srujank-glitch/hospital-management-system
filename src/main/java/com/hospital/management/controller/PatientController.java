
package com.hospital.management.controller;

import com.hospital.management.dto.PatientDTO;
import com.hospital.management.service.PatientService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/patients")
@CrossOrigin(origins = "*")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    // Add a new patient
    @PostMapping
    public ResponseEntity<PatientDTO> addPatient(
            @Valid @RequestBody PatientDTO patientDTO) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(patientService.addPatientDTO(patientDTO));
    }

    // Get all patients
    @GetMapping
    public ResponseEntity<List<PatientDTO>> getAllPatients() {

        return ResponseEntity.ok(
                patientService.getAllPatientDTOs());
    }

    // Get patient by ID
    @GetMapping("/{id}")
    public ResponseEntity<PatientDTO> getPatientById(
            @PathVariable Long id) {

        return patientService.getPatientDTOById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Update patient
    @PutMapping("/{id}")
    public ResponseEntity<PatientDTO> updatePatient(
            @PathVariable Long id,
            @Valid @RequestBody PatientDTO patientDTO) {

        return ResponseEntity.ok(
                patientService.updatePatientDTO(id, patientDTO));
    }

    // Delete patient
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePatient(
            @PathVariable Long id) {

        patientService.deletePatient(id);

        return ResponseEntity.noContent().build();
    }

    // Admission date report
    @GetMapping("/reports/admissions")
    public ResponseEntity<List<Object[]>> getAdmissionReport(
            @RequestParam(required = false) LocalDate start,
            @RequestParam(required = false) LocalDate end) {

        if (start == null && end == null) {
            return ResponseEntity.ok(
                    patientService.getAdmissionReport());
        }

        if (start == null || end == null || start.isAfter(end)) {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(
                patientService.getAdmissionReport(start, end));
    }

    // Ailment report
    @GetMapping("/reports/ailment")
    public ResponseEntity<List<Object[]>> getAilmentReport(
            @RequestParam(required = false) String ailment) {

        if (ailment == null || ailment.isBlank()) {
            return ResponseEntity.ok(
                    patientService.getAilmentReport());
        }

        return ResponseEntity.ok(
                patientService.getAilmentReport(ailment.trim()));
    }

    // Doctor-wise patient report
    @GetMapping("/reports/doctor")
    public ResponseEntity<List<Object[]>> getDoctorReport(
            @RequestParam(required = false) String doctor) {

        if (doctor == null || doctor.isBlank()) {
            return ResponseEntity.ok(
                    patientService.getDoctorReport());
        }

        return ResponseEntity.ok(
                patientService.getDoctorReport(doctor.trim()));
    }
}
