
(() => {
  const data=window.ICT200_CATALOG.normalizations;
  const S=window.ICT200_STORE;
  const key="ict200-exam-normalization";
  const equal=(a,b)=>[...a].sort().join("|")===[...b].sort().join("|");
  const tokens=s=>s.trim().split(/[,\s]+/).filter(Boolean).map(x=>x.toLowerCase());
  function relation(s) {
    const split=s.trim().match(/^(\w+)\s*[( ]\s*(.*?)\s*\)?$/);
    if(!split)return null;
    return {name:split[1],fields:split[2].split(",").map(f=>f.trim()).map(f=>({
      name:f.match(/\w+/)?.[0]||"",pk:f.startsWith("!"),fk:/\*\d*/.test(f)
    }))};
  }
  function compareRelations(value,model) {
    const given=value.trim().split(/\n+/).map(relation);
    const expected=model.map(relation);
    if(given.some(t=>!t?.fields.every(f=>f.name)))return "Use one relation per line, with its attributes in parentheses.";
    if(given.length!==model.length)return "Check how many groups of facts need their own table.";
    if(new Set(given.map(t=>t.name.toLowerCase())).size!==given.length)return "Give each table a different name.";
    const code=entry=>entry.fields.map(f=>(f.pk?"!":"")+f.name.toLowerCase()+(f.fk?"*":""));
    for(const table of expected){
      if(!given.some(g=>equal(code(g),code(table))))return "Check the fields and key roles for the group identified by "+table.fields.filter(f=>f.pk).map(f=>f.name).join(", ")+".";
    }
    return "";
  }
  const stages=["Primary key","Dependencies","UNF","1NF","2NF","3NF","Crow’s Foot ERD"];
  const level=["","","UNF","1NF","2NF","3NF"];
  function render(out,id) {
    const P=window.ICT200_PORTAL;
    const n=data.find(d=>d.code===id);
    if(!n) {
      out.append(P.title("Normalization workshop","Start with the guided example or work through an exam case."));
      const g=P.group("Practice cases");
      g.append(P.link("Start with the arts-centre example","#normalization","button"),P.list([...data].reverse().map(x=>P.link(x.title+" · "+x.term,"#normalize/"+x.code))));
      out.append(g);return;
    }
    const all=S.read(key,{});
    const draft=all[id]||{active:0,answers:{},completed:{},view:"practise"};
    function save(){all[id]=draft;S.write(key,all);P.remember("normalize/"+id,n.title+" · "+stages[draft.active]);}
    const route="normalize/"+id;
    function paint() {
      out.replaceChildren(P.title(n.title,n.term+" · Normalization",P.link("← Normalization cases","#normalize")));
      const question=P.group("Business rules",n.rule);
      question.append(P.el("p","Fields in the flat report"),P.el("p",n.columns.join(" · "),"portal-muted"),P.link("Original report location","#exams/"+id));
      const report=P.el("details",null,"portal-disclosure");
      report.append(P.el("summary","Business rules and report fields"),question);
      out.append(report);
      const view=P.strip(P.button("Practise",()=>{draft.view="practise";save();paint();}),P.button("Worked answer",()=>{draft.view="worked";save();paint();}));
      view.querySelectorAll("button")[draft.view==="practise"?0:1].setAttribute("aria-pressed","true");
      const select=P.el("select");select.setAttribute("aria-label","Normalization step");
      stages.forEach((s,i)=>select.add(new Option((i+1)+". "+s+(draft.completed[i]?" ✓":""),i)));
      select.value=String(draft.active);select.addEventListener("change",()=>go(Number(select.value)));
      out.append(view,select);
      const index=draft.active;
      const box=P.group(stages[index]);
      const hint=index===0?"Which fields together identify one row in 1NF?":index===1?
        "Classify the dependencies as full, partial or transitive. Use the smallest determinant.":
        index===2?"Name a repeating field. If the source is already atomic, enter none.":
        index===6?"For each link, choose the number at both ends and the line style. Use the practice assumptions below.":
        "Use one relation per line, for example ORDER_LINE(!OrderID*, !ProductID*, Quantity). Use ! for each PK field and * for each FK.";
      box.append(P.el("p",hint));
      if(draft.view==="worked"){
        P.assisted("norm-"+id+"-"+index);
        if(index===0)box.append(P.el("p",n.pk.join(" + ")));
        if(index===1)box.append(P.list(n.dependencies.map((d,j)=>P.el("span",["Full","Partial","Transitive"][classify(n,j)]+" · "+d))));
        if(index>=2&&index<=5) {
          const schemas=n.relations[level[index]];
          if(!schemas.length)box.append(P.el('p','The source already presents atomic rows in 1NF. There is no repeating group to split.'));
          for(const row of schemas) {
            const p=P.el("p",null,"portal-schema");
            for(const part of row.split(/(!\w+)/)) {
              if(part.startsWith("!")) p.append(P.el("strong",part.slice(1),"portal-pk"));
              else p.append(document.createTextNode(part.replace(/\*(\d+)/g,"* [FK$1]")));
            }
            box.append(p);
          }
        }
        if(index===6){
          box.append(P.el("p","Use the 3NF tables as entities. Match each marked foreign key to its parent primary key. Use a solid identifying line when the FK is part of the child PK."));
          if(n.erd)box.append(P.link("Open the Crow’s Foot worked diagram","#erd/"+n.erd+"/answer","button secondary"));
          box.append(P.list(relationships(n).map(r=>P.el("span",r.parent+" ("+r.parentEnd+") → "+r.child+" ("+r.childEnd+") · "+r.type+" · FK "+r.fk))));
        }
      } else {
        const feedback=P.el("p");feedback.setAttribute("role","status");
        const picks=[];
        let field, check;
        if(index===1||index===6) {
          const options=["Exactly one","Zero or one","Zero or many","One or more"];
          const rows=index===1?n.dependencies.map((text,j)=>({text,values:["Full","Partial","Transitive"],answer:classify(n,j)})):
            relationships(n).flatMap(r=>[
              {text:r.parent+" end for "+r.child,values:options,answer:options.indexOf(r.parentEnd)},
              {text:r.child+" end for "+r.parent,values:options,answer:options.indexOf(r.childEnd)},
              {text:r.parent+"–"+r.child+" line",values:["Identifying","Non-identifying"],answer:r.type==="Identifying"?0:1}
            ]);
          if(index===6)box.append(P.el("p","Assume each line or event has exactly one referenced parent at each link. A parent can exist before it has related rows, unless the report header represents a recorded receipt or invoice with at least one line."));
          rows.forEach(({text,values},i)=>{
            const label=P.el("label",text,"portal-field");const pick=P.el("select");
            pick.add(new Option("Choose…",""));values.forEach((t,j)=>pick.add(new Option(t,j)));
            pick.value=(draft.answers[index]||[])[i]??"";
            pick.addEventListener("change",()=>{draft.answers[index]=picks.map(p=>p.value);save();});
            label.append(pick);box.append(label);picks.push(pick);
          });
          check=()=>picks.findIndex((p,j)=>p.value!==String(rows[j].answer));
        } else {
          field=P.el(index>=3?"textarea":"input");
          field.setAttribute("aria-label",stages[index]+" answer");
          if(index>=3)field.rows=6;
          field.value=draft.answers[index]||"";
          field.addEventListener("input",()=>{draft.answers[index]=field.value;save();});
          box.append(field);
        }
        box.append(P.button("Check answer",()=>{
          let message="";
          if(index===0&&!equal(tokens(field.value),n.pk.map(x=>x.toLowerCase())))message="Use the smallest set of fields that identifies one flat row.";
          if(index===2){
            const repeating=(n.relations.UNF.join(" ").match(/\{([^}]+)}/)?.[1]||"").toLowerCase();
            const value=field.value.trim().toLowerCase();
            if(!repeating){if(!['none','no repeating group','no'].includes(value))message='Check whether the original table has any repeating fields.';} else if(!value||!repeating.split(/[,\s]+/).map(x=>x.replace(/[!*0-9]+$/g,"")).includes(value))message="Look for a field whose value can repeat for the same report header.";
          }
          if(index>=3&&index<=5)message=compareRelations(field.value,n.relations[level[index]]);
          if(check&&check()!==-1)message="Review row "+(check()+1)+". Use the key fields to decide its role.";
          if(message){P.miss(route,n.title);feedback.textContent=message;return;}
          const used=S.read("ict200-portal-assisted",{})["norm-"+id+"-"+index];
          draft.completed[index]=used?"Completed with help":"Completed";save();P.resolve(route);
          feedback.textContent=draft.completed[index]+". Continue when you are ready.";
        },"button"),feedback);
      }
      out.append(box,P.strip(
        P.button("Previous step",()=>go(index-1)),
        P.button(index<stages.length-1?"Next step":"Back to cases",()=>index<stages.length-1?go(index+1):location.hash="#normalize")
      ));
      out.lastElementChild.firstChild.disabled=index===0;
    }
    function go(i) { if(i>=0&&i<stages.length){draft.active=i;save();paint();out.querySelector("select").focus();} }
    paint();
  }
  function classify(n,i) {
    const left=n.dependencies[i].split(" → ")[0].split(" + ");
    if(equal(left,n.pk))return 0;
    if(left.every(f=>n.pk.includes(f)))return 1;
    return 2;
  }
  function relationships(n) {
    const tables=n.relations["3NF"].map(relation);
    return tables.flatMap(t=>t.fields.filter(f=>f.fk).map(f=>{
      const parent=tables.find(p=>p!==t&&p.fields.filter(c=>c.pk).length===1&&p.fields.some(k=>k.pk&&k.name===f.name));
      const parentName=parent?.name||"parent key";
      const childEnd=(t.name==="RECEIPT_LINE"&&parentName==="RECEIPT")||
        (t.name==="INVOICE_LINE"&&parentName==="INVOICE")?"One or more":"Zero or many";
      return {child:t.name,fk:f.name,parent:parentName,parentEnd:"Exactly one",childEnd,type:f.pk?"Identifying":"Non-identifying"};
    }));
  }
  window.ICT200_EXAM_NORMALIZATION={render};
})();
