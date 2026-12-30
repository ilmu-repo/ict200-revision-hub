-- ICT200 Week 12: build the Week 11 normalized teaching example.
-- Run once, one statement at a time, in MySQL Workbench 8.0.
-- This is a four-table teaching subset, not the full THEMEPARKDB.
-- If the practice schema already exists, stop and ask the lecturer.
-- The class database and the group's real-organization project are separate.

-- S01. Create the separate practice schema.
CREATE DATABASE ICT200_W12_PRACTICE
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

-- S02. Select the practice schema.
USE ICT200_W12_PRACTICE;

-- S03. Create a parent table for parks.
CREATE TABLE THEMEPARK (
    PARK_CODE VARCHAR(10) NOT NULL,
    PARK_NAME VARCHAR(35) NOT NULL,
    CONSTRAINT PK_THEMEPARK
        PRIMARY KEY (PARK_CODE)
) ENGINE = InnoDB;

-- S04. Create a parent table for ticket descriptions.
CREATE TABLE TICKET (
    TICKET_NO INT NOT NULL,
    TICKET_TYPE VARCHAR(10) NOT NULL,
    CONSTRAINT PK_TICKET
        PRIMARY KEY (TICKET_NO)
) ENGINE = InnoDB;

-- S05. A sale belongs to one existing park.
CREATE TABLE SALES (
    TRANSACTION_NO INT NOT NULL,
    SALE_DATE DATE NOT NULL,
    PARK_CODE VARCHAR(10) NOT NULL,
    CONSTRAINT PK_SALES
        PRIMARY KEY (TRANSACTION_NO),
    CONSTRAINT FK1_SALES_THEMEPARK
        FOREIGN KEY (PARK_CODE)
        REFERENCES THEMEPARK (PARK_CODE)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE = InnoDB;

-- S06. Each sale line belongs to one sale and refers to one ticket.
CREATE TABLE SALES_LINE (
    TRANSACTION_NO INT NOT NULL,
    LINE_NO SMALLINT UNSIGNED NOT NULL,
    TICKET_NO INT NOT NULL,
    LINE_QTY SMALLINT UNSIGNED NOT NULL,
    LINE_PRICE DECIMAL(9,2) NOT NULL,
    CONSTRAINT PK_SALES_LINE
        PRIMARY KEY (TRANSACTION_NO, LINE_NO),
    CONSTRAINT FK1_SALES_LINE_SALES
        FOREIGN KEY (TRANSACTION_NO)
        REFERENCES SALES (TRANSACTION_NO)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT FK2_SALES_LINE_TICKET
        FOREIGN KEY (TICKET_NO)
        REFERENCES TICKET (TICKET_NO)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE = InnoDB;

-- S07. Confirm the four table names.
SHOW TABLES;

-- S08. Begin one transaction for the sample records.
START TRANSACTION;

-- S09. Insert the two parent park records first.
INSERT INTO THEMEPARK
    (PARK_CODE, PARK_NAME)
VALUES
    ('FR1001', 'FairyLand'),
    ('UK3452', 'PleasureLand');

-- S10. Insert the five parent ticket records.
INSERT INTO TICKET
    (TICKET_NO, TICKET_TYPE)
VALUES
    (13001, 'Child'),
    (13002, 'Adult'),
    (88567, 'Child'),
    (88568, 'Adult'),
    (89720, 'Senior');

-- S11. Insert the sale headers before their lines.
INSERT INTO SALES
    (TRANSACTION_NO, SALE_DATE, PARK_CODE)
VALUES
    (12785, '2007-05-18', 'FR1001'),
    (34534, '2007-05-18', 'UK3452');

-- S12. Insert the six stored sale lines.
-- LINE_PRICE is the recorded line total, not a unit ticket price.
INSERT INTO SALES_LINE
    (TRANSACTION_NO, LINE_NO, TICKET_NO, LINE_QTY, LINE_PRICE)
VALUES
    (12785, 1, 13001, 1, 14.99),
    (12785, 2, 13002, 1, 34.99),
    (12785, 3, 13002, 4, 139.96),
    (34534, 1, 88568, 4, 168.40),
    (34534, 2, 88567, 1, 22.50),
    (34534, 3, 89720, 2, 21.98);

-- S13. Keep this verified practice dataset for the remaining activities.
COMMIT;

-- S14. Compare the four row counts with the guide.
SELECT
    (
        SELECT COUNT(*)
        FROM THEMEPARK
    ) AS PARKS,
    (
        SELECT COUNT(*)
        FROM TICKET
    ) AS TICKETS,
    (
        SELECT COUNT(*)
        FROM SALES
    ) AS SALES,
    (
        SELECT COUNT(*)
        FROM SALES_LINE
    ) AS SALE_LINES;

-- S15. Inspect the composite primary key and ticket reference column.
DESCRIBE SALES_LINE;
