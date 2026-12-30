(() => {
  "use strict";
  const {el, link, title, button, university, progressLabels} = window.ICT200_PORTAL;
  const D = window.ICT200_CATALOG, S = window.ICT200_STORE;
  const views = {online:"On hub", A:"Part A", B:"Part B", C:"Part C"};
  const number = n => n + (n === 1 ? " mark" : " marks");
  const clean = s => s.toLowerCase().replace(/[^\da-z]+/g," ").trim();
  function parse(raw) {
    const text = clean(raw);
    const part = text.match(/^part\s*([abc])\b|^([abc])(?=\s*(?:q|\d))/);
    const rest = text.slice(part?.[0].length || 0).trim();
    const q = rest.match(/^(?:question|q)?\s*0*(\d+)(?:\s*([a-e])\b(?:\s*(iv|i{1,3})\b)?)?/);
    return {
      part:(part?.[1] || part?.[2] || "").toUpperCase(),
      q:q ? +q[1] : null, sub:q?.[2], item:q?.[3],
      words:rest.slice(q?.[0].length || 0).trim().split(/\s+/).filter(Boolean)
    };
  }
  function activities(paper,part,q) {
    const name = "Q"+q;
    const cases = D.exams.filter(e=>e.code===paper.code && e.ref.startsWith("Part "+part+" ") &&
      +e.ref.match(/Q(\d+)/)[1]===q);
    const rows = cases.map(e=>({
      label:e.title, url:"#erd/"+e.id, status:Object.values(progressLabels(e.id)).filter(Boolean).join(" · "), shared:e.sharedMarks,
      ref:e.ref.split(" · ")[1], source:e.adapted ? "Adapted ERD" : "Exam extract",
      marks:e.marks, terms:e.chen?"Chen":"ERD",
      parts:e.ref.includes("(") ? e.ref.split("(").slice(1).map(s=>s.replace(")","")) : []
    }));
    if(part==="B" && q===5) {
      const n = D.normalizations.find(n=>n.code===paper.code);
      if(n) rows.unshift({
        label:"Normalization · "+n.title, url:"#normalize/"+n.code, marks:15, ref:name+"(a)–(d)",
        source:"Adapted report", terms:"normalisation workshop UNF 1NF 2NF 3NF PK dependencies",
        parts:["a","b","c","d"], workshop:true
      });
    }
    return rows;
  }
  function matches(row,query) {
    if(query.sub && row.parts.length && !(row.workshop ? row.parts.includes(query.sub) : row.parts[0]===query.sub))return false;
    if(query.item && row.parts.length>1 && !row.workshop && row.parts[1]!==query.item)return false;
    const terms = clean([row.label,row.source,row.terms].join(" "));
    return query.words.every(w=>terms.includes(w));
  }
  function index(out,code) {
    const papers=[...D.papers].reverse();
    const paper = papers.find(p=>p.code===code);
    const host = el("div",null,"paper-index");
    out.append(host);
    if(!paper) {
      host.append(title("Past exams","Choose a sitting to find questions in exam order."));
      const grid=el("div",null,"paper-sittings");
      for(const p of papers) {
        const row=link(p.term,"#exams/"+p.code);
        row.append(el("span","›"));row.lastChild.setAttribute("aria-hidden","true");
        grid.append(row);
      }
      host.append(grid,university("Full papers and schemes on UFUTURE"));
      return;
    }
    const tools=el("div",null,"paper-tools");
    const input=el("input");
    input.type="search"; input.placeholder="Q2(a), Part C Q1 or a case name";
    input.setAttribute("aria-label","Find a question or case");
    const read=(key,def)=>S.read("ict200-paper-"+key,{})[code]??def;
    const save=(key,value)=>S.update("ict200-paper-"+key,{},all=>{all[code]=value;});
    input.value=read("filter","");
    let active=read("part","online");
    if(!Object.hasOwn(views,active))active="online";
    const buttons=el("div",null,"portal-part-filter");
    buttons.setAttribute("role","group");
    buttons.setAttribute("aria-label","Show questions");
    const change=part=>{
      active=part;save("part",active);save("position",0);paint();
      buttons.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    };
    for(const [part,name] of Object.entries(views)){
      const btn=button(name,()=>change(part));btn.dataset.part=part;buttons.append(btn);
    }
    const filter=el("div",null,"paper-filter");
    const clear=button("Clear",()=>{input.value="";update();input.focus();});
    filter.append(input,clear);tools.append(buttons,filter);
    const results=el("div",null,"paper-results");
    const status=el("div",null,"paper-status");status.setAttribute("role","status");
    host.append(title(paper.term,null,link("← All sittings","#exams")),tools,status,results,
      university("Full paper and scheme on UFUTURE"));
    function paint(){
      const query=parse(input.value);
      for(const b of buttons.children)b.setAttribute("aria-pressed",String(active===b.dataset.part));
      clear.hidden=!input.value;
      results.replaceChildren();status.textContent="";
      if(query.part && active!==query.part && (active!=="online" || query.part==="A")){
        results.append(el("p","Your search is in "+views[query.part]+"."),
          button("Switch to "+views[query.part],()=>change(query.part)));
        status.textContent="Switch to "+views[query.part]+" for this search.";
        return;
      }
      const parts=active==="online" ? query.part ? [query.part] : ["B","C"] : [active];
      let found=0;
      for(const part of parts){
        const box=el("section",null,"paper-group");box.id="exam-part-"+part;
        const heading=el("h2","Part "+part);
        box.append(heading);
        if(part==="A"){
          if(query.words.length || query.sub || (query.q!==null && (query.q<1 || query.q>20)))continue;
          const label=query.q ? "Q"+query.q+" · 1 mark" : "Q1–Q20 · 1 mark each";
          box.append(university(label+" on UFUTURE"));found++;
        } else {
          const keys=Object.keys(paper.questions).filter(k=>k[0]===part).sort((a,b)=>+a.slice(1)-b.slice(1));
          for(const key of keys) {
            const q=+key.slice(1);
            if(query.q!==null && query.q!==q)continue;
            const rows=activities(paper,part,q).filter(a=>matches(a,query));
            if(!rows.length && (active==="online" || query.words.length))continue;
            const record=el("article",null,"paper-record");record.dataset.question=key;
            const total=el("h3","Q"+q);
            total.append(el("span",number(paper.questions[key])+" total"));record.append(total);
            const links=el("div",null,"paper-links");
            if(rows[0]?.shared)links.append(el("span","Q2(b) · 4 marks shared by (i) and (ii)","paper-shared"));
            for(const row of rows) {
              const activity=link(part==="B" && q===5 && !row.workshop ? "ERD · "+row.label.replace(/ · ERD from 3NF$/,"") : row.label,row.url,"paper-activity");
              const detail=[row.ref,row.marks && number(row.marks),row.source,row.status].filter(Boolean);
              activity.append(el("small",detail.join(" · ")));
              links.append(activity);
            }
            if(!rows.length)links.append(university("Open on UFUTURE"));
            record.append(links);box.append(record);found++;
          }
        }
        if(box.childElementCount>1)results.append(box);
      }
      if(!found){
        results.append(el("p","No match in "+views[active]+". Try a different question number or clear the search."));
        if(active==="online" && query.q>=1 && query.q<=20 && !query.sub && !query.words.length){
          results.append(button("Show Part A on UFUTURE",()=>change("A")));
        }
      }
      status.textContent=found+" matching question "+(found===1?"row":"rows")+" in "+views[active]+".";
    }
    function update(){save("filter",input.value);save("position",0);paint();}
    input.addEventListener("input",update);
    results.addEventListener("click",event=>{
      if(event.target.closest(".paper-activity"))save("position",window.scrollY);
    });
    paint();
    const scroll=read("position",0);
    if(scroll>0 && history.state?.portalHash!==location.hash) {
      requestAnimationFrame(()=>{if(host.isConnected)window.scrollTo({top:scroll,behavior:"instant"});});
    }
  }
  window.ICT200_PAPER_INDEX=index;
})();
