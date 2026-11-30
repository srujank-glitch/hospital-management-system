
package com.hospital.management.service;

import com.hospital.management.dto.PatientDTO;
import com.hospital.management.entity.Patient;
import com.hospital.management.exception.PatientNotFoundException;
import com.hospital.management.repository.PatientRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    // ===============================
    // PATIENT CRUD OPERATIONS
    // ===============================

    // Add a new patient using DTO
    public PatientDTO addPatientDTO(PatientDTO dto) {

        Patient patient = convertToEntity(dto);

        Patient savedPatient = patientRepository.save(patient);

        return convertToDTO(savedPatient);
    }

    // Get all patients as DTOs
    public List<PatientDTO> getAllPatientDTOs() {

        return patientRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    // Get patient by ID as DTO
    public Optional<PatientDTO> getPatientDTOById(Long id) {

        return patientRepository.findById(id)
                .map(this::convertToDTO);
    }

    // Update patient using DTO
    public PatientDTO updatePatientDTO(Long id, PatientDTO dto) {

        Patient existingPatient = patientRepository.findById(id)
                .orElseThrow(() ->
                        new PatientNotFoundException(
                                "Patient not found with ID: " + id));

        existingPatient.setPatientName(dto.getPatientName());
        existingPatient.setAge(dto.getAge());
        existingPatient.setGender(dto.getGender());
        existingPatient.setAdmissionDate(dto.getAdmissionDate());
        existingPatient.setAilment(dto.getAilment());
        existingPatient.setAssignedDoctor(dto.getAssignedDoctor());

        Patient updatedPatient = patientRepository.save(existingPatient);

        return convertToDTO(updatedPatient);
    }

    // Delete patient
    public void deletePatient(Long id) {

        if (!patientRepository.existsById(id)) {
            throw new PatientNotFoundException(
                    "Patient not found with ID: " + id);
        }

        patientRepository.deleteById(id);
    }

    // ===============================
    // REPORT OPERATIONS
    // ===============================

    // Get admission report
    public List<Object[]> getAdmissionReport() {
        return patientRepository.getAdmissionReport();
    }

    // Get ailment report
    public List<Object[]> getAilmentReport() {
        return patientRepository.getAilmentReport();
    }

    // Get doctor report
    public List<Object[]> getDoctorReport() {
        return patientRepository.getDoctorReport();
    }

    // Filtered admission date report
    public List<Object[]> getAdmissionReport(
            LocalDate start, LocalDate end) {

        List<Patient> patients =
                patientRepository.findByAdmissionDateBetween(start, end);

        Map<LocalDate, Long> report = new TreeMap<>();

        for (Patient patient : patients) {
            report.merge(
                    patient.getAdmissionDate(),
                    1L,
                    Long::sum
            );
        }

        List<Object[]> result = new ArrayList<>();

        report.forEach((date, count) ->
                result.add(new Object[]{date, count}));

        return result;
    }

    // Filtered ailment report
    public List<Object[]> getAilmentReport(String ailment) {

        List<Patient> patients =
                patientRepository.findByAilmentContainingIgnoreCase(ailment);

        Map<String, Long> report = new TreeMap<>();

        for (Patient patient : patients) {
            report.merge(
                    patient.getAilment(),
                    1L,
                    Long::sum
            );
        }

        List<Object[]> result = new ArrayList<>();

        report.forEach((name, count) ->
                result.add(new Object[]{name, count}));

        return result;
    }

    // Filtered doctor report
    public List<Object[]> getDoctorReport(String doctor) {

        List<Patient> patients =
                patientRepository.findByAssignedDoctorIgnoreCase(doctor);

        Map<String, Long> report = new TreeMap<>();

        for (Patient patient : patients) {
            report.merge(
                    patient.getAssignedDoctor(),
                    1L,
                    Long::sum
            );
        }

        List<Object[]> result = new ArrayList<>();

        report.forEach((name, count) ->
                result.add(new Object[]{name, count}));

        return result;
    }

    // ===============================
    // DTO CONVERSION METHODS
    // ===============================

    // Convert PatientDTO into Patient Entity
    private Patient convertToEntity(PatientDTO dto) {

        Patient patient = new Patient();

        patient.setPatientName(dto.getPatientName());
        patient.setAge(dto.getAge());
        patient.setGender(dto.getGender());
        patient.setAdmissionDate(dto.getAdmissionDate());
        patient.setAilment(dto.getAilment());
        patient.setAssignedDoctor(dto.getAssignedDoctor());

        return patient;
    }

    // Convert Patient Entity into PatientDTO
    private PatientDTO convertToDTO(Patient patient) {

        PatientDTO dto = new PatientDTO();

        dto.setPatientId(patient.getPatientId());
        dto.setPatientName(patient.getPatientName());
        dto.setAge(patient.getAge());
        dto.setGender(patient.getGender());
        dto.setAdmissionDate(patient.getAdmissionDate());
        dto.setAilment(patient.getAilment());
        dto.setAssignedDoctor(patient.getAssignedDoctor());

        return dto;
    }
}
