
(() => {
  function render(out,id,view) {
    if(id!=="feb2026-chen")return false;
    const P=window.ICT200_PORTAL;
    const S=window.ICT200_STORE;
    const answer=view==="answer";
    const key="ict200-feb-chen";
    const parts=[
      ["A. Teaching","LECTURER","teaches","COURSE","1:M","A lecturer may teach zero or more courses. Each course has exactly one lecturer."],
      ["B. Enrolment","STUDENT","studies","COURSE","M:N","A student may take zero or more courses. Each course may have zero or more students."]
    ];
    out.append(P.title("Teaching and enrolment","February 2026 · Part B Q2(a) · 4 marks",P.link("← February 2026","#exams/feb2026")),
      P.strip(P.link("Practise","#erd/"+id,"button"+(answer?" secondary":"")),P.link("Worked answer","#erd/"+id+"/answer","button"+(answer?"":" secondary"))));
    const intro=P.group("Question context","Both diagrams use a Chen diamond to link two entity types. The printed question gives no cardinalities. For this practice, use the business rules below. The original question is available on UFUTURE.");
    out.append(intro);
    const picks=S.read(key,{});
    const controls=[];
    parts.forEach(([title,left,verb,right,expected,rule],i)=>{
      const card=P.group(title,rule);
      const diagram=P.el("div",null,"portal-chen");
      diagram.setAttribute("role","img");
      diagram.setAttribute("aria-label",left+" "+verb+" "+right+(answer?" · "+expected:""));
      const shape=P.el("span",null,"portal-chen-diamond");
      shape.append(P.el("span",verb));
      diagram.append(P.el("strong",left),P.el("i",answer?expected.split(":")[0]:""),shape,
        P.el("i",answer?expected.split(":")[1]:""),P.el("strong",right));
      card.append(diagram);
      if(answer)card.append(P.el("p","This is a binary relationship. Under the stated rule, its connectivity is "+expected+"."));
      else {
        const select=P.el("select");select.setAttribute("aria-label","Connectivity for "+title);
        for(const v of ["","1:1","1:M","M:N"])select.add(new Option(v||"Choose connectivity",v));
        select.value=picks[i]||"";
        select.addEventListener("change",()=>{picks[i]=select.value;S.write(key,picks);P.remember("erd/"+id,"Teaching and enrolment");});
        card.append(select);controls.push(select);
      }
      out.append(card);
    });
    if(answer){
      P.assisted(id);out.append(P.el("p","The two entity rectangles and the diamond establish the degree. The business rules establish the connectivity."));
    } else {
      const status=P.el("p");status.setAttribute("role","status");
      out.append(P.button("Check answer",()=>{
        const misses=controls.filter((s,i)=>s.value!==parts[i][4]).length;
        if(misses){status.textContent="Check how many courses and how many people the rule allows at each end.";P.miss("erd/"+id,"Teaching and enrolment");}
        else {status.textContent=S.read("ict200-portal-assisted",{})[id]?"Completed with help.":"Both connectivities match the rules.";P.resolve("erd/"+id);}
      },"button"),status);
    }
    return true;
  }
  window.ICT200_FEB_PRACTICE={render};
})();
