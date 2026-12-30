
(() => {
  function render(out,id,view,{saveComplete=()=>{}}={}) {
    if(id!=="feb2026-chen")return false;
    const P=window.ICT200_PORTAL;
    const S=window.ICT200_STORE;
    const answer=view==="answer";
    const key="ict200-feb-chen";
    const parts=[
      ["A. Teaching","LECTURER","teaches","COURSE","1:M","A lecturer may teach zero or more courses. Each course has exactly one lecturer."],
      ["B. Enrolment","STUDENT","studies","COURSE","M:N","A student may take zero or more courses. Each course may have zero or more students."]
    ];
    const title="Teaching and enrolment";
    out.append(P.title(title,"February 2026 · Part B Q2(a) · adapted activity · 4 marks"));
    const intro=P.el("details",null,"portal-disclosure chen-source");
    intro.open=matchMedia("(min-width: 960px)").matches;
    intro.append(P.el("summary","Read the question context"),
      P.el("p","Identify the connectivity of each Chen relationship using the business rules provided beside its diagram."),
      P.link("Original exam question","past-papers/feb2026-question.pdf#page=6","button secondary"));
    const layout=P.el("div",null,"erd-study-grid");
    const work=P.el("div",null,"chen-work");
    layout.append(intro,work);
    out.append(layout);
    const picks=S.read(key,{});
    const controls=[];
    parts.forEach(([title,left,verb,right,expected,rule],i)=>{
      const card=P.group(title,rule);
      const diagram=P.el("div",null,"portal-chen");
      diagram.setAttribute("role","img");
      diagram.setAttribute("aria-label",left+" "+verb+" "+right+(answer?" · "+expected:""));
      const shape=P.el("span",null,"portal-chen-diamond");
      shape.append(P.el("span",verb));
      const [leftEnd,rightEnd]=expected.split(":");
      const connector=value=>{
        const line=P.el("span",null,"portal-chen-end");
        if(answer)line.append(P.el("small",value));
        return line;
      };
      diagram.append(P.el("strong",left),connector(leftEnd),shape,connector(rightEnd),P.el("strong",right));
      card.append(diagram);
      if(answer)card.append(P.el("p","This is a binary relationship. Under the stated rule, its connectivity is "+expected+"."));
      else {
        const select=P.el("select");select.setAttribute("aria-label","Connectivity for "+title);
        for(const v of ["","1:1","1:M","M:N"])select.add(new Option(v||"Choose connectivity",v));
        select.value=picks[i]||"";
        select.addEventListener("change",()=>{
          picks[i]=select.value;
          S.write(key,picks);
          P.remember("erd/"+id,title);
          select.removeAttribute("aria-invalid");
        });
        card.append(select);controls.push(select);
      }
      work.append(card);
    });
    if(answer){
      P.assisted(id);work.append(P.el("p","The two entity rectangles and the diamond establish the degree. The business rules establish the connectivity."));
    } else {
      const status=P.el("p");status.setAttribute("role","status");
      const feedback=P.el("div",null,"chen-feedback");
      work.append(P.button("Check answer",()=>{
        const misses=controls.filter((s,i)=>{
          const wrong=s.value!==parts[i][4];
          if(wrong)s.setAttribute("aria-invalid","true");
          return wrong;
        });
        status.textContent=(controls.length-misses.length)+" of "+controls.length+" correct.";
        feedback.replaceChildren();
        if(misses.length){
          const first=misses[0],part=parts[controls.indexOf(first)];
          feedback.append(P.el("p","Read the "+part[2]+" relationship from each entity in turn. Decide whether a single record at that end can link to more than one at the other end."),
            P.button("Go to "+part[0],()=>first.focus(),"button secondary"));
          P.miss("erd/"+id,title);
        } else {
          feedback.append(P.el("p","Both connectivities match the rules."));
          P.resolve("erd/"+id);
          saveComplete(id);
        }
      },"button"),status,feedback);
    }
    return true;
  }
  window.ICT200_FEB_PRACTICE={render};
})();
