-- ICT200 Lab 4: Basic SELECT statements
-- Run one statement at a time in MySQL Workbench, in the order shown.
-- Prerequisite: the verified Week 1 THEMEPARKDB and its seed data.
-- All queries are read-only. Do not run the Week 1 reset script for this lab.

USE THEMEPARKDB;

-- 1. All columns and all rows; SQL does not promise a row order without ORDER BY.
SELECT *
FROM THEMEPARK;

-- 2. A predictable first three rows. MySQL uses LIMIT, not DB2 FETCH FIRST.
SELECT *
FROM THEMEPARK
ORDER BY PARK_CODE
LIMIT 3;

-- 3. Only the needed columns; AS changes the result headings, not the table.
SELECT PARK_CODE AS CODE, PARK_NAME AS NAME
FROM THEMEPARK
ORDER BY PARK_CODE;

-- 4. Sort park names alphabetically.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
ORDER BY PARK_NAME ASC;

-- 5. Sort by country, then by name from Z to A within a country.
SELECT PARK_COUNTRY, PARK_NAME
FROM THEMEPARK
ORDER BY PARK_COUNTRY ASC, PARK_NAME DESC;

-- 6. Suppress repeated country codes.
SELECT DISTINCT PARK_COUNTRY
FROM THEMEPARK
ORDER BY PARK_COUNTRY;

-- 7. Character comparison.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE PARK_COUNTRY = 'UK'
ORDER BY PARK_CODE;

-- 8. Numeric comparison.
SELECT TICKET_NO, TICKET_PRICE
FROM TICKET
WHERE TICKET_PRICE > 30
ORDER BY TICKET_PRICE DESC, TICKET_NO;

-- 9. Not-equal comparison.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE PARK_COUNTRY <> 'UK'
ORDER BY PARK_CODE;

-- 10. Both conditions must be true.
SELECT ATTRACT_NO, ATTRACT_NAME
FROM ATTRACTION
WHERE ATTRACT_AGE <= 10
  AND ATTRACT_CAPACITY >= 80
ORDER BY ATTRACT_NO;

-- 11. Either condition may be true.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE PARK_COUNTRY = 'FR'
   OR PARK_COUNTRY = 'NL'
ORDER BY PARK_CODE;

-- 12. Without parentheses, AND is evaluated before OR.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE PARK_COUNTRY = 'FR'
   OR PARK_COUNTRY = 'UK'
  AND PARK_CITY = 'STOKE'
ORDER BY PARK_CODE;

-- 13. Parentheses change the grouping of those conditions.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE (PARK_COUNTRY = 'FR'
    OR PARK_COUNTRY = 'UK')
  AND PARK_CITY = 'STOKE'
ORDER BY PARK_CODE;

-- 14. Match one of two ticket types.
SELECT TICKET_NO, TICKET_TYPE
FROM TICKET
WHERE TICKET_TYPE IN ('Child', 'Senior')
ORDER BY TICKET_NO;

-- 15. BETWEEN includes both endpoints.
SELECT TICKET_NO, TICKET_PRICE
FROM TICKET
WHERE TICKET_PRICE BETWEEN 20 AND 30
ORDER BY TICKET_PRICE, TICKET_NO;

-- 16. Find an attraction with no recorded name.
SELECT ATTRACT_NO, PARK_CODE
FROM ATTRACTION
WHERE ATTRACT_NAME IS NULL;

-- 17. Find attractions that have a name.
SELECT ATTRACT_NO, ATTRACT_NAME
FROM ATTRACTION
WHERE ATTRACT_NAME IS NOT NULL
ORDER BY ATTRACT_NO;

-- 18. % matches any number of characters before Land.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE PARK_NAME LIKE '%Land'
ORDER BY PARK_CODE;

-- 19. Each _ matches exactly one character after UK.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE PARK_CODE LIKE 'UK____'
ORDER BY PARK_CODE;

-- 20. Exclude UK parks with NOT.
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE NOT (PARK_COUNTRY = 'UK')
ORDER BY PARK_CODE;
