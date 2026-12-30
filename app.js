(() => {
  "use strict";
  const DATA = window.ICT200_CONTENT;
  let erd;
  let normalization;
  let sql;
  const app = document.getElementById("app");
  const chapterNav = document.getElementById("chapter-nav");
  const moduleNav = document.getElementById("module-nav");
  const KEY = "ict200-hub-progress-v1";
  const state = readState();
  const flash = {};
  let disposeSql;
  const portal=window.ICT200_PORTAL;
  const scripts={};
  let generation=0;
  function load(name) {
    if(!scripts[name])scripts[name]=new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src=name;
      script.onload=resolve;
      script.onerror=()=>{delete scripts[name];script.remove();reject(Error(name));};
      document.head.append(script);
    });
    return scripts[name];
  }
  async function loadStudio(route) {
    if(route==="erd"&&!erd) {
      await load("turq-water.js");await load("exam-archive-data.js");
      await load("exam-evidence.js");await load("exam-archive.js");await load("erd-studio.js");
      erd=window.ICT200_ERD;
    }
    if(route==="sql"&&!sql) {
      await load("themepark-sql-data.js");await load("sql-practice-sets.js");
      await load("sql-studio-content.js");await load("sql-studio.js");sql=window.ICT200_SQL_STUDIO;
    }
    if(route==="normalization"&&!normalization) {
      await load("normalization-model.js");await load("normalization-workshop.js");normalization=window.ICT200_NORMALIZATION;
    }
  }
  function erdView(id,view,spec) {
    const library=document.createElement("div");library.className="portal-erd-tabs";
    const metadata=window.ICT200_CATALOG.exams.find(e=>e.id===id);
    const scope=metadata?"#exams/"+metadata.code:"#erd";
    library.append(portal.link("← Question list",scope),portal.link("Practise","#erd/"+id,"button "+(view==="answer"?"secondary":"")),
      portal.link("Worked answer","#erd/"+id+"/answer","button "+(view==="answer"?"":"secondary")));
    app.append(library);
    if(view!=="answer") return false;
    portal.assisted(id);
    const step=window.ICT200_STORE.getItem("ict200-erd-step-"+id)||"1";
    const frame=document.createElement("iframe");
    frame.className="portal-answer-frame";frame.title="Worked answer for "+spec.title;
    frame.src="erd-walkthrough.html?embedded=1#"+id+"/"+step;
    frame.addEventListener("load",()=>{
      const doc=frame.contentDocument;
      const contents=doc?.querySelector("main");
      if(!contents)return;
      const resize=()=>{
        if(!frame.isConnected){observer.disconnect();return;}
        frame.style.height=Math.ceil(contents.getBoundingClientRect().height+16)+"px";
      };
      const observer=new ResizeObserver(resize);
      observer.observe(contents);resize();
    });
    app.append(frame,portal.link("Open worked answer in full page","erd-walkthrough.html#"+id+"/"+step));
    return true;
  }

  function readState() {
    try {
      const saved = JSON.parse(window.ICT200_STORE.getItem(KEY) || "{}");
      return { correct: saved.correct && typeof saved.correct === "object" ? saved.correct : {}, viewed: saved.viewed && typeof saved.viewed === "object" ? saved.viewed : {} };
    } catch (_) { return {correct:{}, viewed:{}}; }
  }
  function saveState() { try { window.ICT200_STORE.setItem(KEY, JSON.stringify(state)); } catch (_) { /* private browsing may disable storage */ } }
  function el(tag, className, textValue) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textValue !== undefined) node.textContent = textValue;
    return node;
  }
  function heading(parent, label, title, intro) {
    parent.append(el("p","section-eyebrow",label),el("h2","page-title",title),el("p","page-intro",intro));
  }
  function card(className="") { return el("section",`card ${className}`.trim()); }
  function button(label, className="button") { const b=el("button",className,label); b.type="button"; return b; }
  function linkCard(route, kicker, title, summary, count, className) {
    const a=el("a",`card ${className}`); a.href=`#${route}`;
    a.append(el("span","tile-kicker",kicker),el("strong","tile-title",title),el("span","tile-summary",summary));
    if(count) a.append(el("span","tile-count",count));
    return a;
  }
  function questionCount(ch) { return ch.questions.filter((_,i)=>state.correct[`${ch.id}:q${i}`]).length; }
  function erdCompleted(id) { return Boolean(state.correct[`erd:diagram:${id}`]); }
  function erdCount() { return erd.exercises.filter(exercise => erdCompleted(exercise.id)).length; }
  function normalizationCompleted(id) { return Boolean(state.correct[`normalization:stage:${id}`]); }
  function normalizationCount() { return normalization.stages.filter(stage => normalizationCompleted(stage.id)).length; }
  function sqlCompleted(id) { return Boolean(state.correct[`sql:practice:${id}`]); }
  function sqlCount() { return sql.exercises.filter(exercise => sqlCompleted(exercise.id)).length; }
  function progressCounts() {
    const totalQuestions = DATA.chapters.reduce((n,ch)=>n+ch.questions.length,0)+DATA.modules.reduce((n,m)=>n+m.exercises.length,0)+erd.exercises.length+normalization.stages.length+sql.exercises.length;
    const correctQuestions = DATA.chapters.reduce((n,ch)=>n+questionCount(ch),0)+DATA.modules.reduce((n,m)=>n+m.exercises.filter((_,i)=>state.correct[`${m.id}:exercise${i}`]).length,0)+erdCount()+normalizationCount()+sqlCount();
    const cards = DATA.chapters.reduce((n,ch)=>n+ch.cards.length,0);
    const viewed = DATA.chapters.reduce((n,ch)=>n+ch.cards.filter((_,i)=>state.viewed[`${ch.id}:card${i}`]).length,0);
    return {totalQuestions,correctQuestions,cards,viewed};
  }
  function renderHome() {
    heading(app,"Your learning space","Choose a chapter, then practise","Work through the six lecture chapters in any order. The studios give you a more hands-on route through ERD, SQL and normalization.");
    const counts=progressCounts();
    const top=el("div","overview-top");
    const intro=card("card-pad callout");
    intro.append(el("h2",null,"A simple study loop"));
    const ol=el("ol","learn-list");
    ["Read the short chapter reminders.","Try the questions and read the feedback.","Turn the flashcards over; come back to the ones you missed."].forEach(t=>ol.append(el("li",null,t)));
    intro.append(ol); top.append(intro);
    const progress=card("card-pad"); progress.append(el("h2",null,"Your progress"),el("div","progress-big",`${counts.correctQuestions}/${counts.totalQuestions}`));
    progress.append(el("div","muted tiny","practice checks answered correctly"));
    const track=el("div","progress-track"), fill=el("div","progress-fill"); fill.style.width=`${Math.round(100*counts.correctQuestions/counts.totalQuestions)}%`; track.append(fill); progress.append(track);
    progress.append(el("p","progress-note",`${counts.viewed}/${counts.cards} flashcards reviewed · saved only in this browser.`)); top.append(progress); app.append(top);
    const chhead=el("div","section-head"); chhead.append(el("h2",null,"Lecture chapters"),el("span","muted tiny","Four original questions per chapter")); app.append(chhead);
    const grid=el("div","grid");
    DATA.chapters.forEach(ch=>grid.append(linkCard(ch.id,ch.kicker,ch.title,ch.summary,`${questionCount(ch)}/${ch.questions.length} checks correct`,"chapter-tile")));
    app.append(grid);
    const mh=el("div","section-head"); mh.append(el("h2",null,"Practice studios")); app.append(mh);
    const modules=el("div","grid");
    DATA.modules.forEach(m=>{
      const done=m.exercises.filter((_,i)=>state.correct[`${m.id}:exercise${i}`]).length;
      const extra=m.id==="erd"?` · ${erdCount()}/${erd.exercises.length} diagrams complete`:
        m.id==="normalization"?` · ${normalizationCount()}/${normalization.stages.length} steps complete`:
        m.id==="sql"?` · ${sqlCount()}/${sql.exercises.length} queries complete`:"";
      modules.append(linkCard(m.id,"Interactive note + exercise",m.title,m.summary,`${done}/${m.exercises.length} checkpoints correct${extra}`,"module-tile"));
    });
    app.append(modules);
    const scope=el("div","note-strip"); scope.append(el("strong",null,"What this covers: "),document.createTextNode("Revise Chapters 1–6 for the final examination. Use the ERD library for original questions from eight examination sittings. Use SQL Studio to prepare for the practical lab test.")); app.append(scope);
    const reset=button("Clear my saved progress","button ghost");
    reset.addEventListener("click",()=>{if(window.confirm("Clear this browser's ICT200 progress and saved work?")){state.correct={};state.viewed={};normalization.clearSaved();sql.clearSaved();saveState();render();}});
    app.append(reset);
  }
  function renderChapter(ch, view) {
    heading(app,ch.kicker,ch.title,ch.summary);
    const strip=el("div","note-strip");strip.append(el("strong",null,"Study boundary: "),document.createTextNode("Use your ICT200 lecture notes first. The supplied textbook supports the same topic; this short hub does not replace either source."));
    const flashPanel=card("card-pad"),quizPanel=el("section","chapter-quiz");
    const notes=el("section","chapter-notes");
    notes.append(portal.noteTopics(ch.id),strip,portal.official("the original "+ch.kicker+" lecture slides"));
    const panels={notes,flashcards:flashPanel,questions:quizPanel};
    const names={notes:"Lecture notes",flashcards:"Flashcards",questions:"Practice questions"};
    const toolbar=el("div","portal-actions chapter-views");
    const buttonMap={};
    function showView(key) {
      for(const [name,panel] of Object.entries(panels)){
        panel.hidden=name!==key;buttonMap[name].setAttribute("aria-pressed",String(name===key));
      }
    }
    for(const [key,label] of Object.entries(names)){
      const b=button(label,"button secondary");b.onclick=()=>showView(key);buttonMap[key]=b;toolbar.append(b);
    }
    app.append(toolbar,notes,flashPanel,quizPanel);
    const cardArea=el("div");flashPanel.append(cardArea);
    flash[ch.id] ||= {index:0,flipped:false};
    function paintFlash() {
      cardArea.replaceChildren();const f=flash[ch.id], item=ch.cards[f.index];
      const b=button("","flashcard"+(f.flipped?" is-flipped":""));b.setAttribute("aria-label",f.flipped?"Show flashcard term":"Show flashcard answer");
      b.append(el("span","small-label",f.flipped?"Answer · click to see term":"Term · click to see answer"),el("span","face",f.flipped?item[1]:item[0]));
      b.addEventListener("click",()=>{f.flipped=!f.flipped;if(f.flipped){state.viewed[`${ch.id}:card${f.index}`]=true;saveState();}paintFlash();});cardArea.append(b);
      const controls=el("div","flash-controls");const prev=button("← Previous","button secondary"),next=button("Next →","button secondary");
      prev.disabled=f.index===0;next.disabled=f.index===ch.cards.length-1;
      prev.addEventListener("click",()=>{f.index--;f.flipped=false;paintFlash();});next.addEventListener("click",()=>{f.index++;f.flipped=false;paintFlash();});
      controls.append(prev,el("span",null,`${f.index+1} of ${ch.cards.length}`),next);cardArea.append(controls);
    }
    paintFlash();
    const store=window.ICT200_STORE;
    const progress=el("span","chapter-progress");
    const picker=el("select","chapter-picker");picker.setAttribute("aria-label","Practice question");
    ch.questions.forEach((_,i)=>picker.add(new Option("Question "+(i+1),String(i))));
    const stored=Number(store.getItem("ict200-chapter-question-"+ch.id));
    let active=Number.isInteger(stored)&&stored>=0&&stored<ch.questions.length?stored:0;
    const quick=el("div","chapter-question-host");
    const previous=button("Previous question","button secondary");
    const next=button("Next question","button secondary");
    function question(){
      picker.value=String(active);previous.disabled=active===0;next.disabled=active===ch.questions.length-1;
      progress.textContent=questionCount(ch)+" of "+ch.questions.length+" correct";
      store.setItem("ict200-chapter-question-"+ch.id,String(active));
      quick.replaceChildren(renderQuestion(ch.questions[active],ch.id+":q"+active,active+1));
    }
    previous.onclick=()=>{active--;question();};
    next.onclick=()=>{active++;question();};
    picker.onchange=()=>{active=Number(picker.value);question();};
    quizPanel.append(portal.strip(picker,progress),quick,portal.strip(previous,next));
    quizPanel.addEventListener("click",()=>{progress.textContent=questionCount(ch)+" of "+ch.questions.length+" correct";});
    quizPanel.addEventListener("keydown",()=>{queueMicrotask(()=>{progress.textContent=questionCount(ch)+" of "+ch.questions.length+" correct";});});
    question();showView(view==="questions"||view==="flashcards"?view:"notes");
  }
  function normalizeAnswer(value) {return String(value).toLowerCase().normalize("NFKC").replace(/[^a-z0-9]+/g," ").trim();}
  function renderQuestion(q,id,number) {
    const outer=card("quiz-card");outer.append(el("span","question-type",q.type==="mcq"?"Choose one":q.type==="tf"?"True or false":"Fill in the blank"));
    outer.append(el("h3",null,`${number}. ${q.prompt}`));
    let inputs=[];
    if(q.type==="mcq"||q.type==="tf"){
      const options=q.type==="tf"?["True","False"]:q.options;const group=el("div","choices");
      options.forEach((option,i)=>{const label=el("label","choice");const input=el("input");input.type="radio";input.name=id;input.value=String(i);label.append(input,el("span",null,option));group.append(label);inputs.push(input);});outer.append(group);
    } else {const input=el("input","fill-answer");input.type="text";input.autocomplete="off";input.placeholder="Type a short answer";input.setAttribute("aria-label",q.prompt);outer.append(input);inputs.push(input);}
    const check=button("Check answer"),feedback=el("div","feedback");feedback.hidden=true;feedback.setAttribute("role","status");
    function evaluate(){
      const selected=inputs.find(input=>input.checked);
      if(q.type!=="fill"&&!selected){feedback.hidden=false;feedback.className="feedback bad";feedback.textContent="Choose an answer first.";return;}
      if(q.type==="fill"&&!inputs[0].value.trim()){feedback.hidden=false;feedback.className="feedback bad";feedback.textContent="Type an answer first.";return;}
      const correct=q.type==="fill"?q.answers.some(a=>normalizeAnswer(a)===normalizeAnswer(inputs[0].value)):q.type==="tf"?Number(selected.value)===(q.answer?0:1):Number(selected.value)===q.answer;
      feedback.hidden=false;feedback.className=`feedback ${correct?"good":"bad"}`;
      feedback.textContent=`${correct?"Correct.":"Not yet. Try again."} ${q.why}`;
      if(!correct)portal.miss(location.hash.slice(1),q.prompt);
      if(correct){portal.resolve(location.hash.slice(1));state.correct[id]=true;saveState();const score=app.querySelector(".split .progress-big");if(score&&id.includes(":q")){const ch=DATA.chapters.find(c=>id.startsWith(`${c.id}:`));score.textContent=`${questionCount(ch)}/${ch.questions.length}`;}}
    }
    check.addEventListener("click",evaluate);
    if(q.type==="fill")inputs[0].addEventListener("keydown",event=>{if(event.key==="Enter")evaluate();});
    outer.append(check,feedback);if(state.correct[id])outer.append(el("span","tiny muted","  ✓ Previously answered correctly"));
    return outer;
  }
  function renderModule(m,exerciseId){
    if(m.id==="sql") app.append(el("h1","sr-only","SQL practice"));
    else if(m.id!=="erd") heading(app,"Practice studio",m.title,m.summary);
    if(m.id==="sql"){
      disposeSql=sql.mount(app,{
        setId:window.ICT200_SQL_SETS[exerciseId]||exerciseId==="themepark"?exerciseId:null,
        completed:sqlCompleted,
        complete(id){portal.resolve(location.hash.slice(1));state.correct[`sql:practice:${id}`]=true;saveState();}
      });
    }
    if(m.id==="erd"){
      erd.mount(app,{active:exerciseId,completed:erdCompleted,saveComplete(id){portal.resolve("erd/"+id);state.correct[`erd:diagram:${id}`]=true;saveState();}});
      if(exerciseId) return;
    }
    if(m.id==="normalization"){
      normalization.mount(app,{
        completed:normalizationCompleted,
        complete(id){state.correct[`normalization:stage:${id}`]=true;saveState();},
        resetProgress(){normalization.stages.forEach(stage=>delete state.correct[`normalization:stage:${stage.id}`]);saveState();}
      });
    }
    if(m.id==="erd" || m.id==="sql"){
      const refresher=el("details","erd-refresher");
      refresher.append(el("summary",null,m.id==="erd"?"ERD refresher and checkpoints":"SQL refresher and THEMEPARKDB checkpoints"));
      app.append(refresher);
      renderModulePractice(m,refresher);
    } else renderModulePractice(m,app);
  }
  function renderModulePractice(m,panel){
    const note=el("div","note-strip");note.append(el("strong",null,"How to use this: "),document.createTextNode("Read each short step, then try the checkpoint. For full worked examples, use the matching ICT200 lab/lecture handout."));panel.append(note);
    m.steps.forEach((s,i)=>{const box=card("step");box.append(el("span","step-number",String(i+1)),el("h2",null,s.heading),el("p",null,s.body));panel.append(box);});
    if(m.code){const title=el("h2",null,"One statement, one clear layout");title.style.marginTop="27px";panel.append(title);const code=el("pre","codebox");const lines=m.code.split("\n");lines.forEach((line,i)=>{if(i)code.append(document.createTextNode("\n"));let last=0;const tokens=/\bORDER BY\b|\bSELECT\b|\bFROM\b|\bDESC\b|\bTICKET_PRICE\b|\bTICKET_NO\b|\bTICKET\b/g;for(const hit of line.matchAll(tokens)){code.append(document.createTextNode(line.slice(last,hit.index)));const word=hit[0],cls=word==="DESC"?"order":/^(SELECT|FROM|ORDER BY)$/.test(word)?"kw":"name";code.append(el("span",cls,word));last=hit.index+word.length;}code.append(document.createTextNode(line.slice(last)));});panel.append(code);panel.append(el("p","muted tiny","In MySQL Workbench, select THEMEPARKDB before running this example. Compare the Result Grid and Action Output."));}
    const head=el("div","section-head");head.append(el("h2",null,"Try it yourself"),el("span","muted tiny","Three checkpoints · retry as needed"));panel.append(head);
    m.exercises.forEach((p,j)=>{
      const id=`${m.id}:exercise${j}`,box=card("card-pad module-practice");box.append(el("span","question-type",`Checkpoint ${j+1}`),el("h2",null,p.prompt));
      const group=el("div","choices"),inputs=[];
      p.choices.forEach((choice,i)=>{const label=el("label","choice"),input=el("input");input.type="radio";input.name=id;input.value=String(i);label.append(input,el("span",null,choice));group.append(label);inputs.push(input);});box.append(group);
      const check=button("Check answer"),feedback=el("div","feedback");feedback.hidden=true;feedback.setAttribute("role","status");
      check.addEventListener("click",()=>{const pick=inputs.find(input=>input.checked);feedback.hidden=false;if(!pick){feedback.className="feedback bad";feedback.textContent="Choose an answer first.";return;}const good=Number(pick.value)===p.correct;feedback.className=`feedback ${good?"good":"bad"}`;feedback.textContent=`${good?"Correct.":"Not yet. Try again."} ${p.explanation}`;if(good){state.correct[id]=true;saveState();}});
      box.append(check,feedback);if(state.correct[id])box.append(el("p","tiny muted","✓ Previously completed"));panel.append(box);
    });
    const a=el("a","button secondary","← Overview");a.href="#home";const row=el("div","button-row");row.append(a);panel.append(row);
  }
  function renderNav(){
    DATA.chapters.forEach(ch=>{const a=el("a",null,`${ch.kicker} · ${ch.title}`);a.href=`#${ch.id}`;a.dataset.route=ch.id;chapterNav.append(a);});
    DATA.modules.forEach(m=>{const a=el("a",null,m.title);a.href=`#${m.id}`;a.dataset.route=m.id;moduleNav.append(a);});
  }
  function setupMenu(){
    const wrapper = document.querySelector(".shell");
    const toggle = document.querySelector(".sidebar-toggle");
    const links = document.getElementById("revision-links");
    let preference;
    let collapsed;
    function paint(){
      const label = collapsed ? "Expand menu" : "Collapse menu";
      wrapper.classList.toggle("is-menu-collapsed",collapsed);
      links.hidden = collapsed;
      toggle.setAttribute("aria-expanded",String(!collapsed));
      toggle.setAttribute("aria-label",label);
      toggle.title = label;
      toggle.querySelector(".sidebar-toggle-text").textContent = label;
      toggle.querySelector(".sidebar-toggle-mark").textContent = collapsed ? "›" : "‹";
    }
    toggle.addEventListener("click",()=>{
      collapsed=!collapsed;
      try { window.ICT200_STORE.setItem(preference,String(collapsed)); } catch (_) { /* Keep it for this page. */ }
      paint();
    });
    return function syncMenu(studio) {
      const key = studio ? "ict200-erd-menu-collapsed" : "ict200-menu-collapsed-v1";
      if (preference===key) return;
      preference=key;
      collapsed=studio;
      try {
        const saved=window.ICT200_STORE.getItem(key);
        if(saved!==null) collapsed=saved==="true";
      } catch (_) { /* Use the default. */ }
      paint();
    };
  }
  async function render(){
    const token=++generation;
    disposeSql?.();
    disposeSql=null;
    const hash=location.hash.slice(1)||"home";
    const [routeID,exerciseID,view]=hash.split("/");
    const route=routeID;
    const sqlSet=route==="sql"?exerciseID:null;
    const studio=["erd","sql","normalization"].includes(route);
    document.body.classList.toggle("erd-studio-page",route==="erd");
    portal.markNav(hash);
    app.replaceChildren();
    const previousScroll=history.state?.portalScroll||0;
    if(portal.render(app,hash)){
      window.scrollTo(0,previousScroll);return;
    }
    if(studio){
      const loading=el("p","portal-card","Opening practice…");loading.setAttribute("role","status");app.append(loading);
      try { await loadStudio(route); }
      catch { if(token===generation)app.replaceChildren(el("p","portal-card","This activity could not load. Reconnect or open a saved activity."),portal.link("Open Help","#help"));return; }
      if(token!==generation)return;
    }
    const exercise=route==="erd"?erd.exercises.find(item=>item.id===exerciseID):null;
    if(exerciseID&&route==="erd"&&!exercise) {
      app.replaceChildren();
      if(window.ICT200_FEB_PRACTICE?.render(app,exerciseID,view))return;
    }
    document.body.classList.toggle("erd-studio-page",route==="erd");
    syncMenu(route==="erd");
    app.replaceChildren();
    document.querySelectorAll("[data-route]").forEach(a=>{if(a.dataset.route===route)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
    const ch=DATA.chapters.find(c=>c.id===route),module=DATA.modules.find(m=>m.id===route);
    if(ch) {
      renderChapter(ch,exerciseID);
      app.prepend(portal.strip(portal.link("← All lecture notes","#course"),...(ch.id==="ch4"?[portal.link("Chapter 4-2 · Extended ERD","#ch4/extended")]:[])));
    } else if(module) {
      if(!exercise||!erdView(exercise.id,view,exercise))renderModule(module,sqlSet||exercise?.id);
      if(exercise && view!=="answer")portal.remember("erd/"+exercise.id,exercise.title);
      if(route==="sql"||route==="normalization")portal.remember(hash,module.title);
      if(route==="erd"&&!exercise)app.prepend(portal.strip(portal.link("Past exam question list","#exams","button secondary")));
      if(route==="normalization")app.prepend(portal.strip(portal.link("All normalization cases","#normalize","button secondary")));
    } else {app.append(portal.title("Page unavailable","Choose an ICT200 section to continue."),portal.link("Return to Home","#home","button"));}

    document.title=`${exercise?exercise.title:ch?ch.title:module?module.title:"Revision hub"} · ICT200`;
    if(route==="erd"){
      const h=app.querySelector("h1");
      if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
    }
    window.scrollTo({top:0,behavior:"auto"});
  }
  const legacyUrl=new URL(location.href);
  if(legacyUrl.hash==="#erd" && legacyUrl.searchParams.has("exercise")){
    const id=legacyUrl.searchParams.get("exercise");
    if(/^[a-z0-9-]+$/.test(id)) legacyUrl.hash="erd/"+id;
    legacyUrl.searchParams.delete("exercise");
    history.replaceState(null,"",legacyUrl);
  }
  document.documentElement.dataset.look=window.ICT200_STORE.getItem("ict200-reading-style")||"classic";
  let scrollFrame;
  window.addEventListener("scroll",()=>{cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(()=>history.replaceState({...history.state,portalScroll:window.scrollY},""));},{passive:true});
  portal.header();renderNav();const syncMenu=setupMenu();window.addEventListener("hashchange",render);render();
  if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
