# Hospital Management System (REST API)

A full-stack mini project: a Spring Boot REST API with a MySQL database and a Bootstrap 5 + Vanilla JavaScript frontend served from the same application. It manages patient records (add, view, update, delete) and provides reports by admission dates, ailment, and assigned doctor.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, Bootstrap 5.3 (CDN), Vanilla JavaScript (`fetch()`) |
| Backend | Java, Spring Boot 4.2.0 (Spring Web, Spring Data JPA, Validation) |
| Database | MySQL 8 |
| Build | Maven (wrapper included) |

Architecture: `REST Controller -> Service -> Spring Data JPA Repository -> MySQL table`.

## Prerequisites

- JDK 21 or newer (tested with JDK 24), with `JAVA_HOME` set
- MySQL 8 running on `localhost:3306`
- Git

## Setup and run

**1. Create the database and table**

Run `schema.sql` (or the statements below) in MySQL:

```sql
CREATE DATABASE IF NOT EXISTS hospital_db;
USE hospital_db;

CREATE TABLE IF NOT EXISTS Patient (
    PatientID      INT AUTO_INCREMENT PRIMARY KEY,
    PatientName    VARCHAR(100) NOT NULL,
    Age            INT NOT NULL,
    Gender         VARCHAR(10) NOT NULL,
    AdmissionDate  DATE NOT NULL,
    Ailment        VARCHAR(255) NOT NULL,
    AssignedDoctor VARCHAR(100) NOT NULL
);
```

> The table is named `Patient` (singular). The entity maps to it with `@Table(name = "Patient")`, and `spring.jpa.hibernate.naming.physical-strategy` is set so column names are used exactly as written.

**2. Configure the connection**

Edit `src/main/resources/application.properties`. The password can come from an environment variable:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hospital_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD:changeme}
```

Windows PowerShell:

```powershell
$env:DB_PASSWORD = "your_mysql_password"
```

**3. Start the application**

```powershell
.\mvnw spring-boot:run
```

Linux / macOS: `./mvnw spring-boot:run`

**4. Open the app**

- UI: <http://localhost:8080/>
- API: <http://localhost:8080/api/v1/patients>

## Project structure

```
src/main/java/com/hospital/management/
├── controller/   PatientController        (REST endpoints)
├── service/      PatientService, PatientServiceImpl   (business rules)
├── repository/   PatientRepository        (Spring Data JPA)
├── entity/       Patient                  (@Entity)
├── dto/          PatientDTO, DoctorCountDTO
└── exception/    GlobalExceptionHandler, ErrorResponse, PatientNotFoundException
src/main/resources/
├── application.properties
└── static/       index.html, css/style.css, js/app.js
```

## API endpoints

Base path: `/api/v1/patients`

| Operation | Method | Path | Input | Success |
|---|---|---|---|---|
| Add patient | POST | `/api/v1/patients` | Body: PatientDTO | 201 |
| List all | GET | `/api/v1/patients` | none | 200 |
| Get by ID | GET | `/api/v1/patients/{patientId}` | Path: patientId | 200 |
| Update | PUT | `/api/v1/patients/{patientId}` | Path + Body: PatientDTO | 200 |
| Delete | DELETE | `/api/v1/patients/{patientId}` | Path: patientId | 204 |
| Report: admissions | GET | `/api/v1/patients/reports/admissions` | `start`, `end` (yyyy-MM-dd) | 200 |
| Report: ailment | GET | `/api/v1/patients/reports/ailment` | `ailment` (partial, case-insensitive) | 200 |
| Report: doctor | GET | `/api/v1/patients/reports/doctor` | `doctor` (case-insensitive) | 200 |
| Report: count by doctor | GET | `/api/v1/patients/reports/count-by-doctor` | none | 200 |

Error responses: **400** (validation or bad input), **404** (patient or URL not found), **500** (unexpected error).

### Sample request (POST)

```json
{
  "patientName": "Ravi Kumar",
  "age": 45,
  "gender": "Male",
  "admissionDate": "2026-11-20",
  "ailment": "Fever",
  "assignedDoctor": "Dr. Rao"
}
```

### Sample error response (400)

```json
{
  "timestamp": "2026-11-28T23:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "details": [
    "age: Age must be at most 120",
    "patientName: Patient name is required"
  ]
}
```

## Validation rules

| Field | Rule |
|---|---|
| patientName | Required, not blank, max 100 characters |
| age | Required, 0 to 120 |
| gender | Required |
| admissionDate | Required, format `yyyy-MM-dd`, not in the future |
| ailment | Required, not blank |
| assignedDoctor | Required, not blank |
| report dates | `start` must not be after `end` |

Validation runs in the browser (HTML5 and Bootstrap), on the request body (`@Valid` Bean Validation), and again in the service layer.

## Frontend features

- Responsive Bootstrap table of all patients
- Add and edit patients in a modal form with inline validation messages
- Delete with a confirmation dialog
- Report toolbar: admission date range, ailment keyword, assigned doctor, and patients-per-doctor counts
- Server error messages shown inside the form or as alerts

## Screenshots

Add your screenshots to a `screenshots/` folder and list them here:

1. Application UI with patient data
2. Add form with validation errors
3. Report results (admissions, ailment, doctor, counts)
4. Postman: POST 201, GET 404, POST 400, report calls
5. MySQL: `SELECT * FROM Patient;`
6. Browser console with no errors

## Author

Your Name, Roll No., Batch
