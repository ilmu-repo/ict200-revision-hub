(() => {
  "use strict";

  const pad = value => String(value).padStart(2,"0");
  const monthNames = ["January","February","March","April","May","June",
    "July","August","September","October","November","December"];
  function calendarDate(year,month,day) {
    const date = new Date(0);
    date.setUTCFullYear(year,month,day);
    return date;
  }
  function readDate(value) {
    const parts = /^\s*(\d{4})-(\d\d)-(\d\d)(?=$|[ T])/.exec(String(value));
    if (!parts) return null;
    const [,year,month,day] = parts.map(Number);
    const date = calendarDate(year,month-1,day);
    return date.getUTCFullYear()===year && date.getUTCMonth()===month-1 && date.getUTCDate()===day ? date : null;
  }
  function displayDate(date) {
    return String(date.getUTCFullYear()).padStart(4,"0")+"-"+pad(date.getUTCMonth()+1)+"-"+pad(date.getUTCDate());
  }
  function formatDate(date,format) {
    if (format==null) return null;
    const year=String(date.getUTCFullYear()).padStart(4,"0");
    const month=date.getUTCMonth(), day=date.getUTCDate();
    const items={Y:year,y:year.slice(-2),m:pad(month+1),c:String(month+1),d:pad(day),e:String(day),
      M:monthNames[month],b:monthNames[month].slice(0,3),"%":"%"};
    return String(format).replace(/%([A-Za-z%])/g,(_,key)=>items[key]??key);
  }
  function shiftDate(value,amount,unit) {
    const date=readDate(value);
    if (!date || amount==null || !Number.isInteger(Number(amount))) return null;
    amount=Number(amount);
    if (unit==="DAY") date.setUTCDate(date.getUTCDate()+amount);
    else {
      const day=date.getUTCDate();
      date.setUTCMonth(date.getUTCMonth()+amount*(unit==="YEAR"?12:1),1);
      const lastDay=calendarDate(date.getUTCFullYear(),date.getUTCMonth()+1,0).getUTCDate();
      date.setUTCDate(Math.min(day,lastDay));
    }
    if (!Number.isFinite(+date) || date.getUTCFullYear()<1 || date.getUTCFullYear()>9999) return null;
    return displayDate(date);
  }
  function truncate(value,places) {
    if(value==null || places==null) return null;
    const shift=(number,count)=>{
      const [digits,power="0"]=String(number).split("e");
      return Number(digits+"e"+(Number(power)+count));
    };
    const count=Math.max(-308,Math.min(308,Math.trunc(Number(places))));
    const shifted=shift(Number(value),count);
    return Number.isFinite(shifted) ? shift(Math.trunc(shifted),-count) : Number(value);
  }

  function registerMysqlFunctions(db) {
    const fromDate = (value,fn,...args) => {
      const date=readDate(value);
      return date ? fn(date,...args) : null;
    };
    db.create_function("YEAR",value=>fromDate(value,date=>date.getUTCFullYear()));
    db.create_function("MONTH",value=>fromDate(value,date=>date.getUTCMonth()+1));
    db.create_function("DAYOFMONTH",value=>fromDate(value,date=>date.getUTCDate()));
    db.create_function("DATE_FORMAT",(value,format)=>fromDate(value,formatDate,format));
    db.create_function("DATEDIFF",(later,earlier)=>{
      const start=readDate(earlier),end=readDate(later);
      return start && end ? (end-start)/86400000 : null;
    });
    db.create_function("LAST_DAY",value=>fromDate(value,date=>displayDate(calendarDate(date.getUTCFullYear(),date.getUTCMonth()+1,0))));
    db.create_function("ICT200_DATE_SHIFT",shiftDate);
    db.create_function("CHAR_LENGTH",value=>value==null ? null : Array.from(String(value)).length);
    db.create_function("TRUNCATE",truncate);
    db.create_function("MOD",(value,divisor)=>value==null||divisor==null||!Number(divisor) ? null : Number(value)%Number(divisor));
    db.create_function("UCASE",value=>value==null ? null : String(value).toUpperCase());
    db.create_function("LCASE",value=>value==null ? null : String(value).toLowerCase());
    // sql.js passes the function's length to SQLite. SQLite uses -1 for variable arity.
    const variadic=(name,fn)=>db.create_function(name,Object.defineProperty(fn,"length",{value:-1}));
    variadic("CONCAT",(...values)=>values.includes(null) ? null : values.join(""));
    variadic("CONCAT_WS",(...args)=>{
      const [separator,...values]=args;
      return separator==null ? null : values.filter(value=>value!==null).join(separator);
    });
  }

  // The lab uses whole day, month and year intervals on dates. Leave quoted
  // values, quoted identifiers and comments intact while rewriting syntax.
  function mysqlSelect(sql) {
    const dateArgument=String.raw`(?:'(?:''|[^'])*'|(?:[A-Za-z_][\w$]*|\x60[^\x60]+\x60)(?:\s*\.\s*(?:[A-Za-z_][\w$]*|\x60[^\x60]+\x60))*)`;
    const syntax=new RegExp(String.raw`'(?:''|[^'])*'|"(?:""|[^"])*"|\x60(?:\x60\x60|[^\x60])*\x60|/\*[\s\S]*?\*/|--[^\n]*|\bEXTRACT\s*\(\s*YEAR\s+FROM\s+|\bDATE_(ADD|SUB)\s*\(\s*(`+dateArgument+String.raw`)\s*,\s*INTERVAL\s+([+-]?\d+)\s+(DAY|MONTH|YEAR)\s*\)|\bCURRENT_(?:DATE|TIME)\s*\(\s*\)`,"gi");
    return sql.replace(syntax,(match,operation,value,amount,unit)=>{
      if (operation) return "ICT200_DATE_SHIFT("+value+","+Number(amount)*(operation.toUpperCase()==="SUB"?-1:1)+",'"+unit.toUpperCase()+"')";
      if (/^EXTRACT/i.test(match)) return "YEAR(";
      if (/^CURRENT_/i.test(match)) return match.replace(/\s*\(\s*\)$/,"");
      return match;
    });
  }

  // Ignore comments and quoted text while locating statement boundaries and
  // the final query's ORDER BY. The database parser validates the SQL itself.
  function inspect(source) {
    if (!source || source.length > 5000 || source.includes("\0")) {
      throw Error("Enter one SELECT statement of up to 5,000 characters.");
    }
    const top = [];
    const techniques = new Set();
    const functions = new Set();
    let sql = "", depth = 0, ended = false;
    for (let i=0; i<source.length;) {
      const c = source[i];
      if (/\s/.test(c)) {sql+=c; i++; continue;}
      if (c==="#" || source.startsWith("--",i)) {
        const boundary = source.indexOf("\n",i);
        const end = boundary===-1 ? source.length : boundary;
        sql += "-- " + source.slice(i+(c==="#"?1:2),end);
        i=end;
        continue;
      }
      if (source.startsWith("/*",i)) {
        const end = source.indexOf("*/",i+2);
        if (end===-1) throw Error("Close the block comment with */.");
        if (source[i+2]==="!") throw Error("Run a SELECT statement without executable MySQL comments in this studio.");
        sql += source.slice(i,end+2);
        i=end+2;
        continue;
      }
      if (ended) throw Error("Run one SELECT statement at a time.");
      if (c==="'" || c==='"' || c==="`" || c==="[") {
        const close = c==="[" ? "]" : c;
        let end=i+1;
        while (end<source.length) {
          if (source[end]!==close) {end++;continue;}
          if (source[end+1]===close && c!=="[") {end+=2;continue;}
          break;
        }
        if (end===source.length) throw Error("Close the quoted value or identifier.");
        sql+=source.slice(i,end+1);
        if (depth===0) top.push("quoted");
        i=end+1;
        continue;
      }
      if (c===";") ended=true;
      if (c==="(") depth++;
      if (c===")") depth--;
      const word=/^[A-Za-z_][A-Za-z0-9_$]*/.exec(source.slice(i))?.[0];
      if (word) {
        if (/^\s*\(/.test(source.slice(i + word.length))) functions.add(word.toUpperCase());
        if (depth>0 && word.toUpperCase()==="SELECT") techniques.add("subquery");
        if (word.toUpperCase()==="CASE") techniques.add("CASE");
        if (depth===0) top.push(word.toUpperCase());
        sql+=word;
        i+=word.length;
      } else {
        sql+=c;
        i++;
      }
    }
    if (top[0]==="USE") throw Error("The practice database is already selected. Run your SELECT statement.");
    if (!["SELECT","WITH"].includes(top[0])) throw Error("This studio runs read-only SELECT queries. Enter a SELECT, with an optional WITH clause.");
    return {sql,techniques,functions,ordered:top.some((word,i)=>word==="ORDER" && top[i+1]==="BY")};
  }


  // Positions let the DDL/DML adapter change syntax without touching quoted values or comments.
  function sqlTokens(sql) {
    const pattern = /\/\*[\s\S]*?\*\/|--[^\n]*|#[^\n]*|'(?:\\[\s\S]|''|[^'\\])*'|"(?:\\[\s\S]|""|[^"\\])*"|\x60(?:\x60\x60|[^\x60])*\x60|[A-Za-z_][\w$]*|\d+|[^\s]/g;
    let depth = 0;
    const tokens = [];
    for (const match of sql.matchAll(pattern)) {
      const raw = match[0];
      if (raw.startsWith("/*") || raw.startsWith("--") || raw[0] === "#") continue;
      if (raw === ")") depth--;
      const word = /^[A-Za-z_]/.test(raw) ? raw.toUpperCase() : null;
      const name = raw[0] === "\x60" ? raw.slice(1,-1).replaceAll("\x60\x60","\x60").toUpperCase() : word;
      tokens.push({raw,word,name,depth,start:match.index,end:match.index+raw.length});
      if (raw === "(") depth++;
    }
    return tokens;
  }

  function mysqlStatement(sql) {
    const edits = [];
    const outer = sqlTokens(sql).filter(token => token.depth === 0);
    let start = 0;
    for (let end=start; end<=outer.length; end++) {
      if (end<outer.length && outer[end].raw!==";") continue;
      const statement = outer.slice(start,end);
      start = end+1;
      const [verb,table] = statement.map(token=>token.word);
      if (verb==="CREATE" && table==="TABLE") {
        const close = statement.findIndex(token=>token.raw===")");
        const [engine,equals,value] = close===-1 ? [] : statement.slice(close+1);
        if (engine?.word==="ENGINE") {
          const storage = equals?.raw==="=" ? value : equals;
          if (storage?.name!=="INNODB") {
            throw Error("The practice database uses InnoDB. Use ENGINE = InnoDB or omit the engine option.");
          }
          edits.push([engine.start,storage.end,""]);
        }
      }
      if (verb==="INSERT") {
        const values = statement.findIndex(token=>token.word==="VALUES");
        if (values>=0) {
          for (let i=values+1; i<statement.length; i++) {
            if (statement[i].word==="ROW" && statement[i+1]?.raw==="(" &&
                (i===values+1 || statement[i-1].raw===",")) {
              edits.push([statement[i].start,statement[i].end,""]);
            }
          }
        }
      }
      if (verb==="UPDATE") {
        const set = statement.findIndex(token=>token.word==="SET");
        // A single table with its own optional alias. Qualifiers on assignment
        // targets are valid in MySQL but are omitted in the browser engine.
        const prefix = statement.slice(1,set);
        if (set<0 || !prefix.every(token=>token.name) || prefix.length>3) continue;
        const relation = prefix.at(-1)?.name;
        const alias = prefix.length===2 ? prefix[1] : null;
        if (alias) edits.push([alias.start,alias.start,"AS "]);
        for (let i=set+1; i<statement.length && statement[i].word!=="WHERE"; i++) {
          const [owner,dot,column,equals] = statement.slice(i,i+4);
          if ((i===set+1 || statement[i-1].raw===",") && owner.name===relation &&
              dot?.raw==="." && column?.name && equals?.raw==="=") {
            edits.push([owner.start,column.start,""]);
          }
        }
      }
    }
    return edits.sort((a,b)=>b[0]-a[0]).reduce((value,[start,end,text])=>
      value.slice(0,start)+text+value.slice(end),sql);
  }

  function bareColumn(tokens) {
    if (tokens.length===1 && tokens[0].name) return ["",tokens[0].name];
    if (tokens.length===3 && tokens[0].name && tokens[1].raw==="." && tokens[2].name) {
      return [tokens[0].name,tokens[2].name];
    }
    return null;
  }

  function splitColumns(tokens) {
    const items=[[]];
    for (const token of tokens) {
      if (!token.depth && token.raw===",") items.push([]);
      else items.at(-1).push(token);
    }
    return items;
  }

  // Check the course's simple GROUP BY reports. Defer complex expressions and
  // dependencies across different tables instead of guessing from sample rows.
  function checkGrouping(tokens,tables) {
    const words=tokens.filter(token=>!token.depth);
    const select=words.findIndex(token=>token.word==="SELECT");
    const from=words.findIndex((token,i)=>i>select && token.word==="FROM");
    const group=words.findIndex((token,i)=>i>from && token.word==="GROUP" && words[i+1]?.word==="BY");
    if (from<0 || group<0 || words.some(token=>["WHERE","UNION","INTERSECT","EXCEPT"].includes(token.word))) return;
    const sources=new Map();
    const reserved = new Set(["ON","USING","GROUP","JOIN","INNER","LEFT","RIGHT","OUTER","CROSS","NATURAL"]);
    for (let i=from; i<group; i++) {
      if (!["FROM","JOIN"].includes(words[i].word)) continue;
      let name=words[i+1]?.name;
      let next=i+2;
      if (words[next]?.raw===".") {name=words[next+1]?.name;next+=2;}
      const table=tables.find(t=>t.name.toUpperCase()===name);
      if (!table) return;
      const alias=words[next]?.word==="AS" ? words[next+1]?.name : words[next]?.name;
      sources.set(alias && !reserved.has(alias) ? alias : name,table.fields);
    }
    const resolve = column => {
      if (!column) return null;
      const [owner,name]=column;
      const candidates=[...sources].filter(([key,fields])=>(!owner || key===owner) &&
        fields.some(field=>field.name.toUpperCase()===name));
      return candidates.length===1 ? [candidates[0][0],name] : null;
    };
    const selection=splitColumns(tokens.filter(token=>token.start>words[select].start && token.start<words[from].start));
    const aliases=new Map();
    const selected=selection.map((part,i)=>{
      if (i===0 && ["DISTINCT","ALL"].includes(part[0]?.word)) part=part.slice(1);
      const as=part.findIndex(token=>!token.depth && token.word==="AS");
      if (as>=0 && part[as+1]?.name) aliases.set(part[as+1].name,i);
      return resolve(bareColumn(as<0 ? part : part.slice(0,as)));
    });
    const end=words.find((token,i)=>i>group && ["ORDER","HAVING","LIMIT","FETCH","WINDOW"].includes(token.word))?.start ?? Infinity;
    const grouped=splitColumns(tokens.filter(token=>token.start>=words[group+1].end && token.start<end && token.raw!==";"))
      .map(part=>{
        if (part.length===1 && /^\d+$/.test(part[0].raw)) return selected[Number(part[0].raw)-1];
        if (part.length===1 && aliases.has(part[0].name)) return selected[aliases.get(part[0].name)];
        return resolve(bareColumn(part));
      });
    if (!grouped.length || grouped.some(column=>!column)) return;
    const owner=grouped[0][0];
    if (!grouped.every(column=>column[0]===owner)) return;
    const groupNames=new Set(grouped.map(column=>column[1]));
    const key=sources.get(owner).filter(field=>field.pk);
    if (key.length && key.every(field=>groupNames.has(field.name.toUpperCase()))) return;
    const ungrouped=selected.find(column=>column && column[0]===owner && !groupNames.has(column[1]));
    if (ungrouped) throw Error("MySQL cannot select "+ungrouped[1]+" with this GROUP BY. Group by the column or its table's primary key, or use an aggregate where the question calls for one.");
  }

  function validateMysqlSelect(sql,tables) {
    const tokens=sqlTokens(sql);
    const unsupported={STRFTIME:"Use YEAR, EXTRACT or DATE_FORMAT for dates.",
      PRINTF:"Use a MySQL function such as CONCAT for text.",
      JULIANDAY:"Use DATEDIFF for day differences.",TYPEOF:"Use a MySQL expression."};
    for (const [index,token] of tokens.entries()) {
      if (tokens[index+1]?.raw!=="(") continue;
      if (Object.hasOwn(unsupported,token.name)) {
        throw Error(token.name+" is a SQLite function. "+unsupported[token.name]);
      }
      if (token.word==="CAST") {
        const close=tokens.findIndex((entry,i)=>i>index && entry.raw===")" && entry.depth===token.depth);
        const asText=close>index && tokens[close-1]?.word==="TEXT" && tokens[close-2]?.word==="AS";
        if (asText) throw Error("Use CAST(... AS CHAR) for text in MySQL.");
      }
    }
    checkGrouping(tokens,tables);
  }


  function query(db, sql) {
    const stmt = db.prepare(sql);
    try {
      const columns = stmt.getColumnNames();
      if (!columns.length) throw Error("Enter a read-only query that returns a result grid.");
      if (columns.length>24) throw Error("Select up to 24 columns in this studio.");
      const rows = [];
      while (stmt.step()) {
        if (rows.length>=500) throw Error("The grid limit is 500 rows. Add a LIMIT or narrow the filter.");
        rows.push(stmt.get().map(value => {
          if (typeof value === "string" && value.length>4000) throw Error("A value in the result is too long to display.");
          if (ArrayBuffer.isView(value)) throw Error("This studio displays numbers, text and NULL values.");
          return value;
        }));
      }
      return {columns,rows};
    } finally {
      stmt.free();
    }
  }

  // SQL results can contain identical rows. Compare a multiset so DISTINCT
  // cannot pass when the exercise asks for one row per underlying record.
  const rowKey = row => JSON.stringify(row.map(value=>typeof value==="number" ? Number(value.toFixed(9)) : value));
  function frequencies(rows) {
    const counts=new Map();
    rows.map(rowKey).forEach(key=>counts.set(key,(counts.get(key)||0)+1));
    return counts;
  }
  function difference(expected,actual) {
    const needed = frequencies(expected);
    const given = frequencies(actual);
    let missing=0,extra=0;
    for (const [key,count] of needed) missing+=Math.max(count-(given.get(key)||0),0);
    for (const [key,count] of given) extra+=Math.max(count-(needed.get(key)||0),0);
    return {missing,extra};
  }

  function compare(expected, actual, exercise, ordered) {
    if (actual.columns.length!==expected.columns.length) {
      return {ok:false, message:`Your grid has ${actual.columns.length} column(s). The task asks for ${expected.columns.length}. Check the SELECT list.`};
    }
    for (const [index, name] of Object.entries(exercise.aliases || {})) {
      if (actual.columns[index].toUpperCase()!==name) return {ok:false,message:`Name column ${Number(index)+1} ${name} using AS.`};
    }
    const {missing,extra} = difference(expected.rows,actual.rows);
    if (missing || extra) {
      const permutation = expected.columns.map(name=>actual.columns.findIndex(column=>column.toUpperCase()===name.toUpperCase()));
      if (permutation.every(index=>index>=0) && new Set(permutation).size===permutation.length && permutation.some((index,i)=>index!==i)) {
        const reordered=actual.rows.map(row=>permutation.map(index=>row[index]));
        const delta=difference(expected.rows,reordered);
        if (!delta.missing && !delta.extra) return {ok:false,message:"The values are right. Put the columns in the order requested."};
      }
      return {ok:false,message:`Your grid has ${actual.rows.length} row(s). The expected grid has ${expected.rows.length}. ${missing} expected row(s) are missing and ${extra} returned row(s) are extra or different.`};
    }
    if (exercise.ordered && !ordered) {
      return {ok:false,message:"The rows match. Add ORDER BY to guarantee the requested sort order."};
    }
    const sortKey = exercise.orderColumns ? row => rowKey(exercise.orderColumns.map(index=>row[index])) : rowKey;
    if (exercise.ordered && expected.rows.some((row,i)=>sortKey(row)!==sortKey(actual.rows[i]))) {
      return {ok:false,message:"The rows match, but their order differs. Check ORDER BY, its directions, and any tie-breaker."};
    }
    return {ok:true,message:"Your result matches the expected grid."};
  }

  globalThis.ICT200_SQL_CORE = {inspect,query,compare,registerMysqlFunctions,mysqlSelect,mysqlStatement,validateMysqlSelect};
})();
