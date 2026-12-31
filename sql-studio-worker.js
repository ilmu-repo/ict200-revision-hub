/* global importScripts, initSqlJs, ICT200_THEMEPARK_SQL, ICT200_SQL_EXERCISES, ICT200_SQL_CORE */
importScripts("vendor/sqljs/sql-wasm.js","themepark-sql-data.js","sql-practice-sets.js","sql-exam-sets.js","sql-studio-content.js","sql-studio-core.js","sql-practice-engine.js");

const engine = initSqlJs({locateFile:file=>new URL("vendor/sqljs/"+file,self.location.href).href});

function openDatabase(SQL, dataset, secondSample = false) {
  const db = new SQL.Database();
  try {
    db.run("PRAGMA foreign_keys=ON;");
    db.run("ATTACH DATABASE ':memory:' AS THEMEPARKDB;");
    ICT200_SQL_CORE.registerMysqlFunctions(db);
    db.run(dataset.seed);
    if(secondSample) db.run(dataset.fixture);
    db.run("PRAGMA query_only=ON;");
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

self.onmessage = async ({data}) => {
  const practice=Object.values(ICT200_SQL_SETS).find(ds=>ds.exercises.some(t=>t.id===data.exercise));
  if(practice){
    try{
      const task=practice.exercises.find(t=>t.id===data.exercise);
      const SQL = await engine;
      const result = data.preview
        ? ICT200_PRACTICE_ENGINE.previews(SQL,practice,task)
        : ICT200_PRACTICE_ENGINE.grade(SQL,practice,task,data.sql,data.check);
      self.postMessage({id:data.id,...result});
    }catch(e){self.postMessage({id:data.id,error:String(e.message||e)});}
    return;
  }
  const exercise=ICT200_SQL_EXERCISES.find(t=>t.id===data.exercise);
  const dataset=ICT200_THEMEPARK_SQL;
  if (!exercise) return;
  let base, checkCopy;
  try {
    const SQL = await engine;
    const input = ICT200_SQL_CORE.inspect(data.sql.trim());
    ICT200_SQL_CORE.validateMysqlSelect(input.sql,dataset.tables);
    const sql = ICT200_SQL_CORE.mysqlSelect(input.sql);
    base = openDatabase(SQL,dataset);
    const start = performance.now();
    const actual = ICT200_SQL_CORE.query(base,sql);
    const elapsed = performance.now()-start;
    const response = {actual,elapsed};
    if (data.check) {
      const model = ICT200_SQL_CORE.mysqlSelect(exercise.sql);
      const expected = ICT200_SQL_CORE.query(base,model);
      const comparison = ICT200_SQL_CORE.compare(expected,actual,exercise,input.ordered);
      response.expected = expected;
      response.comparison = comparison;
      if (comparison.ok && exercise.technique && !input.techniques.has(exercise.technique)) {
        response.comparison={ok:false,message:"Your Result Grid matches. This part also asks you to use "+
          (exercise.technique==="CASE"?"a CASE expression to choose the rate band.":"a subquery to find the equipment to leave out.")};
      }
      if (response.comparison.ok) {
        checkCopy = openDatabase(SQL,dataset,true);
        const variantExpected = ICT200_SQL_CORE.query(checkCopy,model);
        const variantActual = ICT200_SQL_CORE.query(checkCopy,sql);
        const variant = ICT200_SQL_CORE.compare(variantExpected,variantActual,exercise,input.ordered);
        if (!variant.ok) {
          response.comparison = {ok:false,message:"Your lab sample is correct. Compare the grids from the second sample below. " + variant.message};
          response.secondSample = {actual:variantActual,expected:variantExpected};
        }
      }
    }
    self.postMessage({id:data.id,...response});
  } catch (error) {
    const message = String(error.message || error);
    let feedback = message;
    if (/no such (table|column)/i.test(message)) {
      feedback = message + ". Check the table and column names in Schemas.";
    } else if (/no such function/i.test(message)) {
      feedback = message + ". Try a function used in this exercise, or test the expression in Workbench.";
    } else if (/readonly/i.test(message)) {
      feedback = "The practice data is read-only. Use SELECT to retrieve rows.";
    }
    self.postMessage({id:data.id,error:feedback});
  } finally {
    checkCopy?.close();
    base?.close();
  }
};
