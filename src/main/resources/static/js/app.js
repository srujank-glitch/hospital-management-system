
const API_URL = "/api/v1/patients";


// Helper: Get today's date in local YYYY-MM-DD format
function getLocalDateString() {
    const now = new Date();
    const local = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    );

    return local.toISOString().split("T")[0];
}


// Run when page is loaded
document.addEventListener("DOMContentLoaded", () => {

    loadDashboard();
    loadPatients();

    // Prevent future admission dates
    document.getElementById("admissionDate").max =
        getLocalDateString();


    // Patient name: allow only letters and spaces while typing
    const nameInput = document.getElementById("patientName");

    nameInput.addEventListener("input", function () {
        this.value = this.value.replace(/[^a-zA-Z ]/g, "");
    });


    // Form event listeners
    document.getElementById("patientForm")
        .addEventListener("submit", savePatient);

    document.getElementById("resetPatientBtn")
        .addEventListener("click", resetForm);

    document.getElementById("patientTableBody")
        .addEventListener("click", handleTableActions);


    // Report event listeners
    document.getElementById("admissionReportBtn")
        .addEventListener("click", loadAdmissionReport);

    document.getElementById("ailmentReportBtn")
        .addEventListener("click", loadAilmentReport);

    document.getElementById("doctorReportBtn")
        .addEventListener("click", loadDoctorReport);

});



// 1. Load Dashboard Counts
async function loadDashboard() {

    try {

        const [patientsResponse, doctorsResponse, ailmentsResponse] =
            await Promise.all([
                fetch(API_URL),
                fetch(`${API_URL}/reports/doctor`),
                fetch(`${API_URL}/reports/ailment`)
            ]);

        if (!patientsResponse.ok ||
            !doctorsResponse.ok ||
            !ailmentsResponse.ok) {

            throw new Error("Unable to load dashboard data");
        }

        const patients = await patientsResponse.json();
        const doctors = await doctorsResponse.json();
        const ailments = await ailmentsResponse.json();

        document.getElementById("totalPatients").textContent =
            patients.length;

        document.getElementById("totalDoctors").textContent =
            doctors.length;

        document.getElementById("totalAilments").textContent =
            ailments.length;

    } catch (error) {

        console.error("Dashboard error:", error);

    }
}



