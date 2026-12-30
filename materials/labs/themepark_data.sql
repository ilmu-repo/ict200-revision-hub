-- ICT200 Theme Park seed data
-- Prerequisite: run themepark_schema.sql successfully first.

USE THEMEPARKDB;

START TRANSACTION;

INSERT INTO THEMEPARK (PARK_CODE, PARK_NAME, PARK_CITY, PARK_COUNTRY) VALUES
    ('FR1001', 'FairyLand', 'PARIS', 'FR'),
    ('NL1202', 'Efling', 'NOORD', 'NL'),
    ('SP4533', 'AdventurePort', 'BARCELONA', 'SP'),
    ('SW2323', 'Labyrinthe', 'LAUSANNE', 'SW'),
    ('UK2622', 'MiniLand', 'WINDSOR', 'UK'),
    ('UK3452', 'PleasureLand', 'STOKE', 'UK'),
    ('ZA1342', 'GoldTown', 'JOHANNESBURG', 'ZA');

INSERT INTO EMPLOYEE
    (EMP_NUM, EMP_TITLE, EMP_LNAME, EMP_FNAME, EMP_DOB, EMP_HIRE_DATE,
     EMP_AREA_CODE, EMP_PHONE, PARK_CODE) VALUES
    (100, 'Ms',  'Calderdale', 'Emma',    '1972-06-15', '1992-03-15', '0181', '324-9134', 'FR1001'),
    (101, 'Ms',  'Ricardo',    'Marshel', '1978-03-19', '1996-04-25', '0181', '324-4472', 'UK3452'),
    (102, 'Mr',  'Arshad',     'Arif',    '1969-11-14', '1990-12-20', '7253', '675-8993', 'FR1001'),
    (103, 'Ms',  'Roberts',    'Anne',    '1974-10-16', '1994-08-16', '0181', '898-3456', 'UK3452'),
    (104, 'Mr',  'Denver',     'Enrica',  '1980-11-08', '2001-10-20', '7253', '504-4434', 'ZA1342'),
    (105, 'Ms',  'Namowa',     'Mirrelle','1990-03-14', '2006-11-08', '0181', '890-3243', 'FR1001'),
    (106, 'Mrs', 'Smith',      'Gemma',   '1968-02-12', '1989-01-05', '0181', '324-7845', 'ZA1342');

INSERT INTO TICKET (TICKET_NO, TICKET_PRICE, TICKET_TYPE, PARK_CODE) VALUES
    (11001, 24.99, 'Adult',  'SP4533'),
    (11002, 14.99, 'Child',  'SP4533'),
    (11003, 10.99, 'Senior', 'SP4533'),
    (13001, 18.99, 'Child',  'FR1001'),
    (13002, 34.99, 'Adult',  'FR1001'),
    (13003, 20.99, 'Senior', 'FR1001'),
    (67832, 18.56, 'Child',  'ZA1342'),
    (67833, 28.67, 'Adult',  'ZA1342'),
    (67855, 12.12, 'Senior', 'ZA1342'),
    (88567, 22.50, 'Child',  'UK3452'),
    (88568, 42.10, 'Adult',  'UK3452'),
    (89720, 10.99, 'Senior', 'UK3452');

INSERT INTO ATTRACTION
    (ATTRACT_NO, ATTRACT_NAME, ATTRACT_AGE, ATTRACT_CAPACITY, PARK_CODE) VALUES
    (10034, 'ThunderCoaster', 11,  34, 'FR1001'),
    (10056, 'SpinningTeacups', 4,  62, 'FR1001'),
    (10067, 'FlightToStars',   11,  24, 'FR1001'),
    (10078, 'Ant-Trap',        23,  30, 'FR1001'),
    (10098, 'Carnival',         3, 120, 'FR1001'),
    (20056, '3D-Lego_Show',     3, 200, 'UK3452'),
    (30011, 'BlackHole2',      12,  34, 'UK3452'),
    (30012, 'Pirates',         10,  42, 'UK3452'),
    (30044, 'UnderSeaWord',     4,  80, 'UK3452'),
    (98764, 'GoldRush',         5,  80, 'ZA1342'),
    (10082, NULL,              10,  40, 'ZA1342');

