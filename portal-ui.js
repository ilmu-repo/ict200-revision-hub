
(() => {
  const D = window.ICT200_CATALOG;
  const S = window.ICT200_STORE;
  const lms = "https://ufuture-lms.uitm.edu.my/home/";
  const navItems = [["course","Lecture notes"],["practice","Practice"],["exams","Past exams"],["assessments","Assessments"]];
  const pageTitles = {home:"Introduction to Database Management",course:"Lecture notes",practice:"Practice",exams:"Past exams",assessments:"Assessments",help:"Help",settings:"Settings",search:"Search",mistakes:"Review mistakes"};
  const lastKey = "ict200-portal-last";
  const errorKey = "ict200-portal-mistakes";
  const assistKey = "ict200-portal-assisted";
  const checkedKey = "ict200-hub-progress-v1";
  const catalog = D.resources.map(r => ({
    title:r.title,url:r.path,sub:(r.section==="labs"?"Lab resource":r.group.replaceAll("-", " "))+" · "+r.type,
    terms:r.section+" "+r.id+" "+r.note
  })).concat(
    D.exams.map(e => ({title:e.title,url:"#erd/"+e.id,sub:e.term+" · "+e.ref,terms:e.code+" "+e.ref+" ERD"})),
    D.normalizations.map(e => ({title:e.title,url:"#normalize/"+e.code,sub:"Normalization · "+e.term,terms:"normalisation 3NF UNF dependency PK "+e.code})),
    window.ICT200_CONTENT.chapters.map(c => ({title:c.title,url:"#"+c.id,sub:c.kicker,terms:c.summary+" "+c.focus.join(" ")})),
    [
      {title:"Primary key and foreign key",url:"#ch3",sub:"Chapter 3",terms:"PK FK relational integrity"},
      {title:"Extended ERD",url:"#ch4/extended",sub:"Chapter 4-2",terms:"EERD overlapping disjoint completeness subtype"},
      {title:"Group project forms and rubric",url:"#assessments/project",sub:"Assessment",terms:"cover page proposal presentation checklist declaration"},
      {title:"Set up MySQL Workbench",url:"#labs/1",sub:"Labs 1 and 2",terms:"install connection setup"},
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
  function disclosure(label, ...items) {
    const details=el("details",null,"portal-disclosure");
    details.append(el("summary",label),...items);
    return details;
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
      /^(erd|sql|normalize|normalization|mistakes|labs)$/.test(family)?"practice":family;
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
    out.append(title(pageTitles.home,"ICT200 revision hub"));
    const last=S.read(lastKey,null);
    const c=group(last?"Continue":"Start here",last?.label||"Choose a chapter, or open a studio to practise a skill. Check UFUTURE for your semester schedule.");
    c.classList.add("portal-feature");
    c.append(link(last?"Continue":"Browse lecture notes",last?"#"+last.route:"#course","button"));
    c.append(el("small","Work is saved in this browser.","portal-muted"));
    const summary=el("div",null,"portal-grid");
    for(const [label,d,href] of [
      ["Lecture notes","Chapters 1–6, including ERD and EERD.","#course"],
      ["Practice","ERD, normalization, SQL, quizzes and flashcards.","#practice"],
      ["Past exams","Find a paper, question or worked answer.","#exams"],
      ["Assessments","Check scope, project forms and rubrics.","#assessments"]
    ]) {
      const item=link(label,href,"portal-card portal-shortcut");item.append(el("span",d,"portal-muted"));summary.append(item);
    }
    out.append(c,summary);
    if(Object.keys(S.read(errorKey,{})).length) out.append(link("Review mistakes","#mistakes","button secondary"));
  }
  const legacyChapter=[null,"ch1","ch1","ch2","ch2","ch3","ch3","ch4","ch4","ch4","ch4","ch5","ch5","ch6","course"];
  function noteTopics(key) {
    const topics=window.ICT200_LECTURE_NOTES[key];
    const wrap=el("div",null,"portal-note-topics");
    const picker=el("select","portal-picker");
    picker.setAttribute("aria-label","Lecture topic");
    topics.forEach(([name],i)=>picker.add(new Option(name,i)));
    const value=Number(S.getItem("ict200-note-topic-"+key));
    picker.value=String(Number.isInteger(value)&&value>=0&&value<topics.length?value:0);
    const contents=el("section",null,"portal-card");
    function paint() {
      const [name,points,example]=topics[Number(picker.value)];
      contents.replaceChildren(el("h2",name),list(points.map(t=>el("span",t))));
      const exampleBlock=el("div",null,"portal-example");
      exampleBlock.append(el("strong","Example"),el("p",example));contents.append(exampleBlock);
      S.setItem("ict200-note-topic-"+key,picker.value);
    }
    picker.onchange=paint;paint();
    wrap.append(picker,contents);
    return wrap;
  }
  function chapters(out, extended) {
    if(!extended) {
      out.append(title("Lecture notes","Choose a chapter. Open the original slides in your ICT200 course on UFUTURE."));
      const grid=el("div",null,"portal-grid portal-chapter-grid");
      for(const c of window.ICT200_CONTENT.chapters) {
        const a=link(c.kicker+" · "+c.title,"#"+c.id,"portal-card portal-shortcut");
        a.append(el("span",c.summary,"portal-muted"));grid.append(a);
        if(c.id==="ch4") {
          const e=link("Chapter 4-2 · Extended ERD","#ch4/extended","portal-card portal-shortcut");
          e.append(el("span","Supertypes, subtypes, discriminators and completeness.","portal-muted"));grid.append(e);
        }
      }
      out.append(grid,university("Open ICT200 in UFUTURE"));
      return;
    }
    out.append(title("Chapter 4-2 · Extended ERD","",link("← Lecture notes","#course")),noteTopics("extended"),
      strip(link("Volunteer and donor practice","#erd/roles","button secondary"),
        link("TurQ Water","#erd/turq-water","button secondary"),university("Original slides on UFUTURE")));
  }
  function labs(out,id) {
    const guides=D.resources.filter(r=>r.section==="labs"&&r.type==="PDF");
    const scripts=D.resources.filter(r=>r.section==="labs"&&r.type==="SQL"&&!r.id.endsWith("_reset"));
    const matches={
      "1":()=>false,
      "2":r=>/^themepark_(schema|data)$/.test(r.id),
      "3":r=>r.id.startsWith("lab3_"),"4":r=>r.id.startsWith("lab4_"),
      "5":r=>r.id.startsWith("lab5_"),"6":r=>r.id.startsWith("lab6_"),
      "7":r=>r.id.startsWith("lab7_"),"8":r=>r.id.startsWith("lab8_"),
      "implementation":r=>/^0[1-4]_week12_/.test(r.id)
    };
    const guide=id==="implementation"?guides.find(r=>r.id.includes("Project-Database-Implementation")):
      guides.find(r=>r.id.startsWith("ICT200-Lab-"+id+"-"));
    if(!guide) {
      out.append(title("SQL lab guides","Choose a skill. Follow the current lab schedule on UFUTURE."));
      const choices=guides.map(r=>{
        const n=r.id.match(/^ICT200-Lab-(\d+)-/)?.[1];
        return n?link(r.title,"#labs/"+n,"portal-resource"):r.id.includes("Project-Database-Implementation")?
          link("Project database implementation","#labs/implementation","portal-resource"):resource(r);
      });
      out.append(group("Guides and companion scripts"));
      out.lastElementChild.append(list(choices));
      out.append(strip(link("Open SQL Studio","#sql","button"),link("Download lab pack (ZIP)","materials/labs/ICT200-20264-Lab-Student-Package.zip","button secondary")));
      return;
    }
    const docs=group("Guide and files");
    docs.append(list([resource(guide),...scripts.filter(matches[id]||(()=>false)).map(resource)]));
    if(id==="2"){
      const warning=el("p","On a fresh setup, run the schema before the data. If tables already exist, read the recovery instructions first.");
      docs.prepend(warning,link("Database recovery","#help/recovery"));
    }
    out.append(title(id==="implementation"?"Project database implementation":guide.title,"",link("← All lab guides","#labs")),docs,
      strip(link("Open SQL Studio","#sql","button"),university("Current lab schedule on UFUTURE")));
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
      out.append(title("Assessments","Use these resources to practise. Get current instructions, scope and deadlines from UFUTURE."));
      const grid=el("div",null,"portal-grid");
      for(const [id,label,detail] of items) {
        const a=link(label,"#assessments/"+id,"portal-card portal-shortcut");
        a.append(el("span",detail,"portal-muted"));grid.append(a);
      }
      out.append(grid);
      return;
    }
    out.append(title(entry[1],entry[2],link("← All assessments","#assessments")));
    if(active==="written"){
      const g=group("Practice papers","Use the timed Topics 1–4 section first. The wider revision questions follow it.");
      g.append(list(filterResources(r=>r.section==="written")));out.append(g);
    }
    if(active==="lab"){
      const g=group("Lab test preparation","Review DDL, DML, functions, aggregates, joins, CASE and subqueries. Use MySQL Workbench for the full lab environment.");
      g.append(strip(link("Lab guides","#labs","button secondary"),link("SQL Studio","#sql","button"),link("Questions (ZIP)","sql-papers/ict200-sql-questions.zip","button secondary"),link("Worked answers (ZIP)","sql-papers/ict200-sql-answers.zip","button secondary")));out.append(g);
    }
    if(active==="project"){
      const sections=[
        ["Choose and study an organisation",r=>/^0[1-4]-/.test(r.id)&&!r.path.includes("Rubric")],
        ["Prepare the proposal",r=>/^05-/.test(r.id)],
        ["Submit the report",r=>/^05[AB]-|^06-|^07-|Report-Rubric/.test(r.id)],
        ["Present and demonstrate",r=>/^08-|Presentation-Rubric/.test(r.id)]
      ];
      const select=el("select");
      select.setAttribute("aria-label","Group project stage");
      sections.forEach(([label],i)=>select.add(new Option(label,String(i))));
      select.value=S.getItem("ict200-project-stage")||"2";
      const target=el("div");
      function showStage(){
        const [label,test]=sections[Number(select.value)]||sections[2];
        const g=group(label);
        g.append(list(filterResources(r=>r.section==="project"&&test(r))));
        if(label.startsWith("Choose"))g.append(el("p","Get the current organisation confirmation letter from your lecturer."));
        target.replaceChildren(g);
      }
      select.addEventListener("change",()=>{S.setItem("ict200-project-stage",select.value);showStage();});
      out.append(select,target);
      showStage();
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
    const savedParts=S.read("ict200-paper-part",{});
    let active=savedParts[code]||"online";
    const views=[["online","On hub"],["A","Part A"],["B","Part B"],["C","Part C"]];
    const jump=el("div",null,"portal-actions portal-part-filter");
    const buttons=views.map(([part,label])=>{
      const b=button(label,()=>{active=part;savedParts[code]=active;S.write("ict200-paper-part",savedParts);paint();});
      jump.append(b);return b;
    });
    out.append(filter,jump,listHost);
    function paint() {
      const query=filter.value.trim().toLowerCase();
      const previous=S.read("ict200-paper-filter",{});previous[code]=filter.value;S.write("ict200-paper-filter",previous);
      listHost.replaceChildren();let shown=0;
      views.forEach(([key],i)=>buttons[i].setAttribute("aria-pressed",String(active===key&&!query)));
      const parts=query||active==="online"?["A","B","C"]:[active];
      for(const part of parts) {
        if(part==="A"&&!query&&active==="A"){
          const g=group("Part A","20 questions · 1 mark each");
          g.append(university("Open the Part A questions and answers on UFUTURE"));
          listHost.append(g);shown++;continue;
        }
        const g=group("Part "+part);g.id="exam-part-"+part;
        const records=[];
        const ids=part==="A"?Array.from({length:20},(_,i)=>"A"+(i+1)):Object.keys(selected.questions).filter(k=>k.startsWith(part)).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
        for(const id of ids) {
          const q=Number(id.slice(1)), label="Q"+q;
          const matching=cases.filter(c=>c.ref.startsWith("Part "+part+" · "+label) && !/\d/.test(c.ref.charAt(("Part "+part+" · "+label).length)));
          const normal=part==="B"&&q===5?D.normalizations.find(c=>c.code===code):null;
          if(query && ![label,part+q,normal?.title,...matching.map(c=>c.title)].filter(Boolean).some(t=>t.toLowerCase().includes(query)))continue;
          if(active==="online"&&!query&&!matching.length&&!normal)continue;
          const row=el("div",null,"portal-exam-row");
          const marks=part==="A"?1:selected.questions[id];
          row.append(el("strong",label),el("span",marks+" "+(marks===1?"mark":"marks"),"portal-muted"));
          for(const c of matching) row.append(link(c.title,"#erd/"+c.id),el("small",progress(c.id),"portal-muted"));
          if(normal) row.append(link("Normalization workshop","#normalize/"+code));
          if(!matching.length&&!normal) row.append(link("On UFUTURE",lms));
          records.push(row);shown++;
        }
        if(records.length) {g.append(list(records));listHost.append(g);}
      }
      if(!shown) listHost.append(el("p","No matching questions. Try a question number or clear the search."));
    }
    filter.addEventListener("input",paint);paint();
    out.append(disclosure("Where to find the complete paper and student answer scheme",
      official("the "+selected.term+" student answer scheme and original paper")));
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
      ["SQL lab guides","Read guides and download the companion SQL scripts.","#labs"],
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
      g.append(strip(link("MySQL setup guide","#labs/1","button secondary"),link("MySQL Workbench manual","https://dev.mysql.com/doc/workbench/en/","button secondary"),link("Database recovery","#help/recovery","button secondary")));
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
    else if(id==="course"){
      if(/^\d+$/.test(sub||"")&&legacyChapter[Number(sub)]&&legacyChapter[Number(sub)]!=="course"){
        location.replace("#"+legacyChapter[Number(sub)]);return true;
      }
      chapters(out,false);
    }
    else if(id==="labs")labs(out,sub);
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
  window.ICT200_PORTAL={header,markNav,render,noteTopics,remember,miss,resolve,assisted,progress,el,link,button,group,title,list,strip,official};
})();
