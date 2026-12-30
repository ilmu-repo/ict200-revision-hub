/* Each attempt uses its own in-memory database. Both copies start at the question's stated point. */
(() => {
  const core=globalThis.ICT200_SQL_CORE;
  const stringFunctions = ["CONCAT","CONCAT_WS","FORMAT","LOWER","UPPER","LCASE","UCASE","SUBSTR","SUBSTRING","REPLACE","TRIM","PRINTF","LTRIM","RTRIM"];
  const dateFunctions = ["YEAR","DATE_FORMAT","EXTRACT","STRFTIME"];
  const requiredFunctions = {
    "hire-g":[stringFunctions,"a string function"],
    "recycling-g":[stringFunctions,"a string function"],
    "hire-h":[dateFunctions,"a date function"],
    "recycling-h":[dateFunctions,"a date function"],
    "farm-h":[dateFunctions,"a date-formatting function"]
  };
  function open(SQL,ds,task,variant){
    const db=new SQL.Database();
    try{
      db.run("PRAGMA foreign_keys=ON");
      db.create_function("YEAR",v=>v==null?null:Number(String(v).slice(0,4)));
      db.create_function("DATE_FORMAT",(v,format)=>v==null?null:format.replace(/%[Ymd]/g,k=>String(v).slice(...({"%Y":[0,4],"%m":[5,7],"%d":[8,10]}[k]))));
      db.create_function("UCASE",v=>v==null?null:String(v).toUpperCase());
      db.create_function("LCASE",v=>v==null?null:String(v).toLowerCase());
      db.create_function("CONCAT",(...values)=>values.includes(null)?null:values.join(""));
      db.create_function("CONCAT_WS",(...args)=>{
        const [separator,...values] = args;
        return separator===null?null:values.filter(value=>value!==null).join(separator);
      });
      db.run(ds.schema);
      for(const t of ds.tables){
        const cmd="INSERT INTO "+t.name+" VALUES ("+t.fields.map(()=>"?").join(",")+")";
        for(const row of t.rows)db.run(cmd,row);
      }
      if(variant && ds.fixture)db.run(ds.fixture);
      for (const table of task.excludedTables || []) db.run("DROP TABLE " + table);
      if(task.kind==="CREATE")db.run("DROP TABLE "+task.table);
      if(task.id==="farm-b"){
        db.run("DELETE FROM SALES; DELETE FROM PRODUCT; DELETE FROM STOCK; DELETE FROM ENCLOSURE; INSERT INTO ENCLOSURE VALUES ('A1','Main','North',12)");
      }
      if(task.kind==="SELECT")db.run("PRAGMA query_only=ON");
      return db;
    }catch(e){db.close();throw e;}
  }
  function schemaGrid(db,table){
    const meta=db.exec("PRAGMA table_info("+table+")")[0]?.values||[];
    const fks=db.exec("PRAGMA foreign_key_list("+table+")")[0]?.values||[];
    const unique=db.exec("PRAGMA index_list("+table+")")[0]?.values.filter(r=>r[2] && r[3]!=="pk")||[];
    const indexed=unique.map(r=>db.exec("PRAGMA index_info('"+r[1].replaceAll("'","''")+"')")[0].values.map(i=>String(i[2]).toUpperCase()).sort().join("+"));
    return {columns:["Column","Type","Required","PK","References","Extra unique key"],rows:meta.map(([,name,type,required,,pk])=>[name.toUpperCase(),type.toUpperCase().replace(/\bINTEGER\b/g,"INT").replace(/\s*,\s*/g,","),required||pk?"Yes":"No",pk?"PK":"",fks.filter(r=>r[3].toLowerCase()===name.toLowerCase()).map(r=>(r[2]+"."+r[4]).toUpperCase()).sort().join(", "),indexed.filter(group=>group.split("+").includes(name.toUpperCase())).sort().join(", ")])};
  }
  function schemaMatches(expected, actual, types) {
    const matches = {
      id:/^(?:CHAR|VARCHAR)\([1-9]\d*\)$/,
      text:/^(?:(?:CHAR|VARCHAR)\([1-9]\d*\)|(?:TINY|MEDIUM|LONG)?TEXT)$/,
      date:/^DATE$/,
      integer:/^(?:(?:TINY|SMALL|MEDIUM|BIG)?INT)(?:\(\d+\))?(?: UNSIGNED)?$/,
      team:/^CHAR\(4\)$/
    };
    const model = new Map(expected.rows.map(row => [row[0], row]));
    if (model.size !== actual.rows.length) {
      return {ok:false,message:"Use the eight columns listed for PLAYER in the original schema."};
    }
    for (const [name,type,,pk,reference,unique] of actual.rows) {
      const field = model.get(name);
      if (!field) return {ok:false,message:"Check the column name " + name + " against the PLAYER schema."};
      if (!matches[types[name]].test(type)) {
        return {ok:false,message:"Check the data type for " + name + ". Use a suitable type for its values and match TEAM.TeamID in the reference."};
      }
      if (pk !== field[3] || reference !== field[4] || unique !== field[5]) {
        return {ok:false,message:"Check the keys for " + name + " against the PLAYER schema."};
      }
    }
    return {ok:true,message:"All eight columns and the required keys match."};
  }

  function statementPattern(kind, table) {
    const prefix = {
      CREATE:"CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?",
      INSERT:"INSERT\\s+INTO\\s+",
      UPDATE:"UPDATE\\s+",
      DROP:"DROP\\s+TABLE\\s+(?:IF\\s+EXISTS\\s+)?"
    }[kind];
    return new RegExp("^" + prefix + "(?:`" + table + "`|\"" + table + "\"|" + table + ")(?=\\s|\\(|;|$)", "i");
  }

  function run(db,task,source){
    if(task.kind==="SELECT"){
      const input=core.inspect(source);
      const words=source.replace(/'(?:''|[^'])*'|"(?:[^"]|"")*"|\/\*[\s\S]*?\*\/|(?:--|#)[^\n]*/g," ").toUpperCase();
      if(/\bJOIN\b/.test(words) && !/\b(?:LEFT|RIGHT|FULL|CROSS)\s+(?:OUTER\s+)?JOIN\b/.test(words))input.techniques.add("JOIN");
      if(/\bLEFT\s+(?:OUTER\s+)?JOIN\b/.test(words))input.techniques.add("LEFT JOIN");
      // Translate MySQL’s EXTRACT(YEAR FROM value) to the browser engine’s YEAR().
      const sql = input.functions.has("EXTRACT") ? input.sql.replace(/'(?:''|[^'])*'|"(?:[^"]|"")*"|`(?:[^`]|``)*`|\/\*[\s\S]*?\*\/|--[^\n]*|\bEXTRACT\s*\(\s*YEAR\s+FROM\s+/gi,
        match => /^EXTRACT/i.test(match) ? "YEAR(" : match) : input.sql;
      const portable = task.fetchFirst
        ? sql.replace(/\s+FETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY\s*(;?)\s*$/i, " LIMIT $1$2")
        : sql;
      const result=core.query(db,portable);
      if(task.yearColumn!==undefined)for(const r of result.rows){const i=task.yearColumn;if(/^\d{4}$/.test(String(r[i])))r[i]=Number(r[i]);}
      return {result,input};
    }
    const clean=source.replace(/^\s*(?:(?:--|#)[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*/,"").trim();
    const commands = task.commands || [[task.kind,task.table]];
    const patterns = commands.map(([kind,table]) => statementPattern(kind,table));
    const multiInsert = task.id === "farm-b";
    let count=0,affected=0;
    for(const stmt of db.iterateStatements(clean)){
      const sql=stmt.getSQL().replace(/^\s*(?:(?:--)[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*/,"").trim();
      const position = multiInsert ? 0 : count;
      const allowed = patterns[position];
      if (!allowed || !allowed.test(sql)) {
        const guidance = commands.map(([kind,table])=>kind+" on "+table).join(", followed by ");
        throw Error("Use " + guidance + (commands.length===1 ? " for this exercise." : "."));
      }
      if (!task.commands && task.kind==="INSERT" && !multiInsert && !/^\s*\(/.test(sql.replace(allowed,""))) {
        throw Error("Include the list of column names after the table name.");
      }
      count++;
      while(stmt.step()){}
      if (commands[position][0] !== "CREATE" && commands[position][0] !== "DROP") {
        affected+=db.getRowsModified();
      }
    }
    if(!count)throw Error("Enter a statement first.");
    if(count<commands.length) throw Error("Also " + commands[count].join(" ") + " to complete this part.");
    let result;
    if(task.kind==="CREATE"){
      result=schemaGrid(db,task.table);
    } else if(task.kind==="DROP"){
      result=core.query(db,`SELECT '${task.table}' AS TableName,
        CASE WHEN EXISTS (
          SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '${task.table}' COLLATE NOCASE
        ) THEN 'Present' ELSE 'Removed' END AS Status`);
    } else {
      result=core.query(db,task.resultSql || "SELECT * FROM "+task.table);
    }
    const changes=task.commands && commands.map(([,table])=>core.query(db,"SELECT * FROM "+table));
    return {result,affected,changes,input:{ordered:false,techniques:new Set()}};
  }

  function attempt(SQL, dataset, task, source, variant, models = false) {
    const db=open(SQL,dataset,task,variant);
    try {
      const output=run(db,task,source);
      if (models) {
        const forms = ({columns,rows}) => (task.projections || []).map(indexes=>({
          columns:indexes.map(i=>columns[i]),
          rows:rows.map(row=>indexes.map(i=>row[i]))
        }));
        output.forms = [output.result,...forms(output.result)];
        if (task.alternateSql) {
          const alternate = run(db,task,task.alternateSql).result;
          output.forms.push(alternate,...forms(alternate));
        }
      }
      return output;
    } finally {
      db.close();
    }
  }

  function expected(SQL, dataset, task) {
    return attempt(SQL,dataset,task,task.sql,false).result;
  }

  function grade(SQL,ds,task,source,checking){
    let expected,actual,comparison,affected,acceptedForms;
    const start=performance.now();
    for(const variant of (checking?[false,true]:[false])){
      const student=attempt(SQL,ds,task,source,variant);
      if(!variant){actual=student.result;affected=student.affected;}
      if(!checking)break;
      const model=attempt(SQL,ds,task,task.sql,variant,true);
      const criteria = task.id === "farm-d" ? {...task,aliases:undefined} :
        task.id === "farm-e" ? {...task,orderColumns:[2]} : task;
      const evaluated=model.forms.map((form,index)=>({
        form,index,
        comparison:task.columnTypes ? schemaMatches(form,student.result,task.columnTypes) :
          core.compare(form,student.result,criteria,student.input.ordered)
      }));
      const matches=evaluated.filter(entry=>entry.comparison.ok && (!variant || acceptedForms.has(entry.index)));
      const closest = matches[0] || evaluated.find(entry=>
        entry.form.columns.length===student.result.columns.length && (!variant || acceptedForms.has(entry.index))
      ) || evaluated[0];
      if(!variant){
        acceptedForms=new Set(matches.map(entry=>entry.index));
        expected=closest.form;
      }
      comparison=closest.comparison;
      if(!matches.length && comparison.ok) {
        comparison={ok:false,message:"Use the same output columns on both samples."};
      }
      if(comparison.ok && task.commands){
        const unchanged=model.changes.every((grid,i)=>core.compare(grid,student.changes[i],{},false).ok);
        if(!unchanged || student.affected!==model.affected){
          comparison={ok:false,message:"Add the requested coach and assign only team T005. Leave all other rows unchanged."};
        }
      }
      if(comparison.ok && task.technique && !student.input.techniques.has(task.technique))comparison={ok:false,message:"Your rows match. The question also asks you to use "+({subquery:"a subquery",CASE:"a CASE expression"}[task.technique]||task.technique)+"."};
      const required = requiredFunctions[task.id];
      if (comparison.ok && required && !required[0].some(name=>student.input.functions.has(name))) {
        comparison = {ok:false,message:"Your rows match. The question also asks you to use " + required[1] + "."};
      }
      if (comparison.ok && task.kind === "UPDATE" && student.affected !== model.affected) {
        comparison = {ok:false,message:"The grid matches, but the UPDATE also affected other rows. Use WHERE to select only the requested record."};
      }
      if(!comparison.ok){if(variant)comparison.message="Your grid matches the first data. Check the rule on a second sample. "+comparison.message;break;}
    }
    return {expected,actual,comparison,affected,elapsed:performance.now()-start};
  }
  globalThis.ICT200_PRACTICE_ENGINE={grade,expected};
})();
