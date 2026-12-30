-- ICT200 Week 12: deliberately rejected records and reversible practice.
-- Run ONE statement at a time and read the guide.
-- T02, T03 and T04 MUST produce the stated errors; do not disable constraints.
-- Run T05 through T09 in the SAME Workbench connection.

-- T01. Select only the separate practice database.
USE ICT200_W12_PRACTICE;

-- T02. Expected error 1062: the composite primary key already exists.
INSERT INTO SALES_LINE
    (TRANSACTION_NO, LINE_NO, TICKET_NO, LINE_QTY, LINE_PRICE)
VALUES
    (12785, 1, 13001, 1, 14.99);

-- T03. Expected error 1452: ticket 99999 does not exist.
INSERT INTO SALES_LINE
    (TRANSACTION_NO, LINE_NO, TICKET_NO, LINE_QTY, LINE_PRICE)
VALUES
    (12785, 4, 99999, 1, 10.00);

-- T04. Expected error 1451: an existing sale line refers to this ticket.
DELETE FROM TICKET
WHERE TICKET_NO = 88568;

-- T05. Begin the reversible insert demonstration.
START TRANSACTION;

-- T06. Add one temporary valid header, with no lines yet.
INSERT INTO SALES
    (TRANSACTION_NO, SALE_DATE, PARK_CODE)
VALUES
    (49999, '2007-05-19', 'FR1001');

-- T07. The temporary header is visible inside the current transaction.
SELECT COUNT(*) AS PRACTICE_HEADERS
FROM SALES
WHERE TRANSACTION_NO = 49999;

-- T08. Undo that INSERT now, in the same connection.
ROLLBACK;

-- T09. The temporary header is no longer present.
SELECT COUNT(*) AS PRACTICE_HEADERS
FROM SALES
WHERE TRANSACTION_NO = 49999;
