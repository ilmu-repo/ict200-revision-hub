
(() => {
  const extra=[
    [
      ["Operational database","Stores current facts needed to run day-to-day work, such as today’s ticket sales."],
      ["Analytical database","Stores data used to compare patterns and support decisions."],
      ["Insertion anomaly","A design prevents you adding one fact until an unrelated fact is available."],
      ["Deletion anomaly","Deleting one record removes an independent fact that should be kept."],
      ["An organisation removes its last order for a customer and accidentally loses the only copy of the customer’s address. What happened?","Deletion anomaly","The address should stay available after the order is gone.","Update anomaly","Data independence","Entity integrity"],
      ["Which database is best for recording a sale as it happens?","Operational database","An operational database records day-to-day transactions.","Analytical database","Data dictionary","Archive only"],
      ["What DBMS feature limits which people may change the customer table?","Access control","Permissions protect operations on stored data.","Backup","Indexing","Sorting"],
      ["What turns a list of daily ticket sales into information for a manager?","A summary showing how many tickets sold each day","It gives the raw facts meaning for a decision.","A longer list of ticket IDs","A copy of the same file","A list of column types"]
    ],
    [
      ["Conceptual model","Describes the organisation’s data and rules without choosing a DBMS."],
      ["Logical model","Organises the design using the structures of a selected data model."],
      ["Physical model","Describes how data will be stored and accessed."],
      ["External view","The part of the database that a specific user or group needs."],
      ["Which level describes how indexes and storage are organised?","Physical","The physical model concerns storage and access.","External","Conceptual","Business rules"],
      ["Which item describes a limit in a business rule?","Each booking has exactly one customer","It specifies mandatory participation and a maximum of one.","BOOKING","BookingDate","CustomerName"],
      ["Which model organises data as tables with rows and columns?","Relational model","A relation is represented as a table.","Hierarchical model","Network model","External view"],
      ["A clerk sees only bookings for their branch. What does this illustrate?","External view","An external view shows data relevant to a user or role.","Physical storage","An identifying relationship","Data redundancy"]
    ],
    [
      ["Candidate key","A minimal set of fields that uniquely identifies a row."],
      ["Composite primary key","One primary key made from two or more fields."],
      ["Domain","The permitted values for an attribute."],
      ["Index","A structure that can help the DBMS find rows efficiently."],
      ["In ENROLMENT(StudentID, CourseID), both fields identify a row together. How many primary keys does ENROLMENT have?","One composite primary key","A primary key can include more than one column.","Two primary keys","No primary key","One foreign key only"],
      ["A new ORDER refers to CustomerID 17. There is no matching customer. Which rule is broken?","Referential integrity","A non-null FK needs a matching referenced key.","Entity integrity","Domain integrity","A rule about sorting"],
      ["An online booking accepts no negative seat counts. What does this rule constrain?","Domain","It limits which values the attribute may hold.","Relationship degree","Foreign key target","Table order"],
      ["Two records have the same proposed key. What should you do first?","Check the business rules and find a valid identifier","A key must identify each row uniquely.","Add the duplicate record again","Sort by date","Rename the table"]
    ],
    [
      ["Identifying relationship","The parent’s PK becomes part of the child’s PK."],
      ["Non-identifying relationship","The parent key is an FK outside the child’s PK."],
      ["Overlapping subtypes","One supertype record may belong to more than one subtype."],
      ["Total completeness","Every supertype record must belong to at least one subtype."],
      ["An employee can be a trainer, a reviewer, both or neither. Which two subtype rules apply?","Overlapping and partial","Both is allowed and neither is allowed.","Disjoint and total","Overlapping and total","Disjoint and partial"],
      ["A rental must use salary deduction or auto-debit, and only one. Which rules apply?","Disjoint and total","Every rental has one subtype and cannot have both.","Overlapping and partial","Overlapping and total","Disjoint and partial"],
      ["A line PK is (OrderID, LineNo) and OrderID points to ORDER. How is the relationship drawn?","Identifying","The FK is part of the child’s PK. Use a solid line.","Non-identifying","Recursive","Disjoint"],
      ["Each order belongs to one customer. A customer can exist without an order. What goes at the order end?","Zero or many","One customer may have no orders or several orders.","Exactly one","One or many","Zero or one"]
    ],
    [
      ["UNF","A report with repeating groups or fields containing multiple values."],
      ["Functional dependency","One set of attributes determines another set."],
      ["Full dependency","The fact needs every part of the composite key."],
      ["2NF","The relation is in 1NF and has no partial dependency of a non-key fact."],
      ["A receipt repeats one group of fields for each item. What does one 1NF row represent?","One item on one receipt","Repeating the header for each item makes each row atomic.","All receipts for a customer","One cashier and no item","A comma-separated list of items"],
      ["The key is (OrderID, ItemID). Quantity changes with each order and item pair. Which dependency is this?","Full","Quantity needs both parts of the key.","Partial","Transitive","Recursive"],
      ["An order determines CustomerID, which determines CustomerName. Where does CustomerName belong in 3NF?","CUSTOMER","Store the name once with the customer key.","ORDER_LINE","PRODUCT","Every table"],
      ["The 3NF tables have fewer columns each. How do you check that the same report can be produced?","Join them using the verified keys and compare the rows","The result should retain the intended facts.","Add all primary keys into one field","Count only the tables","Remove foreign keys"]
    ],
    [
      ["Logical design","Defines tables, keys and relationships using the selected data model."],
      ["Physical design","Chooses details such as indexes and storage."],
      ["Corrective maintenance","Fixes a problem in the working system."],
      ["Adaptive maintenance","Changes a working system to suit a new requirement or environment."],
      ["Which phase produces a conceptual ERD from the business rules?","Database design","The design phase turns requirements into a model.","Operation","Maintenance","Testing"],
      ["A change is needed because the organisation introduced a new approval rule. What kind of maintenance is this?","Adaptive","It adapts the database to a changed process.","Corrective","Initial study","Loading"],
      ["What should a group do before committing to a proposed database scope?","Confirm the real process and its constraints","The initial study identifies the problem, scope and objectives.","Start importing sample data","Draw every possible entity","Choose indexes first"],
      ["When should you verify that an invalid foreign key is rejected?","Testing and evaluation","Testing checks that the database enforces the requirements.","Initial study only","Course planning","Selecting the deliverable format"]
    ]
  ];
  window.ICT200_CONTENT.chapters.forEach((chapter,index)=>{
    chapter.cards.push(...extra[index].slice(0,4));
    extra[index].slice(4).forEach(([prompt,correct,why,...wrong],i)=>{
      const options=[...wrong];const answer=(index+i)%4;options.splice(answer,0,correct);
      chapter.questions.push({type:"mcq",prompt,options,answer,why});
    });
  });
})();
