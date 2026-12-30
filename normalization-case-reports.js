// Selected facts adapted from the worked Part B Question 5 answers for each sitting.
window.ICT200_NORMALIZATION_REPORTS = {
  dec2018: {
    context: "The source is a flat log with one set of values per visit. A vehicle’s registration number stays the same across visits. Each visit records its type, date, time, payment and one billed customer.",
    rules: "Each registration identifies the vehicle’s year, capacity, model and cubic capacity. A maintenance type has one description. A customer’s IC number identifies their recorded name and address.",
    sample: "Adapted example: two vehicles both have a visit numbered 1. One of the vehicles also has a visit numbered 2. A customer can be recorded on several visits and a type can be used for several visits.",
    erd: "A registered vehicle, maintenance type or customer can exist before their first visit. Each visit refers to exactly one of each.",
  },
  dec2019: {
    context: "An athlete’s entry report groups sport IDs, names, categories, dates, times and venue details. The printed layout puts position, result and record holder outside that group. Match the finish and result to the individual entry when turning the report into atomic rows.",
    rules: "Use finishing position for each sport. A name stays with the athlete. A venue’s location and capacity stay the same across events at that venue.",
    sample: "Adapted example: the same athlete can place first in one sport and third in another. Two athletes can also enter the same sport.",
    erd: "A venue can be listed before it hosts an event. Athletes and sports can be registered before any entry is recorded.",
  },
  feb2023: {
    context: "Invoice NET 30 has one customer and courier, with multiple product lines. Each line lists the product, description, unit price, quantity and printed line total.",
    rules: "Treat the unit price as a catalogue price for this exercise. A customer number gives the customer’s recorded name and address. Keep the printed order total with the invoice header.",
    columns: ["ProductNo", "Quantity", "Unit price (RM)", "Printed line total (RM)"],
    rows: [["STP-200", "100", "150.00", "1,500.00"], ["LPT-001", "30", "10.00", "300.00"]],
    erd: "The report only includes recorded invoices with product lines. Customers and catalogue products can be listed before a sale.",
  },
  jul2023: {
    context: "A customer heading can cover several stays. Each stay gives the villa, booking dates and the villa’s price and staff member in charge. The facility cell can contain several names.",
    rules: "A customer ID gives one name. For this exercise, a villa has a fixed name, facility list, current price and assigned staff ID. The staff ID gives the staff name.",
    columns: ["CustID", "VillaID", "Check-in", "Check-out", "Facilities"],
    rows: [["871", "H001", "1/7/2022", "3/7/2022", "Private pool, Gym"], ["871", "H113", "22/9/2022", "26/9/2022", "Gym, BBQ, Shared Pool"]],
    erd: "Treat customer, villa and staff records as available before bookings or facilities are entered. Each stay refers to one customer and villa. Each facility listing belongs to one villa.",
  },
  jul2024: {
    context: "Patient 1001 is assigned bed L3001 in ward L1A0 (Orthopaedic). The patient header covers three prescriptions. Each entry gives a drug name, dose, method, frequency and start and finish dates.",
    rules: "The patient number identifies the patient’s recorded name. Each bed is in one ward. A ward number gives one ward name. The drug number identifies the drug name. Doses, methods, frequencies and dates are instructions for an individual prescription.",
    columns: ["DrugNo", "DrugName", "Dosage", "Method", "Frequency", "Printed dates"],
    rows: [["DM1011", "Cefotaxime", "1 gm", "IV", "BD", "21/02/23 to 20/02/24"], ["DM1012", "Paracetamol", "500mg", "Oral", "TID", "25/05/23 to 21/06/24"]],
    erd: "This is a current occupancy snapshot. A bed can be empty and cannot be shared by two current patients. Wards, patients and drugs can be recorded before any related beds or prescriptions are listed.",
  },
  feb2025: {
    context: "The agency report puts several staff assignments under one contract date and number. Each recorded contract is for one hotel and includes at least one staff assignment.",
    rules: "An NIN identifies a staff member’s name and contact number. HotelCode gives the hotel’s name and location. Use one assignment per staff member on each contract.",
    columns: ["ContractNo", "HotelCode", "NIN", "Hours/week"],
    rows: [["C181", "H075", "AZ3516", "16"], ["C181", "H075", "ZH8910", "24"]],
    erd: "Hotels and staff can be registered before a contract or assignment exists. Every assignment records exactly one staff member working on one contract.",
  },
  jul2025: {
    context: "A dated order header identifies its agent. The lines list the shirt code, type, quantity and total amount charged for that line. Every recorded order has at least one line.",
    rules: "An agent ID gives one name and contact number. A T-shirt code gives one shirt type. Even the same quantity of the same code can be charged differently on different orders.",
    columns: ["OrderNo", "TshirtCode", "Quantity", "LineAmount (RM)"],
    rows: [["1234", "AA", "34", "1,360"], ["1234", "BB", "23", "805"], ["2113", "AA", "20", "900"]],
    erd: "Agents and catalogue shirts can be listed before any orders are placed. Each order records one agent and each line names one shirt code.",
  },
  feb2026: {
    context: "Receipt X234-1 is dated 12/02/2026 and records cashier CT-09. Its five items each have a code, name, unit price, quantity and displayed amount.",
    rules: "Each cashier ID gives one name. Use one current price per item code. Amount and Total are calculated values, so omit them from the stored 1NF to 3NF relations in this exercise.",
    columns: ["ItemID", "ItemName", "Unit price (RM)", "Qty", "Amount (RM)"],
    rows: [["NGA", "Nasi Goreng Ayam", "6.00", "2", "12.00"], ["STA", "Sate Ayam", "1.00", "10", "10.00"]],
    erd: "Each recorded receipt contains at least one item. A cashier or menu item can be listed before any sale.",
  },
};
