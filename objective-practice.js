(() => {
  "use strict";
  const P=window.ICT200_PORTAL;
  const store=window.ICT200_STORE;
  const data=window.ICT200_OBJECTIVES;
  const papers=[...window.ICT200_CATALOG.papers].reverse();
  const storageKey="ict200-objective-practice";
  const letters=["A","B","C","D"];
  const root="objectives";
  const path=(code,question)=>root+"/"+code+"/"+question;
  const progress=code=>store.read(storageKey,{})[code] || {};

  function isChecked(question,record) {
    return letters.includes(record?.checked) || (!question.correct.length && Boolean(record?.reviewed));
  }

  function totals(paper,attempt) {
    const items=data[paper.code];
    return {
      scored:items.filter(q=>q.correct.length).length,
      correct:items.filter(q=>q.correct.includes(attempt[q.number]?.checked)).length,
      checked:items.filter(q=>isChecked(q,attempt[q.number])).length
    };
  }
  function statusLabel(paper,attempt) {
    const score=totals(paper,attempt);
    return score.correct+"/"+score.scored+" correct · "+score.checked+"/"+data[paper.code].length+" checked";
  }

  function library(out) {
    const host=P.el("div",null,"paper-index");
    host.append(P.title("Past exam objectives","Practise the original Part A questions. Check each answer as you go."));
    const list=P.el("ul",null,"paper-library paper-case-library");
    for(const paper of papers){
      const checked=totals(paper,progress(paper.code)).checked;
      const row=P.el("li");
      const link=P.link("","#"+root+"/"+paper.code,"paper-case");
      link.append(P.el("span","Part A · 20 questions","paper-term"),P.el("strong",paper.term));
      if(checked)link.append(P.el("span",checked+"/20 checked","paper-progress"));
      else link.append(P.el("span","›","paper-chevron"));
      link.lastChild.setAttribute("aria-hidden",String(!checked));
      row.append(link);
      list.append(row);
    }
    host.append(list);
    out.append(host);
  }
  function printedTable({caption,columns,rows}) {
    const table=P.el("table",null,"objective-table");
    const header=P.el("tr");
    for(const label of columns){
      const column=P.el("th",label);
      column.scope="col";
      header.append(column);
    }
    const head=P.el("thead");
    head.append(header);
    const body=P.el("tbody");
    for(const row of rows){
      const record=P.el("tr");
      record.append(...row.map(value=>P.el("td",value)));
      body.append(record);
    }
    table.append(P.el("caption",caption),head,body);
    const region=P.el("div",null,"objective-table-wrap");
    region.setAttribute("role","region");
    region.setAttribute("aria-label",caption);
    region.tabIndex=0;
    region.append(table);
    return region;
  }

  function itemView(paper,question) {
    const wrapper=P.el("div",null,"objective-source");
    const id="objective-"+paper.code+"-"+String(question.number).padStart(2,"0");
    const scanSrc="exam-objectives/"+id.slice("objective-".length)+".webp";
    const fullScan=P.link("Open printed question",scanSrc,"objective-open");
    fullScan.target="_blank";
    fullScan.rel="noopener";
    const scan=P.el("img");
    scan.src=scanSrc;
    scan.alt=paper.term+" · printed Part A question "+question.number;
    const original=P.el("div",null,"objective-scan");
    original.append(scan,fullScan);
    const source=P.link("Original paper · page "+question.page,"past-papers/"+paper.code+"-question.pdf#page="+question.page,"objective-open");
    source.target="_blank";source.rel="noopener";
    if(question.options){
      const text=P.el("p",question.prompt,"objective-prompt");
      text.id=id+"-prompt";
      if(question.underline){
        const position=question.prompt.indexOf(question.underline);
        if(position>=0)text.replaceChildren(question.prompt.slice(0,position),
          P.el("u",question.underline),question.prompt.slice(position+question.underline.length));
      }
      wrapper.append(text);
      if(question.table)wrapper.append(printedTable(question.table));
      else if(question.figure){
        const figure=P.el("img",null,"objective-figure");
        figure.src=scanSrc.replace(".webp","-figure.webp");
        figure.alt=question.figure;
        wrapper.append(figure);
      }
      const printed=P.disclosure("View printed question",original,source);
      return {wrapper,reference:printed,promptId:text.id};
    }
    wrapper.append(original);
    const reference=P.disclosure("Read scan text and source",P.el("p",question.reading,"objective-transcript"),source);
    return {wrapper,reference};
  }
  function render(out,code,query) {
    const paper=papers.find(item=>item.code===code);
    if(!paper){library(out);return;}
    const items=data[code];
    let attempt=progress(code);
    const requested=/^\d+$/.test(query || "")?Number(query):0;
    const question=items.find(q=>q.number===requested) ||
      items.find(q=>!isChecked(q,attempt[q.number])) || items[0];
    const host=P.el("div",null,"paper-index objective-practice");
    const heading=P.title(paper.term,null,P.link("← All papers","#"+root));
    heading.classList.add("objective-heading");
    host.append(heading);
    out.append(host);
    if(query==="results"){
      resultView(host,paper,items,attempt);
      return;
    }
    host.classList.add("objective-active");
    if(requested!==question.number)P.syncRoute(path(code,question.number),{replace:true});
    const route=path(code,question.number);
    P.remember(route,paper.term+" · Part A Q"+question.number);

    const top=P.el("div",null,"objective-toolbar");
    const picker=P.el("select",null,"portal-picker");
    picker.setAttribute("aria-label","Question");
    picker.onchange=()=>{location.hash="#"+path(code,picker.value);};
    const score=P.el("p",null,"objective-score");
    score.setAttribute("aria-live","polite");
    const results=P.link("Results","#"+path(code,"results"),"paper-file");
    top.append(picker,score,results);
    host.append(top);

    const card=P.el("section",null,"objective-card");
    const source=itemView(paper,question);
    const unscored=question.correct.length===0;
    const controls=P.el("div",null,"objective-actions");
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label","Question actions");
    const check=P.button(unscored?"Read explanation":"Check answer",grade,"button");
    const result=P.el("div",null,"objective-feedback");
    result.setAttribute("role","status");
    result.hidden=true;
    const previous=question.number>1?P.link("← Previous","#"+path(code,question.number-1),"paper-file"):null;
    const next=P.link(question.number===items.length?"See results":"Next →","#"+path(code,question.number===items.length?"results":question.number+1),"paper-file");
    const form=P.el("form",null,"objective-form");
    form.onsubmit=e=>{e.preventDefault();grade();};
    controls.append(...[previous,check,next].filter(Boolean));
    const options=[];
    if(unscored){
      form.append(P.el("p","This printed question is unscored.","objective-unscored"));
      const printedChoices=P.el("ul",null,"objective-choices objective-printed-choices");
      for(const [i,option] of question.options.entries()){
        const row=P.el("li",null,"objective-option");
        row.append(P.el("span",letters[i],"objective-letter"),P.el("span",option));
        printedChoices.append(row);
      }
      form.append(printedChoices);
    }else{
      const task=P.el("fieldset",null,"objective-answer");
      task.append(P.el("legend",question.options?"Choose one answer":"Choose a letter from the printed question"));
      if(source.promptId)task.setAttribute("aria-describedby",source.promptId);
      const choices=P.el("div",null,"objective-choices"+(question.options?"":" objective-letters"));
      for(const [i,letter] of letters.entries()){
        const label=P.el("label",null,"objective-option");
        const input=P.el("input");
        input.type="radio";
        input.name="objective-choice";
        input.value=letter;
        input.checked=attempt[question.number]?.picked===letter;
        if(!question.options)input.setAttribute("aria-label","Option "+letter);
        label.append(input,P.el("span",letter,"objective-letter"));
        if(question.options)label.append(P.el(question.sql?"code":"span",question.options[i]));
        input.onchange=()=>{
          save({picked:letter});
          paintFeedback();
        };
        choices.append(label);
        options.push(input);
      }
      task.append(choices);
      form.append(task);
    }
    form.append(controls,result);
    card.append(source.wrapper,form,source.reference);
    host.append(card);
    function save(fields) {
      store.update(storageKey,{},state=>{
        const paperState=state[code] ||= {};
        paperState[question.number]={...paperState[question.number],...fields};
        attempt=paperState;
      });
    }
    function showProgress(){
      picker.replaceChildren(...items.map(q=>new Option("Question "+q.number+" of "+items.length+
        (isChecked(q,attempt[q.number])?" · Checked":""),String(q.number))));
      picker.value=String(question.number);
      score.textContent=statusLabel(paper,attempt);
    }
    function paintFeedback() {
      const {picked,checked}=attempt[question.number] || {};
      result.hidden=unscored?!isChecked(question,attempt[question.number]):!checked || picked!==checked;
      if(result.hidden)return;
      const correct=question.correct.includes(checked);
      result.dataset.outcome=unscored?"unscored":correct?"correct":"incorrect";
      let status=correct?"Correct.":"Review this answer.";
      if(unscored)status="No correct printed option. This item is unscored.";
      else status+=" Accepted "+(question.correct.length>1?"choices ":"choice ")+question.correct.join(" or ")+".";
      result.replaceChildren(P.el("strong",status),P.el("p",question.reason));
    }
    function revealFeedback() {
      requestAnimationFrame(()=>{
        const bounds=result.getBoundingClientRect();
        const headerBottom=document.querySelector(".portal-bar")?.getBoundingClientRect().bottom ?? 0;
        const controlsTop=matchMedia("(max-width: 860px)").matches?controls.getBoundingClientRect().top:innerHeight;
        if(bounds.top<headerBottom+8 || bounds.bottom>controlsTop-8){
          result.scrollIntoView({block:"center",behavior:"instant"});
        }
      });
    }
    function grade(){
      if(unscored){
        save({reviewed:true});
        P.resolve(route);
        showProgress();
        paintFeedback();
        revealFeedback();
        return;
      }
      const answer=options.find(input=>input.checked)?.value;
      if(!answer) {
        result.hidden=false;
        result.dataset.outcome="unscored";
        result.textContent="Choose an answer first.";
        options[0].focus();
        return;
      }
      save({picked:answer,checked:answer});
      if(!question.correct.includes(answer))P.miss(route,paper.term+" · Part A Q"+question.number);
      else P.resolve(route);
      showProgress();
      paintFeedback();
      revealFeedback();
    }
    showProgress();
    paintFeedback();
  }

  function resultView(host,paper,items,attempt) {
    const stats=totals(paper,attempt);
    const summary=P.el("section",null,"objective-card");
    summary.append(P.el("h2","Your results"),P.el("p",statusLabel(paper,attempt)));
    if(stats.scored<items.length)summary.append(P.el("p","One printed question has no correct option. It is excluded from the score."));
    const links=P.el("ol",null,"objective-results");
    for(const question of items) {
      const answer=attempt[question.number]?.checked;
      const state=!isChecked(question,attempt[question.number])?"Unchecked":
        !question.correct.length?"Unscored":question.correct.includes(answer)?"Correct":"Retry";
      const row=P.el("li");
      const link=P.link("Q"+question.number,"#"+path(paper.code,question.number),"paper-file");
      link.append(P.el("small",state));
      link.dataset.outcome=state.toLowerCase();
      row.append(link);links.append(row);
    }
    const reset=P.button("Reset this paper",()=>{
      if(!window.confirm("Clear your choices and results for "+paper.term+" on this device?"))return;
      store.update(storageKey,{},state=>{delete state[paper.code];});
      items.forEach(q=>P.resolve(path(paper.code,q.number)));
      location.hash="#"+path(paper.code,1);
    },"button secondary");
    summary.append(links,reset);
    host.append(summary);
  }

  window.ICT200_OBJECTIVE_PRACTICE={render};
})();
