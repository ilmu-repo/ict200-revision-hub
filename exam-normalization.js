(() => {
  "use strict";

  const cases = window.ICT200_CATALOG.normalizations;
  const reports = window.ICT200_NORMALIZATION_REPORTS;
  const store = window.ICT200_STORE;
  const storageKey = "ict200-exam-normalization";
  const stages = [
    ["pk", "Primary key"], ["dependencies", "Dependencies"], ["unf", "UNF"],
    ["1nf", "1NF"], ["2nf", "2NF"], ["3nf", "3NF"], ["erd", "Crow’s Foot ERD"]
  ];
  const numberLabels = { "1": "Exactly one", "0..1": "Zero or one", "0..*": "Zero or many", "1..*": "One or more" };
  const multiplicities = ["1", "0..1", "0..*", "1..*"];
  const dependencyLabels = ["Full", "Partial", "Transitive"];
  const printedUnf = {
    dec2019:{
      prompt:"Keep the braces exactly where they are in the printed COMPETITION relation.",
      explanation:"The paper places position, Result and recordholder outside the braces. In 1NF, match position and Result to the athlete’s entry in that sport. The record holder belongs to the sport."
    },
    feb2025:{
      prompt:"Use braces for the printed detail rows under each contract heading. Keep each field where it appears in the report, even when its value is the same on several rows.",
      explanation:"The printed staff rows include HotelCode, HotelName and HotelLocation, so all three stay inside the braces in UNF. With one hotel per contract, the later stages move those details to CONTRACT and then separate the hotel name and location into HOTEL."
    }
  };
  const uniqueBed = "Add a UNIQUE constraint to the foreign key PATIENT.BedNo. Each current patient has one bed, and a bed can have zero or one current patient.";
  const fieldPattern = /^(!\s*)?([A-Za-z_][A-Za-z0-9_]*)(?:\s*\*\s*([1-9]\d*)?(?:\s*\[FK([1-9]\d*)\])?)?$/i;
  const equal = (a,b) => a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");
  const tokens = text => text.trim().replace(/^\((.*)\)$/s,"$1").split(/[+,\s]+/).filter(Boolean).map(x => x.toLowerCase());

  function relation(text) {
    const input = text.trim();
    const match = /^([A-Za-z_]\w*)\s*\(\s*(.+?)\s*\)$/.exec(input) || /^([A-Za-z_]\w*)\s+(.+)$/.exec(input);
    if (!match) return null;
    const fields = match[2].split(",").map(attribute => {
      const parsed = fieldPattern.exec(attribute.trim());
      if (!parsed || (parsed[3] && parsed[4] && parsed[3] !== parsed[4])) return null;
      return {name:parsed[2], pk:Boolean(parsed[1]), fk:attribute.includes("*"), number:parsed[3] || parsed[4]};
    });
    return fields.includes(null) ? null : {name:match[1], fields};
  }

  function compareRelations(value,model,names) {
    const submitted = value.trim().split(/\n/).filter(row => row.trim()).map(relation);
    const expected = model.map(relation);
    if (submitted.includes(null)) return "Use one relation per line, with its fields separated by commas inside parentheses.";
    if (submitted.length !== expected.length) return "Check how many groups of facts need their own table at this stage.";
    if (new Set(submitted.map(table => table.name.toLowerCase())).size !== submitted.length) return "Give each table a distinct name.";
    const role = field => (field.pk ? "!" : "") + field.name.toLowerCase() + (field.fk ? "*" : "");
    const unmatched = [...submitted];
    for (const table of expected) {
      const index = unmatched.findIndex(candidate => equal(candidate.fields.map(role),table.fields.map(role)));
      if (index === -1) {
        return "Check the fields and their PK and FK roles for the group identified by " +
          table.fields.filter(field => field.pk).map(field => field.name).join(", ") + ".";
      }
      const [candidate] = unmatched.splice(index,1);
      const numbers = candidate.fields.filter(field => field.fk).map(field => field.number);
      if (numbers.length > 1 && (numbers.includes(undefined) || new Set(numbers).size !== numbers.length)) {
        return "Use a different FK number for each reference in " + candidate.name + ", such as *1 and *2.";
      }
      names?.set(table.name,candidate.name);
    }
    return "";
  }

  function unfRow(model) {
    return model.relations.UNF[0] || model.relations["1NF"][0].replaceAll("!","");
  }

  function readUnf(value) {
    const input=value.match(/^\s*[A-Za-z_]\w*\s*\(([\s\S]*)\)\s*$/);
    if(!input || input[1].length>5000)return null;
    const pieces=input[1].match(/\s*(?:[{},]|!?\s*[A-Za-z_]\w*)\s*/gy)||[];
    if(pieces.join("")!==input[1])return null;
    const words=pieces.map(piece=>piece.replace(/\s/g,"").toLowerCase());
    let index=0;
    function group(){
      const fields=[];
      do {
        const next=words[index++];
        if(next==="{"){
          const inner=group();
          if(!inner || words[index++]!=="}")return null;
          fields.push(inner);
        } else if(next && /^[!a-z_]/.test(next))fields.push(next);
        else return null;
        if(words[index]!==",")return fields;
        index++;
      } while(index<words.length);
      return null;
    }
    const fields=group();
    return index===words.length ? fields : null;
  }

  function checkUnf(value,model) {
    const actual=readUnf(value);
    if(!actual)return "Write one relation in parentheses. Separate fields with commas and close each repeating group with }.";
    const target=readUnf(unfRow(model).replace(/^(\w+)\s+([\s\S]+)$/,"$1($2)"));
    const name=field=>field.replace(/^!/,"");
    const expected=target.flat(Infinity).map(name);
    const submitted=actual.flat(Infinity).map(name);
    if(new Set(submitted).size!==submitted.length)return "List each report field once in its proper group.";
    const missing=expected.filter(field=>!submitted.includes(field));
    if(missing.length)return "Include every report field. Check the report for fields you left out.";
    if(!equal(expected,submitted))return "Use only the fields in the original report.";
    const signature=fields=>fields.map(field=>Array.isArray(field) ? "{"+signature(field)+"}" : name(field)).sort().join(",");
    if(signature(actual)!==signature(target)){
      return model.relations.UNF.length ? "Check which fields repeat together and whether any repeat inside another group." :
        "Every field in this report is atomic. List the fields together without braces.";
    }
    const keys=fields=>fields.flat(Infinity).filter(field=>field.startsWith("!")).map(name);
    const correctKeys=keys(target);
    const marked=keys(actual);
    const atomicKey=model.pk.map(field=>field.toLowerCase());
    if(!equal(marked,correctKeys) && (model.relations.UNF.length || !equal(marked,atomicKey))){
      return "Check which field identifies the original report header. Use ! only for the header key.";
    }
    return "";
  }

  function classify(model,index) {
    const left = tokens(model.dependencies[index].split(" → ")[0]);
    const key = model.pk.map(field => field.toLowerCase());
    if (equal(left,key)) return 0;
    return left.every(field => key.includes(field)) ? 1 : 2;
  }

  function relationships(model) {
    const tables = model.relations["3NF"].map(relation);
    const extra = model.code === "dec2018" ? [
      {parent:"VEHICLE", child:"MAINTENANCE", fk:"VehicleRNo", verb:"has", ends:["1","0..*"]},
      {parent:"MAINTENANCE_TYPE", child:"MAINTENANCE", fk:"MaintenanceType", verb:"classifies", ends:["1","0..*"]},
      {parent:"CUSTOMER", child:"MAINTENANCE", fk:"CustICNo", verb:"is billed for", ends:["1","0..*"]},
    ] : [];
    const archive = window.ICT200_EXAMS?.find(item => item.id === model.erd);
    const links = archive?.links || extra;
    // Preserve the original FK row order so existing positional selections still match.
    return tables.flatMap(table => table.fields.filter(field => field.fk).flatMap(field => {
      const link = links.find(item => item.child === table.name && item.fk === field.name);
      return link ? [{...link, number:field.number, identifying:field.pk}] : [];
    }));
  }

  function diagramFor(model,state,links) {
    const tables=model.relations["3NF"].map(relation);
    const names=new Map();
    const checked=state.completed[5] && typeof state.answers[5]==="string" &&
      !compareRelations(state.answers[5],model.relations["3NF"],names);
    const displayNames=checked ? Object.fromEntries(names) : {};
    const entities=Object.fromEntries(tables.map(({name,fields})=>[name,fields.map(field=>({
      name:field.name,pk:field.pk,role:[field.pk?"PK":"",field.fk?"FK"+(field.number||""):""].filter(Boolean).join(", ")
    }))]));
    const archive=window.ICT200_EXAMS.find(caseModel=>caseModel.id===model.erd);
    const exercise=window.ICT200_ERD_ARCHIVE_PRACTICE.adapt({
      id:archive?.id || "normalization-dec2018",title:model.title+" · Crow’s Foot ERD",
      entities,links:archive?.links || links,hierarchy:[],chen:[],slots:{}
    });
    exercise.displayNames=displayNames;
    exercise.fkNumbers=Object.fromEntries(tables.map(({name,fields})=>[name,Object.fromEntries(
      fields.filter(field=>field.number).map(field=>[field.name,Number(field.number)])
    )]));
    for(const [name,label] of Object.entries(displayNames))exercise.tiles["entity:"+name].label=label;
    exercise.explanation="The entities, attributes, keys, relationship ends and line styles match the 3NF model.";
    const prior=Array.isArray(state.answers[6]) ? state.answers[6] : [];
    const ends=["one","zeroOne","zeroMany","oneMany"];
    const initialPlaced={};
    for(const link of exercise.linksForBoard){
      const offset=links.findIndex(item=>item.child===link.child && item.parent===link.parent && item.fk===link.fk)*3;
      if(offset<0)continue;
      const values=[ends[prior[offset]],["solid","dashed"][prior[offset+2]],ends[prior[offset+1]]];
      link.slots.forEach((id,i)=>{if(values[i])initialPlaced[id]=values[i];});
    }
    return {exercise,initialPlaced};
  }

  function appendSchema(container,row,P) {
    const [name, attributes] = row.split(/\s+(.+)/);
    const paragraph = P.el("p",null,"norm-schema");
    paragraph.append(name + " (");
    for (const part of attributes.split(/(!\w+)/)) {
      paragraph.append(part.startsWith("!") ? P.el("strong",part.slice(1),"portal-pk") : document.createTextNode(part));
    }
    paragraph.append(")");
    container.append(paragraph);
  }

  function report(model,index,P) {
    const info = reports[model.code];
    const body = P.el("div",null,"norm-report-body");
    body.append(P.el("h3","Adapted report"),P.el("p",info.context),P.el("p",info.rules),P.el("p",model.rule));
    if (info.sample) body.append(P.el("p",info.sample));
    if (info.rows) {
      const wrapper = P.el("div",null,"norm-table-wrap");
      wrapper.tabIndex = 0;
      wrapper.setAttribute("role","region");
      wrapper.setAttribute("aria-label","Selected example values");
      const table = P.el("table",null,"norm-table");
      const head = P.el("thead");
      const heading = P.el("tr");
      for (const name of info.columns) {
        const th = P.el("th",name);
        th.scope = "col";
        heading.append(th);
      }
      head.append(heading);
      const rows = P.el("tbody");
      for (const data of info.rows) {
        const row = P.el("tr");
        for (const value of data) row.append(P.el("td",value));
        rows.append(row);
      }
      table.append(P.el("caption","Selected example values"),head,rows);
      wrapper.append(table);
      body.append(wrapper);
    }
    const columns = index === 2 && model.code === "feb2026" ? [...model.columns,"Amount","Total"] : model.columns;
    body.append(P.el("p",null,"norm-report-fields"));
    body.lastChild.append(P.el("strong","Report fields"),P.el("br"),columns.join(", "));
    if (index === 6) body.append(P.el("p",info.erd));
    body.append(P.link("Find the question in " + model.term,"#exams/" + model.code));
    return body;
  }

  function extraDiagram(box,model,links,P) {
    box.append(P.el("p","Extra Crow’s Foot practice for December 2018. The original question assigns no marks to this diagram."));
    const board = P.el("div",null,"norm-extra-diagram");
    board.tabIndex = 0;
    board.setAttribute("role","region");
    board.setAttribute("aria-label","Vehicle maintenance Crow’s Foot diagram");
    const tables = model.relations["3NF"].map(relation);
    function entity(table) {
      const card = P.el("section",null,"norm-diagram-entity");
      card.append(P.el("h4",table.name),P.list(table.fields.map(field => {
        const item = P.el("span");
        item.append(field.pk ? P.el("strong",field.name,"portal-pk") : document.createTextNode(field.name));
        if (field.fk) item.prepend(P.el("span","FK" + field.number + " ","v5-diagram-fk"));
        if(field.pk) item.prepend(P.el("span","PK ","v5-diagram-pk"));
        return item;
      })));
      return card;
    }
    links.forEach((link,index)=>{
      const parent=entity(tables.find(table=>table.name===link.parent));
      parent.style.gridRow=String(index+1);
      const connector = P.el("div",null,"norm-diagram-connector");
      connector.style.gridRow=parent.style.gridRow;
      const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("viewBox","0 0 132 24");
      svg.setAttribute("aria-hidden","true");
      const path = document.createElementNS(svg.namespaceURI,"path");
      path.setAttribute("d","M0 12H132");
      if (!link.identifying) path.setAttribute("stroke-dasharray","5 3");
      const ends = document.createElementNS(svg.namespaceURI,"path");
      ends.setAttribute("d","M7 4V20M13 4V20M132 4L117 12L132 20");
      const circle = document.createElementNS(svg.namespaceURI,"circle");
      circle.setAttribute("cx","108");
      circle.setAttribute("cy","12");
      circle.setAttribute("r","4");
      svg.append(path,ends,circle);
      connector.append(P.el("span",link.verb),svg);
      board.append(parent,connector);
    });
    const child=entity(tables.find(table=>table.name==="MAINTENANCE"));
    child.classList.add("norm-diagram-child");
    child.style.gridRow="1 / span "+links.length;
    board.append(child);
    box.append(board);
  }

  function render(out,code,stepSlug,view) {
    const P = window.ICT200_PORTAL;
    const model = cases.find(item => item.code === code);
    if (!model) {
      out.append(P.title("Normalization workshop","Try the guided example or choose an exam case."));
      const host=P.el("div",null,"paper-index");
      const example=P.el("div",null,"paper-guided");
      example.append(P.el("div",null,"paper-guided-label"),
        P.link("Start here","#normalization","button"));
      example.firstChild.append(P.el("strong","Arts-centre example"),P.el("p","Work through normalization with guidance."));
      const list=P.el("ul",null,"paper-library paper-case-library");
      for(const item of [...cases].reverse()) {
        const row=P.el("li");
        const link=P.link("","#normalize/"+item.code,"paper-case");
        link.append(P.el("span",item.term,"paper-term"),P.el("strong",item.title),P.el("span","›","paper-chevron"));
        link.lastChild.setAttribute("aria-hidden","true");
        row.append(link);
        list.append(row);
      }
      host.append(example,P.el("h2","Past exam cases","paper-section-label"),list);
      out.append(host);
      return;
    }
    let existing = store.read(storageKey,{})[code] || {};
    if(!existing.fullResponseStages){
      const answers={...existing.answers};
      const completed={...existing.completed};
      if(typeof answers[2]==="string"&&!answers[2].includes("("))delete answers[2];
      delete completed[2];
      delete completed[6];
      existing={...existing,answers,completed,fullResponseStages:true};
      store.update(storageKey,{},all=>{all[code]=existing;});
      store.update("ict200-portal-attempts",{},attempts=>{
        delete attempts["normalize/"+code+"/unf"];
        delete attempts["normalize/"+code+"/erd"];
      });
    }
    const state = {active:0, answers:{}, completed:{}, view:"practise", ...existing};
    const explicit = stages.findIndex(([key]) => key === stepSlug);
    if (explicit >= 0) state.active = explicit;
    if (!stages[state.active]) state.active = 0;
    if (stepSlug || view) state.view = view === "worked" ? "worked" : "practise";
    function route(index = state.active, mode = "practise") {
      return "normalize/" + code + "/" + stages[index][0] + (mode === "worked" ? "/worked" : "");
    }
    function save({answer,complete} = {}) {
      const latest = store.read(storageKey,{});
      const sameCase = latest[code] || {};
      const answers = {...sameCase.answers};
      const completed = {...sameCase.completed};
      if (answer !== undefined) answers[answer] = state.answers[answer];
      if (complete !== undefined && completed[complete] !== "Completed") completed[complete] = state.completed[complete];
      state.answers = answers;
      state.completed = completed;
      latest[code] = {...sameCase,active:state.active,view:state.view,answers,completed};
      store.write(storageKey,latest);
    }
    function go(index,mode,focus) {
      if (!stages[index] || (index === state.active && mode === state.view)) return;
      const next = route(index,mode);
      if (!P.syncRoute || (index===6 && mode!=="worked" && !window.ICT200_ERD)) {
        location.hash = "#" + next;
        return;
      }
      P.syncRoute(next);
      state.active = index;
      state.view = mode;
      paint();
      (focus === "picker" ? out.querySelector(".norm-exam-step") : out.querySelector(".norm-exam-answer h2"))?.focus();
    }
    function paint() {
      const index = state.active;
      const key = route();
      const stage = stages[index][1];
      const printGrouping = index===2 ? printedUnf[code] : null;
      const links = index === 6 ? relationships(model) : [];
      const worked = state.view === "worked";
      if(index===6 && !worked && !window.ICT200_ERD){
        location.hash="#"+route();
        return;
      }
      save();
      const oldHelp = store.read("ict200-portal-assisted",{})["norm-" + code + "-" + index];
      if (state.completed[index]) P.recordPass?.(key,{assisted:state.completed[index] === "Completed with help"});
      if (oldHelp) P.assisted(key);
      if (worked) P.reviewed(key);
      P.remember(route(index,state.view),model.title + " · " + stage);
      const exam = P.link("Exam sitting","#exams/" + code);
      exam.setAttribute("aria-label",model.term + " exam sitting");
      const back = P.strip(P.link("← Normalization cases","#normalize"),exam);
      back.classList.add("norm-back-links");
      out.replaceChildren(P.title(model.title,model.term + " · Normalization",back));

      const section = P.el("section",null,"norm-exam");
      const toolbar = P.el("div",null,"norm-exam-toolbar");
      const stepField = P.el("label","Step","norm-exam-picker");
      const picker = P.el("select",null,"norm-select norm-exam-step");
      stages.forEach(([,label],i) => picker.add(new Option((i+1) + ". " + label + (state.completed[i] ? " ✓" : ""),i)));
      picker.value = String(index);
      picker.onchange = () => go(Number(picker.value),state.view,"picker");
      stepField.append(picker);
      const views = P.strip(P.button("Practise",() => go(index,"practise")),
        P.button("Worked answer",() => go(index,"worked")));
      views.querySelectorAll("button").forEach((button,i) => button.setAttribute("aria-pressed",String(worked === Boolean(i))));
      toolbar.append(stepField,views);
      section.append(toolbar);

      const workspace = P.el("div",null,"norm-exam-layout");
      const reference = P.el("details",null,"norm-source norm-exam-report");
      reference.open = window.matchMedia("(min-width: 960px)").matches;
      reference.append(P.el("summary","Business rules and report"),report(model,index,P));
      const box = P.group(stage);
      box.classList.add("norm-exam-answer");
      box.querySelector("h2").tabIndex = -1;
      let lastInput;
      box.addEventListener("focusin",event => {
        if (event.target.matches("textarea, input, select")) lastInput = event.target;
      });
      const focusAnswer = () => (lastInput || box.querySelector("textarea, input, select") || box.querySelector("h2")).focus();
      const closeReport = P.button("Close report",() => {reference.open = false; workspace.previousElementSibling.querySelector("[data-norm-answer]").click(); focusAnswer();},"button secondary norm-close-report");
      reference.lastChild.append(closeReport);
      reference.querySelector("summary").addEventListener("click",event => {
        if (reference.open) {
          event.preventDefault();
          reference.open = false;
          if(matchMedia("(max-width: 860px)").matches) workspace.previousElementSibling.querySelector("[data-norm-answer]").click();
          focusAnswer();
        }
      });
      const answerColumn = P.el("div",null,"norm-answer-column");
      answerColumn.append(box);
      workspace.append(reference,answerColumn);
      section.append(workspace);
      const mobileTabs=window.ICT200_V5.tabs(workspace,[["Report",reference,()=>{reference.open=true;}],[worked?"Worked answer":"Practise",answerColumn]],1);
      mobileTabs.children[1].dataset.normAnswer="";
      mobileTabs.append(P.button(worked?"Practise":"Worked answer",()=>go(index,worked?"practise":"worked"),"button secondary"));
      out.append(section);

      const navigation = P.strip();
      navigation.classList.add("norm-exam-navigation");
      const previous = P.button("Previous step",() => go(index-1,state.view));
      previous.disabled = index === 0;
      navigation.append(previous,index < stages.length-1 ?
        P.button("Next step",() => go(index+1,state.view)) : P.link("Back to cases","#normalize","button secondary"));
      answerColumn.append(navigation);

      function completeStep(){
        const helped=P.isAssisted(key);
        const independent=state.completed[index]==="Completed" || !helped;
        state.completed[index]=independent ? "Completed" : "Completed with help";
        P.recordPass?.(key,{assisted:helped});
        P.resolve(key);
        save({complete:index});
        picker.options[index].textContent=(index+1)+". "+stage+" ✓";
        return independent;
      }

      if (worked) {
        if (index === 0) box.append(P.el("p",model.pk.join(" + "),"norm-schema"));
        else if (index === 1) box.append(P.list(model.dependencies.map((text,i) => P.el("span",dependencyLabels[classify(model,i)] + " · " + text))));
        else if (index === 6) {
          box.append(P.el("p","Use the 3NF relations as entities. Draw a solid identifying line when the foreign key is part of the child’s primary key, or a dashed line when it is outside that key."));
          if(code==="jul2024")box.append(P.el("p",uniqueBed));
          if (model.erd) box.append(P.link("Open worked Crow’s Foot diagram","#erd/" + model.erd + "/answer","button secondary"));
          else extraDiagram(box,model,links,P);
          box.append(P.list(links.map(link => P.el("span",
            link.parent + " (" + numberLabels[link.ends[0]].toLowerCase() + ") → " +
            link.child + " (" + numberLabels[link.ends[1]].toLowerCase() + ") · " +
            (link.identifying ? "identifying" : "non-identifying") + " · " + link.fk + " *" + link.number))));
        } else {
          const rows = index===2 ? [unfRow(model)] : model.relations[stage];
          if (index===2 && !model.relations.UNF.length) box.append(P.el("p","All fields in the original report are atomic, so the report has no repeating group."));
          for (const row of rows) appendSchema(box,row,P);
          if(printGrouping)box.append(P.el("p",printGrouping.explanation));
          if(index===5 && code==="jul2024")box.append(P.el("p",uniqueBed));
          if (index > 2) box.append(P.el("p","Bold underlined fields make up the primary key. Type ! before each PK field in Practise. Type * after a foreign key, with distinct numbers for multiple FKs in the same table."));
        }
        return;
      }

      if(index===6){
        box.classList.add("norm-exam-diagram");
        box.append(P.el("p","Build the ERD from the 3NF relations. Place the entity names, attributes and key roles, then set both Crow’s Foot ends and the line style for each relationship."));
        if(!model.erd)box.append(P.el("p","Extra practice. This step carries no exam marks.","norm-example"));
        const diagram=diagramFor(model,state,links);
        window.ICT200_ERD.mount(box,{
          active:"normalize-"+code,saveComplete:completeStep,
          diagram:{...diagram,route:key,workedHref:"#"+route(index,"worked")}
        });
        return;
      }

      const prompts = [
        "Which fields together identify one row in 1NF?",
        "Classify each dependency using the smallest determinant.",
        printGrouping ? "Write one relation with all the original report fields. " + printGrouping.prompt +
          " Use ! before the report header key." :
          "Write one relation with all the original report fields. Put each repeating group in braces, and nest braces for groups inside groups. Use ! before a report header key when one is shown. Leave out braces when every field is atomic.",
        "Write one relation per line with its fields in parentheses. Use ! before each primary-key field.",
        "Remove partial dependencies. Use ! for each PK field and * for each FK. Number separate FKs in the same relation.",
        "Remove transitive dependencies. Use ! for each PK field and * for each FK. Number separate FKs in the same relation."
      ];
      const tip = P.el("p",prompts[index]);
      tip.id = "norm-step-prompt";
      box.append(tip);
      if(printGrouping){
        const printed=P.link("Open the printed report (PDF)","past-papers/"+code+"-question.pdf#page=9");
        printed.target="_blank";
        printed.rel="noopener";
        box.append(printed);
      }
      if(index===2)box.append(P.el("p","Example: REPORT(!HeaderID, Date, {ItemID, Quantity})","norm-example"));
      if (index > 2 && index < 6) box.append(P.el("p","Example: ORDER_LINE(!OrderID*1, !ProductID*2, Quantity)","norm-example"));
      const form = P.el("form",null,"norm-exam-form");
      const feedback = P.el("p",null,"feedback norm-feedback");
      feedback.setAttribute("role","status");
      feedback.id = "norm-exam-feedback";
      feedback.hidden = true;
      const picks = [];
      let field, rows;
      function clearFeedback() {
        feedback.hidden = true;
        (field ? [field] : picks).forEach(input => input.removeAttribute("aria-invalid"));
      }
      function selectRow(group,text,values,label) {
        const position = picks.length;
        const controlLabel = P.el("label",text,"norm-control");
        const select = P.el("select",null,"norm-select");
        select.add(new Option("Choose…",""));
        values.forEach(value => select.add(new Option(label(value),value)));
        select.value = state.answers[index]?.[position] ?? "";
        select.addEventListener("change",() => {
          state.answers[index] = picks.map(input => input.value);
          save({answer:index});
          clearFeedback();
        });
        controlLabel.append(select);
        group.append(controlLabel);
        picks.push(select);
      }
      if (index === 1) {
        rows = model.dependencies.map((text,i) => ({
          answer:String(classify(model,i)),
          hint:classify(model,i) === 0 ? "Check whether all parts of the key are needed for this fact." :
            classify(model,i) === 1 ? "The determinant uses only part of the composite primary key." :
            "Follow the non-key determinant to the facts it identifies."
        }));
        model.dependencies.forEach(text => selectRow(form,text,["0","1","2"],value => dependencyLabels[value]));
      } else {
        const label = P.el("label",stage + " answer","norm-control");
        field = P.el(index >= 2 ? "textarea" : "input",null,"norm-answer-input");
        field.setAttribute("aria-describedby",tip.id);
        field.setAttribute("autocapitalize","off");
        field.spellcheck = false;
        if (index >= 2) field.rows = 6;
        field.value = typeof state.answers[index] === "string" ? state.answers[index] : "";
        field.setSelectionRange(0,0);
        field.addEventListener("input",() => {state.answers[index] = field.value; save({answer:index}); clearFeedback();});
        label.append(field);
        form.append(label);
      }
      const check = P.el("button","Check answer","button");
      check.type = "submit";
      form.append(check,feedback);
      box.append(form);
      form.addEventListener("submit",event => {
        event.preventDefault();
        clearFeedback();
        let message = "";
        let target;
        const answer = field?.value.trim();
        const blank = field ? !answer : picks.every(input => !input.value);
        let incomplete = blank;
        if (blank) message = field ? "Enter an answer before checking this step." : "Choose an answer before checking this step.";
        else if (index === 0 && !equal(tokens(answer),model.pk.map(value => value.toLowerCase()))) {
          message = "Use the smallest set of fields that identifies one flat row. Check which IDs repeat when the report expands.";
          target = field;
        } else if (index === 2) {
          message = checkUnf(answer,model);
          if (message) target = field;
        } else if (index >= 3 && index <= 5) {
          message = compareRelations(answer,model.relations[stage]);
          if (message) target = field;
        } else if (rows && !blank) {
          const wrong = picks.findIndex((input,i) => input.value && input.value !== rows[i].answer);
          const missing = picks.findIndex(input => !input.value);
          if (wrong >= 0) {
            target = picks[wrong];
            message = rows[wrong].hint;
          } else if (missing >= 0) {
            target = picks[missing];
            message = "Complete the next unanswered choice.";
            incomplete = true;
          }
        }
        feedback.hidden = false;
        window.ICT200_V5.scrollToFeedback(feedback);
        feedback.className = "feedback norm-feedback " + (incomplete ? "norm-incomplete" : message ? "bad" : "good");
        if (message) {
          if (!incomplete) P.miss(key,model.title + " · " + stage);
          feedback.textContent = message;
          if (target) {
            if (!incomplete) target.setAttribute("aria-invalid","true");
            const jump = P.button("Go to answer",() => target.focus(),"button secondary norm-jump-answer");
            feedback.append(" ",jump);
          }
          return;
        }
        const independent=completeStep();
        feedback.textContent = independent ? "Correct. This step is complete." : "Correct with help. This step is complete.";
      });
    }
    paint();
  }

  window.ICT200_EXAM_NORMALIZATION = {render};
})();
