-- ICT200 final-report item 4a: two separate DDL statements.
-- Run D01 first. If it reports that the schema already exists, STOP.
-- D02 is only for the NEW, EMPTY demo schema created successfully by D01.
-- Never replace its name with THEMEPARKDB, the practice schema, or a project.

-- D01. Create a new, empty disposable demonstration schema.
CREATE DATABASE ICT200_W12_EMPTY_DEMO;

-- D02. Remove only that new, empty demonstration schema.
DROP DATABASE ICT200_W12_EMPTY_DEMO;
