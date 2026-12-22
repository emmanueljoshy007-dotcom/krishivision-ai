# KrishiVision AI — Backend (Spring Boot)

Modular REST API built with Java (compiled targeting Java 17 bytecode), Spring Boot 3.5, Maven, Spring Data JPA, Spring Security, Bean Validation, and H2 (dev) / MySQL (ready).

## Run Locally
```powershell
cd d:\KRISHIVISION\backend
mvn spring-boot:run
```

## Endpoints (Phase 1)
- `GET http://localhost:8080/api/health` — Backend health + live AI service connectivity status
- `GET http://localhost:8080/actuator/health` — Spring Actuator health
- `http://localhost:8080/h2-console` — H2 Database Console (`dev` profile only)
  - JDBC URL: `jdbc:h2:file:./data/krishivision;MODE=MySQL;AUTO_SERVER=TRUE`
  - Username: `sa`
  - Password: *(empty)*

## Switch to MySQL Later
Set `SPRING_PROFILES_ACTIVE=mysql` and provide `MYSQL_URL`, `MYSQL_USERNAME`, and `MYSQL_PASSWORD`.

## Note on Java Version
`pom.xml` targets Java 17 (`<maven.compiler.release>17</maven.compiler.release>`) so the compiled bytecode is compatible with Java 17+, even when built with a newer JDK.
