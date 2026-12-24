# ServiceConnect MySQL Database

Run `schema.sql` then `seed.sql` on MySQL 8.x:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p < database\schema.sql
& "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u root -p < database\seed.sql
```
