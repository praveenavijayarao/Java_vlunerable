# UserHub - User Management Platform

A Spring Boot application for managing user accounts: registration, login,
user directory with search, profiles and password reset.

## Features

- User registration and sign-in
- User directory with search
- Profile viewing
- Password reset flow
- Admin console for account management

## Tech Stack

- Java 17
- Spring Boot 4
- Spring Data JPA (Hibernate)
- H2 database (file-based, zero setup)
- Spring Security

## Getting Started

```powershell
.\mvnw.cmd spring-boot:run
```

Then open http://localhost:8080

Default accounts are seeded on first launch:
`admin/admin123`, `alice/password123`, `bob/summer2024`

## Build

```powershell
.\mvnw.cmd clean package
```

## Project Structure

```
src/main/java/com/demo/demo
├── config/        security and web configuration
├── controller/    REST controllers
├── dto/           request/response DTOs
├── entity/        JPA entities
├── repository/    Spring Data repositories
├── service/       business logic
└── vulnlab/       core modules (controllers, entities, services)
```

## License

Internal use.
