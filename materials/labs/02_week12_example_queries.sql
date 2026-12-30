-- ICT200 Week 12: examples for the existing final-report query categories.
-- These teaching answers use ICT200_W12_PRACTICE. Groups must design useful
-- queries for their own real organization; do not submit this class case.
USE ICT200_W12_PRACTICE;

-- Q01. Item 4c: list the available parks.
SELECT PARK_CODE,
       PARK_NAME
FROM THEMEPARK
ORDER BY PARK_CODE;

-- Q02. Item 4c: inspect the stored lines of sale 12785.
SELECT LINE_NO,
       LINE_QTY,
       LINE_PRICE
FROM SALES_LINE
WHERE TRANSACTION_NO = 12785
ORDER BY LINE_NO;

-- Q03. Item 4d: related tables without an explicit JOIN clause.
SELECT S.TRANSACTION_NO,
       P.PARK_NAME,
       S.SALE_DATE
FROM SALES AS S,
     THEMEPARK AS P
WHERE S.PARK_CODE = P.PARK_CODE
ORDER BY S.TRANSACTION_NO;

-- Q04. Item 4e: join sale headers to park names in ascending name order.
SELECT P.PARK_NAME,
       S.TRANSACTION_NO
FROM THEMEPARK AS P
JOIN SALES AS S
    ON P.PARK_CODE = S.PARK_CODE
ORDER BY P.PARK_NAME ASC,
         S.TRANSACTION_NO ASC;

-- Q05. Item 4e: join sale lines to ticket descriptions in ascending order.
SELECT SL.TRANSACTION_NO,
       SL.LINE_NO,
       T.TICKET_TYPE,
       SL.LINE_QTY
FROM SALES_LINE AS SL
JOIN TICKET AS T
    ON SL.TICKET_NO = T.TICKET_NO
ORDER BY SL.TRANSACTION_NO ASC,
         SL.LINE_NO ASC;

-- Q06. Item 4f: find stored line totals greater than 50.
SELECT TRANSACTION_NO,
       LINE_NO,
       LINE_PRICE
FROM SALES_LINE
WHERE LINE_PRICE > 50
ORDER BY TRANSACTION_NO,
         LINE_NO;

-- Q07. Item 4g: use IN and descending ticket-number order.
SELECT TICKET_NO,
       TICKET_TYPE
FROM TICKET
WHERE TICKET_TYPE IN ('Adult', 'Senior')
ORDER BY TICKET_NO DESC;

-- Q08. Item 4g: find park names ending in Land in descending order.
SELECT PARK_CODE,
       PARK_NAME
FROM THEMEPARK
WHERE PARK_NAME LIKE '%Land'
ORDER BY PARK_NAME DESC;

-- Q09. Item 4h: total the recorded sale-line amounts for each park.
SELECT P.PARK_CODE,
       P.PARK_NAME,
       SUM(SL.LINE_PRICE) AS RECORDED_TOTAL
FROM THEMEPARK AS P
JOIN SALES AS S
    ON P.PARK_CODE = S.PARK_CODE
JOIN SALES_LINE AS SL
    ON S.TRANSACTION_NO = SL.TRANSACTION_NO
GROUP BY P.PARK_CODE,
         P.PARK_NAME
ORDER BY P.PARK_CODE;

-- Q10. Item 4h: count recorded sale-line rows for each ticket.
SELECT T.TICKET_NO,
       T.TICKET_TYPE,
       COUNT(SL.TICKET_NO) AS LINE_ROWS
FROM TICKET AS T
LEFT JOIN SALES_LINE AS SL
    ON T.TICKET_NO = SL.TICKET_NO
GROUP BY T.TICKET_NO,
         T.TICKET_TYPE
ORDER BY T.TICKET_NO;

-- Q11. Item 4i: retain tickets with at least three units recorded.
SELECT T.TICKET_NO,
       T.TICKET_TYPE,
       SUM(SL.LINE_QTY) AS UNITS
FROM TICKET AS T
JOIN SALES_LINE AS SL
    ON T.TICKET_NO = SL.TICKET_NO
GROUP BY T.TICKET_NO,
         T.TICKET_TYPE
HAVING SUM(SL.LINE_QTY) >= 3
ORDER BY T.TICKET_NO;

-- Q12. Item 4i: retain sale totals greater than 200.
SELECT S.TRANSACTION_NO,
       COUNT(*) AS LINE_ROWS,
       SUM(SL.LINE_PRICE) AS SALE_TOTAL
FROM SALES AS S
JOIN SALES_LINE AS SL
    ON S.TRANSACTION_NO = SL.TRANSACTION_NO
GROUP BY S.TRANSACTION_NO
HAVING SUM(SL.LINE_PRICE) > 200
ORDER BY S.TRANSACTION_NO;

-- Q13. Item 4j: compare each stored line total with the overall average.
SELECT TRANSACTION_NO,
       LINE_NO,
       LINE_PRICE
FROM SALES_LINE
WHERE LINE_PRICE > (
    SELECT AVG(LINE_PRICE)
    FROM SALES_LINE
)
ORDER BY TRANSACTION_NO,
         LINE_NO;
