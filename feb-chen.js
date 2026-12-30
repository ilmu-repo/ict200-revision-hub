(() => {
  const parts=[
    ["LECTURER","teaches","COURSE","1:M","A lecturer may teach zero or more courses. Each course has exactly one lecturer."],
    ["STUDENT","studies","COURSE","M:N","A student may take zero or more courses. Each course may have zero or more students."]
  ];
  const title="Teaching and enrolment";
  const practice={
    id:"feb2026-chen",title,connectivities:parts,slots:{},entities:{},links:[],hierarchy:[],chen:[],
    scenario:["February 2026 · Part B Q2(a). This adapted exercise gives the business rules beside the Chen diagrams."],
    questions:["Identify the connectivity of each binary relationship. (4 marks)"]
  };
  function render(out) {
    const P=window.ICT200_PORTAL;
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
    parts.forEach(([left,verb,right,expected,rule],i)=>{
      const card=P.group(i===0?"A. Teaching":"B. Enrolment",rule);
      const diagram=P.el("div",null,"portal-chen");
      diagram.setAttribute("role","img");
      diagram.setAttribute("aria-label",left+" "+verb+" "+right+" · "+expected);
      const shape=P.el("span",null,"portal-chen-diamond");
      shape.append(P.el("span",verb));
      function connector(value) {
        const line=P.el("span",null,"portal-chen-end");
        line.append(P.el("small",value));
        return line;
      }
      const [leftEnd,rightEnd]=expected.split(":");
      diagram.append(P.el("strong",left),connector(leftEnd),shape,connector(rightEnd),P.el("strong",right));
      card.append(diagram,P.el("p","This is a binary relationship. Under the stated rule, its connectivity is "+expected+"."));
      work.append(card);
    });
    P.assisted(practice.id);
    work.append(P.el("p","The two entity rectangles and the diamond establish the degree. The business rules establish the connectivity."));
  }
  window.ICT200_FEB_PRACTICE={render,practice};
})();
