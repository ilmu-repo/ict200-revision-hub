
(() => {
  const D = window.ICT200_CATALOG;
  const S = window.ICT200_STORE;
  const lectureRefreshers = {
    "erd-refresher":{
      topic:"ERD",title:"ERD refresher and checkpoints",module:"erd",icon:"diagram",
      summary:"Review relationships and try three short questions.",studio:"ERD Studio",href:"#erd",
      terms:"entities relationship cardinality connectivity M:N associative entity"
    },
    "sql-refresher":{
      topic:"SQL",title:"SQL refresher and THEMEPARKDB checkpoints",module:"sql",icon:"sql",
      summary:"Review SQL clauses and Workbench outputs.",studio:"SQL Studio",href:"#sql/themepark",
      terms:"MySQL Workbench SELECT FROM WHERE ORDER BY Result Grid Action Output"
    },
    "normalization-refresher":{
      topic:"Normalization",title:"Normalization refresher and checkpoints",module:"normalization",icon:"layers",
      summary:"Review keys, dependencies and the normal forms.",studio:"Normalization workshop",href:"#normalization",
      terms:"primary key partial transitive dependencies repeating groups UNF 1NF 2NF 3NF"
    }
  };
  const refresherRoute = id => "#course/" + id;
  const navItems = [["course","Lecture notes"],["practice","Practice"],["exams","Past exams"],["assessments","Assessments"]];
  const lastKey = "ict200-portal-last";
  const errorKey = "ict200-portal-mistakes";
  const assistKey = "ict200-portal-assisted";
  const checkedKey = "ict200-hub-progress-v1";
  const attemptKey = "ict200-portal-attempts";
  const reviewKey = "ict200-portal-reviewed";
  const notes = window.ICT200_LECTURE_NOTES;
  const recoveryId = "themepark_reset";
  const resourceRoute = r => r.id === recoveryId ? "#help/recovery" : r.path;
  const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const noteRoute = key => key === "extended" ? "ch4/extended" : key;
  const chapterTitle = key => key === "ch4" ? "Chapter 4-1" : key === "extended" ? "Chapter 4-2" : "Chapter "+key.slice(2);
  const topicRoute = (key,name) => noteRoute(key)+"/notes/"+slug(name);
  const catalog = Object.entries(notes).flatMap(([key,topics])=>topics.map(([name,points,example])=>({
    title:name, url:"#"+topicRoute(key,name), sub:chapterTitle(key)+" · Lecture notes",
    terms:points.join(" ")+" "+example+(key==="extended"?" EERD extended ERD subtype specialisation specialization":"")
      +(key==="ch4"?" ERD crow's foot entity relationship diagram":""),
    topic:true
  }))).concat(
    D.resources.map(r => ({
      title:r.id===recoveryId?"Database recovery":r.title,url:resourceRoute(r),
      sub:r.section==="labs"?"Lab resource · "+r.type:r.section==="project"?"Group project · "+r.type:r.type,
      terms:r.section+" "+r.id+" "+r.note
    })),
    D.exams.map(e => ({title:e.title,url:"#erd/"+e.id,sub:e.term+" · "+e.ref,terms:e.code+" "+e.ref+" ERD"})),
    D.papers.map(e => ({title:e.term,url:"#exams/"+e.code,sub:"Past exam",terms:e.code+" parts A B C exam paper"})),
    D.papers.map(e => ({title:e.term+" objective questions",url:"#objectives/"+e.code,
      sub:"Practice · Part A",terms:"multiple choice MCQ "+e.code})),
    D.normalizations.map(e => ({title:e.title,url:"#normalize/"+e.code,sub:"Normalization · "+e.term,terms:"3NF UNF dependency PK "+e.code})),
    window.ICT200_CONTENT.chapters.map(c => ({title:c.title,url:"#"+c.id,sub:chapterTitle(c.id),terms:c.summary+" "+c.focus.join(" ")})),
    Object.entries(lectureRefreshers).map(([id,item])=>({
      title:item.title,url:refresherRoute(id),sub:"Lecture notes",terms:item.terms
    })),
    [
      {title:"Tables and keys",url:"#ch3/notes/tables-and-keys",sub:"Chapter 3 · Lecture notes",terms:"primary key foreign key PK FK relational integrity"},
      {title:"Extended ERD",url:"#ch4/extended",sub:"Chapter 4-2",terms:"EERD overlapping disjoint completeness subtype"},
      {title:"Group project forms and rubric",url:"#assessments/project",sub:"Assessment",terms:"cover page proposal presentation checklist declaration"},
      {title:"Set up MySQL Workbench",url:"#labs/1",sub:"SQL lab guide",terms:"install connection setup"},
      {title:"SQL Studio",url:"#sql",sub:"Practice",terms:"select DDL DML lab test group by query"},
      {title:"Sports Day · December 2018",url:"#sql/dec2018-sports",sub:"SQL Studio · Past exam",terms:"SQL exam past paper question 6 DB2 coach player team result grid"},
      {title:"Sheep Farm",url:"#sql/sheep-farm",sub:"SQL Studio",terms:"SQL farm stock practice paper query"},
      {title:"Equipment Hire",url:"#sql/equipment-hire",sub:"SQL Studio",terms:"SQL practice paper query"},
      {title:"Community Recycling",url:"#sql/community-recycling",sub:"SQL Studio",terms:"SQL practice paper query"},
      {title:"THEMEPARKDB",url:"#sql/themepark",sub:"SQL Studio",terms:"theme park SQL practice query"},
      {title:"ERD & EERD",url:"#erd",sub:"Practice",terms:"ERD EERD Crow’s Foot Chen entity relationship diagram"},
      {title:"Past exam objectives",url:"#objectives",sub:"Practice",terms:"objective multiple choice mcq part a questions"},
      {title:"Normalization",url:"#normalize",sub:"Practice",terms:"UNF to 1NF, 2NF, 3NF, repeating groups"},
      {title:"TurQ Water",url:"#erd/turq-water",sub:"ERD & EERD",terms:"TurQ ERD entity diagram"},
      {title:"Volunteer and donor",url:"#erd/roles",sub:"ERD & EERD",terms:"overlapping partial subtype disjoint EERD"}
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
  function formatSize(bytes) {
    return bytes>=1048576 ? (bytes/1048576).toFixed(1)+" MB" : Math.max(1,Math.round(bytes/1024))+" KB";
  }
  function resource(r) {
    const a=link(r.id===recoveryId?"Database recovery":r.title,resourceRoute(r),"portal-resource");
    a.append(el("small",r.type+" · "+formatSize(r.bytes)+" · "+r.version+(r.note?" · "+r.note:""),"portal-muted"));
    return a;
  }
  function filterResources(predicate) { return D.resources.filter(predicate).map(resource); }
  function header(walkthrough=false) {
    const bar=document.querySelector(".erd-hub-nav");
    const main=document.querySelector("main");
    if(!bar || !main) return;
    main.id ||= "main";
    main.tabIndex=-1;
    const skip=document.querySelector(".skip-link") || link("Skip to content","#"+main.id,"skip-link");
    if(!skip.isConnected)bar.before(skip);
    skip.addEventListener("click",event=>{
      event.preventDefault();
      closeMenu();
      main.focus({preventScroll:true});
      main.scrollIntoView({block:"start",behavior:"instant"});
    });
    const prefix=walkthrough?"index.html#":"#";
    bar.classList.add("portal-bar");
    bar.hidden=false;
    bar.replaceChildren();
    function destination(route,label,cls) {
      const anchor=link(label,prefix+route,cls);
      anchor.dataset.portalRoute=route;
      return anchor;
    }
    const primary=el("div",null,"portal-primary");
    const extras=el("div",null,"portal-utility");
    const destinations=el("div",null,"portal-mobile-destinations");
    destinations.id="portal-main-links";
    destinations.hidden=true;
    for(const [route,label] of [["home","Home"],...navItems])primary.append(destination(route,label));
    const secondary=[["search","Search"],["help","Help"],["settings","Settings"]];
    for(const [route,label] of secondary){
      if(route==="help")extras.append(destination(route,label));
    }
    for(const [route,label] of [...navItems,...secondary]){
      if(route!=="assessments" && route!=="settings")destinations.append(destination(route,label));
    }
    destinations.append(destination("assessments","Assessments"),destination("settings","Settings"),
      destination("labs","SQL lab guides"));
    const menu=button("Menu",()=>setMenu(destinations.hidden),"portal-menu");
    menu.setAttribute("aria-expanded","false");
    menu.setAttribute("aria-controls",destinations.id);
    const fixed=el("div",null,"portal-fixed-links");
    fixed.append(destination("search","Search"),destination("settings","Settings"),menu);
    const brand=destination("home","ICT200","portal-brand");
    const brandText=el("span","ICT200");
    brandText.append(el("small","Revision Hub"));
    const logo=el("span",null,"portal-logo");
    logo.setAttribute("aria-hidden","true");
    brand.replaceChildren(logo,brandText);
    const dock=el("nav",null,"portal-dock");
    dock.setAttribute("aria-label","Study navigation");
    for(const [route,label,symbol] of [["home","Home","home"],["course","Notes","notes"],["practice","Practice","practice"],["exams","Exams","exams"]]){
      const anchor=destination(route,"");
      anchor.append(icon(symbol),el("span",label));
      dock.append(anchor);
    }
    const more=button("",()=>{window.scrollTo(0,0);setMenu(destinations.hidden);if(!destinations.hidden)destinations.querySelector("a").focus();},"");
    more.append(icon("more"),el("span","More"));
    dock.append(more);
    bar.append(brand,primary,extras,fixed,destinations);
    if(!walkthrough)document.body.append(dock);
    function setMenu(open) {
      destinations.hidden=!open;
      menu.setAttribute("aria-expanded",String(open));
      more.setAttribute("aria-expanded",String(open));
    }
    function closeMenu(restoreFocus=false) {
      if(destinations.hidden)return;
      setMenu(false);
      if(restoreFocus)menu.focus();
    }
    bar.addEventListener("click",event=>{
      const anchor=event.target.closest("a");
      if(!anchor)return;
      if(anchor.hash===location.hash && !walkthrough){
        closeMenu();
        main.focus();
      } else if(!destinations.hidden){
        const shouldFocus=destinations.contains(anchor) && !walkthrough;
        closeMenu();
        if(shouldFocus)main.focus({preventScroll:true});
      }
    });
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape" && !destinations.hidden){
        event.preventDefault();
        closeMenu(true);
      }
    });
    window.addEventListener("hashchange",()=>closeMenu(destinations.contains(document.activeElement)));
    window.matchMedia("(min-width: 861px)").addEventListener("change",event=>{
      if(event.matches)closeMenu();
    });
    const warning=el("p",null,"portal-save-warning");
    warning.hidden=true;
    warning.setAttribute("role","status");
    bar.after(warning);
    function updateWarning() {
      warning.hidden=!(S.failed||S.temporary);
      warning.textContent=S.temporary?"Temporary session. Work is cleared on reload or exit.":"This browser could not save your work. Copy or export it before closing.";
    }
    window.addEventListener("ict200-save-unavailable",updateWarning);
    updateWarning();
    if(walkthrough)markNav("erd");
  }
  function markNav(route) {
    const family=route.split("/")[0];
    const current=/^ch[1-6]$/.test(family)?"course":
      /^(erd|sql|normalize|normalization|objectives|mistakes|labs)$/.test(family)?"practice":family;
    for(const a of document.querySelectorAll("[data-portal-route]")) {
      if(a.dataset.portalRoute===current) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
  }
  function syncRoute(route,{replace=false}={}) {
    const hash="#"+route;
    if(location.hash===hash)return;
    const method=replace?"replaceState":"pushState";
    const state=replace?history.state:null;
    history[method](state,"",hash);
  }
  function remember(route,label) {
    if(route && label) S.write(lastKey,{route,label});
  }
  function miss(route,label) {
    if(route && label)S.update(errorKey,{},records=>{records[route]=label;});
  }
  function resolve(route) {
    if(Object.hasOwn(S.read(errorKey,{}),route))S.update(errorKey,{},records=>{delete records[route];});
  }
  function historicalComplete(id,legacyCheckKey) {
    return Boolean(S.read(checkedKey,{}).correct?.[legacyCheckKey || "erd:diagram:"+id]);
  }
  function takeStatus(id,legacyCheckKey) {
    const attempt=S.read(attemptKey,{})[id];
    const legacyComplete=historicalComplete(id,legacyCheckKey);
    const helped=Boolean(S.read(assistKey,{})[id]);
    return {
      ...(attempt || (legacyComplete?{passed:true,independent:!helped}:{})),
      helped,
      reviewed:Boolean(S.read(reviewKey,{})[id])
    };
  }
  function assisted(id,legacyCheckKey) {
    if(!id)return;
    if(historicalComplete(id,legacyCheckKey))S.update(attemptKey,{},records=>{
      records[id] ||= {passed:true,independent:!isAssisted(id)};
    });
    S.update(assistKey,{},records=>{records[id]=true;});
  }
  function isAssisted(id) {
    return Boolean(S.read(assistKey,{})[id]);
  }
  function reviewed(id,legacyCheckKey) {
    assisted(id,legacyCheckKey);
    S.update(reviewKey,{},records=>{records[id]=true;});
  }
  function recordPass(id,{assisted:usedHelp=isAssisted(id),legacyCheckKey}={}) {
    const status=takeStatus(id,legacyCheckKey);
    S.update(attemptKey,{},records=>{
      records[id]={passed:true,independent:Boolean(status.independent || !usedHelp)};
    });
  }
  function progress(id,legacyCheckKey) {
    const status=takeStatus(id,legacyCheckKey);
    if(status.independent)return "Completed";
    if(status.passed)return "Completed with help";
    if(status.reviewed)return "Reviewed";
    if(status.helped)return "Help used";
    return "";
  }
  function progressLabels(id,legacyCheckKey) {
    const status=takeStatus(id,legacyCheckKey);
    const attempt=status.independent?"Completed":status.passed?"Completed with help":"";
    const study=status.reviewed?"Reviewed":status.helped?"Help used":"";
    return {attempt,study};
  }
  const iconPaths = {
    home:["m3 10 9-7 9 7v11h-6v-7H9v7H3Z"],
    more:["M4 12h1M11 12h1M19 12h1"],
    notes:["M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 1 0 0 4h13", "M8 7h7","M8 11h7"],
    practice:["M4 19l2-6L16 3l5 5-10 10-7 1Z","M13 6l5 5","M3 22h18"],
    exams:["M6 3h12l3 3v15H6z","M16 3v5h5","M9 11h8","M9 15h8"],
    assessment:["M7 5H4v16h16V5h-3","M8 3h8v4H8z","m8 14 2 2 5-5"],
    diagram:["M3 4h7v5H3z","M14 15h7v5h-7z","M7 9v8h7"],
    layers:["M12 3 2 8l10 5 10-5-10-5Z","m2 12 10 5 10-5","m2 16 10 5 10-5"],
    sql:["m9 5-6 7 6 7","m15 5 6 7-6 7","m13 4-2 16"],
    review:["M3 5v6h6","M3 11a9 9 0 1 1 2 7","m9 13 2 2 4-5"]
  };
  function icon(name) {
    const ns="http://www.w3.org/2000/svg";
    const svg=document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("fill","none");
    svg.setAttribute("stroke","currentColor");
    svg.setAttribute("stroke-width","1.65");
    svg.setAttribute("stroke-linejoin","round");
    svg.setAttribute("stroke-linecap","round");
    svg.setAttribute("aria-hidden","true");
    for(const d of iconPaths[name]){
      const path=document.createElementNS(ns,"path");
      path.setAttribute("d",d);
      svg.append(path);
    }
    return svg;
  }
  function shortcut(label,description,href,symbol) {
    const item=link("",href,"portal-card portal-shortcut");
    if(symbol){
      const badge=el("span",null,"portal-shortcut-icon");
      badge.append(icon(symbol));
      item.append(badge);
    }
    const copy=el("span",null,"portal-shortcut-copy");
    copy.append(el("strong",label));
    if(description)copy.append(el("span",description,"portal-muted"));
    const arrow=el("span","→","portal-shortcut-arrow");
    arrow.setAttribute("aria-hidden","true");
    item.append(copy,arrow);
    return item;
  }
  function home(out) {
    const last=S.read(lastKey,null);
    const page=el("div",null,"study-home");
    const top=el("header",null,"study-home-header");
    top.append(el("h1","Introduction to Database Management"));
    const form=el("form",null,"portal-home-search");
    form.setAttribute("role","search");
    const search=el("input");
    search.type="search";
    search.placeholder="Search ICT200";
    search.setAttribute("aria-label","Search ICT200");
    const submit=el("button","Search","button");
    submit.type="submit";
    form.append(search,submit);
    form.onsubmit=event=>{
      event.preventDefault();
      S.setItem("ict200-portal-search",search.value.trim());
      location.hash="#search";
    };
    top.append(form);
    page.append(top);
    if(last?.route && last.label){
      const resume=link("","#"+last.route,"study-resume");
      const badge=el("span",null,"study-resume-icon");
      badge.append(icon("review"));
      const label=el("span",null,"study-resume-label");
      label.append(el("small","Last activity"),el("strong",last.label));
      resume.append(badge,label,el("span","Resume →","study-resume-action"));
      page.append(resume);
    }
    const destinations=el("nav",null,"study-destinations");
    destinations.setAttribute("aria-label","Study resources");
    for(const [name,description,url,iconName,theme] of [
      ["Objective Practice","160 past Part A questions","#objectives","assessment","objective"],
      ["Lecture Notes","Browse lecture chapters","#course","notes","notes"],
      ["Practice","Studios and chapter checks","#practice","practice","practice"],
      ["Past Exams","Papers and suggested schemes","#exams","exams","papers"]
    ]){
      const item=shortcut(name,description,url,iconName);
      item.dataset.destination=theme;
      destinations.append(item);
    }
    page.append(destinations);
    const studios=el("div",null,"study-studios");
    studios.append(el("h2","Practice studios"));
    const studioLinks=el("nav",null,"study-studio-links");
    studioLinks.setAttribute("aria-label","Practice studios");
    for(const [name,href,symbol] of [
      ["ERD Studio","#erd","diagram"],["Normalization","#normalize","layers"],["SQL Studio","#sql","sql"]
    ]){
      const entry=link("",href);
      entry.append(icon(symbol),el("span",name));
      studioLinks.append(entry);
    }
    studios.append(studioLinks);
    const misses=Object.keys(S.read(errorKey,{})).length;
    if(misses){
      const review=link("","#mistakes","study-mistakes");
      review.append(icon("review"),el("span","Review mistakes"),el("span",misses+" to retry","study-mistake-count"));
      studios.append(review);
    }
    page.append(studios);
    out.append(page);
  }
  const legacyChapter=[null,"ch1","ch1","ch2","ch2","ch3","ch3","ch4","ch4","ch4","ch4","ch5","ch5","ch6","course"];
  function noteTopics(key,active) {
    const topics=notes[key];
    const wrap=el("div",null,"portal-note-topics");
    const side=el("aside",null,"portal-note-sidebar");
    const nav=el("nav",null,"portal-note-links");
    nav.setAttribute("aria-label","Topics in "+chapterTitle(key));
    nav.append(el("h2","Topics"));
    const pickerLabel=el("label","Lecture topic","portal-note-picker");
    const picker=el("select",null,"portal-picker");
    for(const [name] of topics){
      const destination=topicRoute(key,name);
      const a=link(name,"#"+destination);
      if(slug(name)===active)a.setAttribute("aria-current","location");
      nav.append(a);
      picker.add(new Option(name,slug(name)));
    }
    picker.value=active;
    picker.addEventListener("change",()=>{location.hash=noteRoute(key)+"/notes/"+picker.value;});
    pickerLabel.append(picker);
    side.append(nav,pickerLabel);
    const [name,points,example]=topics.find(([title])=>slug(title)===active) || topics[0];
    const contents=el("section",null,"portal-card portal-reading");
    contents.append(el("h2",name),list(points.map(text=>el("span",text))));
    const exampleBlock=el("div",null,"portal-example");
    exampleBlock.append(el("strong","Example"),el("p",example));
    contents.append(exampleBlock);
    const refresherId=key==="ch4" || key==="extended" ? "erd-refresher" : key==="ch5" ? "normalization-refresher" : null;
    if(refresherId){
      contents.append(link(lectureRefreshers[refresherId].title,refresherRoute(refresherId),"button secondary lecture-refresher-link"));
    }
    wrap.append(side,contents);
    return wrap;
  }
  function chapters(out,activity) {
    out.append(title(activity?"Chapter practice":"Lecture notes",activity?
      "Choose a chapter for short questions and flashcards.":
      "Choose a chapter or open a refresher."));
    const grid=el("div",null,"portal-grid portal-chapter-grid");
    for(const c of window.ICT200_CONTENT.chapters) {
      const route="#"+c.id+(activity?"/questions":"/notes");
      grid.append(shortcut(chapterTitle(c.id)+" · "+c.title,c.summary,route));
      if(c.id==="ch4"){
        grid.append(shortcut("Chapter 4-2 · Extended ERD","Supertypes, subtypes, discriminators and completeness.",
          "#ch4/extended"+(activity?"/questions":"/notes")));
      }
    }
    if(!activity){
      const refreshers=el("nav",null,"lecture-refresher-links");
      refreshers.setAttribute("aria-label","Lecture refreshers");
      for(const [id,item] of Object.entries(lectureRefreshers)){
        const refresher=shortcut(item.title,item.summary,refresherRoute(id),item.icon);
        refresher.classList.add("lecture-refresher-shortcut");
        refreshers.append(refresher);
      }
      out.append(refreshers);
    }
    out.append(grid);
  }
  function labs(out,id) {
    const sequence=r=>Number(r.id.match(/ICT200-(?:Lab|Week)-(\d+)-/)?.[1]||99);
    const guides=D.resources.filter(r=>r.section==="labs"&&r.type==="PDF").sort((a,b)=>sequence(a)-sequence(b));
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
      out.append(title("SQL lab guides","Choose a guide and open the companion scripts."));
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
    const companion=scripts.filter(matches[id]||(()=>false));
    if(id==="2")companion.sort((a,b)=>Number(b.id==="themepark_schema")-Number(a.id==="themepark_schema"));
    docs.append(list([resource(guide),...companion.map(resource)]));
    if(id==="2"){
      const warning=el("p","On a fresh setup, run the schema before the data. If tables already exist, read the recovery instructions first.");
      docs.prepend(warning,link("Database recovery","#help/recovery"));
    }
    out.append(title(id==="implementation"?"Project database implementation":guide.title,"",link("← All lab guides","#labs")),docs,
      strip(link("Open SQL Studio","#sql","button")));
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
      out.append(title("Assessments","Use these resources to practise. Follow your lecturer’s announcements for current instructions and deadlines."));
      const grid=el("div",null,"portal-grid portal-home-grid");
      for(const [id,label,detail] of items)grid.append(shortcut(label,detail,"#assessments/"+id));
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
      const select=el("select",null,"portal-picker");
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
  }
  function exams(out,code) {
    window.ICT200_PAPER_INDEX(out,code);
  }
  function searchable(value) {
    return value.toLowerCase().normalize("NFKC").replaceAll("normalisation","normalization")
      .replace(/[’']/g,"").replace(/[^a-z0-9]+/g," ").trim();
  }
  function search(out) {
    out.append(title("Search ICT200","Find a topic, lab, practice activity or past exam."));
    const label=el("label","Search terms","portal-search-box");
    const field=el("input");
    field.type="search";
    field.placeholder="Try metadata, UNF to 1NF or Sheep Farm";
    label.append(field);
    const status=el("p",null,"portal-search-status");
    status.setAttribute("role","status");
    const results=el("div",null,"portal-search-results");
    out.append(label,status,results);
    field.value=S.getItem("ict200-portal-search")||"";
    function paint() {
      const query=searchable(field.value);
      const words=query.split(" ");
      S.setItem("ict200-portal-search",field.value);
      results.replaceChildren();
      if(!query){
        status.textContent="";
        return;
      }
      const matching=catalog.map(item=>{
        const name=searchable(item.title);
        const subtitle=searchable(item.sub);
        const content=name+" "+subtitle+" "+searchable(item.terms);
        const tokens=new Set(content.split(" "));
        if(!words.every(word=>tokens.has(word)||tokens.has(word+"s")))return null;
        const destination={sql:"#sql",erd:"#erd",normalization:"#normalize"}[query];
        const score=(item.url===destination?250:0)+(name===query?100:name.includes(query)?60:subtitle.includes(query)?30:0)+(item.topic?10:0);
        return {item,score};
      }).filter(Boolean).sort((a,b)=>b.score-a.score).map(match=>match.item);
      const seen=new Set();
      const unique=matching.filter(item=>{
        if(seen.has(item.url))return false;
        seen.add(item.url);
        return true;
      });
      status.textContent=unique.length?unique.length+(unique.length===1?" result":" results"):
        "No matches. Try a shorter term or an activity name.";
      if(unique.length)results.append(list(unique.map(r=>{
        const a=link(r.title,r.url,"portal-resource");
        a.append(el("small",r.sub,"portal-muted"));
        return a;
      })));
    }
    field.addEventListener("input",paint);
    paint();
  }
  function practice(out) {
    out.append(title("Practice","Choose a studio or check your understanding by chapter."));
    const studios=el("div",null,"portal-grid portal-practice-grid");
    for(const item of [
      ["ERD & EERD","Place attributes, keys and relationship symbols.","#erd","diagram"],
      ["Normalization","Find the key, reach 3NF and draw the ERD.","#normalize","layers"],
      ["SQL Studio","Write and check queries from past exams and practice sets.","#sql","sql"]
    ])studios.append(shortcut(...item));
    const study=el("div",null,"portal-grid portal-study-grid");
    const misses=Object.keys(S.read(errorKey,{})).length;
    for(const item of [
      ["Past exam objectives","Check Part A questions from eight papers.","#objectives","practice"],
      ["Chapter checks","Questions and flashcards by chapter.","#course/chapters","notes"],
      ["SQL lab guides","Guides and companion files.","#labs","practice"],
      ["Review mistakes",misses ? (misses+" to retry") : "Revisit questions you missed.","#mistakes","review"]
    ])study.append(shortcut(...item));
    out.append(studios,study);
  }
  function reviewMistakes(out) {
    const categories={
      objectives:"Objective Practice",
      erd:"ERD Studio",
      sql:"SQL Studio",
      normalize:"Normalization",
      normalization:"Normalization"
    };
    const attempts=Object.entries(S.read(errorKey,{})).reverse().map(([route,label])=>{
      const [family,activity]=route.split("/");
      const refresher=family==="course" && lectureRefreshers[activity];
      const category=refresher ? refresher.topic+" refresher" : categories[family] || "Chapter checks";
      return {route,label,category};
    });
    const back=attempts.length?link("← Practice","#practice","portal-back"):null;
    out.append(title("Review mistakes",null,back));
    if(!attempts.length){
      const empty=group("Nothing to retry","Questions you miss during practice will appear here.");
      empty.classList.add("review-empty");
      empty.append(link("Open practice","#practice","button"));
      out.append(empty);
      return;
    }

    const toolbar=el("div",null,"review-toolbar");
    const count=el("p",null,"review-count");
    count.setAttribute("role","status");
    toolbar.append(count);
    const used=[...new Set(attempts.map(item=>item.category))].sort();
    const filter=el("select",null,"portal-picker");
    filter.append(new Option("All activities",""),...used.map(name=>new Option(name,name)));
    if(used.length>1){
      const label=el("label","Activity","review-filter");
      label.append(filter);
      toolbar.append(label);
    }
    const rows=el("ul",null,"review-list");
    function paint(){
      const matches=filter.value?attempts.filter(item=>item.category===filter.value):attempts;
      count.textContent=matches.length+(matches.length===1?" question":" questions")+" to retry";
      rows.replaceChildren(...matches.map(({route,label,category})=>{
        const row=el("li");
        const retry=link("","#"+route,"review-item");
        const details=el("span",null,"review-item-label");
        details.append(el("small",category),el("strong",label));
        const action=el("span","Retry →","review-item-action");
        action.setAttribute("aria-hidden","true");
        retry.append(details,action);
        row.append(retry);
        return row;
      }));
    }
    filter.addEventListener("change",paint);
    out.append(toolbar,rows);
    paint();
  }
  function help(out,recovery) {
    out.append(title(recovery?"Database recovery":"Help","ICT200 materials and official university support."));
    const reset=D.resources.find(r=>r.id===recoveryId);
    if(recovery){
      const g=group("Before you reset","The reset script drops THEMEPARKDB and deletes its data. Export your work or ask your lecturer before using it. Run it only on the intended practice connection.");
      g.classList.add("portal-warning");
      const download=link("Download "+reset.title,reset.path,"button secondary");
      download.download=reset.title;
      g.append(download);
      out.append(g);
    } else {
      const g=group("Set up SQL","You can use SQL Studio in your browser. Use MySQL Workbench for a full lab and database setup.");
      g.append(strip(link("MySQL setup guide","#labs/1","button secondary"),link("MySQL Workbench manual","https://dev.mysql.com/doc/workbench/en/","button secondary"),link("Database recovery","#help/recovery","button secondary")));
      const h=group("Report an issue","Tell your lecturer which activity or question you opened, what browser you used and what happened.");
      h.append(strip(link("Saved work and offline options","#settings","button secondary"),link("Key terminology","#ch3","button secondary")));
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
        status.textContent="Preparing the offline files…";
        const sw=await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("Unavailable")),15000))]);
        const channel=new MessageChannel();
        const wait=new Promise((resolve,reject)=>{channel.port1.onmessage=e=>e.data.ok?resolve():reject(Error(e.data.error));setTimeout(()=>reject(Error("Timed out")),50000);});
        status.textContent="Saving the practice tools…";sw.active.postMessage({type:"save-practice"},[channel.port2]);await wait;
        status.textContent="Practice tools available offline on this device.";
      } catch {status.textContent="Could not save all the files. Reconnect and try again.";}
    }),status);
    out.append(g,saved,cache);
  }
  function render(out,route) {
    const [id,sub,step,view]=route.split("/");
    if(route==="course/chapters")chapters(out,true);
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
    else if(id==="objectives")window.ICT200_OBJECTIVE_PRACTICE.render(out,sub,step);
    else if(id==="assessments")assessments(out,sub);
    else if(id==="help")help(out,sub==="recovery");
    else if(id==="search")search(out);
    else if(id==="settings")settings(out);
    else if(id==="normalize")window.ICT200_EXAM_NORMALIZATION.render(out,sub,step,view);
    else if(id==="mistakes")reviewMistakes(out);
    else return false;
    document.title=(out.querySelector("h1")?.textContent || "Revision hub")+" · ICT200";
    return true;
  }
  window.ICT200_PORTAL={header,markNav,render,noteTopics,lectureRefreshers,remember,syncRoute,miss,resolve,assisted,isAssisted,reviewed,recordPass,progress,progressLabels,el,link,button,group,title,list,strip,resource,disclosure,slug,noteRoute,chapterTitle,topicRoute};
})();
