globalThis.ICT200_OBJECTIVES = {
  "dec2018": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "A"
      ],
      "reason": "A database system combines people, procedures, software, hardware and data to manage stored facts.",
      "prompt": "____ refers to an organization of components that defines and regulates the collection, storage, management and use of data within a database environment.",
      "options": [
        "database system",
        "database management system",
        "database design",
        "data dictionary"
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "A workgroup database serves a small group, such as one department.",
      "prompt": "Which database supports a relatively small number of users or a specific department within an organization?",
      "options": [
        "Transactional",
        "Workgroup",
        "Enterprise",
        "Data warehouse"
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "We classify databases by location, number of users or use. The design tool is outside those categories.",
      "prompt": "Database type can be classified according to the categories below EXCEPT:",
      "options": [
        "the database site location",
        "the number of users",
        "database design tool",
        "the expected types and extent of use"
      ]
    },
    {
      "number": 4,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "A model helps users understand a complex real-world situation by showing its main features.",
      "prompt": "The main function of ____ is to assist the users to understand the complexities of the real-world environment.",
      "options": [
        "constraint",
        "model",
        "entity",
        "cardinalities"
      ]
    },
    {
      "number": 5,
      "page": 2,
      "correct": [
        "A"
      ],
      "reason": "A column represents one attribute. Its values share the same data type.",
      "prompt": "Each column in a relation represents ____ and must have the same data ____.",
      "options": [
        "attribute, type",
        "connectivity, keys",
        "entity, keywords",
        "keyword, values"
      ]
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "The conceptual model shows the whole organisation’s view of its data.",
      "prompt": "This model will represent a global view of the database as viewed by the entire organization.",
      "options": [
        "external model",
        "conceptual model",
        "internal model",
        "physical model"
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "STU_ID determines STU_NAME, STU_ADDRESS and STU_PHONE. Read the arrow from left to right.",
      "prompt": "STU_ID → STU_NAME, STU_ADDREES, STU_PHONE\nBased on the above statement, which of the following is TRUE?",
      "options": [
        "STU_NAME determines the STU_ADDRESS and STU_PHONE",
        "STU_ID is depends on STU_NAME, STU_ADDRESS and STU_PHONE",
        "STU_ID determines the STU_NAME, STU_ADDRESS and STU_PHONE",
        "STU_ADDRESS is the determinant"
      ]
    },
    {
      "number": 8,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "A secondary key helps find records. Several rows can share the same value.",
      "prompt": "____ key is defined as a key that is used strictly for data retrieval purposes.",
      "options": [
        "lookup",
        "foreign",
        "secondary",
        "candidate"
      ]
    },
    {
      "number": 9,
      "page": 3,
      "correct": [
        "A"
      ],
      "reason": "Referential integrity requires an FK to match a parent key or be null if the link is optional.",
      "prompt": "____ is a condition by which a dependent table’s foreign key must have either a null entry or a matching entry in the related table.",
      "options": [
        "Referential",
        "Linking",
        "Specific",
        "Primary"
      ]
    },
    {
      "number": 10,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "A candidate key is a minimal superkey. Removing any field would lose uniqueness.",
      "prompt": "A/an ____ can be described as a superkey without unnecessary attributes.",
      "options": [
        "composite key",
        "candidate key",
        "secondary key",
        "foreign key"
      ]
    },
    {
      "number": 11,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "Chen notation uses a dashed oval for a derived attribute.",
      "prompt": "In data modeling, a derived attribute is indicated in the Chen model by using ____.",
      "options": [
        "single line",
        "circle",
        "dashed line",
        "double line"
      ]
    },
    {
      "number": 12,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "CLASS includes CRS_CODE in its composite PK. This makes the relationship strong (identifying).",
      "reading": "Given the following relational schema:\nCOURSE (CRS_CODE, DEPT_CODE, CRS_DESCRIPTION, CRS_CREDIT). CRS_CODE is underlined.\nCLASS (CRS_CODE, CLASS_SECTION, CLASS_TIME, ROOM_CODE, PROF_NUM). CRS_CODE and CLASS_SECTION are underlined.\nBased on the above relational schema, a ____ relationship exists between COURSE and CLASS.\nA. strong\nB. composite\nC. weak\nD. non-identifying"
    },
    {
      "number": 13,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "The conditions establish 1NF. The table may still have partial dependencies.",
      "prompt": "A table that has all key attributes defined has no repeating groups, and all its attributes are dependent on the primary key, is said to be in ____.",
      "options": [
        "1NF",
        "2NF",
        "3NF",
        "BCNF"
      ]
    },
    {
      "number": 14,
      "page": 4,
      "correct": [
        "D"
      ],
      "reason": "A partial dependency needs only part of a composite key.",
      "prompt": "Dependencies based on only a part of a composite primary key are called ____ dependencies.",
      "options": [
        "incomplete",
        "primary",
        "composite",
        "partial"
      ]
    },
    {
      "number": 15,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "The >= operator includes 10 Nov 2018. Assume the field INV_SDATE and date format are valid.",
      "prompt": "Choose the CORRECT query that will list all the rows in which the inventory stock dates available on or after November 10, 2018.",
      "options": [
        "SELECT INV_DESC, INV_Q, INV_MIN, INVPRICE, INV_INDATE\nFROM INVENTORY\nWHERE INV_SDATE >= '10-NOV-2018'",
        "SELECT INV_DESC, INV_Q, INV_MIN, INVPRICE, INV_INDATE\nFROM INVENTORY\nWHERE INV_SDATE >= $10-NOV-2018$",
        "SELECT INV_DESC, INV_Q, INV_MIN, INVPRICE, INV_INDATE\nFROM INVENTORY\nWHERE INV_SDATE <= '10-NOV-2018'",
        "SELECT INV_DESC, INV_Q, INV_MIN, INVPRICE, INV_INDATE\nFROM INVENTORY\nWHERE INV_SDATE <> '10-NOV-2018'"
      ],
      "sql": true
    },
    {
      "number": 16,
      "page": 5,
      "correct": [
        "A"
      ],
      "reason": "ALTER TABLE changes the structure of a table.",
      "prompt": "____ command is used to make any changes in the table structure.",
      "options": [
        "ALTER",
        "MODIFY",
        "ADD",
        "UPDATE"
      ]
    },
    {
      "number": 17,
      "page": 5,
      "correct": [
        "D"
      ],
      "reason": "DELETE FROM removes the row that matches the WHERE condition.",
      "prompt": "Which SQL command is used to delete a row from the PRODUCT table?",
      "options": [
        "ELIMINATE FROM PRODUCT WHERE PRODUCTNO = [value]",
        "ERASE FROM PRODUCT WHERE PRODUCTNO = [value]",
        "DROP FROM PRODUCT WHERE PRODUCTNO = [value]",
        "DELETE FROM PRODUCT WHERE PRODUCTNO = [value]"
      ],
      "sql": true
    },
    {
      "number": 18,
      "page": 5,
      "correct": [
        "D"
      ],
      "reason": "Top-down design starts with data sets and then identifies the fields in each set.",
      "prompt": "____ design begins by identifying the data sets and then identifying the data elements for each of those sets.",
      "options": [
        "Centralized",
        "Decentralized",
        "Bottom-up",
        "Top-down"
      ]
    },
    {
      "number": 19,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "III, I, IV, II. Analyse the situation, define problems and constraints, set objectives, then set scope and boundaries.",
      "prompt": "The following are the overall purpose of the database initial study. Arrange the actions in the correct order.\nI. Define the problem and constraint\nII. Define the scope and boundaries\nIII. Analyze the company situation\nIV. Define objectives",
      "options": [
        "III → II → I → IV",
        "III → I → IV → II",
        "IV → III → II → I",
        "III → IV → I → II"
      ]
    },
    {
      "number": 20,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "Conceptual design comes before DBMS selection, logical design and physical design.",
      "prompt": "The first stage in the database design process is ____.",
      "options": [
        "creating the logical design",
        "creating the conceptual design",
        "creating the physical design",
        "selecting the DBMS software"
      ]
    }
  ],
  "dec2019": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "A DBMS is a set of programs that manages database structure and controls access to stored data.",
      "prompt": "It is a collection of programs that manages the database structure and controls access to the data stored in the database. This statement refers to ____.",
      "options": [
        "data management",
        "database management system",
        "metadata",
        "bedrock of knowledge"
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "D"
      ],
      "reason": "A workgroup serves a small group. More than 50 users across departments describes an enterprise database.",
      "prompt": "The following statements are true about the type of database EXCEPT",
      "options": [
        "Single user database: supports only one user at a time.",
        "Operational database: support day-to-day operation of a company.",
        "Analytical database: store data to generate strategic decision making",
        "Workgroup database: support many users (more than 50) across many departments."
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "Database design determines how the database will store and manage users’ data.",
      "prompt": "\"The activities that focus on the design of the database structure that will be used to store and manage end-user data. \" This statement refers to ____.",
      "options": [
        "database system",
        "database design",
        "data anomaly",
        "data inconsistency"
      ]
    },
    {
      "number": 4,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "Better access helps users produce higher quality information. C says the quality falls.",
      "prompt": "Listed below are the importance of Database Management Systems (DBMSs) EXCEPT",
      "options": [
        "DBMS helps create an environment for end users to have better access to more and better managed data.",
        "DBMS contains a query language that makes it possible to produce ad hoc queries.",
        "Improved data access makes it possible to generate lower quality information.",
        "DBMS provides a framework for better enforcement of data privacy and security policies."
      ]
    },
    {
      "number": 5,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "A data model gives a simpler picture of real-world data and its structure.",
      "prompt": "____ is a relatively simple representation, usually graphical, of more complex real-world data structures.",
      "options": [
        "internal model",
        "external model",
        "data model",
        "relational model"
      ]
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "The network model allows a child to have several parents and supports M:N relationships.",
      "prompt": "Which of the following is TRUE about Network data model?",
      "options": [
        "Conceptual simplicity is equal to the hierarchy model.",
        "It handles more relationship types such as M:N and multiparent.",
        "Data access is least flexible than hierarchical and file system models.",
        "Semantic content is added."
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "An index keeps keys in order so the DBMS can locate rows.",
      "prompt": "____ is an orderly arrangement used to logically access rows in a table.",
      "options": [
        "superkey",
        "relationship",
        "index",
        "primary rule"
      ]
    },
    {
      "number": 8,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "Every PRO_CODE is unique and none is null. PRODUCT meets the entity integrity rule.",
      "prompt": "The PRODUCT table's primary key is PRO_CODE. The PRODUCT primary key column has no null entries, and all entries are unique. This is an example of ____.",
      "options": [
        "referential integrity",
        "entity integrity",
        "relational model",
        "null value"
      ]
    },
    {
      "number": 9,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "Functional dependence means one or more attributes determine the value of another.",
      "prompt": "“The value of one or more attribute determines the value of one or more other attributes”\nThis statement refers to ____.",
      "options": [
        "determinant",
        "dependent",
        "functional dependence",
        "composite key"
      ]
    },
    {
      "number": 10,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "Students may take several classes. Each class may have several students. This is M:N.",
      "prompt": "\"Each STUDENT(s) may register one or more CLASS(s), and each CLASS may have one or more STUDENTs\" The above statements show a relationship of ____.",
      "options": [
        "one-to-one",
        "one-to-many",
        "many-to-many",
        "many-to-one"
      ]
    },
    {
      "number": 11,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "PATIENT is the entity. Patient name is an attribute.",
      "prompt": "In a patient registration system, patient is a/an ____ and patient name is a/an ____.",
      "options": [
        "entity, entity",
        "entity, attribute",
        "entity, relationship",
        "attribute, data"
      ]
    },
    {
      "number": 12,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "A department that only does research can offer zero courses.",
      "prompt": "If Nur college has some departments that are classified as “research only” and do not offer courses, the COURSE entity of the college database would be ____ the DEPARTMENT entity.",
      "options": [
        "mandatory for",
        "optional to",
        "independent of",
        "existence-dependent on"
      ]
    },
    {
      "number": 13,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "The parent key is outside the child’s primary key, so the relationship is non-identifying.",
      "prompt": "\"Primary key of the related entity does not contain a primary key component of the parent entity\" The above statement refers to a ____.",
      "options": [
        "strong relationship",
        "weak relationship",
        "weak entity",
        "composite entity"
      ]
    },
    {
      "number": 14,
      "page": 5,
      "correct": [
        "C"
      ],
      "reason": "In iii and iv, a bridge represents an M:N relationship and stores both parent keys as FKs.",
      "prompt": "Which of the following are TRUE statements about bridge entity? i) Does not require the use of an additional entity in implementing the M:N relationship, particularly in the relational model. ii) Is a valid construct at the conceptual level and therefore, is found frequently during the ER modelling process. iii) Is used to represent an M:N relationship between two or more entities. iv) Is composed of the foreign key attributes of each parent entity.",
      "options": [
        "i and ii",
        "i and iii",
        "iii and iv",
        "ii and iii"
      ]
    },
    {
      "number": 15,
      "page": 5,
      "correct": [
        "C"
      ],
      "reason": "With one course per student, Course_No in STUDENT links the student to COURSE.",
      "reading": "Which of the following is the best solution for the problem shown below?\nSTUDENT (Stu_No, Stu_Name, Course_No, Course_Name). Stu_No is underlined.\nA. STUDENT (Stu_No, Stu_Name, Course_No, Course_Name) and COURSE (Course_No, Course_Name).\nB. STUDENT (Stu_No, Course_No, Course_Name).\nC. STUDENT (Stu_No, Stu_Name, Course_No*) and COURSE (Course_No, Course_Name).\nD. STUDENT (Stu_No, Stu_Name) and COURSE (Course_No, Course_Name).\nIn the options, Stu_No in STUDENT and Course_No in COURSE are underlined where shown."
    },
    {
      "number": 16,
      "page": 5,
      "correct": [
        "B",
        "C"
      ],
      "reason": "B → D is partial. D → E gives a transitive dependency from (A, B). Both prevent 3NF.",
      "prompt": "For a relation R with schema R (A, B, C, D, E), let us assumed that A and B is the composite key and, R consists of the set of functional dependencies:\nAB → C, B → D, D → E\nWhich of the following would violate the 3NF rule?",
      "options": [
        "AB → C",
        "B → D",
        "D → E",
        "None of the above"
      ]
    },
    {
      "number": 17,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "An atomic attribute holds one value that the application treats as a single unit.",
      "prompt": "What does Atomic attribute mean?",
      "options": [
        "One type of attribute used in DBMS.",
        "An attribute that cannot be further subdivided.",
        "An attribute that can be divided into meaningful subparts.",
        "Data stored at its highest lower level of granularity."
      ]
    },
    {
      "number": 18,
      "page": 6,
      "correct": [
        "C"
      ],
      "reason": "The team sets the database objectives during the initial study.",
      "prompt": "Which of the following DBLC phases help user to define objectives of proposed database system?",
      "options": [
        "Database design",
        "Testing and evaluation",
        "Database initial study",
        "Maintenance and evolution"
      ]
    },
    {
      "number": 19,
      "page": 6,
      "correct": [
        "B"
      ],
      "reason": "Map strong entities first. Their keys are needed to map the other entities and relationships.",
      "prompt": "Which of the following is the first activity in mapping the conceptual model to the relational model?",
      "options": [
        "Map weak entities",
        "Map strong entities",
        "Map supertype/subtype relationship",
        "Map binary relationship"
      ]
    },
    {
      "number": 20,
      "page": 6,
      "correct": [
        "C"
      ],
      "reason": "The team defines problems and constraints during the initial study, before database design.",
      "prompt": "Which of the following operations or activities is NOT in the database design phase?",
      "options": [
        "Create conceptual design",
        "Create logical design",
        "Define problems and constraints",
        "Select DBMS software"
      ]
    }
  ],
  "feb2023": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "A field stores one item of data with a specific meaning, such as a telephone number.",
      "prompt": "Which of the following statement is TRUE about the term field?",
      "options": [
        "Raw facts from which the required information is derived. Data have little meaning unless they are grouped in a logical manner.",
        "It may define a telephone number, a date, or other specific characteristics that the end user wants to keep track of.",
        "A logically connected set of one or more fields that describes a person, place, event, or thing.",
        "A collection of related records that contain information of interest to the end user."
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "Information reveals the meaning of data. Option C incorrectly says that data itself does this.",
      "prompt": "Which of the following is a FALSE statement?",
      "options": [
        "Data constitute the building blocks of information.",
        "Information is produced by processing data.",
        "Data is used to reveal the meaning of data.",
        "Good, relevant, and timely information is the key to good decision-making."
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [
        "A"
      ],
      "reason": "Sharing gives users better access to managed data. B describes data integration.",
      "prompt": "Which of the following statement is referring to the advantage of DBMS in improving data sharing?",
      "options": [
        "DBMS helps create an environment in which end users have better access to more and better-managed data.",
        "DBMS allows wider access to well-managed data and promotes an integrated view of the organization's operations and a clearer view of the big picture.",
        "DBMS makes it possible to produce quick answers to ad hoc queries.",
        "DBMS accommodates better-managed data and improved data access make it possible to generate better quality information, on which better decisions are based."
      ]
    },
    {
      "number": 4,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "One player can score several goals. Each goal belongs to one player.",
      "prompt": "The statements below are best described by which relationship?\nEach player may score one or more goals.\nEach goal is scored by only one player.",
      "options": [
        "1:1",
        "1:M",
        "M:M",
        "M:N"
      ]
    },
    {
      "number": 5,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "A conceptual model shows the whole organisation’s view of its data.",
      "prompt": "The ____ model presents a global view of the database.",
      "options": [
        "external",
        "physical",
        "conceptual",
        "logical"
      ]
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "The four terms are entity, attribute, relationship and constraint. C says “field” instead of the model term “attribute”.",
      "prompt": "The following are the basic building blocks of data models EXCEPT",
      "options": [
        "Entity",
        "Relationship",
        "Field",
        "Constraint"
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "A"
      ],
      "reason": "A rule that limits working hours to a set range is a constraint.",
      "prompt": "\"The employees' working hours in a day must have values between 6.0 and 12.0. \" The above statement refers to:",
      "options": [
        "Constraints",
        "Entity integrity",
        "Referential integrity",
        "Primary key"
      ]
    },
    {
      "number": 8,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "A row represents one occurrence of an entity. A column represents one attribute.",
      "prompt": "Which of the following is a FALSE regarding the characteristics of a relational table?",
      "options": [
        "A table is perceived as a two-dimensional structure composed of rows and columns.",
        "Each table column represents a single entity occurrence within the entity set.",
        "Each row/column intersection represents a single data value.",
        "Each table must have an attribute or a combination of attributes that uniquely identify each row."
      ]
    },
    {
      "number": 9,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "A primary key may contain several attributes. Together they form a composite key.",
      "prompt": "Which of the following is a FALSE statement regarding the primary key?",
      "options": [
        "Each table must have a primary key",
        "Primary key is an attribute that uniquely identifies any given entity",
        "Primary key(s) should not be from a combination of attributes.",
        "In the concept of determination, a primary key is the determinant and not the dependent."
      ]
    },
    {
      "number": 10,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "An optional foreign key may be null. A primary key must always have a value.",
      "prompt": "Which of the following is a TRUE statement about Null?",
      "options": [
        "Can exist in foreign key",
        "Can exist in primary key",
        "Refer to any data entry with the value zero (0)",
        "Will generate error in a database data entry"
      ]
    },
    {
      "number": 11,
      "page": 4,
      "correct": [
        "D"
      ],
      "reason": "A relational schema lists a table’s name and attributes.",
      "prompt": "____ is a textual representation of the database tables where each table is listed by its name followed by the list of its attributes in parentheses.",
      "options": [
        "functional dependence",
        "determined dependence",
        "relational algebra",
        "relational schema"
      ]
    },
    {
      "number": 12,
      "page": 5,
      "correct": [
        "A"
      ],
      "reason": "A single, stable identifier is easier to use when one is available.",
      "prompt": "Ideally, an entity identifier is composed of ____ attribute(s).",
      "options": [
        "one",
        "two",
        "three",
        "six"
      ]
    },
    {
      "number": 13,
      "page": 5,
      "correct": [
        "D"
      ],
      "reason": "Cardinality tells us the minimum and maximum number of related records.",
      "prompt": "____ expresses the minimum and maximum number of entity occurrences associated with one occurrence of the related entity.",
      "options": [
        "Connectivity",
        "Relationship",
        "Dependence",
        "Cardinality"
      ]
    },
    {
      "number": 14,
      "page": 5,
      "correct": [
        "D",
        "B"
      ],
      "reason": "A recursive relationship links records within one entity type. “Self-referring” means the same here.",
      "prompt": "If a student within a STUDENT entity has a relationship with itself, that relationship is known as a ____ relationship.",
      "options": [
        "self",
        "self-Referring",
        "looping",
        "recursive"
      ]
    },
    {
      "number": 15,
      "page": 5,
      "correct": [
        "D"
      ],
      "reason": "A transitive dependency can occur with a composite key or a single-field key. D is a possible case.",
      "prompt": "Transitive dependency can exist if the table's primary key is a ____.",
      "options": [
        "Composite entity",
        "Non-prime attribute",
        "Composite attribute",
        "Composite key"
      ]
    },
    {
      "number": 16,
      "page": 6,
      "correct": [
        "A"
      ],
      "reason": "A table in 2NF must first meet 1NF and have no partial dependencies.",
      "prompt": "Which of the following statements fully describe data in 2NF?",
      "options": [
        "When all repeating entries of data are removed and the fields in each table are directly related to the primary key and no partial dependencies.",
        "When any repeating fields have been removed and the table is given a primary key.",
        "When all the fields in each table are directly related to be primary key.",
        "None of the above is true"
      ]
    },
    {
      "number": 17,
      "page": 6,
      "correct": [
        "D"
      ],
      "reason": "II and IV give the two conditions for 3NF. The table is in 2NF and has no transitive dependencies.",
      "prompt": "A table is in third normal form (3NF) if ____ and ____\nI. it is in 1NF\nII. it is in 2NF\nIII. it has transitive dependencies\nIV. it has no transitive dependencies",
      "options": [
        "I and II",
        "I and III",
        "I and IV",
        "II and IV"
      ]
    },
    {
      "number": 18,
      "page": 6,
      "correct": [
        "C"
      ],
      "reason": "The five phases are planning, analysis, system design, implementation and maintenance.",
      "prompt": "Which of the following is the best sequence of System Development Life Cycle?",
      "options": [
        "System Design → Planning → Analysis → Maintenance → Implementation",
        "System Design → Planning → Analysis → Implementation → Maintenance",
        "Planning → Analysis → System Design → Implementation → Maintenance",
        "Planning → Analysis → Implementation → System Design → Maintenance"
      ]
    },
    {
      "number": 19,
      "page": 6,
      "correct": [
        "D"
      ],
      "reason": "Installation and initial fine-tuning belong to implementation.",
      "prompt": "Below is the activity that held in the Maintenance stage of Systems Development Life Cycle (SDLC) EXCEPT:",
      "options": [
        "Evaluation",
        "Maintenance",
        "Enhancement",
        "Installation and fine tuning"
      ]
    },
    {
      "number": 20,
      "page": 7,
      "correct": [
        "A"
      ],
      "reason": "Top-down design starts with data sets and then identifies the fields in each set.",
      "prompt": "Ali leads a project that involves database development. To design the database, his team started identifying the data sets and then defined the data elements for each of those sets. Based on this activity, we know that Ali and his team use ____ as a strategy to design the database.",
      "options": [
        "top-down",
        "bottom-up",
        "left-right",
        "back-in front"
      ]
    }
  ],
  "jul2023": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "A record groups related fields about one person, object or event.",
      "prompt": "Which of the following statement is TRUE about the term record?",
      "options": [
        "Raw facts from which the required information is derived. Data have little meaning unless they are grouped in a logical manner.",
        "It may define a telephone number, a date, or other specific characteristics that the end user wants to keep track of.",
        "A logically connected set of one or more fields that describes a person, place, event, or thing.",
        "A collection of related records that contain information of interest to the end user."
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "A"
      ],
      "reason": "The database management system (DBMS) handles requests between users and the database.",
      "prompt": "____ serves as intermediary between the user and the database.",
      "options": [
        "DBMS",
        "Query",
        "Database",
        "Data warehouse"
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "Backup is a task the DBMS performs. Data, software and hardware are system components.",
      "prompt": "Which of the following is NOT a database system component?",
      "options": [
        "Data",
        "Backup",
        "Hardware",
        "Software"
      ]
    },
    {
      "number": 4,
      "page": 2,
      "correct": [
        "D"
      ],
      "reason": "The physical model describes how the system stores the data.",
      "prompt": "The ____ model operates at the lowest level of abstraction, describing the way data are saved on storage media such as disks or tapes.",
      "options": [
        "external",
        "conceptual",
        "internal",
        "physical"
      ]
    },
    {
      "number": 5,
      "page": 3,
      "correct": [
        "A"
      ],
      "reason": "An entity represents a type of real-world object.",
      "prompt": "A / An ____ represents a particular type of object in the real world.",
      "options": [
        "Entity",
        "Attribute",
        "Relationship",
        "Constraint"
      ]
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "D"
      ],
      "reason": "A model that can show only a limited range of relationships has a disadvantage.",
      "prompt": "Which of the following is NOT the advantage of the Entity Relationship Model?",
      "options": [
        "Visual modelling yields conceptual simplicity.",
        "Visual representation makes it an effective communication tool",
        "Is integrated with the dominant relational model.",
        "Limited relationship representation."
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "Cardinality gives the minimum and maximum counts. It is outside the four basic building blocks.",
      "prompt": "Which of the following is NOT one of the basic building blocks of data model?",
      "options": [
        "Attribute",
        "Relationship",
        "Cardinality",
        "Constraint"
      ]
    },
    {
      "number": 8,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "Many-to-many (M:N) links are common. A bridge table records each pair.",
      "prompt": "Which of the following is FALSE regarding many-many (M:M) relationship?",
      "options": [
        "The relationship is not supported directly in a relational environment",
        "Use composite entity.",
        "The relationship should be rare.",
        "The table in relationship create many redundancies."
      ]
    },
    {
      "number": 9,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "The table on the many side stores the parent’s primary key as a foreign key.",
      "prompt": "In a 1:M relationship, one of the primary keys in one of the entity acts as a foreign key on which side of the relationship?",
      "options": [
        "On the \"one\" side of the relationship.",
        "On the \"many\" side of the relationship.",
        "On both sides.",
        "On neither one of the sides"
      ]
    },
    {
      "number": 10,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "A foreign key lets many rows refer to the same parent without copying its details.",
      "prompt": "The proper use of ____ is crucial to controlling data redundancy.",
      "options": [
        "primary keys",
        "foreign keys",
        "super keys",
        "candidate keys"
      ]
    },
    {
      "number": 11,
      "page": 4,
      "correct": [
        "D"
      ],
      "reason": "An index keeps keys in order and points to the rows they identify.",
      "prompt": "____ is an ordered arrangement of keys and pointers. Each key points to the location of the data identified by the key.",
      "options": [
        "table",
        "tuple",
        "relationship",
        "index"
      ]
    },
    {
      "number": 12,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "The need to process a value quickly can affect whether we store a derived attribute.",
      "prompt": "The decision to store ____ attributes in database tables depends on the processing requirements and the constraints placed on a particular application.",
      "options": [
        "Multivalued",
        "Single-valued",
        "Derived",
        "Composite"
      ]
    },
    {
      "number": 13,
      "page": 5,
      "correct": [
        "A"
      ],
      "reason": "An existence-dependent entity needs a related parent record.",
      "prompt": "An entity is said to be ____-dependent if it can exist in the database only when it is associated with another related entity occurrence.",
      "options": [
        "existence",
        "relationship",
        "business",
        "data"
      ]
    },
    {
      "number": 14,
      "page": 5,
      "correct": [
        "A"
      ],
      "reason": "Optional participation means the minimum number of related records is zero.",
      "prompt": "The existence of a(n) ____ entity indicates that its minimum cardinality is zero.",
      "options": [
        "optional",
        "ternary",
        "weak",
        "strong"
      ]
    },
    {
      "number": 15,
      "page": 5,
      "correct": [
        "C"
      ],
      "reason": "StudentID alone is the PK, so there is no partial dependency. SubjectID → SubjectCode limits it to 2NF.",
      "prompt": "The following dependency diagram satisfies the ____.",
      "options": [
        "3NF",
        "1NF",
        "2NF",
        "Unnormalized"
      ],
      "figure": "StudentID is underlined. It determines StudentName, StudentAddress, SubjectID and SubjectCode. A separate arrow runs from SubjectID to SubjectCode."
    },
    {
      "number": 16,
      "page": 6,
      "correct": [
        "D"
      ],
      "reason": "Normalization reduces unnecessary repetition and the anomalies it can cause.",
      "prompt": "What is the main reason of normalization?",
      "options": [
        "To create more tables.",
        "To avoid the tables manipulated by the hackers.",
        "Easier to create the SQL statements.",
        "To minimize the data redundancies."
      ]
    },
    {
      "number": 17,
      "page": 6,
      "correct": [
        "A"
      ],
      "reason": "EnrollID is a surrogate key. It gives each enrolment a separate ID.",
      "prompt": "Which of the following fields can be considered as a Surrogate Key?",
      "options": [
        "EnrollID",
        "StudID",
        "CourseCode",
        "DateRegistered"
      ],
      "figure": "Table headed EnrollID, StudID, CourseCode and DateRegistered. EnrollID runs from 1001 to 1007 once each. Student IDs, course codes and dates repeat.",
      "table": {
        "caption": "Enrolment records from the paper",
        "columns": [
          "EnrollID",
          "StudID",
          "CourseCode",
          "DateRegistered"
        ],
        "rows": [
          [
            "1001",
            "2020121211",
            "ICT200",
            "17-03-2023"
          ],
          [
            "1002",
            "2020121211",
            "CSC301",
            "17-03-2023"
          ],
          [
            "1003",
            "2020112324",
            "ICT200",
            "16-03-2023"
          ],
          [
            "1004",
            "2021782873",
            "CSC301",
            "17-03-2023"
          ],
          [
            "1005",
            "2022188291",
            "ICT200",
            "16-03-2023"
          ],
          [
            "1006",
            "2022188291",
            "CSC301",
            "17-03-2023"
          ],
          [
            "1007",
            "2022188291",
            "CSC204",
            "17-03-2023"
          ]
        ]
      }
    },
    {
      "number": 18,
      "page": 6,
      "correct": [
        "C"
      ],
      "reason": "Corrective maintenance belongs to maintenance and evolution in the database life cycle (DBLC).",
      "prompt": "Below is the activity that held in the testing and evaluation phase of Database life Cycle (DBLC) EXCEPT:",
      "options": [
        "Backup and recovery plans are tested.",
        "Evaluate the database and its application programs.",
        "Corrective maintenance activity.",
        "Fine-Tune the database."
      ]
    },
    {
      "number": 19,
      "page": 7,
      "correct": [
        "B"
      ],
      "reason": "Conceptual design, DBMS selection, logical design, physical design.",
      "prompt": "Which of the following the best sequence of process in database design phase?",
      "options": [
        "DBMS selection → Logical design → Physical design → Conceptual design",
        "Conceptual design → DBMS selection → Logical design → Physical design",
        "Logical design → DBMS selection → physical design → conceptual design",
        "Conceptual design → physical design → Logical design → DBMS selection"
      ]
    },
    {
      "number": 20,
      "page": 7,
      "correct": [
        "C"
      ],
      "reason": "The DBLC treats adding entities and attributes as adaptive maintenance. (Text 9)",
      "prompt": "Ahmad manages the database of the University of Darul Takzim. The top management requests that he add some features involving new entities and attributes. This activity is called ____.",
      "options": [
        "preventive maintenance",
        "corrective maintenance",
        "adaptive maintenance",
        "logical maintenance"
      ]
    }
  ],
  "jul2024": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "Data becomes information when processing gives it meaning.",
      "prompt": "Which of the following statements is TRUE regarding information?",
      "options": [
        "Information is the unprocessed data.",
        "Information is raw facts.",
        "Information reveals meaning.",
        "Information is the building block of data."
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "D"
      ],
      "reason": "Inconsistency means that copies of the same fact disagree. That is a disadvantage.",
      "prompt": "The following statements list the advantages of a DBMS EXCEPT.",
      "options": [
        "Improved data sharing.",
        "Increased data security.",
        "Improved decision making.",
        "Increased data inconsistency."
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [
        "D"
      ],
      "reason": "An enterprise database supports many users across departments, here more than 50.",
      "prompt": "Enterprise database is a database that supports ____.",
      "options": [
        "only one user at a time.",
        "single user, running on a personal computer.",
        "multi-user in a small group or a single department with less than or equal to 50 users.",
        "multi-user in a large group or an entire organization with more than 50 users."
      ]
    },
    {
      "number": 4,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "Business rules tell designers what users need the system to allow or prevent.",
      "prompt": "Which of the following is a TRUE statement about business rule in a database design?",
      "options": [
        "To specify the layout and design of database tables.",
        "To define the relationships between files.",
        "As a communication tool between users and designer.",
        "To optimize query performance and speed."
      ]
    },
    {
      "number": 5,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "Both ends allow many. One nurse can look after several patients.",
      "prompt": "Which of the following is NOT TRUE regarding the following diagram?",
      "options": [
        "Each nurse may handle one or more patients.",
        "Each Patient can handle by one or more nurses.",
        "Each nurse may handle one and only patient.",
        "Many patients can be handled by many nurse."
      ],
      "figure": "NURSE and PATIENT are connected by a line labelled Handle. At both entity borders there are Crow’s Feet with a bar."
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "Extra hardware and system software increase the cost of running the DBMS.",
      "prompt": "All the following are the advantages of relational model EXCEPT.",
      "options": [
        "Consist of relationship among independent tables.",
        "Has ad hoc SQL query capability.",
        "Requires substantial hardware and system software overhead.",
        "Isolates the end user from physical level details."
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "A"
      ],
      "reason": "A student can take several courses and a course can have several students.",
      "prompt": "“Each student may take one or more courses and each course can be taken by one or more students”.\nThis is ____ relationship.",
      "options": [
        "Many-to-many (M:N)",
        "One-to-many (1:M)",
        "One-to-one (1:1)",
        "Many-to-one (N:1)"
      ]
    },
    {
      "number": 8,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "Each row in a bridge table records one link between the two parent tables.",
      "prompt": "In a many-to-many relationship, how is the relationship typically implemented in a relational database?",
      "options": [
        "Using a foreign key in one table and a primary key in another.",
        "Using a single table with composite keys.",
        "Using an associative table.",
        "By creating redundant copies of data in multiple tables."
      ]
    },
    {
      "number": 9,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "I, II and IV apply. A table is a relation with rows and columns. Its rows represent an entity set.",
      "prompt": "Which of the following statements about table are CORRECT?\nI. A table is also called a relation.\nII. A table contains a group of related entity occurrences.\nIII. A table and entity set are two different objects.\nIV. A table is a two-dimensional structure.",
      "options": [
        "I and II",
        "III and IV",
        "I, II and IV",
        "All of the above"
      ]
    },
    {
      "number": 10,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "A domain is the set of values an attribute may contain.",
      "prompt": "A table column has a specific range of possible values known as the ____.",
      "options": [
        "Tuple",
        "Dataset",
        "Attribute Domain",
        "Data value"
      ]
    },
    {
      "number": 11,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "A candidate key is a minimal set of fields that uniquely identifies a row. One is chosen as the PK.",
      "prompt": "Which type of key uniquely identifies each record in a table but does not necessarily need to be the primary key?",
      "options": [
        "Primary key",
        "Candidate key",
        "Foreign key",
        "Composite key"
      ]
    },
    {
      "number": 12,
      "page": 5,
      "correct": [
        "D"
      ],
      "reason": "A rectangle with a name represents an entity type.",
      "prompt": "____ refers to an object or a table, which is represented by a rectangle and labelled with a specific name.",
      "options": [
        "Attribute",
        "Relationship",
        "Cardinality",
        "Entity"
      ]
    },
    {
      "number": 13,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "The underline marks Hostel_ID as the primary key. It cannot be null.",
      "prompt": "Given the following is the relational scheme of a relation:\nHOSTEL (Hostel_ID, HostelName, TotalResidents, WardenName)\nWhich of the following statements is FALSE?",
      "options": [
        "Hostel_ID is a primary key.",
        "Hostel_ID is optional and an empty field is allowed.",
        "Hostel_ID is a required attribute and it cannot be left empty.",
        "Hostel_ID will determine HostelName, TotalResidents and WardenName."
      ],
      "underline": "Hostel_ID"
    },
    {
      "number": 14,
      "page": 5,
      "correct": [
        "A"
      ],
      "reason": "A weak entity needs a parent to exist. Its PK includes the parent’s PK.",
      "prompt": "Which of the following statements is TRUE about a weak entity?",
      "options": [
        "The entity is existence-dependent; that is, it cannot exist without the entity with which it has a relationship.",
        "The entity has a foreign key that is partially or totally derived from the parent entity in the relationship.",
        "The entity is existence-dependent; that is, it can exist without the entity with which it has a relationship.",
        "The weak entity inherits the primary key from its weak counterpart."
      ]
    },
    {
      "number": 15,
      "page": 6,
      "correct": [
        "A"
      ],
      "reason": "In a functional dependency, the determinant tells us the value of another attribute.",
      "prompt": "An important concept associated with normalization is ____ which describes the relationship between attributes.",
      "options": [
        "functional dependency",
        "functional independent",
        "functional redundancy",
        "functional hierarchy"
      ]
    },
    {
      "number": 16,
      "page": 6,
      "correct": [
        "C"
      ],
      "reason": "A non-prime attribute is outside all candidate keys. It can depend on another non-key attribute.",
      "prompt": "Transitive dependency can exist when a ____ is functionally depends on another nonkey attribute.",
      "options": [
        "composite attribute",
        "composite key",
        "non-prime attribute",
        "composite entity"
      ]
    },
    {
      "number": 17,
      "page": 6,
      "correct": [
        "D"
      ],
      "reason": "A unique value helps identify a row. Uniqueness alone gives no reason to add a surrogate key.",
      "prompt": "Which of the following NOT the reason why designers use surrogate key?",
      "options": [
        "Composite Primary key might become too cumbersome to use.",
        "No natural key.",
        "Key might have too much descriptive content to be usable.",
        "A Key attribute has unique value."
      ]
    },
    {
      "number": 18,
      "page": 6,
      "correct": [
        "C"
      ],
      "reason": "The designer and the business manager see the data from different viewpoints (ii and iii). (Text 9)",
      "prompt": "What are the two views of data needed in designing a database according to the DBLC?\ni. Client’s view\nii. Designer’s view\niii. Business view\niv. Data view",
      "options": [
        "i and ii",
        "i and iii",
        "ii and iii",
        "iii and iv"
      ]
    },
    {
      "number": 19,
      "page": 7,
      "correct": [
        "B"
      ],
      "reason": "Repairing a known error is corrective maintenance.",
      "prompt": "Ah Chai manages the database of the University of Bangkok. The top management has requested that he solve a system error. This activity is referred to as ____.",
      "options": [
        "Preventive maintenance",
        "Corrective maintenance",
        "Adaptive maintenance",
        "Logical maintenance"
      ]
    },
    {
      "number": 20,
      "page": 7,
      "correct": [
        "D"
      ],
      "reason": "Top-down design starts with data sets, then identifies their individual fields.",
      "prompt": "____ design starts by identifying the data sets and then defines the data elements for each of those sets.",
      "options": [
        "Centralized",
        "Decentralized",
        "Bottom-up",
        "Top-down"
      ]
    }
  ],
  "feb2025": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "Metadata describes stored data, such as a field’s name and data type.",
      "prompt": "Which of the following BEST describes the term ‘metadata’?",
      "options": [
        "It contains data resources.",
        "It contains the characteristic of data.",
        "It is raw facts of data.",
        "It is a building blocks of information."
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "A"
      ],
      "reason": "Structured data follows a defined format, such as rows and columns.",
      "prompt": "____ are the result of formatting disorganized data to facilitate storage, use and generation of information.",
      "options": [
        "Structured data",
        "Raw data",
        "Unstructured data",
        "Obsolete data"
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [],
      "reason": "OLAP tools analyse data across dimensions, such as comparing sales totals by month and region. C describes a data warehouse, which stores data prepared for analysis.",
      "prompt": "Which of the following statements BEST describes the online analytical processing (OLAP)?",
      "options": [
        "Database that supports a company's day-to-day operations.",
        "Data that has already been processed to some extent.",
        "Database that stores data in a format optimized for decision support.",
        "Database that focused on specific subject areas."
      ]
    },
    {
      "number": 4,
      "page": 2,
      "correct": [
        "B",
        "C"
      ],
      "reason": "Constraints limit data. Relationships link entities. Both are building blocks.",
      "prompt": "Which of the following is a basic building block of a data model?",
      "options": [
        "Keys.",
        "Constraints.",
        "Relationships.",
        "Indexes."
      ]
    },
    {
      "number": 5,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "The hierarchical model arranges parent and child records in a tree.",
      "prompt": "Which Of the following data models organizes data in a tree-like structure?",
      "options": [
        "Relational Model.",
        "Hierarchical Model.",
        "Object-Oriented Model.",
        "Network Model."
      ]
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "C"
      ],
      "reason": "A business rule states a policy that the data must reflect.",
      "prompt": "Which of the following describes a business rule in database design?",
      "options": [
        "A type of entity",
        "A stored procedure.",
        "A policy governing data.",
        "A database schema."
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "Business rules tell the designer which relationships and constraints to use.",
      "prompt": "How do business rules influence the design of a relational database?",
      "options": [
        "They define table structures.",
        "They establish the relationships between tables and enforce constraints.",
        "They determine the query performance of the database.",
        "They ensure all tables are normalized."
      ]
    },
    {
      "number": 8,
      "page": 3,
      "correct": [
        "A"
      ],
      "reason": "To retrieve details from both tables in a 1:1 relationship, we may need a join.",
      "prompt": "What could be a potential drawback of using a 1:1 relationship in database design?",
      "options": [
        "It may increase the complexity of data retrieval.",
        "It always decreases database performance.",
        "It results in data redundancy across tables.",
        "It leads to orphaned records."
      ]
    },
    {
      "number": 9,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "A table represents an entity set. Each row represents one member of that set.",
      "prompt": "Which of the following BEST describes the role of a table in a database?",
      "options": [
        "A tool used exclusively for generating reports.",
        "A logical structure that represents an entity set.",
        "A programming language used to manage databases.",
        "A hardware component required for storing data."
      ]
    },
    {
      "number": 10,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "An index helps the DBMS find rows quickly.",
      "prompt": "What is the primary purpose of an index in a database?",
      "options": [
        "To store data.",
        "To enforce foreign keys.",
        "To speed up data retrieval.",
        "To manage data integrity."
      ]
    },
    {
      "number": 11,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "A foreign key with a non-null value must match a parent row.",
      "prompt": "Which of the following scenarios would violate referential integrity in a relational database?",
      "options": [
        "A primary key in a table refers to a column with null values.",
        "A row is inserted into a table with a foreign key value that refers to a referenced table.",
        "A foreign key in a table refers to a row that does not exist in the referenced table.",
        "A table has two rows with the same primary key value."
      ]
    },
    {
      "number": 12,
      "page": 4,
      "correct": [
        "D"
      ],
      "reason": "An entity relationship diagram (ERD) shows the system at a conceptual level.",
      "prompt": "The entity relationship diagram (ERD) represents the ____ model that gives an overall picture of a system.",
      "options": [
        "condensed",
        "physical",
        "internal",
        "conceptual"
      ]
    },
    {
      "number": 13,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "A simple attribute has no meaningful component parts.",
      "prompt": "____ attribute cannot be subdivided into meaningful components.",
      "options": [
        "composite",
        "simple",
        "single-valued",
        "multivalued"
      ]
    },
    {
      "number": 14,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "We can calculate a derived attribute from other values.",
      "prompt": "____ attributes need not be physically stored within the database; instead, it can be generated by using an algorithm.",
      "options": [
        "Multivalued",
        "Derived",
        "Single-valued",
        "Composite"
      ]
    },
    {
      "number": 15,
      "page": 5,
      "correct": [
        "C"
      ],
      "reason": "Normalization checks the structure of tables to reduce repeated data.",
      "prompt": "A process of organizing data in a database involves evaluating and correcting table structures to minimize data redundancy is called as ____",
      "options": [
        "indexing",
        "data modelling",
        "normalization",
        "denormalization"
      ]
    },
    {
      "number": 16,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "In a transitive dependency, the key determines a field through another non-key field.",
      "prompt": "Which of the following BEST describes transitive dependency?",
      "options": [
        "When a key attribute determines another key attribute.",
        "When a non-key attribute determines another non-key attribute.",
        "When a non-key attribute determines another key attribute.",
        "When a key attribute determines another non-key attribute."
      ]
    },
    {
      "number": 17,
      "page": 5,
      "correct": [
        "A"
      ],
      "reason": "A table in 2NF has no partial dependencies. Transitive ones may remain.",
      "prompt": "Which of the following is NOT TRUE about Second Normal Form (2NF)?",
      "options": [
        "No transitive dependencies exist.",
        "There is no repeating group in the table.",
        "All attributes are dependent on the key attribute(s).",
        "No partial dependencies exist."
      ]
    },
    {
      "number": 18,
      "page": 6,
      "correct": [
        "A"
      ],
      "reason": "The database is part of an information system.",
      "prompt": "The database is a part of a larger whole known as a/an ____ which provides for data collection, storage, and retrieval.",
      "options": [
        "information system",
        "information technology",
        "system software",
        "application system"
      ]
    },
    {
      "number": 19,
      "page": 6,
      "correct": [
        "B"
      ],
      "reason": "The team installs the DBMS and creates the database during implementation and loading.",
      "prompt": "The actions such as installing the DBMS and creating the database(s) will be performed during the ____ phase of Database Life Cycle (DBLC).",
      "options": [
        "database design",
        "implementation and loading",
        "testing and evaluation",
        "operation"
      ]
    },
    {
      "number": 20,
      "page": 6,
      "correct": [
        "A"
      ],
      "reason": "Portability affects how easily an organisation can move a DBMS to another platform.",
      "prompt": "Which of the following is a factor that needs to be considered for DBMS software selection?",
      "options": [
        "Portability",
        "Popularity",
        "Conceptual model",
        "Aesthetic design"
      ]
    }
  ],
  "jul2025": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "A hard disk is hardware. It stores data on a physical device.",
      "prompt": "Identify which of the following is considered a component of a database system's hardware?",
      "options": [
        "DBMS software.",
        "Operating system.",
        "Hard disk drive.",
        "Application programs."
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "A report turns grades into information by showing results such as the class average.",
      "prompt": "Find the TRUE statement regarding information in a database.",
      "options": [
        "A collection of raw data such as a list of students' names without any contact.",
        "Processed data that has meaning such as a report showing students' grades and averages.",
        "Random numbers stored in a table such as a list of phone numbers without names.",
        "Any text or numbers stored in a database even if they are unstructured."
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "If only one copy changes, two copies of the same fact can disagree.",
      "prompt": "Justify why data redundancy in a file system can lead to data inconsistency?",
      "options": [
        "Because redundant data is always updated simultaneously, leading to faulty analysis.",
        "Because redundant data may be updated independently, leading to conflicting versions.",
        "Because redundant data is stored in a single location.",
        "Because redundancy prevents security breaches."
      ]
    },
    {
      "number": 4,
      "page": 2,
      "correct": [
        "A"
      ],
      "reason": "A relational DBMS lets users work with tables without handling physical storage.",
      "prompt": "Identify which of the following statements is TRUE regarding the Relational Database Management System (RDBMS)?",
      "options": [
        "Its ability hides the complexity of the model from the user.",
        "It allows multiple parent-child relationships between records.",
        "The model's basic logical structure is represented by an upside-down tree.",
        "Too cumbersome and lack of ad hoc query."
      ]
    },
    {
      "number": 5,
      "page": 3,
      "correct": [
        "A"
      ],
      "reason": "Employee is an entity type. HouseNumber, MenuID and Age are attributes. For example, MenuID is a field in a MENU entity.",
      "prompt": "Recognise example that is NOT an attribute in the Entity Relationship Model (ERM).",
      "options": [
        "Employee.",
        "HouseNumber.",
        "MenuID.",
        "Age."
      ]
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "The physical model describes the storage devices and how the system accesses files.",
      "prompt": "\"Model X is dependent on the Database Management System (DBMS), methods of accessing files and types of hardware storage devices supported by the operating system.\" Based on the above statement, identify Model X.",
      "options": [
        "External model",
        "Physical Model",
        "Conceptual Model",
        "Internal Model"
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "Inheritance keeps shared attributes consistent across subtypes. This helps protect data integrity.",
      "prompt": "Distinguish the TRUE statement regarding the advantages of object-oriented model.",
      "options": [
        "It is a complex navigational system.",
        "Inheritance promotes data integrity.",
        "There is a steep learning curve.",
        "High system overhead slows transactions."
      ]
    },
    {
      "number": 8,
      "page": 3,
      "correct": [
        "D"
      ],
      "reason": "A relation is a table. An inverted tree represents a hierarchy.",
      "prompt": "Select the statement that is NOT the characteristics of a table.",
      "options": [
        "Each tuple represents a single entity occurrence in a table.",
        "A table is a series of row and column intersections.",
        "Tables are related by sharing common entity characteristics.",
        "Table is logically represented by an upside-down tree."
      ]
    },
    {
      "number": 9,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "The selected candidate key is a minimal superkey. Removing any field would lose uniqueness.",
      "prompt": "Find the TRUE statement regarding primary key.",
      "options": [
        "Primary key is a minimal superkey.",
        "Primary key is always the first field in each table.",
        "Primary key must be numeric.",
        "Primary key can be null."
      ]
    },
    {
      "number": 10,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "A foreign key links a row to its parent by referring to the parent key.",
      "prompt": "In a database relationship, name the term for a primary key from Table A that appears in Table B?",
      "options": [
        "Composite key.",
        "Superkey.",
        "Foreign key.",
        "Candidate key."
      ]
    },
    {
      "number": 11,
      "page": 4,
      "correct": [
        "D"
      ],
      "reason": "Two students can share a GPA and name but have different addresses.",
      "prompt": "Find a statement that is NOT correctly represented by key determination in a table.",
      "options": [
        "SUMMON_ID → SUMMON_AMOUNT, CAR_PLATENUMBER",
        "STU_ID, COURSE_ID → STU_GRADE",
        "RECEPT_ID, ITEM_ID → ITEM_QUANTITY",
        "STU_GPA, STU_NAME → STU_ADDRESS, STU_PHONE"
      ]
    },
    {
      "number": 12,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "A describes an entity. D describes how Chen notation shows an attribute.",
      "prompt": "Identify the TRUE statement regarding an entity in the relational database model.",
      "options": [
        "An entity represents a real-world object, concept or thing.",
        "An entity describes about associations among data.",
        "In the Chen model, an entity is represented by a diamond shape.",
        "An attribute is represented by an oval in the Chen model."
      ]
    },
    {
      "number": 13,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "The circle and fork mean zero or more. Participation on the many side is optional.",
      "prompt": "Figure 1 represents a Relationship Participation. Select the TRUE statement regarding the figure.",
      "options": [
        "The “Many” side is mandatory.",
        "The “Many” side is optional.",
        "The “One” side is mandatory.",
        "The “One” side is optional."
      ],
      "figure": "Figure 1 shows a short horizontal line, followed by an open circle and then three Crow’s Foot prongs."
    },
    {
      "number": 14,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "I and IV describe a non-identifying link. The FK sits outside the PK and the line is dashed.",
      "prompt": "Discover the TRUE statements regarding a weak relationship in Crow’s Foot notation.\nI. Exists if PK of related entity does not contain PK component of parent entity.\nII. Exists when PK of related entity contains PK component of parent entity.\nIII. Represented by a solid line.\nIV. Represented by a dashed line.",
      "options": [
        "I and III",
        "I and IV",
        "II and III",
        "II and IV"
      ]
    },
    {
      "number": 15,
      "page": 5,
      "correct": [
        "A"
      ],
      "reason": "Normalization reduces avoidable redundancy and protects integrity.",
      "prompt": "Define normalization in the relational database model.",
      "options": [
        "A process of reducing data redundancy and improving data integrity.",
        "A method to decrease the number of tables in a database and improve data redundancy.",
        "A process to store data in a single table.",
        "A technique to decrease database security"
      ]
    },
    {
      "number": 16,
      "page": 6,
      "correct": [
        "B"
      ],
      "reason": "A 1NF table reaches 2NF when it has no partial dependencies.",
      "prompt": "Identify the normal form in normalization process that removes partial dependencies.",
      "options": [
        "First Normal Form (1NF).",
        "Second Normal Form (2NF).",
        "Third Normal Form (3NF).",
        "Boyce-Codd Normal Form (BCNF)."
      ]
    },
    {
      "number": 17,
      "page": 6,
      "correct": [
        "A"
      ],
      "reason": "A 2NF table reaches 3NF when it has no transitive dependencies.",
      "prompt": "Describe how does Third Normal Form (3NF) improve Second Normal Form (2NF) in normalization process.",
      "options": [
        "It removes transitive dependencies to further reduce redundancy.",
        "It ensures all data is stored in a single table.",
        "It allows partial dependencies for faster access.",
        "It removes atomicity constraints from the database."
      ]
    },
    {
      "number": 18,
      "page": 6,
      "correct": [
        "B"
      ],
      "reason": "Planning, analysis, design, implementation, maintenance.",
      "prompt": "Outline the statement that represent phases in the System Development Life Cycle (SDLC).",
      "options": [
        "Planning → Design → Analysis → Implementation → Testing.",
        "Planning → Analysis → Design → Implementation → Maintenance.",
        "Planning → Analysis → Design → Implementation → Testing.",
        "Planning → Design → Implementation → Testing → Maintenance."
      ]
    },
    {
      "number": 19,
      "page": 6,
      "correct": [
        "D"
      ],
      "reason": "Top-down starts with entities. Bottom-up starts with individual data elements.",
      "prompt": "Identify the classical approaches in database design strategy.",
      "options": [
        "Top-level, Bottom-level.",
        "Top-database, Bottom-database.",
        "Top-design, Bottom-design.",
        "Top-down, Bottom-up."
      ]
    },
    {
      "number": 20,
      "page": 7,
      "correct": [
        "A"
      ],
      "reason": "I, II and IV cover the current situation, scope and boundaries, problems and constraints.",
      "prompt": "Identify the activities that occur during the Database Initial Study phase in the Database Life Cycle (DBLC).\nI. Analyse company situation.\nII. Define scope and boundaries.\nIII. DBMS software selection.\nIV. Define problems and constraints.\nV. Fine tune the database.",
      "options": [
        "I, II and IV",
        "I, II and III",
        "II, III and IV",
        "III, IV and V"
      ]
    }
  ],
  "feb2026": [
    {
      "number": 1,
      "page": 2,
      "correct": [
        "D"
      ],
      "reason": "A database management system (DBMS) needs backups to restore lost data.",
      "prompt": "Identify the role that does NOT belong to a Database Management System (DBMS).",
      "options": [
        "DBMS enables data to be shared among users",
        "DBMS integrates many users' views of the data",
        "DBMS makes it possible to produce quick answers to ad hoc queries",
        "DBMS eliminates the need for data backup and recovery"
      ]
    },
    {
      "number": 2,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "An analytical database uses historical data to support decisions.",
      "prompt": "\"An analytical database stores X and business metrics used exclusively for tactical or strategic decision making\" Describe X based on the above statement.",
      "options": [
        "organization information",
        "daily operations",
        "historical data",
        "analysis data"
      ]
    },
    {
      "number": 3,
      "page": 2,
      "correct": [
        "B"
      ],
      "reason": "Structural dependence means that changing a file’s layout may require a program change.",
      "prompt": "Explain the situations that lead to structural dependence.",
      "options": [
        "Changes in the data storage characteristics affect the application program's ability to access the data",
        "Changes in the database schema such as adding or deleting fields affects data access",
        "Changes in the data storage characteristics do not affect the application program's ability to access the data",
        "Changes in the database schema such as adding or deleting fields does not affects data access"
      ]
    },
    {
      "number": 4,
      "page": 2,
      "correct": [
        "C"
      ],
      "reason": "An entity represents a real-world object or concept we keep data about, such as a student.",
      "prompt": "Name the data modelling element that represents a specific real-world object type.",
      "options": [
        "Primary Key",
        "Superkey",
        "Entity",
        "Foreign Key"
      ]
    },
    {
      "number": 5,
      "page": 2,
      "correct": [
        "A"
      ],
      "reason": "A DBMS can enforce a negative salary constraint. For an ordinary payroll, requiring every salary to be below zero is an unsuitable business rule, so A is the expected choice.",
      "prompt": "Recognize the statement that is NOT a valid example of business rules.",
      "options": [
        "The employee’s salary must have values that are less than 0",
        "An employee may have many skills",
        "One project must be managed by one manager",
        "A training session cannot be scheduled for fewer than 10 employees or for more than 30 employees"
      ]
    },
    {
      "number": 6,
      "page": 3,
      "correct": [
        "A"
      ],
      "reason": "The constraint allows 6.0 to 12.0 working hours, including both limits.",
      "prompt": "Recall the appropriate answer based on the following statement: \"The employees' working hours in a day must have values between 6.0 and 12.0\"",
      "options": [
        "Constraint",
        "Business Rules",
        "Entity Integrity",
        "Referential Integrity"
      ]
    },
    {
      "number": 7,
      "page": 3,
      "correct": [
        "D"
      ],
      "reason": "In a hierarchical model, each child has one parent.",
      "prompt": "Find a feature that is NOT part of the Hierarchical Model.",
      "options": [
        "A child is linked to exactly one parent",
        "A parent may be linked to many children",
        "Every child must be associated with a parent",
        "A child may be linked to more than one parent"
      ]
    },
    {
      "number": 8,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "A relation is a table.",
      "prompt": "State the relational term that represents a table.",
      "options": [
        "Field",
        "Relation",
        "Tuple",
        "Attribute"
      ]
    },
    {
      "number": 9,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "A data dictionary describes each table and the fields it contains.",
      "prompt": "Name the term used to describe a detailed overview of all tables in a user-designed database.",
      "options": [
        "System Catalog",
        "Data Dictionary",
        "Relational Schema",
        "Database View"
      ]
    },
    {
      "number": 10,
      "page": 3,
      "correct": [
        "D"
      ],
      "reason": "A foreign key links a row to a key in a related table.",
      "prompt": "Recognize the key that is used to create a relationship between two tables.",
      "options": [
        "Superkey",
        "Candidate Key",
        "Primary Key",
        "Foreign Key"
      ]
    },
    {
      "number": 11,
      "page": 3,
      "correct": [
        "B"
      ],
      "reason": "A primary key gives each row a unique identity.",
      "prompt": "Explain the purpose of a primary key in a relational database table.",
      "options": [
        "To store multiple copies of the same record for backup purposes",
        "To uniquely identify each record in the table and prevent duplicate entries",
        "To connect a table to itself through recursive relationships",
        "To automatically generate reports based on data stored in the table"
      ]
    },
    {
      "number": 12,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "A composite attribute has parts. An address can include a town and postcode.",
      "prompt": "Identify an attribute that can be further divided into smaller sub-parts.",
      "options": [
        "Composite Attribute",
        "Simple Attribute",
        "Derived Attribute",
        "Calculated Attribute"
      ]
    },
    {
      "number": 13,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "A diamond shows a relationship in Chen notation.",
      "prompt": "Recognize the symbol representing a relationship in an ER diagram using the Chen Model.",
      "options": [
        "2D Rectangle",
        "3D Rectangle",
        "Diamond",
        "Oval"
      ]
    },
    {
      "number": 14,
      "page": 4,
      "correct": [
        "B"
      ],
      "reason": "A dependency is partial when part of a composite key determines a non-key field.",
      "prompt": "Find the BEST statement that describes partial dependency in a database table.",
      "options": [
        "When a non-key attribute depends on the entire primary key",
        "When a non-key attribute depends on only part of a composite key",
        "When a primary key depends on a foreign key",
        "When all attributes depend on the primary key"
      ]
    },
    {
      "number": 15,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "Normalization reduces data redundancy and helps prevent insertion, update and deletion anomalies.",
      "prompt": "Identify the main objective of normalization in a database.",
      "options": [
        "To reduce redundancy and control anomalies",
        "To increase redundancy for faster access",
        "To maintain redundancy to ensure data availability",
        "To remove redundancy completely regardless of data consistency"
      ]
    },
    {
      "number": 16,
      "page": 4,
      "correct": [
        "C"
      ],
      "reason": "First normal form (1NF) requires one value per field and no repeating groups.",
      "prompt": "Recall the requirement of the First Normal Form (1 NF) in relational database design.",
      "options": [
        "No partial dependency across composite keys",
        "No transitive dependency between non-key attributes",
        "No repeating groups or multivalued attributes",
        "Ensure every determinant is a candidate key"
      ]
    },
    {
      "number": 17,
      "page": 4,
      "correct": [
        "A"
      ],
      "reason": "A list of phone numbers in one field breaks the 1NF rule.",
      "prompt": "Explain which normal form that violated when a student information table stores multiple phone numbers within one field.",
      "options": [
        "First Normal Form (1 NF) — violation due to repeating groups or multivalued attributes",
        "Second Normal Form (2NF) — violation due to partial dependency on a composite key",
        "Third Normal Form (3NF) — violation due to transitive dependency between non-key attributes",
        "Boyce-Codd Normal Form (BCNF) — violation due to a determinant that is not a candidate key"
      ]
    },
    {
      "number": 18,
      "page": 5,
      "correct": [
        "B"
      ],
      "reason": "Agile delivers working software in iterations. Waterfall delivers it after sequential phases.",
      "prompt": "State a key difference between Agile and Waterfall methodology.",
      "options": [
        "Agile follows a fixed, sequential process while Waterfall is iterative and flexible",
        "Agile delivers working software in iterations while Waterfall delivers the final product at the end",
        "Agile requires complete documentation before development while Waterfall requires minimal documentation",
        "Agile avoids customer involvement while Waterfall encourages continuous feedback"
      ]
    },
    {
      "number": 19,
      "page": 5,
      "correct": [
        "C"
      ],
      "reason": "The initial study defines the problem, constraints, objectives, scope and boundaries.",
      "prompt": "Name the phase of the Database Life Cycle that includes defining problems, constraints, objectives, scope and boundaries.",
      "options": [
        "Database Project Proposal",
        "Database User Study",
        "Database Initial Study",
        "Database Design"
      ]
    },
    {
      "number": 20,
      "page": 5,
      "correct": [
        "C"
      ],
      "reason": "The team installs the DBMS, creates database objects and loads the data.",
      "prompt": "Recognize the BEST statement describes the implementation and loading phase in Database Life Cycle (DBLC).",
      "options": [
        "Designing the database structure and relationship",
        "Defining the project scope, objectives and constraints",
        "Installing the DBMS, creating database objects and loading the data into the database",
        "Testing and evaluating the database system for errors and performance"
      ]
    }
  ]
};
