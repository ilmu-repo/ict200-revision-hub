-- ICT200 Lab 3 guided DML practice
-- Source: course MySQL Guide Lab 3; adapted for MySQL Workbench 8.0.
-- Prerequisite: complete Lab 2 and load the supplied Theme Park data.
-- Run one section at a time and compare with the Lab 3 student guide.
-- Keep the same Workbench connection throughout the transaction.
-- This script deliberately rolls back every practice change.

USE THEMEPARKDB;

-- Starting state: PARKS should be 7.
SELECT COUNT(*) AS PARKS
FROM THEMEPARK;

START TRANSACTION;

-- Insert one temporary park.
INSERT INTO THEMEPARK
    (PARK_CODE, PARK_NAME, PARK_CITY, PARK_COUNTRY)
VALUES ('MY9001', 'Practice Park', 'KUALA LUMPUR', 'MY');

SELECT PARK_CODE, PARK_NAME, PARK_CITY, PARK_COUNTRY
FROM THEMEPARK
WHERE PARK_CODE = 'MY9001';

-- Preview and update exactly that park.
SELECT PARK_CODE, PARK_CITY
FROM THEMEPARK
WHERE PARK_CODE = 'MY9001';

UPDATE THEMEPARK
SET PARK_CITY = 'SHAH ALAM'
WHERE PARK_CODE = 'MY9001';

SELECT PARK_CODE, PARK_CITY
FROM THEMEPARK
WHERE PARK_CODE = 'MY9001';

-- Delete exactly that temporary park.
DELETE FROM THEMEPARK
WHERE PARK_CODE = 'MY9001';

SELECT COUNT(*) AS MATCHES
FROM THEMEPARK
WHERE PARK_CODE = 'MY9001';

-- Return to the original seven parks.
ROLLBACK;

SELECT COUNT(*) AS PARKS
FROM THEMEPARK;
SELECT COUNT(*) AS PRACTICE_ROWS
FROM THEMEPARK
WHERE PARK_CODE = 'MY9001';

-- Simple, read-only queries for the second part of the lab.
SELECT *
FROM THEMEPARK;
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK;
SELECT PARK_CODE, PARK_NAME
FROM THEMEPARK
WHERE PARK_COUNTRY = 'FR';
SELECT PARK_NAME
FROM THEMEPARK
ORDER BY PARK_NAME;
