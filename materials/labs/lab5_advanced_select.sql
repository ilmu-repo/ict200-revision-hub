-- ICT200 Lab 5: Advanced SELECT and grouping
-- Run one statement at a time in MySQL Workbench and compare its Result Grid
-- and Action Output with the student guide.
-- Prerequisite: original Week 1 THEMEPARKDB seed data; these queries are read-only.

USE THEMEPARKDB;

-- Part A: count rows and recorded values.
-- 1. Count all attraction records, including the row with a NULL name.
SELECT COUNT(*) AS ATTRACTION_ROWS
FROM ATTRACTION;

-- 2. Count only attractions with a recorded name.
SELECT COUNT(ATTRACT_NAME) AS NAMED_ATTRACTIONS
FROM ATTRACTION;

-- 3. Count the different park codes represented in ATTRACTION.
SELECT COUNT(DISTINCT PARK_CODE) AS PARKS_WITH_ATTRACTIONS
FROM ATTRACTION;

-- Part B: minimum, maximum, sum, and average.
-- 4. Lowest and highest ticket prices.
SELECT MIN(TICKET_PRICE) AS LOWEST_PRICE,
       MAX(TICKET_PRICE) AS HIGHEST_PRICE
FROM TICKET;

-- 5. Average hourly rate across recorded work entries.
SELECT AVG(HOUR_RATE) AS AVERAGE_RATE
FROM HOURS;

-- 6. Total quantities and stored line amounts.
SELECT SUM(LINE_QTY) AS TICKETS_SOLD,
       SUM(LINE_PRICE) AS SALES_AMOUNT
FROM SALES_LINE;

-- 7. Average minimum age for one park's attractions.
SELECT AVG(ATTRACT_AGE) AS AVERAGE_AGE
FROM ATTRACTION
WHERE PARK_CODE = 'UK3452';

-- Part C: one summary per group.
-- 8. Number of ticket records at each park.
SELECT PARK_CODE, COUNT(*) AS TICKET_RECORDS
FROM TICKET
GROUP BY PARK_CODE
ORDER BY PARK_CODE;

-- 9. Lowest and highest ticket prices at each park.
SELECT PARK_CODE,
       MIN(TICKET_PRICE) AS LOWEST_PRICE,
       MAX(TICKET_PRICE) AS HIGHEST_PRICE
FROM TICKET
GROUP BY PARK_CODE
ORDER BY PARK_CODE;

-- 10. Total work hours for each employee-attraction pair.
SELECT EMP_NUM, ATTRACT_NO,
       SUM(HOURS_PER_ATTRACT) AS TOTAL_HOURS
FROM HOURS
GROUP BY EMP_NUM, ATTRACT_NO
ORDER BY EMP_NUM, ATTRACT_NO;

-- 11. Attraction records per park code represented in ATTRACTION.
SELECT PARK_CODE, COUNT(*) AS ATTRACTIONS
FROM ATTRACTION
GROUP BY PARK_CODE
ORDER BY PARK_CODE;

-- Part D: WHERE filters source rows; HAVING filters completed groups.
-- 12. Count only ticket records priced at least 20, by park.
SELECT PARK_CODE, COUNT(*) AS TICKETS_AT_LEAST_20
FROM TICKET
WHERE TICKET_PRICE >= 20
GROUP BY PARK_CODE
ORDER BY PARK_CODE;

-- 13. Keep parks whose average listed ticket price is at least 24.99.
SELECT PARK_CODE, AVG(TICKET_PRICE) AS AVERAGE_PRICE
FROM TICKET
GROUP BY PARK_CODE
HAVING AVG(TICKET_PRICE) >= 24.99
ORDER BY PARK_CODE;

-- 14. Keep employee numbers whose total work hours are at least 10.
SELECT EMP_NUM, SUM(HOURS_PER_ATTRACT) AS TOTAL_HOURS
FROM HOURS
GROUP BY EMP_NUM
HAVING SUM(HOURS_PER_ATTRACT) >= 10
ORDER BY TOTAL_HOURS DESC, EMP_NUM;

-- 15. Exclude single-ticket sale lines, then summarize remaining lines.
SELECT TICKET_NO,
       SUM(LINE_QTY) AS TICKETS_SOLD,
       SUM(LINE_PRICE) AS SALES_AMOUNT
FROM SALES_LINE
WHERE LINE_QTY > 1
GROUP BY TICKET_NO
HAVING SUM(LINE_QTY) >= 4
ORDER BY SALES_AMOUNT DESC, TICKET_NO;
