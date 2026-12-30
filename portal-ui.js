
(() => {
  const D = window.ICT200_CATALOG;
  const S = window.ICT200_STORE;
  const course = window.ICT200_COURSE;
  const lms = "https://ufuture-lms.uitm.edu.my/home/";
  const navItems = [["course","Course"],["practice","Practice"],["exams","Past exams"],["assessments","Assessments"]];
  const pageTitles = {home:"Introduction to Database Management",course:"Course",practice:"Practice",exams:"Past exams",assessments:"Assessments",help:"Help",settings:"Settings",search:"Search",mistakes:"Review mistakes"};
  const lastKey = "ict200-portal-last";
  const errorKey = "ict200-portal-mistakes";
  const assistKey = "ict200-portal-assisted";
  const checkedKey = "ict200-hub-progress-v1";
  const catalog = D.resources.map(r => ({
    title:r.title,url:r.path,sub:r.group.replaceAll("-", " ")+" · "+r.type,
    terms:r.section+" "+r.id+" "+r.note
  })).concat(
    D.exams.map(e => ({title:e.title,url:"#erd/"+e.id,sub:e.term+" · "+e.ref,terms:e.code+" "+e.ref+" ERD"})),
    D.normalizations.map(e => ({title:e.title,url:"#normalize/"+e.code,sub:"Normalization · "+e.term,terms:"normalisation 3NF UNF dependency PK "+e.code})),
    window.ICT200_CONTENT.chapters.map(c => ({title:c.title,url:"#"+c.id,sub:c.kicker,terms:c.summary+" "+c.focus.join(" ")})),
    course.flatMap(w => w.weeks.map(n=>({title:"Week "+n+" · "+w.topic,url:"#course/"+n,sub:w.labs,terms:w.outcome+" "+w.project}))),
    [
      {title:"Primary key and foreign key",url:"#ch3",sub:"Chapter 3",terms:"PK FK relational integrity"},
      {title:"Extended ERD",url:"#ch4/extended",sub:"Chapter 4-2",terms:"EERD overlapping disjoint completeness subtype"},
      {title:"Group project forms and rubric",url:"#assessments/project",sub:"Assessment",terms:"cover page proposal presentation checklist declaration"},
      {title:"Set up MySQL Workbench",url:"#course/1",sub:"Labs 1 and 2",terms:"install connection setup"},
      {title:"SQL practice",url:"#sql",sub:"SQL Studio",terms:"select DDL DML lab test group by"},
    ]);
  function el(tag, text, cls) {
    const n=document.createElement(tag);
    if(text) n.textContent=text;
    if(cls) n.className=cls;
    return n;
  }
  function link(label, href, cls) {
    const a=el("a",label,cls); a.href=href; return a;
  }
  function button(label, action, cls="button secondary") {
    const b=el("button",label,cls); b.type="button"; b.addEventListener("click",action); return b;
  }
  function title(label, summary, trail) {
    const h=el("header",null,"portal-title");
    if(trail) h.append(trail);
    h.append(el("h1",label));
    if(summary) h.append(el("p",summary,"portal-muted"));
    return h;
  }
  function group(label, description) {
    const node=el("section",null,"portal-card");
    node.append(el("h2",label));
    if(description) node.append(el("p",description,"portal-muted"));
    return node;
  }
  function strip(...items) {
    const r=el("div",null,"portal-actions");r.append(...items);return r;
  }
  function list(items) {
    const ul=el("ul",null,"portal-list");
    for(const node of items) {const li=el("li"); li.append(node);ul.append(li);}
    return ul;
  }
  function university(label="Open ICT200 on UFUTURE") {
    const a=link(label,lms,"button secondary");
    return a;
  }
  function official(place) {
    const card=group("University course area","Sign in to UFUTURE, open ICT200 for your semester, then look for "+place+". Use the latest lecturer announcement for dates and submissions.");
    card.append(university());return card;
  }
  function formatSize(bytes) {
    return bytes>=1048576 ? (bytes/1048576).toFixed(1)+" MB" : Math.max(1,Math.round(bytes/1024))+" KB";
  }
  function resource(r) {
    const a=link(r.title,r.path,"portal-resource");
    a.append(el("small",r.type+" · "+formatSize(r.bytes)+" · "+r.version+(r.note?" · "+r.note:""),"portal-muted"));
    return a;
  }
  function filterResources(predicate) { return D.resources.filter(predicate).map(resource); }
  function header(walkthrough=false) {
    const bar=document.querySelector(".erd-hub-nav");
    if(!bar) return;
    const prefix=walkthrough?"index.html#":"#";
    bar.classList.add("portal-bar");bar.hidden=false;bar.replaceChildren();
    const nav=el("div",null,"portal-primary");
    const id="portal-main-links";nav.id=id;
    for(const [route,label] of navItems) {
      const a=link(label,prefix+route);a.dataset.portalRoute=route;nav.append(a);
    }
    const menu=button("Menu",()=> {
      const open=menu.getAttribute("aria-expanded")==="true";
      menu.setAttribute("aria-expanded",String(!open));nav.classList.toggle("is-open",!open);
    },"portal-menu");
    menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-controls",id);
    const utilities=el("div",null,"portal-utility");
    utilities.append(link("Search",prefix+"search"),link("Help",prefix+"help"),link("Settings",prefix+"settings"));
    bar.append(link("ICT200",prefix+"home","portal-brand"),nav,utilities,menu);
    function close() {
      menu.setAttribute("aria-expanded","false");nav.classList.remove("is-open");
    }
    nav.addEventListener("click",close);
    bar.addEventListener("keydown",e=>{if(e.key==="Escape"){close();menu.focus();}});
    const warning=el("p",null,"portal-save-warning");
    warning.hidden=true;warning.setAttribute("role","status");bar.after(warning);
    function updateWarning() {
      warning.hidden=!(S.failed||S.temporary);
      warning.textContent=S.temporary?"Temporary session. Work is cleared on reload or exit.":"This browser could not save your work. Copy or export it before closing.";
    }
    window.addEventListener("ict200-save-unavailable",updateWarning);updateWarning();
  }
  function markNav(route) {
    const family=route.split("/")[0];
    const current=family==="home"?"":family==="ch4"||/^ch[1-6]$/.test(family)?"course":
      /^(erd|sql|normalize|normalization|mistakes)$/.test(family)?"practice":family;
    for(const a of document.querySelectorAll("[data-portal-route]")) {
      if(a.dataset.portalRoute===current) a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    }
  }
  function remember(route,label) {
    if(route && label) S.write(lastKey,{route,label});
  }
  function miss(route,label) {const m=S.read(errorKey,{});m[route]=label;S.write(errorKey,m);}
  function resolve(route) {const m=S.read(errorKey,{});delete m[route];S.write(errorKey,m);}
  function assisted(id) {const a=S.read(assistKey,{});a[id]=true;S.write(assistKey,a);}
  function progress(id) {
    const state=S.read(checkedKey,{});
    if(state.correct?.["erd:diagram:"+id]) return S.read(assistKey,{})[id]?"Completed with help":"Completed";
    if(S.read("ict200-portal-reviewed",{})[id]) return "Reviewed";
    return "";
  }
  function home(out) {
    out.append(title(pageTitles.home,"ICT200 · Semester 20264"));
    const last=S.read(lastKey,null);
    const c=group(last?"Continue":"Start here",last?.label||"Find your teaching week, check the lab setup and try one activity.");
    c.classList.add("portal-feature");
    c.append(link(last?"Continue":"Open Week 1",last?"#"+last.route:"#course/1","button"));
    c.append(el("small","Work is saved in this browser.","portal-muted"));
    const summary=el("div",null,"portal-grid");
    for(const [label,d,href] of [
      ["Course","Weekly topics, lecture notes and student lab files.","#course"],
      ["Practice","ERD, normalization, SQL, quizzes and flashcards.","#practice"],
      ["Past exams","Find a paper, question or worked answer.","#exams"],
      ["Assessments","Check scope, project forms and rubrics.","#assessments"]
    ]) {
      const item=link(label,href,"portal-card portal-shortcut");item.append(el("span",d,"portal-muted"));summary.append(item);
    }
    out.append(c,summary);
    if(Object.keys(S.read(errorKey,{})).length) out.append(link("Review mistakes","#mistakes","button secondary"));
  }
  function weekly(out, value) {
    const n=Number(value);
    const week=course.find(w=>w.weeks.includes(n));
    if(!week) {
      out.append(title("Course","Lectures, labs and project actions by teaching week."));
      const start=group("Course outcomes");
      start.append(list(["Design a database using ER modelling and 3NF.","Work with others to develop a database for a real organisation.","Construct and test SQL using a database management system."].map(t=>el("span",t))),
        link("Chapters 1–6","#course/chapters","button secondary"),official("the current Scheme of Work and lecture notes"));
      const weeks=group("Choose a week");
      weeks.append(list(course.flatMap(w=>w.weeks.map(i=>link("Week "+i+" · "+w.topic,"#course/"+i)))));
      out.append(start,weeks,strip(link("Download student lab guides and scripts (ZIP)","materials/labs/ICT200-20264-Lab-Student-Package.zip","button secondary")));return;
    }
    const files=D.resources.filter(r=>week.groups.includes(r.group));
    const setup=n===1;
    out.append(title("Week "+n+" · "+week.topic,week.outcome,link("← All weeks","#course")));
    const lecture=group("Lecture",week.chapter?"Open Chapter "+week.chapter+" for notes, quick checks and flashcards.":"Review the course topics before your presentation.");
    lecture.append(link(week.chapter?"Open Chapter "+week.chapter:"Browse chapters",week.chapter?"#ch"+week.chapter:"#course/chapters","button secondary"));
    if(week.chapter===4) lecture.append(link("Chapter 4-2 · Extended ERD","#ch4/extended","button secondary"));
    const lab=group(week.labs,setup?"Connect in MySQL Workbench. On a fresh setup, follow Lab 1, then open Lab 2 and run the schema before the data.":"Open the lab guide and use its companion files.");
    if(setup) {
      const callout=el("div",null,"portal-warning");
      callout.append(el("strong","Tables already exist? Check recovery help first."),
        el("p","The reset script deletes THEMEPARKDB and all its data."),
        link("Database recovery","#help/recovery"));lab.append(callout);
      const ordering=["ICT200-Lab-1","ICT200-Lab-2","themepark_schema","themepark_data"];
      files.sort((a,b)=>ordering.findIndex(s=>a.id.startsWith(s))-ordering.findIndex(s=>b.id.startsWith(s)));
    }
    if(files.length) lab.append(list(files.filter(f=>!f.id.endsWith("_reset")).map(resource)));
    lab.append(el("h3","Check your work"),el("p",week.check),link("Open related practice",week.practice,"button secondary"));
    const project=group("Group project",week.project);
    project.append(link("Open the project guides","#assessments/project","button secondary"));
    out.append(lecture,lab,project,strip(n>1?link("← Previous week","#course/"+(n-1)):link("All weeks","#course"),n<14?link("Next week →","#course/"+(n+1)):link("Final exam preparation","#assessments/final")));
  }
  function chapters(out, extended) {
    if(!extended) {
      const ch=group("Chapters 1–6");
      ch.append(list(window.ICT200_CONTENT.chapters.map(c=>link(c.kicker+" · "+c.title,"#"+c.id))),
        link("Chapter 4-2 · Extended ERD","#ch4/extended","button secondary"));
      out.append(title("Lecture chapters","Use the summaries with the current lecture notes."),ch,official("the lecture notes"));
      return;
    }
    out.append(title("Chapter 4-2 · Extended ERD","Use subtypes when some records need different facts or rules.",link("← Chapter 4","#ch4")));
    const g=group("Read the specialisation");
    g.append(list([
      "A subtype inherits the identifier and shared attributes from its supertype.",
      "Use d for disjoint. One supertype record can belong to at most one subtype.",
      "Use o for overlapping. A record can belong to more than one subtype.",
      "One line means partial completeness. Two lines mean every record must belong to a subtype.",
      "Use one discriminator for disjoint membership and a separate indicator for each overlapping subtype."
    ].map(t=>el("span",t))),strip(link("Overlap and partial completeness","#erd/roles","button secondary"),link("Compare disjoint and total rules","#erd/one-role","button secondary"),link("TurQ Water","#erd/turq-water","button")));
    out.append(g,official("Chapter 4-2 · Extended Entity Relationship Model"));
  }
  function assessments(out,active) {
    const items=[
      ["written","Written test","20% · Topics 1–4"],
      ["lab","SQL lab test","20% · Topic 7"],
      ["project","Group project","20% · Report and presentation"],
      ["final","Final exam","40% · Topics 1–6"]
    ];
    const entry=items.find(i=>i[0]===active);
    if(!entry) {
      out.append(title("Assessments","Semester 20264. Confirm dates and submission instructions in the university course area."));
      for(const [id,label,detail] of items) {
        const g=group(label,detail);g.append(link("Open "+label.toLowerCase(),"#assessments/"+id,"button secondary"));out.append(g);
      }
      return;
    }
    out.append(title(entry[1],entry[2],link("← All assessments","#assessments")));
    if(active==="written"){
      const g=group("Practice papers","Use the timed Topics 1–4 section first. The wider revision questions follow it.");
      g.append(list(filterResources(r=>r.section==="written")));out.append(g);
    }
    if(active==="lab"){
      const g=group("Lab test preparation","Review DDL, DML, functions, aggregates, joins, CASE and subqueries. Use MySQL Workbench for the full lab environment.");
      g.append(strip(link("Lab guides","#course","button secondary"),link("SQL Studio","#sql","button"),link("Questions (ZIP)","sql-papers/ict200-sql-questions.zip","button secondary"),link("Worked answers (ZIP)","sql-papers/ict200-sql-answers.zip","button secondary")));out.append(g);
    }
    if(active==="project"){
      const sections=[
        ["Choose and study an organisation",r=>/^0[1-4]-/.test(r.id)&&!r.path.includes("Rubric")],
        ["Prepare the proposal",r=>/^05-/.test(r.id)],
        ["Submit the report",r=>/^05[AB]-|^06-|^07-|Report-Rubric/.test(r.id)],
        ["Present and demonstrate",r=>/^08-|Presentation-Rubric/.test(r.id)]
      ];
      for(const [label,test] of sections) {
        const g=group(label);g.append(list(filterResources(r=>r.section==="project"&&test(r))));
        if(label.startsWith("Choose"))g.append(el("p","Get the current organisation confirmation letter from your lecturer."));
        out.append(g);
      }
    }
    if(active==="final"){
      const g=group("Plan your revision");
      g.append(strip(link("Chapters 1–6","#course/chapters","button secondary"),link("Past exams","#exams","button"),link("Normalization cases","#normalize","button secondary")));out.append(g);
    }
    out.append(official(active==="project"?"the Group Project submission and latest announcement":entry[1]+" announcements"));
  }
  function exams(out,code) {
    const papers=[...D.papers].reverse();
    const selected=papers.find(p=>p.code===code);
    if(!selected){
      out.append(title("Past exams","Choose a sitting. The lists follow the original question order."));
      const g=group("Eight examination sittings");
      g.append(list(papers.map(p=>link(p.term,"#exams/"+p.code,"portal-resource"))));out.append(g);
      return;
    }
    out.append(title(selected.term,"Question index and worked answers.",link("← All sittings","#exams")));
    const cases=D.exams.filter(e=>e.code===code);
    const listHost=el("div");
    const filter=el("input");filter.type="search";filter.placeholder="Question number or case name";filter.setAttribute("aria-label","Find a question or case");
    filter.value=S.read("ict200-paper-filter",{})[code]||"";
    const jump=el("div",null,"portal-actions");
    for(const part of ["A","B","C"]) {
      const b=button("Part "+part,()=>document.getElementById("exam-part-"+part)?.scrollIntoView({block:"start"}));
      jump.append(b);
    }
    out.append(filter,jump,listHost);
    function paint() {
      const query=filter.value.trim().toLowerCase();
      const previous=S.read("ict200-paper-filter",{});previous[code]=filter.value;S.write("ict200-paper-filter",previous);
      listHost.replaceChildren();let shown=0;
      for(const part of ["A","B","C"]) {
        const g=group("Part "+part);g.id="exam-part-"+part;
        const records=[];
        const ids=part==="A"?Array.from({length:20},(_,i)=>"A"+(i+1)):Object.keys(selected.questions).filter(k=>k.startsWith(part)).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
        for(const id of ids) {
          const q=Number(id.slice(1)), label="Q"+q;
          const matching=cases.filter(c=>c.ref.startsWith("Part "+part+" · "+label) && !/\d/.test(c.ref.charAt(("Part "+part+" · "+label).length)));
          const normal=part==="B"&&q===5?D.normalizations.find(c=>c.code===code):null;
          if(query && ![label,part+q,normal?.title,...matching.map(c=>c.title)].filter(Boolean).some(t=>t.toLowerCase().includes(query)))continue;
          const row=el("div",null,"portal-exam-row");
          const marks=part==="A"?1:selected.questions[id];
          row.append(el("strong",label),el("span",marks+" "+(marks===1?"mark":"marks"),"portal-muted"));
          for(const c of matching) row.append(link(c.title,"#erd/"+c.id),el("small",progress(c.id),"portal-muted"));
          if(normal) row.append(link("Normalization workshop","#normalize/"+code));
          if(!matching.length&&!normal) row.append(university("Question and answer on UFUTURE"));
          records.push(row);shown++;
        }
        if(records.length) {g.append(list(records));listHost.append(g);}
      }
      if(!shown) listHost.append(el("p","No matching questions. Try a question number or clear the search."));
    }
    filter.addEventListener("input",paint);paint();
    out.append(official("the "+selected.term+" student answer scheme and original paper"));
  }
  function search(out) {
    out.append(title("Search ICT200","Search by topic, week, question or file name."));
    const field=el("input");field.type="search";field.placeholder="Try FK, Lab 6 or TurQ";field.setAttribute("aria-label","Search ICT200");
    const results=el("div");out.append(field,results);
    field.value=S.getItem("ict200-portal-search")||"";
    function paint() {
      const q=field.value.trim().toLowerCase().replaceAll("normalisation","normalization").split(/\s+/).filter(Boolean);
      const source=x=>(x.title+" "+x.sub+" "+x.terms).toLowerCase().replaceAll("normalisation","normalization");
      const matching=q.length?catalog.filter(x=>q.every(term=>source(x).includes(term))).slice(0,30):[];
      results.replaceChildren();
      if(!q.length){results.append(el("p","Enter a word or phrase to find course materials."));return;}
      S.setItem("ict200-portal-search",field.value);
      if(!matching.length){results.append(el("p","No matches. Try a shorter term or browse the course."),link("Open Help","#help"));return;}
      results.append(list(matching.map(r=>{
        const a=link(r.title,r.url,"portal-resource");a.append(el("small",r.sub,"portal-muted"));return a;
      })));
    }
    field.addEventListener("input",paint);paint();
  }
  function practice(out) {
    out.append(title("Practice","Try an exercise, check it, then revisit a skill you missed."));
    for(const [t,d,url] of [
      ["Chapter checks","Answer short questions and review flashcards.","#course/chapters"],
      ["ERD & EERD","Place attributes, keys and relationship symbols.","#erd"],
      ["Normalization","Practise PKs, dependencies and UNF to 3NF.","#normalize"],
      ["SQL","Run SQL against the THEMEPARKDB sample or a practice paper.","#sql"],
      ["Review mistakes","Return to activities that need another attempt.","#mistakes"]
    ]) {const g=group(t,d);g.append(link("Open "+t,url,"button secondary"));out.append(g);}
  }
  function help(out,recovery) {
    out.append(title(recovery?"Database recovery":"Help","ICT200 materials and official university support."));
    const reset=D.resources.find(r=>r.id==="themepark_reset");
    if(recovery){
      const g=group("Before you reset","The reset script drops THEMEPARKDB and deletes its data. Export your work or ask your lecturer before using it. Run it only on the intended practice connection.");
      g.classList.add("portal-warning");g.append(resource(reset));out.append(g);
    } else {
      const g=group("Set up SQL","You can use SQL Studio in your browser. Use MySQL Workbench for a full lab and database setup.");
      g.append(strip(link("Week 1 setup","#course/1","button secondary"),link("MySQL Workbench manual","https://dev.mysql.com/doc/workbench/en/","button secondary"),link("Database recovery","#help/recovery","button secondary")));
      const h=group("Find help or report an issue","Contact your lecturer in UFUTURE. Include the activity title, question number, browser and what happened. Leave out passwords and personal records.");
      h.append(university(),link("Saved work and offline options","#settings","button secondary"),link("Key terminology","#ch3","button secondary"));
      out.append(g,h);
    }
  }
  function settings(out) {
    out.append(title("Settings","Your drafts and practice progress stay in this browser."));
    const g=group("Appearance");
    const select=el("select");select.setAttribute("aria-label","Appearance");
    for(const [text,value] of [["Classic","classic"],["Study paper","paper"],["Dark mode","night"]]) select.add(new Option(text,value));
    select.value=document.documentElement.dataset.look||"classic";
    select.addEventListener("change",()=>{document.documentElement.dataset.look=select.value;S.setItem("ict200-reading-style",select.value);});
    g.append(select);
    const saved=group("Saved work","Export a local copy before clearing it. A temporary session clears its work when you reload or close this page.");
    saved.append(strip(
      button(S.temporary?"End temporary session":"Start temporary session",()=>{if(confirm("Start a new session? Current temporary work will be cleared.")) S.switchMode(!S.temporary);}),
      button("Export saved work",()=>{
        const url=URL.createObjectURL(new Blob([JSON.stringify(Object.fromEntries(S.entries()),null,2)],{type:"application/json"}));
        const a=link("Export",url);a.download="ict200-saved-work.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      }),
      button("Clear saved work",()=>{if(confirm("Clear ICT200 drafts and progress from this browser?")){S.clear();location.reload();}})
    ));
    const cache=group("Use offline","Save the practice tools and approved figures. Large document downloads are separate. Keep this tab online while saving.");
    const status=el("p");status.setAttribute("role","status");
    cache.append(button("Save practice tools for offline use",async()=>{
      try {
        const sw=await navigator.serviceWorker.ready;
        const channel=new MessageChannel();
        const wait=new Promise((resolve,reject)=>{channel.port1.onmessage=e=>e.data.ok?resolve():reject(Error(e.data.error));setTimeout(()=>reject(Error("Timed out")),50000);});
        status.textContent="Saving the practice tools…";sw.active.postMessage({type:"save-practice"},[channel.port2]);await wait;
        status.textContent="Practice tools available offline on this device.";
      } catch {status.textContent="Could not save all the files. Reconnect and try again.";}
    }),status);
    out.append(g,saved,cache);
  }
  function render(out,route) {
    const [id,sub]=route.split("/");
    if(route==="course/chapters"||route==="ch4/extended") chapters(out,route.endsWith("extended"));
    else if(id==="home")home(out);
    else if(id==="course")weekly(out,sub);
    else if(id==="practice")practice(out);
    else if(id==="exams")exams(out,sub);
    else if(id==="assessments")assessments(out,sub);
    else if(id==="help")help(out,sub==="recovery");
    else if(id==="search")search(out);
    else if(id==="settings")settings(out);
    else if(id==="normalize")window.ICT200_EXAM_NORMALIZATION.render(out,sub);
    else if(id==="mistakes") {
      out.append(title("Review mistakes","Try again or open a related exercise."));
      const m=Object.entries(S.read(errorKey,{}));
      if(m.length)out.append(list(m.map(([id,label])=>link(label,"#"+id))),link("Try a different diagram","#erd/clinic","button secondary"));
      else out.append(el("p","No activities to revisit yet."),link("Open practice","#practice","button"));
    } else return false;
    document.title=(out.querySelector("h1")?.textContent || "Revision hub")+" · ICT200";
    return true;
  }
  window.ICT200_PORTAL={header,markNav,render,remember,miss,resolve,assisted,progress,el,link,button,group,title,list,strip,official};
})();
