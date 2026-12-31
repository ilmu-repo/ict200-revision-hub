(() => {
  "use strict";

  const themepark=window.ICT200_SQL_EXERCISES;
  const sets=window.ICT200_SQL_SETS;
  const exercises=[...themepark,...Object.values(sets).flatMap(s=>s.exercises)];
  const STORAGE = "ict200-sql-drafts-v1";
  const priceColumns = new Set(["TICKET_PRICE","LINE_PRICE","HOUR_RATE","DAILYRATE","LINECHARGE"]);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className=className;
    if (text!==undefined) node.textContent=text;
    return node;
  }
  function button(text, className = "button") {
    const control = element("button",className,text);
    control.type="button";
    return control;
  }
  function load() {
    try {
      const result = JSON.parse(window.ICT200_STORE.getItem(STORAGE));
      if (result && typeof result.drafts==="object" && result.drafts!==null) return result;
    } catch (_) { /* Use a fresh attempt when storage is unavailable. */ }
    return {active:exercises[0].id,drafts:{}};
  }
  function save(state) {
    try { window.ICT200_STORE.setItem(STORAGE,JSON.stringify(state)); } catch (_) { /* Keep the current draft open. */ }
  }
  function clearSaved() {
    try { window.ICT200_STORE.removeItem(STORAGE); } catch (_) { /* Storage is unavailable. */ }
  }

  function schemas(dataset,exercise) {
    const details = element("details","sql-schemas");
    details.append(element("summary",null,"Tables and sample rows"));
    const list = element("div","sql-schema-list");
    dataset.tables.forEach(table=>{
      if (exercise?.excludedTables?.includes(table.name) || (exercise?.kind==="CREATE" && table.name===exercise.table)) return;
      if(exercise?.id==="farm-b")table={...table,rows:table.name==="ENCLOSURE"?[["A1","Main","North",12]]:table.name==="CUSTOMER"?table.rows:[]};
      const entry = element("details","sql-schema-table");
      const fields = element("ul");
      table.fields.forEach(field=>{
        const row = element("li",null,field.name + " · " + field.type);
        if (field.pk) row.append(element("span","sql-schema-key","PK"));
        if (field.fk) row.append(element("span","sql-schema-key","FK → "+field.fk));
        fields.append(row);
      });
      entry.append(element("summary",null,table.name),fields);
      if(table.rows) entry.append(grid({columns:table.fields.map(f=>f.name),rows:table.rows},table.name+" sample rows"));
      list.append(entry);
    });
    details.append(list);
    return details;
  }

  function grid(result, title) {
    const region = element("div","sql-grid");
    region.tabIndex=0;
    region.setAttribute("role","region");
    region.setAttribute("aria-label",title);
    if (result.columns.length >= 5) region.classList.add("sql-wide-grid");
    const table = element("table");
    const caption = element("caption",null,title);
    if (result.columns.length >= 5) caption.append(element("span","sql-scroll-note","Scroll to see all columns"));
    const head = element("thead");
    const headers = element("tr");
    result.columns.forEach(name=>{
      const heading = element("th",null,name);
      heading.scope="col";
      headers.append(heading);
    });
    head.append(headers);
    const body = element("tbody");
    result.rows.forEach(data=>{
      const row = element("tr");
      data.forEach((value,index)=>{
        const display = value===null ? "NULL" : typeof value==="number" && priceColumns.has(result.columns[index].toUpperCase()) ?
          value.toFixed(2) : String(value);
        row.append(element("td",value===null?"sql-null":null,display));
      });
      body.append(row);
    });
    if (!result.rows.length) {
      const row = element("tr");
      const blank = element("td","muted","No rows returned");
      blank.colSpan=result.columns.length;
      row.append(blank);
      body.append(row);
    }
    table.append(caption,head,body);
    region.append(table);
    return region;
  }

  function disclosure(label,...children) {
    const node=element("details","sql-schemas");
    node.append(element("summary",null,label),...children);
    return node;
  }
  function workedQuery(sql, tableNames) {
    const code=element("pre","sql-worked");
    const tokens=sql.match(/--[^\n]*|#[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*(?:'|$)|"(?:""|[^"])*(?:"|$)|[A-Za-z_][\w$]*|\d+(?:\.\d+)?|\s+|./g)||[];
    let previous="";
    for(const [i,token] of tokens.entries()){
      let style="";
      if(/^(?:--|#|\/\*)/.test(token))style="comment";
      else if(/^['"]/.test(token))style="string";
      else if(/^\d/.test(token))style="number";
      else if(/^(SELECT|FROM|INNER|OUTER|LEFT|RIGHT|CROSS|JOIN|USING|ON|AS|WHERE|NOT|EXISTS|AND|OR|ORDER|GROUP|BY|HAVING|LIMIT|DESC|ASC|CASE|WHEN|THEN|ELSE|END|IN|IS|NULL|BETWEEN|LIKE|DISTINCT|CREATE|TABLE|PRIMARY|FOREIGN|KEY|REFERENCES|INSERT|INTO|VALUES|UPDATE|SET|WITH|DROP|EXISTS|FETCH|FIRST|NEXT|ROW|ROWS|ONLY|INT|VARCHAR|CHAR|DATE|TIME|DECIMAL|UNSIGNED|SMALLINT|INTERVAL)$/i.test(token))style="keyword";
      else if(/^(COUNT|SUM|AVG|MIN|MAX|DATE_FORMAT|YEAR|CONCAT|UPPER|LOWER|ROUND|LENGTH)$/i.test(token))style="function";
      else if(/^[a-z_]/i.test(token)){
        const introducesTable=/^(FROM|JOIN|INTO|UPDATE|REFERENCES|TABLE)$/i.test(previous);
        style=tableNames.has(token.toUpperCase()) || introducesTable ? "table" :
          tokens[i+1]==="." ? "qualifier" : "identifier";
      }
      else if(/^[=<>+*\/!%-]$/.test(token))style="operator";
      code.append(style?element("span","sql-"+style,token):document.createTextNode(token));
      if(token.trim())previous=token;
    }
    return code;
  }
  function reviewClue(task,actual,expected) {
    if(actual.columns.length!==3 || actual.columns[0].toLowerCase()!=="equipmentcode") return task.hint;
    const values=new Map(actual.rows.map(row=>[row[0],row[2]]));
    if(task.id==="hire-e") {
      if(values.has("E01")) return "Your grid includes E01. It has both a cancellation and a completed hire. Which one decides whether E01 stays in this report?";
      if(!values.has("E04")) return "E04 is missing. Its only hire was cancelled. Check whether your subquery removes equipment on every hire or only on completed hires.";
      if(!values.has("E05")) return "E05 has no hire lines. Start from EQUIPMENT so you can include an equipment type even when it has never been hired.";
    }
    if(task.id==="hire-i"){
      for(const [id,rate] of [["E02","12.00"],["E03","25.00"]]){
        const band=expected.rows.find(row=>row[0]===id)?.[2];
        if(values.has(id) && values.get(id)!==band) return id+" costs "+rate+". Your grid labels it "+String(values.get(id))+". Check which WHEN condition includes that exact rate.";
      }
    }
    return task.hint;
  }
  function mount(parent, {completed, complete, setId, exerciseId}) {
    const portal = window.ICT200_PORTAL;
    const state = load();
    const knownSet = setId === "themepark" || Object.hasOwn(sets,setId);
    const set=knownSet ? setId : Object.keys(sets).find(k=>sets[k].exercises.some(t=>t.id===state.active)) || "themepark";
    const dataset=sets[set] || window.ICT200_THEMEPARK_SQL;
    const guided=Boolean(sets[set]);
    const exam=dataset.exam;
    const tableNames=new Set(dataset.tables.map(table=>table.name.toUpperCase()));
    const tasks=guided?dataset.exercises:themepark;
    let current=tasks.find(task=>task.id===exerciseId) || tasks.find(task=>task.id===state.active) ||
      tasks.find(task=>task.id===state.last?.[set]) || tasks[0];
    const route = (id = current.id) => "sql/" + set + "/" + id;
    const progressKey = (id = current.id) => "sql:practice:" + id;
    function editDraft(value) {
      const latest = load();
      if (value) latest.drafts[current.id] = value;
      else delete latest.drafts[current.id];
      save(latest);
    }
    let worker = null, request = 0, timer = null, running = false;
    const section = element("section","card card-pad sql-studio");
    if (exam) section.classList.add("sql-exam-studio");
    const heading = element("h2",null,guided?dataset.name:"THEMEPARKDB SQL Studio");
    const menu=element("label","sql-set-choice");
    menu.append(element("span",null,"Practice set"));
    const setPicker=element("select","portal-picker");
    setPicker.setAttribute("aria-label","SQL practice set");
    const examGroup=element("optgroup");
    examGroup.label="Past exams";
    const practiceGroup=element("optgroup");
    practiceGroup.label="Course practice";
    practiceGroup.append(new Option("THEMEPARKDB skills","themepark"));
    for(const [id,item] of Object.entries(sets)){
      const group = item.exam ? examGroup : practiceGroup;
      const label = item.exam ? item.exam.term + " · " + item.name : item.name;
      group.append(new Option(label,id));
    }
    setPicker.append(examGroup,practiceGroup);
    setPicker.value=set;
    setPicker.onchange=()=>{location.hash="#sql/"+setPicker.value;};
    menu.append(setPicker);
    const status = element("p","sql-studio-progress");
    const options = element("select","sql-exercise-select");
    const selectLabel = element("label","sql-select-label");
    selectLabel.append(element("span",null,"Practice exercise"),options);
    const queryTitle=element("p","sql-query-title");
    const selectorTools=disclosure("Exercises");
    const task = element("div","sql-task");
    const title = element("h3");
    const prompt = element("p");
    const conditions=element("div");
    task.append(title,prompt,conditions);
    const editor = element("textarea","sql-editor");
    editor.setAttribute("aria-label","SQL query");
    editor.spellcheck=false;editor.wrap="off";
    editor.setAttribute("autocapitalize","off");
    editor.setAttribute("autocorrect","off");
    editor.maxLength=5000;
    editor.placeholder="SELECT …";
    const editorLabel = element("label","sql-editor-label","SQL query");
    const frame=element("div","sql-edit-frame");
    const highlight=element("pre","sql-highlight");highlight.setAttribute("aria-hidden","true");
    frame.append(highlight,editor);editorLabel.append(frame);
    function recolour(){highlight.replaceChildren(...workedQuery(editor.value+"\n",tableNames).childNodes);highlight.scrollTop=editor.scrollTop;highlight.scrollLeft=editor.scrollLeft;}
    editor.addEventListener("scroll",()=>{highlight.scrollTop=editor.scrollTop;highlight.scrollLeft=editor.scrollLeft;});
    editor.addEventListener("input",recolour);
    const run = button("Run query","button secondary");
    const check = button("Check answer");
    const reset = button("Reset query","button ghost");
    const preview = button("Show expected grid","button secondary");
    preview.setAttribute("aria-expanded","false");
    preview.setAttribute("aria-controls","sql-preview");
    const previewArea = element("div","sql-preview");
    previewArea.id="sql-preview";
    const previewStatus = element("p","sql-action");
    previewStatus.setAttribute("role","status");
    const previewGrid = element("div","sql-preview-grid");
    previewArea.append(previewStatus,previewGrid);
    previewArea.hidden = true;
    const controls = element("div","button-row sql-query-actions");
    controls.append(run,check);
    const actionLabel = element("h3","sql-output-label","Action Output");
    actionLabel.id = "sql-output-label";
    const action = element("p","sql-action");
    action.setAttribute("role","status");
    const feedback = element("div","feedback sql-feedback");
    feedback.setAttribute("role","status");
    feedback.hidden=true;
    const results = element("div","sql-grids");
    const references=element("aside","sql-references");
    references.setAttribute("aria-label","Database reference");
    if(dataset.diagram) {
      const diagram=element("img");
      diagram.src=dataset.diagram;
      diagram.alt="Crow’s Foot diagram for "+dataset.name+". Table names, keys and references are also listed under View tables and sample rows.";
      const full=element("a",null,"Open full-size ERD");
      full.href=diagram.src; full.target="_blank"; full.rel="noopener";
      references.append(disclosure("View Crow’s Foot ERD",diagram,full));
    }
    let tableReference;
    const questionArea=element("div","sql-pane-question");
    const situation=guided?dataset.scenario+" Each run starts with fresh sample rows. Compare written explanations with the worked PDF.":
      "Practise with a browser copy of THEMEPARKDB. Use MySQL Workbench for lab setup and data changes.";
    const reference=exam ? references : disclosure("Database reference",element("p","muted",situation),references);
    questionArea.append(task);
    if (exam) {
      const relations = element("ul","sql-printed-schema");
      for (const name of dataset.printedSchema) {
        const table = dataset.tables.find(item=>item.name===name);
        const line = element("li");
        line.append(element("strong",null,name),document.createTextNode(" ("));
        for (const [index,field] of table.fields.entries()) {
          if (index) line.append(document.createTextNode(", "));
          if (field.pk) line.append(element("u","sql-printed-pk",field.name));
          else line.append(document.createTextNode(field.name));
          if (field.fk && field.name!=="CoachID") line.append(document.createTextNode("*"));
        }
        line.append(document.createTextNode(")"));
        relations.append(line);
      }
      const paperSchema = disclosure("Printed relational schema",relations,
        element("p","sql-exam-note","Underlined fields are primary keys. An asterisk marks a foreign key in the paper."));
      const documents = element("div","sql-exam-links");
      for(const [href,label] of [[exam.original,"Original question"],[exam.scheme,"Suggested scheme"],[exam.objectives,"SQL objective questions"]]){
        const link=element("a","button secondary",label);
        link.href=href;
        if(!href.startsWith("#")) {link.target="_blank";link.rel="noopener";}
        documents.append(link);
      }
      questionArea.append(paperSchema,element("p","sql-exam-note",dataset.scenario),documents);
    }
    const referencePane=element("div","sql-pane-reference");
    referencePane.append(reference);
    const sourcePane=element("aside","sql-pane-source");
    sourcePane.append(questionArea,referencePane);
    const support=element("div","sql-guidance");
    const editorPane=element("div","sql-pane-editor");
    editorPane.append(queryTitle,editorLabel,controls);
    const work=element("div","portal-sql-work");
    work.append(sourcePane,editorPane);
    const selectors=element("div","portal-sql-selectors");
    selectors.append(menu,selectLabel);
    const output = element("section","sql-output");
    output.setAttribute("aria-labelledby",actionLabel.id);
    output.append(actionLabel,action,feedback,results);
    const draftActions = element("div","sql-draft-actions");
    draftActions.append(reset);
    editorPane.append(output,support,draftActions,status);
    selectorTools.append(selectors);
    const studioHeader=element("header","sql-studio-header");
    const studioTitle=element("div","sql-studio-title");
    if (exam) studioTitle.append(element("p","sql-exam-reference",exam.reference));
    studioTitle.append(heading);
    studioHeader.append(studioTitle,selectorTools);
    section.append(studioHeader,work);
    if(guided && !exam){
      const downloads=element("div","sql-downloads");
      for(const [file,label] of [["questions","Download questions (PDF)"],["answers","Download worked answers (PDF)"]]){
        const a=element("a",null,label);a.href="sql-papers/"+set+"-"+file+".pdf";a.download="";downloads.append(a);
      }
      references.append(disclosure("Practice PDFs",downloads));
    } else if(!guided) {
      const setup = element("a","button secondary","Open lab setup and data");
      setup.href = "#labs";
      references.append(setup);
    }
    parent.append(section);
    window.ICT200_V5.tabs(work,[
      ["Question",questionArea],
      ["Query",editorPane],
      ["Tables",referencePane,()=>{if (exam) tableReference.open=true; else reference.open=true;}]
    ],exam ? 0 : 1);

    function paintOptions() {
      options.replaceChildren();
      tasks.forEach((exercise,i) => options.add(new Option((guided?"("+exercise.part+") ":i+1+". "+exercise.topic+" — ")+exercise.title+(completed(exercise.id)?" ✓":""),exercise.id)));
      options.value=current.id;
      status.textContent=tasks.filter(exercise=>completed(exercise.id)).length + " of " + tasks.length + " SQL exercises complete";
    }
    function clearOutput(message) {
      action.textContent=message;
      action.dataset.error="false";
      feedback.hidden=true;
      feedback.replaceChildren();
      results.replaceChildren();
    }
    function stop() {
      clearTimeout(timer);
      worker?.terminate();
      worker=null;
      running=false;
      run.disabled=false;
      check.disabled=false;
      preview.disabled=false;
      editor.readOnly=false;
    }
    function open(exercise) {
      if (running) stop();
      current=exercise;
      tableReference?.remove();
      tableReference=schemas(dataset,exercise);
      references.prepend(tableReference);
      selectorTools.open=false;
      const marks = exercise.marks + (exercise.marks === 1 ? " mark" : " marks");
      const label = guided ? (exam ? "6" : "") + "("+exercise.part+") "+exercise.title+" · "+marks : exercise.title;
      queryTitle.textContent=label;
      title.textContent=label;
      prompt.textContent=exercise.prompt;
      conditions.replaceChildren();
      if(exercise.reference){
        const information=disclosure("Given information",grid({columns:exercise.reference[0],rows:exercise.reference[1]},"Given information"));
        information.open=Boolean(exam);
        conditions.append(information);
      }
      if(exercise.note) conditions.append(element("p","sql-exam-note",exercise.note));
      const hint = exercise.hint ? disclosure("Show a hint",element("p",null,exercise.hint)) : null;
      const solution = disclosure("Show worked answer");
      const answers = [{label:exercise.answerLabel,sql:exercise.sql,explanation:exercise.explanation}];
      if (exercise.otherAnswer) answers.push(exercise.otherAnswer);
      for (const answer of answers) {
        if (answer.label) solution.append(element("h4","sql-answer-heading",answer.label));
        solution.append(workedQuery(answer.sql,tableNames),element("p",null,answer.explanation));
      }
      for (const item of [hint,solution].filter(Boolean)) {
        const usedHelp = () => (item === solution ? portal.reviewed : portal.assisted)(route(exercise.id),progressKey(exercise.id));
        item.firstElementChild.addEventListener("click",() => {
          if (!item.open) usedHelp();
        });
        item.addEventListener("toggle",() => { if (item.open) usedHelp(); });
      }
      previewArea.hidden=true;
      previewGrid.replaceChildren();
      preview.textContent="Show expected grid";
      preview.setAttribute("aria-expanded","false");
      support.replaceChildren(...[...(exam?[preview,previewArea]:[]),hint,solution].filter(Boolean));
      const latest = load();
      editor.value=typeof latest.drafts[exercise.id]==="string" ? latest.drafts[exercise.id] : "";
      editor.placeholder=exercise.kind && exercise.kind!=="SELECT" ? exercise.kind+" …" : "SELECT …";
      recolour();
      latest.active=exercise.id;
      latest.last={...latest.last,[set]:exercise.id};
      save(latest);
      portal.remember(route(),"SQL · " + exercise.title);
      paintOptions();
      clearOutput("Run your query to see its result.");
    }
    options.addEventListener("change",()=>{
      const selected = tasks.find(item=>item.id===options.value);
      if (!selected) return;
      const next = route(selected.id);
      if (!portal.syncRoute) { location.hash = "#" + next; return; }
      portal.syncRoute(next);
      open(selected);
    });
    editor.addEventListener("input",()=>{
      editDraft(editor.value);
      clearOutput("Query edited. Run it to update the grid.");
    });
    reset.addEventListener("click",()=>{
      if (!editor.value) { editor.focus(); return; }
      if (!window.confirm("Clear the saved query for this exercise in this browser?")) return;
      if (running) stop();
      editDraft("");
      editor.value="";recolour();
      clearOutput("Query reset.");
      editor.focus();
    });
    function revealOutput() {
      // Bring feedback into a short viewport without moving focus out of the editor.
      requestAnimationFrame(()=>{
        if (!output.isConnected || running) return;
        const bottom=(feedback.hidden ? action : feedback).getBoundingClientRect().bottom;
        const shift=Math.max(0,bottom+12-window.innerHeight);
        if(shift>0)window.scrollBy({top:shift,behavior:"instant"});
      });
    }
    function finish(data,graded = false,previewing = false) {
      clearTimeout(timer);
      running=false;
      run.disabled=false;
      check.disabled=false;
      preview.disabled=false;
      editor.readOnly=false;
      if (previewing) {
        previewStatus.dataset.error=String(Boolean(data.error));
        previewStatus.textContent=data.error || "Expected output on the practice data.";
        if(data.expected){
          const grids=data.options
            ? data.options.map(option=>grid(option.result,"Expected Result Grid · "+option.label))
            : [grid(data.expected,"Expected Result Grid")];
          previewGrid.replaceChildren(...grids);
          portal.assisted(route(),progressKey());
        }
        if(matchMedia("(max-width: 860px)").matches) {
          previewArea.scrollIntoView({block:"nearest"});
        }
        return;
      }
      revealOutput();
      if (data.error) {
        action.dataset.error="true";
        action.textContent=data.error;
        if (graded) portal.miss(route(),"SQL · "+ current.title);
        return;
      }
      const count = data.actual.rows.length;
      if (current.kind==="DROP") {
        action.textContent="Statement finished. The grid shows whether the table still exists.";
      } else if (current.kind==="CREATE") {
        action.textContent="Table created. Compare its columns and keys below.";
      } else if (data.affected!==undefined) {
        action.textContent=data.affected+" row(s) affected. The grid shows the data after the change.";
      } else {
        action.textContent=`Done. ${count} ${count===1?"row":"rows"} returned in ${data.elapsed.toFixed(1)} ms.`;
      }
      const {actual,expected}=data.secondSample || data;
      const sample=data.secondSample ? " · Second sample" : "";
      const shown=actual.rows.length;
      const actualGrid=grid(actual,"Your Result Grid"+sample);
      results.append(actualGrid);
      if(shown>3 && matchMedia("(max-width: 760px)").matches){
        actualGrid.classList.add("v5-short-grid");
        const expand=button("Show all "+shown+" rows","button secondary");
        expand.setAttribute("aria-expanded","false");
        expand.onclick=()=>{
          const short=actualGrid.classList.toggle("v5-short-grid");
          expand.textContent=short?"Show all "+shown+" rows":"Show first 3 rows";
          expand.setAttribute("aria-expanded",String(!short));
        };
        results.append(expand);
      }
      if (!expected) return;
      const label=data.interpretation && data.comparison.ok ? " · "+data.interpretation.label : "";
      const expectedGrid=grid(expected,"Expected Result Grid"+sample+label);
      const identical=data.comparison.ok &&
        JSON.stringify(expected.columns)===JSON.stringify(actual.columns) &&
        JSON.stringify(expected.rows)===JSON.stringify(actual.rows);
      results.classList.toggle("matching-sql-results",identical);
      if(identical)results.append(disclosure("Show matching expected grid",expectedGrid));
      else results.append(expectedGrid);
      feedback.hidden=false;
      feedback.className="feedback sql-feedback "+(data.comparison.ok?"good":"bad");
      const helped = portal.isAssisted(route());
      const independent = !helped || portal.progress(route(),progressKey()) === "Completed";
      feedback.append(element("strong",null,data.comparison.ok ?
        (independent ? "Correct. " : "Correct with help. ") +
          (data.affected===undefined?count+" "+(count===1?"row matches.":"rows match."):data.comparison.message)
        : data.comparison.message));
      if (data.secondSample) action.textContent="The first sample matched. The grids below show where the second sample differs.";
      if (label) feedback.append(element("p",null,data.interpretation.label));
      const clue = data.comparison.ok ? data.interpretation?.explanation || current.explanation :
        data.secondSample ? current.hint : reviewClue(current,actual,expected);
      if (clue && !data.comparison.ok) feedback.append(element("p",null,clue));
      if (clue && data.comparison.ok) results.append(disclosure("Why this works",element("p",null,clue)));
      if (data.comparison.ok) {
        complete(current.id,{assisted:helped});
        portal.resolve(route());
        paintOptions();
        const upcoming=tasks[tasks.indexOf(current)+1];
        if(upcoming){
          const next=element("a","button secondary","Next exercise");
          next.href="#"+route(upcoming.id);
          feedback.append(next);
        }
      } else {
        portal.miss(route(),"SQL · "+ current.title);
      }
    }
    function execute(grade,previewing = false) {
      if (running) return;
      if (!previewing && !editor.value.trim()) {
        clearOutput("Write your SQL statement first.");
        editor.focus();
        return;
      }
      if (location.protocol==="file:") {
        clearOutput("Open the hosted hub or serve this folder over HTTP to run queries.");
        return;
      }
      const id=++request;
      if (previewing) {
        previewArea.hidden=false;
        preview.setAttribute("aria-expanded","true");
        preview.textContent="Hide expected grid";
        previewStatus.dataset.error="false";
        previewStatus.textContent="Loading expected grid…";
      } else {
        previewArea.hidden=true;
        preview.setAttribute("aria-expanded","false");
        preview.textContent="Show expected grid";
        clearOutput("Running query…");
      }
      running=true;
      run.disabled=true;
      check.disabled=true;
      preview.disabled=true;
      editor.readOnly=true;
      try {
        if (!worker) {
          worker=new Worker(new URL("sql-studio-worker.js",document.baseURI));
          worker.onerror=()=>{
            stop();
            finish({error:"The query engine could not start. Reload the hub and try again."},grade,previewing);
          };
        }
        worker.onmessage=({data})=>{if (data.id===request && running) finish(data,grade,previewing);};
        timer=setTimeout(()=>{
          stop();
          finish({error:previewing ? "The expected grid took too long to load. Try again." : "The query took too long. Narrow the filter, check your join, or add a LIMIT and try again."},grade,previewing);
        },6000);
        worker.postMessage({id,sql:editor.value,exercise:current.id,check:grade,preview:previewing});
      } catch (_) {
        stop();
        finish({error:"The query engine is unavailable. Reload the hub and try again."},grade,previewing);
      }
    }
    run.addEventListener("click",()=>execute(false));
    check.addEventListener("click",()=>execute(true));
    preview.addEventListener("click",()=>{
      if (previewArea.hidden) {
        if (!previewGrid.childElementCount) {
          execute(false,true);
          return;
        }
        previewArea.hidden=false;
        preview.setAttribute("aria-expanded","true");
        preview.textContent="Hide expected grid";
      } else {
        previewArea.hidden=true;
        preview.setAttribute("aria-expanded","false");
        preview.textContent="Show expected grid";
      }
    });
    editor.addEventListener("keydown",event=>{
      if ((event.ctrlKey || event.metaKey) && event.key==="Enter") {event.preventDefault();execute(false);}
    });
    portal.syncRoute?.(route(),{replace:true});
    open(current);
    return stop;
  }

  window.ICT200_SQL_STUDIO={exercises,mount,clearSaved};
})();
