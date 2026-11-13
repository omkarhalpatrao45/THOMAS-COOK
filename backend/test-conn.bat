@echo off
"C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" -u hotel_portal_app -p -h 127.0.0.1 -P 3306 --protocol=TCP thomas_cook_hotels -e "SELECT 1"
