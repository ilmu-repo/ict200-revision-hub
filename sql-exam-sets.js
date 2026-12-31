/* December 2018, Part B Question 6. The paper supplies the schema, not the rows. */
(() => {
  "use strict";

  function table(name, columns, rows, primaryKey, references = {}) {
    const declarations = columns.map(([column, type]) =>
      column + " " + type + (/^(?:VAR)?CHAR/.test(type) ? " COLLATE NOCASE" : ""));
    const keys = [
      "PRIMARY KEY (" + primaryKey.join(", ") + ")",
      ...Object.entries(references).map(([column, [parent, key]]) =>
        "FOREIGN KEY (" + column + ") REFERENCES " + parent + " (" + key + ")")
    ];
    return {
      name,
      fields: columns.map(([column, type]) => ({
        name:column, type, pk:primaryKey.includes(column), fk:references[column]?.join(".")
      })),
      rows,
      definition:"CREATE TABLE " + name + " (" + [...declarations, ...keys].join(", ") + ");"
    };
  }

  const players = [
    ["P001", "NADIA", "Jalan Mawar", "Captain", "F", "2007-03-09", 11, "T001"],
    ["P002", "HAKIM", "Jalan Melur", "Runner", "M", "2007-07-05", 11, "T001"],
    ["P003", "ALYA", "Jalan Kenanga", "Runner", "F", "2008-01-12", 10, "T001"],
    ["P004", "DANISH", "Jalan Mawar", "Runner", "M", "2007-05-14", 11, "T001"],
    ["P005", "ISHA", "Jalan Melur", "Thrower", "F", "2008-04-03", 10, "T001"],
    ["P006", "FARIS", "Jalan Kenanga", "Jumper", "M", "2007-09-22", 11, "T001"],
    ["P007", "AMIR", "Jalan Mawar", "Captain", "M", "2007-02-11", 11, "T002"],
    ["P008", "SARA", "Jalan Melur", "Runner", "F", "2008-04-03", 10, "T002"],
    ["P009", "REN", "Jalan Kenanga", "Jumper", "M", "2007-11-19", 11, "T002"],
    ["P010", "MEI", "Jalan Mawar", "Thrower", "F", "2008-08-21", 10, "T002"],
    ["P011", "LINA", "Jalan Melur", "Runner", "F", "2007-07-23", 11, "T002"],
    ["P012", "ZAKI", "Jalan Kenanga", "Captain", "M", "2007-06-02", 11, "T003"],
    ["P013", "MIRA", "Jalan Mawar", "Runner", "F", "2008-03-06", 10, "T003"],
    ["P014", "HUI", "Jalan Melur", "Jumper", "F", "2008-05-08", 10, "T003"],
    ["P015", "OMAR", "Jalan Kenanga", "Runner", "M", "2007-01-10", 11, "T003"],
    ["P016", "RAVI", "Jalan Mawar", "Captain", "M", "2007-10-22", 11, "T004"],
    ["P017", "EVA", "Jalan Melur", "Runner", "F", "2008-07-14", 10, "T004"]
  ];
  const games = [
    ["G01","T001",38], ["G02","T001",45],
    ["G01","T002",70], ["G02","T002",5],
    ["G01","T003",24], ["G02","T003",24],
    ["G01","T004",42], ["G02","T004",40], ["G01","T005",56]
  ].map(([game, team, score]) => [
    game, team, "2018-09-15", game === "G01" ? "08:00:00" : "10:00:00", "School field", score
  ]);
  const tables = [
    table("GAME", [["GameCode","CHAR(3)"],["GameLevel","VARCHAR(20)"],["GameVenue","VARCHAR(40)"]],
      [["G01","Open","School field"],["G02","Open","School field"]], ["GameCode"]),
    table("COACH", [["Coach_ID","CHAR(5)"],["CoachFName","VARCHAR(40)"],["CoachLName","VARCHAR(40)"],["Coach_Phone","VARCHAR(20)"]],
      [["C0001","AISHA","KARIM","010-0000001"],["C0002","DANIAL","HASSAN","010-0000002"],["C0003","NORA","ALI","010-0000003"]],
      ["Coach_ID"]),
    table("TEAM", [["TeamID","CHAR(4)"],["TeamName","VARCHAR(60)"],["CoachID","CHAR(5)"]],
      [["T001","The Red Warrior","C0001"],["T002","Blue Falcons","C0002"],["T003","Green Hornets","C0003"],
        ["T004","Golden Tigers","C0002"],["T005","Silver Stars",null],["T006","Purple Comets",null]],
      ["TeamID"], {CoachID:["COACH","Coach_ID"]}),
    table("GAME_TEAM", [["GameCode","CHAR(3)"],["TeamID","CHAR(4)"],["Date","DATE"],["Time","TIME"],["Venue","VARCHAR(40)"],["Score","INT"]],
      games, ["GameCode","TeamID"], {GameCode:["GAME","GameCode"],TeamID:["TEAM","TeamID"]}),
    table("PLAYER", [["PlayerNo","VARCHAR(12)"],["PlayerName","VARCHAR(80)"],["PlayerAddress","VARCHAR(160)"],
      ["PlayerPosition","VARCHAR(30)"],["PlayerGender","CHAR(1)"],["PlayerDOB","DATE"],["Age","SMALLINT"],["TeamID","CHAR(4)"]],
      players, ["PlayerNo"], {TeamID:["TEAM","TeamID"]})
  ];

  const playerSelect = `SELECT *
FROM PLAYER
WHERE PlayerName LIKE '_A%'
ORDER BY PlayerName DESC;`;
  const ranking = `SELECT TeamID,
       SUM(Score) AS TotalScore
FROM GAME_TEAM
GROUP BY TeamID
ORDER BY TotalScore DESC, TeamID
LIMIT 3;`;
  const rankingByName = `SELECT T.TeamName, SUM(G.Score) AS TotalScore
FROM GAME_TEAM AS G
JOIN TEAM AS T
    ON G.TeamID = T.TeamID
GROUP BY T.TeamID, T.TeamName
ORDER BY TotalScore DESC, T.TeamID
LIMIT 3;`;
  const bestGameScore = sql => sql.replace("SUM(","MAX(").replaceAll("TotalScore","BestScore");
  const playerCoach = `SELECT T.TeamName, P.PlayerNo, P.PlayerName,
       C.CoachFName, C.CoachLName
FROM TEAM AS T
JOIN PLAYER AS P
    ON P.TeamID = T.TeamID
JOIN COACH AS C
    ON C.Coach_ID = T.CoachID
WHERE T.TeamName = 'The Red Warrior';`;

  const exercises = [
    {
      part:"a", title:"Create the PLAYER table", marks:4, kind:"CREATE", table:"PLAYER",
      prompt:"Create the PLAYER table.",
      sql:`CREATE TABLE PLAYER (
    PlayerNo       VARCHAR(12) NOT NULL,
    PlayerName     VARCHAR(80) NOT NULL,
    PlayerAddress  VARCHAR(160),
    PlayerPosition VARCHAR(30),
    PlayerGender   CHAR(1),
    PlayerDOB      DATE,
    Age            SMALLINT,
    TeamID         CHAR(4),
    PRIMARY KEY (PlayerNo),
    FOREIGN KEY (TeamID) REFERENCES TEAM (TeamID)
);`,
      columnTypes:{PLAYERNO:"id",PLAYERNAME:"text",PLAYERADDRESS:"text",PLAYERPOSITION:"text",
        PLAYERGENDER:"text",PLAYERDOB:"date",AGE:"integer",TEAMID:"team"},
      note:"TEAM already exists. Its TeamID is CHAR(4). The other field sizes in the suggested scheme are examples.",
      hint:"Use all eight columns in the printed schema. Identify the primary key and the field that refers to TEAM.",
      explanation:"PlayerNo identifies each player. TeamID refers to the team the player belongs to. Use DATE for PlayerDOB and an integer type for Age."
    },
    {
      part:"b", title:"Add a coach and assign the team", marks:2, kind:"INSERT",
      prompt:"Add a new record to the COACH table that consists of the following values:",
      reference:[["Field","Value"],[["Coach_ID","C0010"],["CoachFName","YUSRI"],["CoachLName","RAMLI"],
        ["Coach_Phone","0111-4556789"],["TeamID","T005"]]],
      commands:[["INSERT","COACH"],["UPDATE","TEAM"]],
      resultSql:`SELECT C.Coach_ID, C.CoachFName, C.CoachLName, C.Coach_Phone, T.TeamID
FROM COACH AS C
LEFT JOIN TEAM AS T ON T.CoachID = C.Coach_ID
WHERE C.Coach_ID = 'C0010';`,
      sql:`INSERT INTO COACH (Coach_ID, CoachFName, CoachLName, Coach_Phone)
VALUES ('C0010', 'YUSRI', 'RAMLI', '0111-4556789');

UPDATE TEAM
SET CoachID = 'C0010'
WHERE TeamID = 'T005';`,
      note:"The paper lists TeamID among the values. The printed schema has no TeamID in COACH. Use the two statements from the suggested scheme. The grid shows the new coach and the assigned team.",
      hint:"Insert the coach into COACH first. Then set the CoachID of team T005.",
      explanation:"COACH stores the coach's details. TEAM.CoachID records who coaches that team. Keep the phone number as text so it retains the full format."
    },
    {
      part:"c", title:"Find players by the second letter", marks:3, kind:"SELECT",
      prompt:"List the details of all players whose second character of the player name is the ‘A’ letter. Arrange the results in descending order by the player name.",
      sql:playerSelect, ordered:true, orderColumns:[1],
      hint:"Think about which LIKE wildcard stands for exactly one character.",
      explanation:"The underscore matches the first character. A must come second. The percent sign allows any remaining characters. DESC puts player names in descending order."
    },
    {
      part:"d", title:"Find the three top-scoring teams", marks:3, kind:"SELECT",
      prompt:"Find the three teams with the highest score.",
      sql:ranking, projections:[[0]], fetchFirst:true,
      answerLabel:"Total score across all games",
      alternateSql:rankingByName,
      otherAnswer:{
        label:"Best score in a single game",
        sql:bestGameScore(ranking),
        alternateSql:bestGameScore(rankingByName),
        explanation:"MAX finds the highest single-game score for each team. ORDER BY ranks those scores, then LIMIT keeps the top three teams."
      },
      note:"The suggested scheme accepts two meanings of highest score. Rank teams by their total across all games or by their best single game. For a tie, use the lower TeamID first.",
      hint:"Decide what highest score means in your answer. Use SUM for a team’s total or MAX for its best game.",
      explanation:"SUM adds each team’s scores. ORDER BY ranks the totals and uses TeamID for ties. LIMIT keeps the first three teams."
    },
    {
      part:"e", title:"Show The Red Warrior’s players and coach", marks:4, kind:"SELECT",
      prompt:"Display the team name of The Red Warrior, with their player number and the player name, including the coach who is in charge for the team.",
      sql:playerCoach,
      alternateSql:playerCoach.replace("C.CoachFName, C.CoachLName","CONCAT(C.CoachFName, ' ', C.CoachLName) AS CoachName"),
      hint:"Get player details from PLAYER and the coach’s name from COACH. TEAM connects them.",
      explanation:"Join PLAYER to TEAM using TeamID, then join TEAM to COACH using CoachID and Coach_ID. Filter by The Red Warrior. The coach’s name can be shown in two columns or as one full name."
    },
    {
      part:"f", title:"Remove the TEAM table", marks:1, kind:"DROP", table:"TEAM",
      excludedTables:["PLAYER","GAME_TEAM"],
      prompt:"Delete the TEAM table from the database.",
      sql:"DROP TABLE TEAM;",
      note:"This part uses a separate copy without PLAYER and GAME_TEAM. Their foreign keys link to TEAM in the full schema. Each other part starts with TEAM in place.",
      hint:"The question asks you to remove the table itself. Which command removes a table definition?",
      explanation:"DROP TABLE removes the table definition and its rows. The grid reports whether TEAM still exists in this copy."
    },
    {
      part:"g", title:"Count teams with at least five players", marks:3, kind:"SELECT",
      prompt:"Calculate how many players for each team. Display the team with the number of players that is equals or greater than 5.",
      sql:`SELECT T.TeamID, T.TeamName, COUNT(P.PlayerNo) AS PlayerCount
FROM TEAM AS T
JOIN PLAYER AS P
    ON P.TeamID = T.TeamID
GROUP BY T.TeamID, T.TeamName
HAVING COUNT(P.PlayerNo) >= 5;`,
      projections:[[0,2],[1,2]],
      hint:"First group the players by team. Use a condition that filters each group after counting.",
      explanation:"COUNT gives the number of players for each team. HAVING keeps teams with five or more players, including teams with exactly five."
    }
  ].map(task => ({...task, id:"dec2018-sports-" + task.part}));

  globalThis.ICT200_SQL_SETS["dec2018-sports"] = {
    name:"Sports Day",
    exam:{
      term:"December 2018",
      reference:"December 2018 · Part B Q6",
      original:"past-papers/dec2018-question.pdf#page=8",
      scheme:"past-papers/dec2018-scheme.pdf#page=10",
      objectives:"#objectives/dec2018/15"
    },
    scenario:"Sports Day at Sekolah Kebangsaan Paya Datuk. The exam uses IBM DB2 and gives the table structure without sample rows. SQL Studio uses practice rows and a browser database. Each part starts with fresh data.",
    tables,
    printedSchema:["GAME","GAME_TEAM","PLAYER","TEAM","COACH"],
    schema:tables.map(item => item.definition).join("\n"),
    fixture:`INSERT INTO PLAYER VALUES ('P018','SALMA','Jalan Melur','Runner','F','2008-03-03',10,'T003');
INSERT INTO PLAYER VALUES ('P019','MAYA','Jalan Mawar','Runner','F','2007-05-07',11,'T001');
INSERT INTO PLAYER VALUES ('P020','LI XIA','Jalan Kenanga','Runner','F','2008-01-01',10,NULL);
INSERT INTO GAME_TEAM VALUES ('G01','T006','2018-09-15','08:00:00','School field',90);
INSERT INTO GAME_TEAM VALUES ('G02','T006','2018-09-15','10:00:00','School field',8);
UPDATE GAME_TEAM SET Score = 33 WHERE GameCode = 'G02' AND TeamID = 'T004';`,
    exercises
  };
})();