// 2. Load All Patients
async function loadPatients() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch patients");
        }

        const patients = await response.json();

        const tableBody = document.getElementById("patientTableBody");

        tableBody.innerHTML = "";

        if (patients.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center">
                        No patients found
                    </td>
                </tr>`;

            return;
        }

        patients.forEach(patient => {

            const row = document.createElement("tr");

            const values = [
                patient.patientId,
                patient.patientName,
                patient.age,
                patient.gender,
                patient.admissionDate,
                patient.ailment,
                patient.assignedDoctor
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value ?? "";

                row.appendChild(cell);

            });

            const actionCell = document.createElement("td");

            actionCell.innerHTML = `
                <button class="btn btn-sm btn-warning me-2"
                    data-action="edit"
                    data-id="${Number(patient.patientId)}">
                    Edit
                </button>

                <button class="btn btn-sm btn-danger"
                    data-action="delete"
                    data-id="${Number(patient.patientId)}">
                    Delete
                </button>
            `;

            row.appendChild(actionCell);

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Patient loading error:", error);

        alert("Unable to load patient details. Please check the backend.");

    }
}



// 3. Add or Update Patient
async function savePatient(event) {

    event.preventDefault();

    const patientId = document.getElementById("patientId").value;

    // Get selected gender radio button
    const selectedGender =
        document.querySelector('input[name="gender"]:checked');

    const patient = {

        patientName: document.getElementById("patientName").value.trim(),

        age: Number(document.getElementById("age").value),

        gender: selectedGender ? selectedGender.value : "",

        admissionDate: document.getElementById("admissionDate").value,

        ailment: document.getElementById("ailment").value,

        assignedDoctor: document.getElementById("assignedDoctor").value

    };


    // Validate patient name
    const namePattern = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

    if (!namePattern.test(patient.patientName)) {

        alert("Patient name must contain only letters and spaces.");

        return;
    }


    // Validate required fields
    if (
        !patient.gender ||
        !patient.admissionDate ||
        !patient.ailment ||
        !patient.assignedDoctor
    ) {

        alert("Please fill in all patient details.");

        return;
    }


    // Validate future admission dates
    if (patient.admissionDate > getLocalDateString()) {

        alert("Admission date cannot be in the future.");

        return;
    }


    // Validate age
    if (!Number.isInteger(patient.age) ||
        patient.age < 0 ||
        patient.age > 120) {

        alert("Age must be between 0 and 120.");

        return;
    }


    try {

        const response = await fetch(
            patientId ? `${API_URL}/${patientId}` : API_URL,
            {
                method: patientId ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(patient)
            }
        );

        if (!response.ok) {

            const errorText = await response.text();

            throw new Error(errorText || "Unable to save patient");

        }

        alert(patientId
            ? "Patient updated successfully!"
            : "Patient added successfully!");


        resetForm();

        await loadPatients();

        await loadDashboard();

    } catch (error) {

        console.error("Save error:", error);

        alert("Error: " + error.message);

    }

}



// 4. Handle Edit and Delete Buttons
async function handleTableActions(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const patientId = button.dataset.id;

    const action = button.dataset.action;

    if (action === "edit") {

        await editPatient(patientId);

    }

    if (action === "delete") {

        await deletePatient(patientId);

    }

}



// Helper: Restore a dropdown value, including older custom values
function setDropdownValue(selectId, value) {

    const select = document.getElementById(selectId);

    const existingOption = Array.from(select.options)
        .find(option => option.value === value);

    if (!existingOption && value) {

        const newOption = document.createElement("option");

        newOption.value = value;

        newOption.textContent = value;

        select.appendChild(newOption);

    }

    select.value = value;

}



// 5. Edit Patient
async function editPatient(id) {

    try {

        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {

            throw new Error("Patient not found");

        }

        const patient = await response.json();


        document.getElementById("patientId").value =
            patient.patientId;

        document.getElementById("patientName").value =
            patient.patientName;

        document.getElementById("age").value =
            patient.age;


        // Restore selected gender radio button
        const genderRadio = document.querySelector(
            `input[name="gender"][value="${patient.gender}"]`
        );

        if (genderRadio) {

            genderRadio.checked = true;

        }


        document.getElementById("admissionDate").value =
            patient.admissionDate;


        // Restore ailment and doctor dropdown values
        setDropdownValue("ailment", patient.ailment);

        setDropdownValue("assignedDoctor", patient.assignedDoctor);


        document.getElementById("savePatientBtn").textContent =
            "Update Patient";


        document.getElementById("patientForm").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        alert(error.message);

    }

}



// 6. Delete Patient
async function deletePatient(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this patient?"
    );

    if (!confirmed) return;

    try {

        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {

            throw new Error("Unable to delete patient");

        }

        alert("Patient deleted successfully!");

        await loadPatients();

        await loadDashboard();

    } catch (error) {

        console.error("Delete error:", error);

        alert(error.message);

    }

}



// 7. Reset Patient Form
function resetForm() {

    document.getElementById("patientForm").reset();

    document.getElementById("patientId").value = "";

    document.getElementById("savePatientBtn").textContent =
        "Add Patient";

}



// 8. Display Report Results
function displayReport(tableBodyId, data, firstColumnName) {

    const tableBody = document.getElementById(tableBodyId);

    tableBody.innerHTML = "";

    if (!data || data.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="2" class="text-center">
                    No report data found
                </td>
            </tr>`;

        return;
    }

    data.forEach(item => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");

        nameCell.textContent = item[0];

        const countCell = document.createElement("td");

        countCell.textContent = item[1];

        row.appendChild(nameCell);

        row.appendChild(countCell);

        tableBody.appendChild(row);

    });

}



// 9. Admission Date Report
async function loadAdmissionReport() {

    const start = document.getElementById("startDate").value;

    const end = document.getElementById("endDate").value;

    if (!start || !end) {

        alert("Please select both start date and end date.");

        return;

    }

    if (start > end) {

        alert("Start date cannot be after end date.");

        return;

    }

    try {

        const params = new URLSearchParams({
            start: start,
            end: end
        });

        const response = await fetch(
            `${API_URL}/reports/admissions?${params}`
        );

        if (!response.ok) {

            throw new Error("Unable to generate admission report");

        }

        const data = await response.json();

        displayReport("admissionReportBody", data, "Admission Date");

    } catch (error) {

        console.error("Admission report error:", error);

        alert(error.message);

    }

}



// 10. Ailment Report
async function loadAilmentReport() {

    const ailment = document.getElementById("ailmentFilter")
        .value.trim();

    if (!ailment) {

        alert("Please enter an ailment to search.");

        return;

    }

    try {

        const params = new URLSearchParams({
            ailment: ailment
        });

        const response = await fetch(
            `${API_URL}/reports/ailment?${params}`
        );

        if (!response.ok) {

            throw new Error("Unable to generate ailment report");

        }

        const data = await response.json();

        displayReport("ailmentReportBody", data, "Ailment");

    } catch (error) {

        console.error("Ailment report error:", error);

        alert(error.message);

    }

}



// 11. Doctor Report
async function loadDoctorReport() {

    const doctor = document.getElementById("doctorFilter")
        .value.trim();

    if (!doctor) {

        alert("Please enter a doctor name to search.");

        return;

    }

    try {

        const params = new URLSearchParams({
            doctor: doctor
        });

        const response = await fetch(
            `${API_URL}/reports/doctor?${params}`
        );

        if (!response.ok) {

            throw new Error("Unable to generate doctor report");

        }

        const data = await response.json();

        displayReport("doctorReportBody", data, "Doctor");

    } catch (error) {

        console.error("Doctor report error:", error);

        alert(error.message);

    }

}
