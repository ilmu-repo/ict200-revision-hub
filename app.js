(() => {
  "use strict";
  const DATA = window.ICT200_CONTENT;
  let erd;
  let normalization;
  let sql;
  const app = document.getElementById("app");
  const KEY = "ict200-hub-progress-v1";
  const store = window.ICT200_STORE;
  const quizDraftKey = "ict200-chapter-drafts-v1";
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
      await load("turq-water.js");
      await load("exam-archive-data.js");
      await load("exam-evidence.js");await load("exam-archive.js");await load("erd-studio.js");
      erd=window.ICT200_ERD;
    }
    if(route==="sql"&&!sql) {
      await load("themepark-sql-data.js");await load("sql-practice-sets.js");await load("sql-exam-sets.js");
      await load("sql-studio-content.js");await load("sql-studio.js");sql=window.ICT200_SQL_STUDIO;
    }
    if(route==="normalization"&&!normalization) {
      await load("normalization-model.js");await load("normalization-workshop.js");normalization=window.ICT200_NORMALIZATION;
    }
  }
  let erdFrame;
  function erdStep(id,explicit) {
    const requested=explicit || store.getItem("ict200-erd-step-"+id);
    return /^[1-9]\d*$/.test(requested || "")?requested:"1";
  }
  function erdView(id,view,spec,explicitStep,adapted=false) {
    const library=el("nav","portal-erd-tabs");
    library.setAttribute("aria-label","ERD workspace");
    const back=portal.link("","#erd","portal-erd-back");
    back.setAttribute("aria-label","ERD question library");
    const arrow=el("span","erd-back-icon","←");
    arrow.setAttribute("aria-hidden","true");
    back.append(arrow,el("span","erd-back-label","ERD library"));
    const modes=el("div","portal-erd-mode-group");
    modes.setAttribute("role","group");
    modes.setAttribute("aria-label","Exercise views");
    const practise=portal.link("Practise","","portal-erd-mode");
    const worked=portal.link("Worked answer","","portal-erd-mode");
    let libraryCase=id;
    back.addEventListener("click",()=>{
      const question=erd.questions.find(item=>item.parts.includes(libraryCase));
      if(!question)return;
      const position=store.read("ict200-erd-list-location",null);
      store.setItem("ict200-erd-collection",question.section);
      if(position?.id!==libraryCase)
        store.write("ict200-erd-list-location",{id:question.parts[0],scroll:0});
    });
    function links(caseId,step) {
      libraryCase=caseId;
      practise.href="#erd/"+caseId;
      worked.href="#erd/"+caseId+"/answer/"+step;
    }
    const step=erdStep(id,explicitStep);
    const isAnswer=view==="answer";
    links(id,step);
    (isAnswer?worked:practise).setAttribute("aria-current","page");
    modes.append(practise,worked);
    library.append(back,modes);
    app.append(library);
    if(!isAnswer){
      portal.remember("erd/"+id,spec.title);
      return false;
    }
    portal.reviewed(id);
    portal.syncRoute("erd/"+id+"/answer/"+step,{replace:true});
    portal.remember("erd/"+id+"/answer/"+step,spec.title+" · Worked answer");
    if(adapted)return false;
    const frame=el("iframe","portal-answer-frame");
    const full=portal.link("Open worked answer in full page","erd-walkthrough.html#"+id+"/"+step,"portal-full-answer");
    frame.title="Worked answer for "+spec.title;
    frame.src="erd-walkthrough.html?embedded=1#"+id+"/"+step;
    let observer, scrollFrame, shownId=id, shownStep=String(step);
    const headerHeight=()=>document.querySelector(".portal-bar")?.getBoundingClientRect().bottom || 0;
    // The frame grows to fit the answer. Its scroll position therefore belongs to the hub.
    function trackStep(){
      if(scrollFrame)return;
      scrollFrame=requestAnimationFrame(()=>{
        scrollFrame=0;
        const panel=frame.contentDocument?.querySelector("#lesson:not([hidden]) .reading-content");
        const label=panel?.querySelector(".worked-step-nav");
        if(!label || !frame.isConnected)return;
        const top=frame.getBoundingClientRect().top+panel.getBoundingClientRect().top;
        const limit=panel.offsetHeight-label.offsetHeight;
        const offset=Math.max(0,Math.min(limit,headerHeight()-top));
        label.style.setProperty("--worked-offset",Math.round(offset)+"px");
      });
    }
    window.addEventListener("scroll",trackStep,{passive:true});
    window.addEventListener("resize",trackStep);
    frame.addEventListener("load",()=>{
      observer?.disconnect();
      const contents=frame.contentDocument?.querySelector("main");
      if(!contents || !frame.isConnected)return;
      const resize=()=>{
        if(!frame.isConnected){observer.disconnect();return;}
        frame.style.height=Math.ceil(contents.getBoundingClientRect().height+16)+"px";
        trackStep();
      };
      observer=new ResizeObserver(resize);
      observer.observe(contents);
      resize();
    });
    function change(caseId,nextStep,requested) {
      const next=erd.exercises.find(item=>item.id===caseId);
      if(!next || !/^[1-9]\d*$/.test(String(nextStep)))return;
      links(caseId,nextStep);
      full.href="erd-walkthrough.html#"+caseId+"/"+nextStep;
      frame.title="Worked answer for "+next.title;
      if(caseId!==shownId || String(nextStep)!==shownStep){
        const sameCase=shownId===caseId;
        shownId=caseId;
        shownStep=String(nextStep);
        requestAnimationFrame(()=>{
          if(!frame.isConnected)return;
          const target=frame.contentDocument.querySelector(sameCase?".reading-content":".question-title");
          if(!target)return;
          const distance=frame.getBoundingClientRect().top+target.getBoundingClientRect().top-headerHeight()-4;
          if(distance<0 || distance>innerHeight*.48)window.scrollBy({top:distance,behavior:"instant"});
          trackStep();
        });
      }
      portal.reviewed(caseId);
      portal.syncRoute("erd/"+caseId+"/answer/"+nextStep,{replace:!requested});
      portal.remember("erd/"+caseId+"/answer/"+nextStep,next.title+" · Worked answer");
      document.title=next.title+" · ICT200";
    }
    erdFrame={frame,change,dispose:()=>{
      observer?.disconnect();
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll",trackStep);
      window.removeEventListener("resize",trackStep);
    }};
    app.append(frame,full);
    return true;
  }
  window.addEventListener("message",event=>{
    if(event.source!==erdFrame?.frame.contentWindow)return;
    if(event.origin!==location.origin || event.data?.type!=="ict200-erd-worked-step")return;
    erdFrame.change(event.data.id,event.data.step,event.data.requested===true);
  });

  function isChecked(id) {
    return Boolean(store.read(KEY,{}).correct?.[id]);
  }
  function saveCheck(id) {
    store.update(KEY,{},state=>{
      state.correct ||= {};
      state.correct[id]=true;
    });
  }
  function saveCard(id) {
    store.update(KEY,{},state=>{
      state.viewed ||= {};
      state.viewed[id]=true;
    });
  }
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
  const chapterNotes=window.ICT200_LECTURE_NOTES;
  const extendedCards=[3,6,7];
  const extendedQuestions=[4,5];
  const chapterViews={notes:"Notes",flashcards:"Flashcards",questions:"Questions"};
  function choiceIndex(explicit,saved,length) {
    if(/^[1-9]\d*$/.test(explicit || "") && Number(explicit)<=length)return Number(explicit)-1;
    const stored=Number(saved);
    return Number.isInteger(stored) && stored>=0 && stored<length?stored:0;
  }
  function renderChapter(ch,key,view,selection) {
    const route=portal.noteRoute(key);
    const extended=key==="extended";
    const label=extended?"Extended ERD":ch.title;
    const chapter=portal.chapterTitle(key);
    const noteTopics=chapterNotes[key];
    const cards=extended?extendedCards:ch.cards.map((_,index)=>index);
    const questions=extended?extendedQuestions:ch.questions.map((_,index)=>index);
    const noteKey="ict200-note-topic-"+key;
    const flashKey="ict200-chapter-flashcard-"+key;
    const questionKey="ict200-chapter-question-"+key;
    const viewKey="ict200-chapter-view-"+key;
    const savedTopic=Number(store.getItem(noteKey));
    const currentView=Object.hasOwn(chapterViews,view)?view:store.getItem(viewKey) || "notes";
    const topicIndex=noteTopics.findIndex(([name])=>portal.slug(name)===selection);
    const selectedTopic=currentView==="notes" && topicIndex>=0?
      topicIndex:Number.isInteger(savedTopic) && savedTopic>=0 && savedTopic<noteTopics.length?savedTopic:0;
    const topic=noteTopics[selectedTopic][0];
    const activeCard=choiceIndex(currentView==="flashcards"?selection:null,store.getItem(flashKey),cards.length);
    const activeQuestion=choiceIndex(currentView==="questions"?selection:null,store.getItem(questionKey),questions.length);
    const routes={
      notes:portal.topicRoute(key,topic),
      flashcards:route+"/flashcards/"+(activeCard+1),
      questions:route+"/questions/"+(activeQuestion+1)
    };
    app.classList.add("portal-chapter");
    const back=portal.link("← Lecture notes","#course","portal-back");
    const sibling=key==="ch4"?portal.link("Chapter 4-2","#ch4/extended/notes","portal-back"):
      extended?portal.link("Chapter 4-1","#ch4/notes","portal-back"):null;
    const trail=portal.strip(back,...(sibling?[sibling]:[]));
    app.append(portal.title(chapter+" · "+label,"",trail));
    const toolbar=el("nav","portal-actions chapter-views");
    toolbar.setAttribute("aria-label","Chapter activities");
    for(const [activity,name] of Object.entries(chapterViews)){
      const tab=portal.link(name,"#"+routes[activity],"button secondary");
      if(currentView===activity)tab.setAttribute("aria-current","page");
      toolbar.append(tab);
    }
    app.append(toolbar);
    const activeView=Object.hasOwn(routes,currentView)?currentView:"notes";
    const canonical=routes[activeView];
    portal.syncRoute(canonical,{replace:true});
    store.setItem(viewKey,activeView);
    if(activeView==="notes"){
      store.setItem(noteKey,String(selectedTopic));
      portal.remember(canonical,chapter+" · "+topic);
      app.append(portal.noteTopics(key,portal.slug(topic)));
    }
    if(activeView==="flashcards"){
      store.setItem(flashKey,String(activeCard));
      portal.remember(canonical,chapter+" · Flashcard "+(activeCard+1));
      app.append(renderFlashcard(ch,key,cards,activeCard));
    }
    if(activeView==="questions"){
      store.setItem(questionKey,String(activeQuestion));
      portal.remember(canonical,chapter+" · Question "+(activeQuestion+1));
      app.append(renderChapterQuestion(ch,key,questions,activeQuestion));
    }
  }
  function pageControls(active,total,chapterRoute,label) {
    const wrapper=el("nav","portal-chapter-controls");
    function direction(enabled,target,text) {
      if(enabled)return portal.link(text,"#"+chapterRoute+"/"+target,"button secondary");
      const disabled=button(text,"button secondary");
      disabled.disabled=true;
      return disabled;
    }
    wrapper.append(direction(active>0,active,"← Previous"),el("span","chapter-progress",(active+1)+" of "+total),
      direction(active<total-1,active+2,"Next →"));
    wrapper.setAttribute("aria-label",label);
    return wrapper;
  }
  function renderFlashcard(ch,key,items,active) {
    const route=portal.noteRoute(key)+"/flashcards";
    const item=ch.cards[items[active]];
    const id=ch.id+":card"+items[active];
    const panel=el("section","portal-card portal-reading chapter-flash");
    const face=button("","flashcard");
    let flipped=false;
    function paintFlash() {
      face.classList.toggle("is-flipped",flipped);
      face.replaceChildren(el("span","small-label",flipped?"Answer · Show term":"Term · Show answer"),
        el("span","face",item[flipped?1:0]));
    }
    face.onclick=()=>{
      flipped=!flipped;
      if(flipped)saveCard(id);
      paintFlash();
    };
    paintFlash();
    panel.append(el("h2",null,"Flashcard "+(active+1)),face,pageControls(active,items.length,route,"Flashcard navigation"));
    return panel;
  }
  function renderChapterQuestion(ch,key,items,active) {
    const route=portal.noteRoute(key)+"/questions";
    const stableId=ch.id+":q"+items[active];
    const wrap=el("section","portal-reading chapter-quiz");
    const controls=el("div","portal-question-controls");
    const label=el("label",null,"Question");
    const picker=el("select","chapter-picker");
    const status=el("p","chapter-progress");
    status.setAttribute("role","status");
    function showCount() {
      const correct=items.filter(index=>isChecked(ch.id+":q"+index)).length;
      status.textContent=correct+" of "+items.length+" correct";
    }
    items.forEach((_,i)=>picker.add(new Option("Question "+(i+1),String(i+1))));
    picker.value=String(active+1);
    picker.addEventListener("change",()=>{location.hash=route+"/"+picker.value;});
    label.className="portal-question-picker";
    label.append(picker);
    controls.append(label,status);
    showCount();
    const alternate=ch.id==="ch4" && extendedQuestions.includes(items[active])?
      [key==="extended"?"ch4/questions/"+(items[active]+1):"ch4/extended/questions/"+(extendedQuestions.indexOf(items[active])+1)]:[];
    const current=route+"/"+(active+1);
    const legacy=[ch.id,ch.id+"/questions",...(key==="extended"?["ch4/extended","ch4/extended/questions"]:[])];
    const card=renderQuestion(ch.questions[items[active]],stableId,active+1,current,alternate,legacy,showCount);
    card.querySelector(".quiz-buttons").append(pageControls(active,items.length,route,"Question navigation"));
    wrap.append(controls,card);
    return wrap;
  }
  function normalizeAnswer(value) {return String(value).toLowerCase().normalize("NFKC").replace(/[^a-z0-9]+/g," ").trim();}
  function renderQuestion(q,id,number,route,alternate,legacy,onCheck) {
    const outer=el("section","portal-card quiz-card");
    outer.append(el("span","question-type",q.type==="mcq"?"Choose one":q.type==="tf"?"True or false":"Fill in the blank"));
    const question=el("h2",null,q.prompt);
    question.id="portal-question-prompt";
    outer.append(question);
    const inputs=[];
    const draft=store.read(quizDraftKey,{})[id];
    function saveDraft(value) {
      store.update(quizDraftKey,{},records=>{records[id]=value;});
    }
    if(q.type==="mcq"||q.type==="tf"){
      const options=q.type==="tf"?["True","False"]:q.options;
      const group=el("div","choices");
      group.setAttribute("role","radiogroup");
      group.setAttribute("aria-labelledby",question.id);
      options.forEach((option,i)=>{
        const label=el("label","choice");
        const input=el("input");
        input.type="radio";
        input.name=id;
        input.value=String(i);
        input.checked=draft===input.value;
        input.addEventListener("change",()=>saveDraft(input.value));
        label.append(input,el("span",null,option));
        group.append(label);
        inputs.push(input);
      });
      outer.append(group);
    } else {
      const input=el("input","fill-answer");
      input.type="text";
      input.autocomplete="off";
      input.placeholder="Type a short answer";
      input.setAttribute("aria-labelledby",question.id);
      input.value=draft || "";
      input.addEventListener("input",()=>saveDraft(input.value));
      outer.append(input);
      inputs.push(input);
    }
    const check=button("Check answer");
    const feedback=el("div","feedback");
    feedback.hidden=true;
    feedback.setAttribute("role","status");
    const status=el("p","chapter-progress");
    const explanation=el("details","portal-disclosure");
    explanation.append(el("summary",null,"Show explanation"),el("p",null,q.why));
    function paintStatus() {
      const labels=portal.progressLabels(id,id);
      status.textContent=[labels.attempt,labels.study].filter(Boolean).join(" · ");
      status.hidden=!status.textContent;
    }
    explanation.addEventListener("toggle",()=>{
      if(explanation.open){
        portal.reviewed(id,id);
        paintStatus();
      }
    });
    function evaluate() {
      const selected=inputs.find(input=>input.checked);
      const filled=inputs[0].value.trim();
      feedback.hidden=false;
      if(q.type==="fill"?!filled:!selected){
        feedback.className="feedback bad";
        feedback.textContent=q.type==="fill"?"Type an answer first.":"Choose an answer first.";
        return;
      }
      const correct=q.type==="fill"?q.answers.some(answer=>normalizeAnswer(answer)===normalizeAnswer(filled)):
        Number(selected.value)===(q.type==="tf"?(q.answer?0:1):q.answer);
      feedback.className="feedback "+(correct?"good":"bad");
      feedback.textContent=correct?"Correct. "+q.why:
        id==="ch4:q0"?"Count courses for one lecturer, then lecturers for one course.":
        q.hint||"Try another answer or open the explanation for this question.";
      const misses=store.read("ict200-portal-mistakes",{});
      for(const olderRoute of legacy){
        if(misses[olderRoute]===q.prompt)portal.resolve(olderRoute);
      }
      for(const alias of alternate)portal.resolve(alias);
      if(correct){
        portal.resolve(route);
        portal.recordPass(id,{assisted:explanation.open || portal.isAssisted(id),legacyCheckKey:id});
        saveCheck(id);
      } else portal.miss(route,q.prompt);
      onCheck();
      paintStatus();
    }
    check.addEventListener("click",evaluate);
    if(q.type==="fill")inputs[0].addEventListener("keydown",event=>{if(event.key==="Enter")evaluate();});
    const actions=el("div","quiz-buttons");
    actions.append(check);
    outer.append(actions,feedback,status,explanation);
    paintStatus();
    return outer;
  }
  function completeErd(id,options) {
    const key="erd:diagram:"+id;
    portal.recordPass(id,{...options,legacyCheckKey:key});
    portal.resolve("erd/"+id);
    saveCheck(key);
  }
  function renderModule(m,exerciseId,questionId){
    if(m.id==="sql") app.append(el("h1","sr-only","SQL practice"));
    else if(m.id!=="erd") heading(app,"Practice studio",m.title,m.summary);
    if(m.id==="sql"){
      disposeSql=sql.mount(app,{
        setId:window.ICT200_SQL_SETS[exerciseId]||exerciseId==="themepark"?exerciseId:null,
        exerciseId:questionId || null,
        completed:id=>isChecked("sql:practice:"+id),
        complete(id,options){
          const route=location.hash.slice(1);
          const key="sql:practice:"+id;
          portal.recordPass(route,{...options,legacyCheckKey:key});
          portal.resolve(route);
          saveCheck(key);
        }
      });
    }
    if(m.id==="erd"){
      if(exerciseId && store.getItem("ict200.erd.colourHints")==="on" && erd.exercises.some(e=>e.id===exerciseId))portal.assisted(exerciseId);
      erd.mount(app,{active:exerciseId,completed:id=>isChecked("erd:diagram:"+id),saveComplete:completeErd});
      if(exerciseId) return;
    }
    if(m.id==="normalization"){
      normalization.mount(app,{
        stepId:exerciseId || null,
        completed:id=>isChecked("normalization:stage:"+id),
        complete(id,options){
          const key="normalization:stage:"+id;
          const route="normalization/"+id;
          portal.recordPass(route,{...options,legacyCheckKey:key});
          portal.resolve(route);
          saveCheck(key);
        },
        resetProgress(){
          store.update(KEY,{},state=>{
            for(const stage of normalization.stages)delete state.correct?.["normalization:stage:"+stage.id];
          });
          for(const key of ["ict200-portal-attempts","ict200-portal-assisted","ict200-portal-reviewed","ict200-portal-mistakes"]){
            store.update(key,{},records=>{
              for(const stage of normalization.stages)delete records["normalization/"+stage.id];
            });
          }
        }
      });
    }
    if(m.id==="sql"){
      const refresher=el("details","erd-refresher");
      refresher.append(el("summary",null,"SQL refresher and THEMEPARKDB checkpoints"));
      app.append(refresher);
      renderModulePractice(m,refresher);
    } else if(m.id!=="erd") renderModulePractice(m,app);
  }
  function renderErdRefresher(selection) {
    const module=DATA.modules.find(item=>item.id==="erd");
    const route="course/erd-refresher";
    const active=choiceIndex(selection,null,module.exercises.length);
    const checkpointRoute=route+"/"+(active+1);
    const trail=portal.link("← Lecture notes","#course","portal-back");
    app.append(portal.title("ERD refresher and checkpoints",null,trail));
    const body=el("div","erd-lecture-refresher");
    const tips=el("ol","erd-refresher-tips");
    for (const {heading,body:text} of module.steps) {
      const item=el("li");
      item.append(el("strong",null,heading),el("p",null,text));
      tips.append(item);
    }
    const recap=portal.disclosure("Refresher notes",tips);
    recap.open=matchMedia("(min-width: 861px)").matches;
    const checks=el("section","erd-refresher-checks");
    checks.setAttribute("aria-label","ERD checkpoints");
    checks.append(renderModuleCheckpoint(module,active,checkpointRoute),
      pageControls(active,module.exercises.length,route,"ERD checkpoints"));
    body.append(recap,checks);
    app.append(body,portal.link("Open ERD Studio","#erd","button secondary erd-refresher-studio"));
    portal.remember(checkpointRoute,"ERD refresher · Checkpoint "+(active+1));
  }
  function renderModulePractice(m,panel){
    const note=el("div","note-strip");note.append(el("strong",null,"How to use this: "),document.createTextNode("Read each short step, then try the checkpoint. For full worked examples, use the matching ICT200 lab/lecture handout."));panel.append(note);
    m.steps.forEach((s,i)=>{const box=card("step");box.append(el("span","step-number",String(i+1)),el("h2",null,s.heading),el("p",null,s.body));panel.append(box);});
    if(m.code){const title=el("h2",null,"One statement, one clear layout");title.style.marginTop="27px";panel.append(title);const code=el("pre","codebox");const lines=m.code.split("\n");lines.forEach((line,i)=>{if(i)code.append(document.createTextNode("\n"));let last=0;const tokens=/\bORDER BY\b|\bSELECT\b|\bFROM\b|\bDESC\b|\bTICKET_PRICE\b|\bTICKET_NO\b|\bTICKET\b/g;for(const hit of line.matchAll(tokens)){code.append(document.createTextNode(line.slice(last,hit.index)));const word=hit[0],cls=word==="DESC"?"order":/^(SELECT|FROM|ORDER BY)$/.test(word)?"kw":"name";code.append(el("span",cls,word));last=hit.index+word.length;}code.append(document.createTextNode(line.slice(last)));});panel.append(code);panel.append(el("p","muted tiny","In MySQL Workbench, select THEMEPARKDB before running this example. Compare the Result Grid and Action Output."));}
    const head=el("div","section-head");head.append(el("h2",null,"Try it yourself"),el("span","muted tiny","Three checkpoints · retry as needed"));panel.append(head);
    m.exercises.forEach((_,index)=>panel.append(renderModuleCheckpoint(m,index)));
    const a=el("a","button secondary","← Overview");a.href="#home";const row=el("div","button-row");row.append(a);panel.append(row);
  }
  function renderModuleCheckpoint(module,index,mistakeRoute) {
    const item=module.exercises[index];
    const id=module.id+":exercise"+index;
    const box=card("card-pad module-practice");
    const prompt=el("h2",null,item.prompt);
    prompt.id="checkpoint-"+module.id+"-"+(index+1);
    box.append(el("span","question-type","Checkpoint "+(index+1)),prompt);
    const group=el("div","choices");
    group.setAttribute("role","radiogroup");
    group.setAttribute("aria-labelledby",prompt.id);
    const inputs=item.choices.map((choice,i)=>{
      const label=el("label","choice"),input=el("input");
      input.type="radio";
      input.name=id;
      input.value=String(i);
      label.append(input,el("span",null,choice));
      group.append(label);
      return input;
    });
    const check=button("Check answer"),feedback=el("div","feedback");
    feedback.hidden=true;
    feedback.setAttribute("role","status");
    const completed=el("p","tiny muted checkpoint-completed","✓ Previously completed");
    completed.hidden=!isChecked(id);
    check.addEventListener("click",()=>{
      const pick=inputs.find(input=>input.checked);
      feedback.hidden=false;
      if(!pick){
        feedback.className="feedback bad";
        feedback.textContent="Choose an answer first.";
        return;
      }
      const good=Number(pick.value)===item.correct;
      feedback.className="feedback "+(good?"good":"bad");
      feedback.textContent=(good?"Correct. ":"Try again. ")+item.explanation;
      if(good){
        saveCheck(id);
        completed.hidden=true;
        if(mistakeRoute) portal.resolve(mistakeRoute);
      } else if(mistakeRoute) portal.miss(mistakeRoute,item.prompt);
    });
    box.append(group,check,feedback,completed);
    return box;
  }
  function migrateQuizMistakes() {
    const previous=store.read("ict200-portal-mistakes",{});
    const old=Object.entries(previous).filter(([route])=>/^ch[1-6](?:\/questions)?$/.test(route));
    for(const [route,prompt] of old){
      const chapter=DATA.chapters.find(item=>item.id===route.split("/")[0]);
      const index=chapter?.questions.findIndex(question=>question.prompt===prompt);
      if(index>=0){
        const replacement=chapter.id+"/questions/"+(index+1);
        portal.miss(replacement,prompt);
        portal.resolve(route);
      }
    }
  }
  function restoreScroll() {
    const saved=history.state?.portalHash===location.hash?history.state.portalScroll:0;
    window.scrollTo({top:saved || 0,behavior:"instant"});
  }
  function focusRoute(previousFocus,route) {
    if(!previousFocus || previousFocus===document.body)return;
    if(previousFocus.matches(".portal-picker, .chapter-picker") && route.startsWith("ch")){
      app.querySelector(previousFocus.matches(".chapter-picker")?".chapter-picker":".portal-picker")?.focus({preventScroll:true});
    } else if(previousFocus.matches(".chapter-views a")) {
      app.querySelector(".chapter-views [aria-current]")?.focus({preventScroll:true});
    } else if(previousFocus.matches(".portal-note-links a")) {
      app.querySelector(".portal-note-links [aria-current]")?.focus({preventScroll:true});
    } else if(previousFocus.matches(".portal-chapter-controls a, .portal-erd-tabs a, #app a")) {
      app.querySelector("h1,h2")?.focus({preventScroll:true});
    }
  }
  app.addEventListener("click",event=>{
    const anchor=event.target.closest('a[href^="#erd/"]');
    if(!anchor || document.body.dataset.portalSection!=="exams")return;
    const id=anchor.hash.split("/")[1];
    store.update("ict200-erd-library-origin",{},state=>{delete state[id];});
  });
  async function render(){
    const token=++generation;
    disposeSql?.();
    disposeSql=null;
    erdFrame?.dispose();
    erdFrame=null;
    const previousFocus=document.activeElement;
    const hash=location.hash.slice(1)||"home";
    const [route,exerciseId,view,step]=hash.split("/");
    const studio=["erd","sql","normalization"].includes(route);
    const examNormalization=route==="normalize"&&exerciseId;
    document.body.dataset.portalSection=route;
    document.body.classList.toggle("erd-studio-page",route==="erd");
    portal.markNav(hash);
    app.classList.remove("portal-chapter");
    app.replaceChildren();
    function finish(){
      app.querySelectorAll("h1,h2").forEach(heading=>{if(!heading.hasAttribute("tabindex"))heading.tabIndex=-1;});
      restoreScroll();
      focusRoute(previousFocus,route);
    }
    if(studio || examNormalization){
      const loading=el("p","portal-card","Opening practice…");
      loading.setAttribute("role","status");
      app.append(loading);
      try {
        if(studio)await loadStudio(route);
        else await load("exam-archive-data.js");
      } catch {
        if(token===generation)app.replaceChildren(el("p","portal-card","This activity could not load. Reconnect or open a saved activity."),portal.link("Open Help","#help"));
        return;
      }
      if(token!==generation)return;
      app.replaceChildren();
    }
    if(route==="course" && exerciseId==="erd-refresher"){
      renderErdRefresher(view);
      document.title="ERD refresher and checkpoints · ICT200";
      finish();
      return;
    }
    if(portal.render(app,hash)){
      finish();
      return;
    }
    const exercise=route==="erd"?erd.exercises.find(item=>item.id===exerciseId):null;
    const ch=DATA.chapters.find(c=>c.id===route);
    const module=DATA.modules.find(m=>m.id===route);
    if(ch){
      const extended=route==="ch4" && exerciseId==="extended";
      renderChapter(ch,extended?"extended":route,extended?view:exerciseId,extended?step:view);
    } else if(route==="erd" && exerciseId==="feb2026-chen" && window.ICT200_FEB_PRACTICE){
      erdView(exerciseId,view,{title:"Teaching and enrolment"},step,true);
      window.ICT200_FEB_PRACTICE.render(app,exerciseId,view,{saveComplete:completeErd});
    } else if(module){
      if(!exercise || !erdView(exercise.id,view,exercise,step))renderModule(module,exercise?.id || (route!=="erd"?exerciseId:null),view);
      if(route==="normalization")app.prepend(portal.strip(portal.link("All normalization cases","#normalize","button secondary")));
    } else {
      app.append(portal.title("Page unavailable","Choose an ICT200 section to continue."),portal.link("Return to Home","#home","button"));
    }
    document.title=(exercise?.title || app.querySelector("h1")?.textContent || module?.title || "Revision hub")+" · ICT200";
    finish();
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
  history.scrollRestoration="manual";
  window.addEventListener("scroll",()=>{
    cancelAnimationFrame(scrollFrame);
    const hash=location.hash;
    const scroll=window.scrollY;
    scrollFrame=requestAnimationFrame(()=>{
      if(location.hash===hash)history.replaceState({...history.state,portalScroll:scroll,portalHash:hash},"");
    });
  },{passive:true});
  portal.header();
  migrateQuizMistakes();
  window.addEventListener("hashchange",render);
  render();
  if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
