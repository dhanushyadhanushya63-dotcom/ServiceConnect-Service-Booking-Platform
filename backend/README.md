# ServiceConnect — Database & Spring Boot Backend

## 1. Setup MySQL Database
Run `database/schema.sql` and `database/seed.sql` using MySQL Workbench or the MySQL 8.4 CLI:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p < database\schema.sql
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p < database\seed.sql
```

Update `backend/src/main/resources/application.properties` with your MySQL password if it is not `root`.

## 2. Run Spring Boot Backend (Port 8080)
Open the `backend/` folder in **IntelliJ IDEA** (or install JDK 17 + Maven) and run:

```powershell
cd backend
mvn spring-boot:run
```

## 3. Test APIs with Postman
Import `backend/postman_collection.json` into Postman and test `GET http://localhost:8080/api/health`.
