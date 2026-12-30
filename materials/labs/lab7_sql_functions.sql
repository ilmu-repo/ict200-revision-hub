-- ICT200 Lab 7: SQL functions (Weeks 7-8)
-- Prerequisite: the original THEMEPARKDB schema and sample rows from Lab 2.
-- All statements below are read-only. In MySQL Workbench, place the cursor
-- inside ONE statement and click Execute Current Statement (lightning icon).
-- The numbered SELECT statements match the worked examples in the PDF.

USE THEMEPARKDB;

-- Part A: date functions

-- 1. Show three employees' hire dates in a reader-friendly form.
SELECT EMP_NUM,
       DATE_FORMAT(EMP_HIRE_DATE, '%d %b %Y') AS HIRE_DATE_TEXT
FROM EMPLOYEE
WHERE EMP_NUM IN (100, 101, 102)
ORDER BY EMP_NUM;

-- 2. Separate a date into year, month, and day numbers.
SELECT EMP_NUM,
       YEAR(EMP_DOB) AS BIRTH_YEAR,
       MONTH(EMP_DOB) AS BIRTH_MONTH,
       DAYOFMONTH(EMP_DOB) AS BIRTH_DAY
FROM EMPLOYEE
WHERE EMP_NUM IN (100, 101, 102)
ORDER BY EMP_NUM;

-- 3. Count whole calendar days from the hire date to a fixed review date.
SELECT EMP_NUM,
       DATEDIFF('2007-05-31', EMP_HIRE_DATE) AS DAYS_SINCE_HIRE
FROM EMPLOYEE
WHERE EMP_NUM IN (100, 101)
ORDER BY EMP_NUM;

-- 4. Set a review date three months after an employee's hire anniversary.
SELECT EMP_NUM,
       DATE_ADD(EMP_HIRE_DATE, INTERVAL 3 MONTH) AS THREE_MONTH_MARK
FROM EMPLOYEE
WHERE EMP_NUM IN (100, 101)
ORDER BY EMP_NUM;

-- 5. Find the last day of each selected employee's hire month.
SELECT EMP_NUM,
       LAST_DAY(EMP_HIRE_DATE) AS HIRE_MONTH_END
FROM EMPLOYEE
WHERE EMP_NUM IN (100, 101, 102)
ORDER BY EMP_NUM;

-- Part B: arithmetic and numeric functions

-- 6. Calculate pay for two recorded work entries.
SELECT EMP_NUM,
       DATE_WORKED,
       HOURS_PER_ATTRACT * HOUR_RATE AS ENTRY_PAY
FROM HOURS
WHERE EMP_NUM = 100
ORDER BY DATE_WORKED;

-- 7. Compare rounding and truncation after dividing a ticket price by 3.
SELECT TICKET_NO,
       ROUND(TICKET_PRICE / 3, 2) AS ROUNDED_SHARE,
       TRUNCATE(TICKET_PRICE / 3, 2) AS TRUNCATED_SHARE
FROM TICKET
WHERE TICKET_NO IN (11001, 13002, 67833)
ORDER BY TICKET_NO;

-- 8. Measure distance from a reference hourly rate.
SELECT EMP_NUM,
       HOUR_RATE,
       ABS(HOUR_RATE - 7.00) AS GAP_FROM_SEVEN
FROM HOURS
WHERE EMP_NUM IN (102, 104)
  AND DATE_WORKED = '2007-05-21'
ORDER BY EMP_NUM;

-- 9. Show the remainder when an employee number is divided by 2.
SELECT EMP_NUM,
       MOD(EMP_NUM, 2) AS NUMBER_REMAINDER
FROM EMPLOYEE
WHERE EMP_NUM BETWEEN 100 AND 103
ORDER BY EMP_NUM;

-- Part C: string functions

-- 10. Make a display name from first and last names.
SELECT EMP_NUM,
       CONCAT(EMP_FNAME, ' ', EMP_LNAME) AS DISPLAY_NAME
FROM EMPLOYEE
WHERE EMP_NUM IN (100, 101, 102)
ORDER BY EMP_NUM;

-- 11. Change display case without changing stored park names.
SELECT PARK_CODE,
       UPPER(PARK_NAME) AS NAME_UPPER,
       LOWER(PARK_NAME) AS NAME_LOWER
FROM THEMEPARK
WHERE PARK_CODE IN ('FR1001', 'UK3452')
ORDER BY PARK_CODE;

-- 12. Read the first three characters of selected phone numbers.
SELECT EMP_NUM,
       EMP_PHONE,
       SUBSTRING(EMP_PHONE, 1, 3) AS PHONE_PREFIX
FROM EMPLOYEE
WHERE EMP_NUM IN (100, 102, 104)
ORDER BY EMP_NUM;

-- 13. Count characters in selected park names.
SELECT PARK_CODE,
       PARK_NAME,
       CHAR_LENGTH(PARK_NAME) AS NAME_CHARACTERS
FROM THEMEPARK
WHERE PARK_CODE IN ('FR1001', 'NL1202', 'UK3452')
ORDER BY PARK_CODE;

-- Part D: conversion, missing values, and conditional labels

-- 14. Convert a numeric price to text for a display label.
SELECT TICKET_NO,
       CONCAT('Price: ', CAST(TICKET_PRICE AS CHAR)) AS PRICE_LABEL
FROM TICKET
WHERE TICKET_NO IN (11001, 13002)
ORDER BY TICKET_NO;

-- 15. Show a readable label when an attraction name is NULL.
SELECT ATTRACT_NO,
       IFNULL(ATTRACT_NAME, '[name not recorded]') AS DISPLAY_NAME
FROM ATTRACTION
WHERE ATTRACT_NO IN (10082, 98764)
ORDER BY ATTRACT_NO;

-- 16. A portable alternative: choose the first non-NULL expression.
SELECT ATTRACT_NO,
       COALESCE(ATTRACT_NAME, '[name not recorded]') AS DISPLAY_NAME
FROM ATTRACTION
WHERE ATTRACT_NO IN (10082, 98764)
ORDER BY ATTRACT_NO;

-- 17. Turn three two-letter country codes into readable country labels.
SELECT PARK_CODE,
       PARK_COUNTRY,
       CASE PARK_COUNTRY
           WHEN 'FR' THEN 'France'
           WHEN 'UK' THEN 'United Kingdom'
           WHEN 'ZA' THEN 'South Africa'
           ELSE 'Other country'
       END AS COUNTRY_LABEL
FROM THEMEPARK
WHERE PARK_CODE IN ('FR1001', 'UK3452', 'ZA1342')
ORDER BY PARK_CODE;
