# Hospital Management System

A web-based Hospital Management System built with **Java 21, Spring Boot, Spring Data JPA, MySQL, HTML5, Bootstrap 5, and Vanilla JavaScript**. The application provides patient record management and summary reports through a responsive web interface backed by REST APIs.

## Features

- **Dashboard:** Displays total patients, doctors, and ailments.
- **Patient management:** Add, view, update, and delete patient records.
- **Input validation:** Validates required fields and patient age (0–120).
- **Admission reports:** Filter patient admissions by a start and end date.
- **Ailment reports:** Search patient counts by ailment.
- **Doctor reports:** View patient counts by assigned doctor.
- **REST API:** JSON-based endpoints with appropriate HTTP status codes.
- **Exception handling:** Handles validation errors and patients that cannot be found.

## Technology Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot |
| REST API | Spring Web |
| Persistence | Spring Data JPA / Hibernate |
| Database | MySQL |
| Frontend | HTML5, Bootstrap 5, Vanilla JavaScript |
| Build tool | Maven Wrapper |

## Application Screenshots

### Hospital Dashboard
![Hospital Dashboard](screenshots/hospital-dashboard.png)

### Patient Registration Form
![Patient Registration Form](screenshots/patient-registration-form.png)

### Patient Records and Admission Report
![Patient Records and Admission Report](screenshots/patient-records-and-admission-report.png)

### Ailment and Doctor Reports
![Ailment and Doctor Reports](screenshots/ailment-and-doctor-reports.png)

### Patient Add Confirmation
![Patient Add Confirmation](screenshots/patient-add-confirmation.png)

### Patient Update Confirmation
![Patient Update Confirmation](screenshots/patient-update-confirmation.png)

### Patient Delete Confirmation
![Patient Delete Confirmation](screenshots/patient-delete-confirmation.png)

## Project Structure

```text
hospital-management-system/
├── .mvn/
│   └── wrapper/
├── src/
│   ├── main/
│   │   ├── java/com/hospital/management/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── HospitalManagementApplication.java
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/style.css
│   │       │   ├── js/app.js
│   │       │   └── index.html
│   │       └── application.properties
│   └── test/
├── screenshots/
├── .gitignore
├── mvnw
├── mvnw.cmd
└── pom.xml
```

## Prerequisites

- Java Development Kit (JDK) 21
- MySQL Server
- Git (optional, for cloning the repository)

## Database Setup

1. Start your MySQL server.
2. Create the database:

```sql
CREATE DATABASE hospital_management;
```

3. Configure the database connection in `src/main/resources/application.properties`.

Use an environment variable for the database password rather than committing credentials:

```properties
spring.application.name=hospital-management
spring.datasource.url=jdbc:mysql://localhost:3306/hospital_management
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
server.port=8080
```

Set the password in PowerShell before starting the application:

```powershell
$env:DB_PASSWORD="your-local-mysql-password"
```

Replace the example value with your own local MySQL password. Do not commit passwords or other secrets to GitHub.

## Run the Application

1. Clone the repository:

```bash
git clone https://github.com/srujank-glitch/hospital-management-system.git
cd hospital-management-system
```

2. Make sure the MySQL database has been created and the connection settings are configured.
3. Set the `DB_PASSWORD` environment variable in the terminal.
4. Run the application using the Maven Wrapper.

**Windows PowerShell:**

```powershell
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**

```bash
./mvnw spring-boot:run
```

5. Open the application in your browser:

```text
http://localhost:8080/
```

Health check endpoint:

```text
http://localhost:8080/api/v1/health
```

## REST API Endpoints

Base URL: `http://localhost:8080/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/patients` | Retrieve all patients |
| GET | `/patients/{id}` | Retrieve a patient by ID |
| POST | `/patients` | Add a new patient |
| PUT | `/patients/{id}` | Update a patient |
| DELETE | `/patients/{id}` | Delete a patient |
| GET | `/patients/reports/admissions?start=YYYY-MM-DD&end=YYYY-MM-DD` | Admission report for a date range |
| GET | `/patients/reports/ailment?ailment=Fever` | Filter report by ailment |
| GET | `/patients/reports/doctor?doctor=Dr.%20Kumar` | Filter report by assigned doctor |

### Example Patient JSON

```json
{
  "patientName": "Arjun Kumar",
  "age": 22,
  "gender": "Male",
  "admissionDate": "2026-11-30",
  "ailment": "Food Poisoning",
  "assignedDoctor": "Dr. Suresh"
}
```

## Validation and HTTP Status Codes

- `200 OK` — Successful retrieval or update.
- `201 Created` — Patient created successfully.
- `204 No Content` — Patient deleted successfully.
- `400 Bad Request` — Invalid request data, such as an age outside 0–120.
- `404 Not Found` — Requested patient ID does not exist.

## Notes

- The application uses `spring.jpa.hibernate.ddl-auto=update` to update the database schema automatically during development.
- The database password is supplied through the `DB_PASSWORD` environment variable.
- The `target/` build output and local environment files should not be committed.

## Author

**Srujan K**

GitHub: [srujank-glitch](https://github.com/srujank-glitch)
🌐 Live Demo

**Live Application:** [Hospital Management System](https://hospital-management-system-production-431813e1.up.railway.app/)

The application is deployed using Railway with a Spring Boot backend and MySQL database.

> Note: The live application uses a separate Railway database. You can add and manage patient records directly through the deployed application.
---

*Academic mini-project — Hospital Management System.*
