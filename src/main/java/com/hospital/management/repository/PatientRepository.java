
package com.hospital.management.repository;

import com.hospital.management.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Long> {

    // Filter patients by admission date range
    List<Patient> findByAdmissionDateBetween(
            LocalDate start,
            LocalDate end
    );

    // Search patients by ailment (case-insensitive partial match)
    List<Patient> findByAilmentContainingIgnoreCase(String ailment);

    // Search patients by exact doctor name (case-insensitive)
    List<Patient> findByAssignedDoctorIgnoreCase(String assignedDoctor);

    // Admission date report
    @Query("SELECT p.admissionDate, COUNT(p) FROM Patient p " +
           "GROUP BY p.admissionDate ORDER BY p.admissionDate")
    List<Object[]> getAdmissionReport();

    // Ailment report
    @Query("SELECT p.ailment, COUNT(p) FROM Patient p " +
           "GROUP BY p.ailment ORDER BY p.ailment")
    List<Object[]> getAilmentReport();

    // Doctor report
    @Query("SELECT p.assignedDoctor, COUNT(p) FROM Patient p " +
           "GROUP BY p.assignedDoctor ORDER BY p.assignedDoctor")
    List<Object[]> getDoctorReport();
}
