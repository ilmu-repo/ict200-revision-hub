-- ICT200 Lab 8: Subqueries (Weeks 9-10)
-- Prerequisite: original THEMEPARKDB schema and sample rows from Lab 2.
-- All statements are read-only. In MySQL Workbench, place the cursor inside
-- ONE statement and click Execute Current Statement (lightning icon).
-- The numbered SELECT statements match the worked problems in the PDF.

USE THEMEPARKDB;

-- Part A: a subquery that returns one value

-- 1. Find tickets priced above the overall average listed price.
SELECT TICKET_NO,
       TICKET_PRICE
FROM TICKET
WHERE TICKET_PRICE > (
    SELECT AVG(TICKET_PRICE)
    FROM TICKET
)
ORDER BY TICKET_PRICE DESC, TICKET_NO;

-- 2. Find the highest-priced ticket at park UK3452.
SELECT TICKET_NO,
       TICKET_TYPE,
       TICKET_PRICE
FROM TICKET
WHERE PARK_CODE = 'UK3452'
  AND TICKET_PRICE = (
    SELECT MAX(TICKET_PRICE)
    FROM TICKET
    WHERE PARK_CODE = 'UK3452'
)
ORDER BY TICKET_NO;

-- 3. Find employees with a recorded work rate above the overall average.
SELECT DISTINCT E.EMP_NUM,
       E.EMP_FNAME,
       E.EMP_LNAME
FROM EMPLOYEE AS E
JOIN HOURS AS H ON H.EMP_NUM = E.EMP_NUM
WHERE H.HOUR_RATE > (
    SELECT AVG(HOUR_RATE)
    FROM HOURS
)
ORDER BY E.EMP_NUM;

-- 4. Put the overall average beside selected ticket prices.
SELECT T.TICKET_NO,
       T.TICKET_PRICE,
       ROUND((
           SELECT AVG(TICKET_PRICE)
           FROM TICKET
       ), 2) AS ALL_TICKET_AVG,
       ROUND(T.TICKET_PRICE - (
           SELECT AVG(TICKET_PRICE)
           FROM TICKET
       ), 2) AS GAP_FROM_AVG
FROM TICKET AS T
WHERE T.TICKET_NO IN (11001, 13002, 67833)
ORDER BY T.TICKET_NO;

-- Part B: a subquery that returns several values

-- 5. Find parks whose Adult ticket costs at least 30.
SELECT PARK_CODE,
       PARK_NAME
FROM THEMEPARK
WHERE PARK_CODE IN (
    SELECT PARK_CODE
    FROM TICKET
    WHERE TICKET_TYPE = 'Adult'
      AND TICKET_PRICE >= 30
)
ORDER BY PARK_CODE;

-- 6. Find employees who worked on an attraction at park UK3452.
SELECT EMP_NUM,
       EMP_FNAME,
       EMP_LNAME
FROM EMPLOYEE
WHERE EMP_NUM IN (
    SELECT H.EMP_NUM
    FROM HOURS AS H
    JOIN ATTRACTION AS A ON A.ATTRACT_NO = H.ATTRACT_NO
    WHERE A.PARK_CODE = 'UK3452'
)
ORDER BY EMP_NUM;

-- 7. Find ticket records with no matching SALES_LINE row.
SELECT TICKET_NO,
       TICKET_TYPE,
       PARK_CODE
FROM TICKET
WHERE TICKET_NO NOT IN (
    SELECT TICKET_NO
    FROM SALES_LINE
)
ORDER BY TICKET_NO;

-- 8. Find tickets priced above every Child ticket.
SELECT TICKET_NO,
       TICKET_PRICE
FROM TICKET
WHERE TICKET_PRICE > ALL (
    SELECT TICKET_PRICE
    FROM TICKET
    WHERE TICKET_TYPE = 'Child'
)
ORDER BY TICKET_PRICE DESC, TICKET_NO;

-- Part C: a subquery used with a grouped result

-- 9. Keep parks whose average ticket price exceeds the overall average.
SELECT PARK_CODE,
       ROUND(AVG(TICKET_PRICE), 2) AS PARK_AVERAGE
FROM TICKET
GROUP BY PARK_CODE
HAVING AVG(TICKET_PRICE) > (
    SELECT AVG(TICKET_PRICE)
    FROM TICKET
)
ORDER BY PARK_CODE;

-- Part D: correlated subqueries

-- 10. Count sale-line rows for each selected ticket in the SELECT list.
SELECT T.TICKET_NO,
       T.TICKET_PRICE,
       (
           SELECT COUNT(*)
           FROM SALES_LINE AS SL
           WHERE SL.TICKET_NO = T.TICKET_NO
       ) AS SALE_LINE_ROWS
FROM TICKET AS T
WHERE T.TICKET_NO IN (11001, 13002, 88568)
ORDER BY T.TICKET_NO;

-- 11. Find each park's highest-priced ticket.
SELECT T.TICKET_NO,
       T.PARK_CODE,
       T.TICKET_PRICE
FROM TICKET AS T
WHERE T.TICKET_PRICE = (
    SELECT MAX(T2.TICKET_PRICE)
    FROM TICKET AS T2
    WHERE T2.PARK_CODE = T.PARK_CODE
)
ORDER BY T.PARK_CODE, T.TICKET_NO;

-- 12. Find sale lines with quantity above the average for that ticket.
SELECT SL.TRANSACTION_NO,
       SL.LINE_NO,
       SL.TICKET_NO,
       SL.LINE_QTY
FROM SALES_LINE AS SL
WHERE SL.TICKET_NO IN (13002, 88568)
  AND SL.LINE_QTY > (
    SELECT AVG(S2.LINE_QTY)
    FROM SALES_LINE AS S2
    WHERE S2.TICKET_NO = SL.TICKET_NO
)
ORDER BY SL.TICKET_NO, SL.TRANSACTION_NO, SL.LINE_NO;

-- 13. Find parks for which at least one sale row exists.
SELECT P.PARK_CODE,
       P.PARK_NAME
FROM THEMEPARK AS P
WHERE EXISTS (
    SELECT 1
    FROM SALES AS S
    WHERE S.PARK_CODE = P.PARK_CODE
)
ORDER BY P.PARK_CODE;

-- 14. Find parks for which no sale row exists.
SELECT P.PARK_CODE,
       P.PARK_NAME
FROM THEMEPARK AS P
WHERE NOT EXISTS (
    SELECT 1
    FROM SALES AS S
    WHERE S.PARK_CODE = P.PARK_CODE
)
ORDER BY P.PARK_CODE;

-- 15. Find employees with no recorded HOURS row.
SELECT E.EMP_NUM,
       E.EMP_FNAME,
       E.EMP_LNAME
FROM EMPLOYEE AS E
WHERE NOT EXISTS (
    SELECT 1
    FROM HOURS AS H
    WHERE H.EMP_NUM = E.EMP_NUM
)
ORDER BY E.EMP_NUM;