INSERT INTO HOURS
    (EMP_NUM, ATTRACT_NO, HOURS_PER_ATTRACT, HOUR_RATE, DATE_WORKED) VALUES
    (100, 10034, 6, 6.50, '2007-05-18'),
    (100, 10034, 6, 6.50, '2007-05-20'),
    (101, 10034, 6, 6.50, '2007-05-18'),
    (102, 30012, 3, 5.99, '2007-05-23'),
    (102, 30044, 6, 5.99, '2007-05-21'),
    (102, 30044, 3, 5.99, '2007-05-22'),
    (104, 30011, 6, 7.20, '2007-05-21'),
    (104, 30012, 6, 7.20, '2007-05-22'),
    (105, 10078, 3, 8.50, '2007-05-18'),
    (105, 10098, 3, 8.50, '2007-05-18'),
    (105, 10098, 6, 8.50, '2007-05-19');

INSERT INTO SALES (TRANSACTION_NO, PARK_CODE, SALE_DATE) VALUES
    (12781, 'FR1001', '2007-05-18'),
    (12782, 'FR1001', '2007-05-18'),
    (12783, 'FR1001', '2007-05-18'),
    (12784, 'FR1001', '2007-05-18'),
    (12785, 'FR1001', '2007-05-18'),
    (12786, 'FR1001', '2007-05-18'),
    (34534, 'UK3452', '2007-05-18'),
    (34535, 'UK3452', '2007-05-18'),
    (34536, 'UK3452', '2007-05-18'),
    (34537, 'UK3452', '2007-05-18'),
    (34538, 'UK3452', '2007-05-18'),
    (34539, 'UK3452', '2007-05-18'),
    (34540, 'UK3452', '2007-05-18'),
    (34541, 'UK3452', '2007-05-18'),
    (67589, 'ZA1342', '2007-05-18'),
    (67590, 'ZA1342', '2007-05-18'),
    (67591, 'ZA1342', '2007-05-18'),
    (67592, 'ZA1342', '2007-05-18'),
    (67593, 'ZA1342', '2007-05-18');

INSERT INTO SALES_LINE
    (TRANSACTION_NO, LINE_NO, TICKET_NO, LINE_QTY, LINE_PRICE) VALUES
    (12781, 1, 13002, 2,  69.98),
    (12781, 2, 13001, 1,  14.99),
    (12782, 1, 13002, 2,  69.98),
    (12783, 1, 13003, 2,  41.98),
    (12784, 2, 13001, 1,  14.99),
    (12785, 1, 13001, 1,  14.99),
    (12785, 2, 13002, 1,  34.99),
    (12785, 3, 13002, 4, 139.96),
    (34534, 1, 88568, 4, 168.40),
    (34534, 2, 88567, 1,  22.50),
    (34534, 3, 89720, 2,  21.98),
    (34535, 1, 88568, 2,  84.20),
    (34536, 1, 89720, 2,  21.98),
    (34537, 1, 88568, 2,  84.20),
    (34537, 2, 88567, 1,  22.50),
    (34538, 1, 89720, 2,  21.98),
    (34539, 1, 89720, 2,  21.98),
    (34539, 2, 88568, 2,  84.20),
    (34540, 1, 88568, 4, 168.40),
    (34540, 2, 88567, 1,  22.50),
    (34540, 3, 89720, 2,  21.98),
    (34541, 1, 88568, 2,  84.20),
    (67589, 1, 67833, 2,  57.34),
    (67589, 2, 67832, 2,  37.12),
    (67590, 1, 67833, 2,  57.34),
    (67590, 2, 67832, 2,  37.12),
    (67591, 1, 67832, 1,  18.56),
    (67591, 2, 67855, 1,  12.12),
    (67592, 1, 67833, 4, 114.68),
    (67593, 1, 67833, 2,  57.34),
    (67593, 2, 67832, 2,  37.12);

COMMIT;

-- Expected row counts after a successful load.
SELECT 'THEMEPARK' AS TABLE_NAME, COUNT(*) AS ROW_COUNT FROM THEMEPARK
UNION ALL SELECT 'EMPLOYEE', COUNT(*) FROM EMPLOYEE
UNION ALL SELECT 'TICKET', COUNT(*) FROM TICKET
UNION ALL SELECT 'ATTRACTION', COUNT(*) FROM ATTRACTION
UNION ALL SELECT 'HOURS', COUNT(*) FROM HOURS
UNION ALL SELECT 'SALES', COUNT(*) FROM SALES
UNION ALL SELECT 'SALES_LINE', COUNT(*) FROM SALES_LINE;

