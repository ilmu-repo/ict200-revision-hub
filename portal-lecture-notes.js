
window.ICT200_LECTURE_NOTES = {
  ch1: [
    ["Data, information and metadata", [
      "Data are recorded facts. Information is data organised to answer a question or support a decision.",
      "Metadata describes data, such as a column name, data type or rule.",
      "A database holds related data. A database management system (DBMS) lets people define, use and protect it."
    ],"Individual ticket sales are data. A report showing the busiest day provides information. The definition of SaleDate is metadata."],
    ["File systems and anomalies",[
      "Repeated facts can disagree. A change to a customer address must reach every copy if the design stores it in several files.",
      "An insertion anomaly blocks entry of one fact until another exists. A deletion anomaly removes information that should be kept.",
      "Data independence helps a system change its stored data structures with less effect on the programs using it."
    ],"If a file stores customer details only on sales rows, deleting the last sale can remove the customer’s address."],
    ["Types of database",[
      "An operational database handles day-to-day transactions. An analytical database supports summaries and comparisons.",
      "A centralised database stores its main data in one location. A distributed database stores related data at multiple sites.",
      "A single-user database supports one user at a time. A multiuser system coordinates access for several users."
    ],"Record today’s sales in the operational database. Compare monthly totals in the analytical database."],
    ["The database environment",[
      "A database system includes hardware, software, people, procedures and data.",
      "The DBMS handles tasks such as storage, querying, permissions, integrity, concurrent access, backup and recovery.",
      "Good design starts by deciding what the organisation needs to record and how each fact will be used."
    ],"Give the cashier permission to record sales. Give the manager permission to read the sales reports."]
  ],
  ch2: [
    ["Building blocks",[
      "An entity is something the database records. An attribute describes it. A relationship associates entities.",
      "A constraint limits which values or relationships are allowed.",
      "Ask what the organisation needs to record before you decide on tables."
    ],"A CUSTOMER makes an ORDER. CustomerName describes CUSTOMER. Each order must belong to one customer."],
    ["Business rules",[
      "A business rule states what an organisation requires or allows. Write it in clear terms.",
      "Read each rule in both directions. Look for words such as exactly one, may, at least one and many.",
      "Check rules with people who understand the process. Record assumptions separately."
    ],"One customer may make many orders. Each order belongs to exactly one customer."],
    ["Data models",[
      "A hierarchical model places records in a tree. A network model allows a record to be linked through more than one path.",
      "A relational model represents data as tables. The ER model describes entities, attributes and relationships.",
      "An object-oriented model represents data as objects. The model chosen should suit how the system uses the data."
    ],"Use an ER diagram to discuss a booking system. Then map its approved entities and relationships to relational tables."],
    ["Levels of abstraction",[
      "An external view shows the data a particular user or group needs.",
      "Conceptual design describes the organisation’s data and rules. A logical model expresses the design using the chosen data model.",
      "The physical model describes storage and access details."
    ],"A clerk sees only the branch bookings they work with. The database designer defines what a booking is. The DBMS stores the rows and indexes."]
  ],
  ch3: [
    ["Tables and keys",[
      "A table represents one kind of fact. A row is one occurrence and a column is one attribute.",
      "A candidate key is a minimal set of fields that uniquely identifies a row. Choose one candidate key as the primary key.",
      "A composite key uses more than one field. A foreign key refers to a key in a related table."
    ],"In ENROLMENT, one row links a student to a course. If a student can enter each course only once, StudentID and CourseID form one composite PK."],
    ["Integrity rules",[
      "Entity integrity requires a unique, non-null primary key.",
      "Referential integrity requires a non-null foreign key value to match an existing referenced key.",
      "A domain limits which values an attribute can hold. Null indicates that a value is unknown, unavailable or inapplicable, depending on the rule."
    ],"An order with CustomerID 17 requires a matching customer row. A positive-quantity rule checks the domain of Quantity."],
    ["Relational relationships",[
      "For one-to-many, place the foreign key on the many side.",
      "For many-to-many, add an associative relation that references both parents. Choose a key that matches the rule for unique pairs.",
      "For one-to-one, enforce uniqueness on the reference if it must identify at most one related row."
    ],"ORDER_LINE references ORDER and PRODUCT. When each product appears once on an order, the paired IDs can serve as the line PK."],
    ["Metadata, indexes and joins",[
      "The data dictionary and system catalogue describe tables, columns and constraints.",
      "An index helps the DBMS find rows efficiently. It adds storage and maintenance cost.",
      "Joins combine rows by matching related fields. Keep duplicate facts only when the design calls for them."
    ],"Join ORDER.CustomerID to CUSTOMER.CustomerID to display the customer’s name beside the order."]
  ],
  ch4: [
    ["Entities and attributes",[
      "An entity type names a group of occurrences. An attribute stores one fact about an occurrence.",
      "A composite attribute can be split into meaningful parts. A derived attribute can be calculated from other facts.",
      "A multivalued attribute can have several values. In a relational design, a related table can store one value per row."
    ],"Store customer phone numbers in CUSTOMER_PHONE if each customer may have several. Chen notation uses a double oval for a multivalued attribute."],
    ["Connectivity and participation",[
      "Connectivity describes how many occurrences of each entity can be related to one occurrence of the other (1:1, 1:M or M:N). Cardinality gives the minimum and maximum at each end.",
      "Read both ends. A circle means zero is allowed, a bar indicates one, and a crow’s foot indicates many.",
      "Chen diagrams use rectangles for entities, diamonds for relationships and ovals for attributes."
    ],"For one customer, count orders. The customer can have zero or many. For one order, count customers. The order has exactly one."],
    ["Keys and relationship lines",[
      "An identifying relationship includes the parent’s key in the child’s PK. Use a solid line in our Crow’s Foot diagrams.",
      "A non-identifying relationship uses an FK outside the child’s PK. Use a dashed line.",
      "A weak entity depends on its parent and derives part or all of its PK from that parent."
    ],"ORDER_LINE uses (OrderID, LineNo) as its PK. OrderID is also an FK, so ORDER to ORDER_LINE is identifying."],
    ["Relationship degree",[
      "A unary relationship links an entity type to itself. Binary links two entity types. Ternary links three.",
      "An associative entity records each occurrence of an M:N association. It can also hold facts that describe the association."
    ],"An employee supervises other employees in a unary relationship. ENROLMENT links STUDENT and COURSE and can store an enrolment date."]
  ],
  extended: [
    ["Supertype and subtype",[
      "Place facts shared by all records in the supertype. Put facts specific to a role in its subtype.",
      "The subtype inherits the supertype key. In a relational design it uses that key as both PK and FK."
    ],"RENTAL stores the start date and payment package. AUTO_DEBIT stores the bank account details."],
    ["Disjoint and overlapping",[
      "Use d when a record may belong to at most one subtype. Use one discriminator to choose the branch.",
      "Use o when a record may belong to multiple subtypes. Use a separate indicator for each possible membership."
    ],"An employee may be both an administrator and a professor. EMP_IS_ADM and EMP_IS_PROF record these roles independently."],
    ["Partial and total completeness",[
      "Partial completeness allows a record to exist in the supertype alone. Use one bar in our EERD notation.",
      "Total completeness requires every supertype record to belong to at least one subtype. Use two bars.",
      "Check completeness separately from whether multiple memberships are allowed."
    ],"Each rental uses exactly one of salary deduction or auto-debit. The model is disjoint and total."],
    ["Read the rule before drawing",[
      "Find the words that establish membership. Ask whether both are allowed and whether neither is allowed.",
      "Show the discriminator beside the specialisation and label the branches. Keep inherited key labels visible."
    ],"A member may be a volunteer, donor, both or neither. Use overlapping membership and partial completeness."]
  ],
  ch5: [
    ["Row meaning and keys",[
      "Decide what one row represents. Then choose the smallest set of fields that identifies that row.",
      "A determinant is a field or combination that fixes another value under the business rules.",
      "A sample with no duplicates can suggest a key. Use the business rule to confirm that it stays unique."
    ],"A report has several lines on each receipt. ReceiptNo alone repeats. If each item appears once per receipt, use (ReceiptNo, ItemID) for a line."],
    ["UNF to 1NF",[
      "Show a repeating group in braces in the UNF relation.",
      "In 1NF, store one value in each field and one occurrence of the repeating group on each row.",
      "Use the key that identifies the new row. Underline and bold every PK field. Mark an FK with an asterisk in relational notation."
    ],"RECEIPT_REPORT(ReceiptNo, ReceiptDate, {ItemID, Qty}) becomes one row for each receipt and item pair."],
    ["2NF and 3NF",[
      "A full dependency needs the whole composite key. A partial dependency needs only part of it.",
      "For 2NF, move partial dependencies into their own relations. Keep the necessary references.",
      "For 3NF, move facts that depend through another non-key fact into the relation identified by their determinant."
    ],"Qty needs both ReceiptNo and ItemID. ItemName depends on ItemID. A cashier name belongs with CashierID, which a receipt references."],
    ["Verify the final design",[
      "List each final relation and mark its PK and FKs.",
      "Check that joins produce the intended report without losing records or making extra rows.",
      "Draw the Crow’s Foot ERD from the final relations. Check each FK against its referenced key and read both ends."
    ],"RECEIPT_LINE points to RECEIPT and ITEM. If both FKs are in the line PK, the two relationships are identifying."]
  ],
  ch6: [
    ["Information systems and the SDLC",[
      "An information system uses people, procedures, data and technology to support an organisation.",
      "The systems development life cycle covers planning, analysis, design, implementation and maintenance.",
      "Define the problem, the people affected and the expected result before you decide how to build the system."
    ],"A shop needs to check stock levels quickly. First learn how staff receive and sell stock, then decide what the system must record."],
    ["The database life cycle",[
      "Start with the database initial study, then design the database.",
      "Implement the database and load data. Test and evaluate it before normal operation.",
      "Maintain and evolve the database as problems and needs change."
    ],"Test whether an order with an invalid customer reference is rejected before putting the database into use."],
    ["Conceptual, logical and physical design",[
      "Conceptual design turns requirements into a model of entities, rules and relationships.",
      "Logical design maps the model to tables, keys and constraints.",
      "Physical design chooses storage and access details, such as which columns to index."
    ],"Start with CUSTOMER makes ORDER. Map it to CUSTOMER and ORDER tables. Verify the FK, then choose an index if the queries need one."],
    ["Strategies and maintenance",[
      "Top-down starts with broad entities and refines them. Bottom-up starts with data elements and groups them.",
      "Corrective maintenance fixes a fault. Adaptive maintenance changes the system when requirements change.",
      "Verify that a change solves the stated problem and keeps earlier data and rules working."
    ],"A wrong stock deduction needs a correction. A new manager approval rule requires the design to adapt."]
  ]
};
