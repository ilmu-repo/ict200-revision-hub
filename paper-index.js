(() => {
  "use strict";
  const P=window.ICT200_PORTAL;
  const papers=[...window.ICT200_CATALOG.papers].reverse();

  function documentLink(paper,type,label) {
    const file=P.link(label,"past-papers/"+paper.code+"-"+type+".pdf","paper-file");
    file.target="_blank";
    file.rel="noopener";
    file.setAttribute("aria-label",paper.term+" "+label+" (PDF, opens in a new tab)");
    return file;
  }

  function index(out,code) {
    const host=P.el("div",null,"paper-index");
    const paper=papers.find(p=>p.code===code);
    host.append(P.title("Past exams","Open the original question paper or the suggested answer scheme."));
    const list=P.el("ul",null,"paper-library");
    for(const item of papers) {
      const row=P.el("li",null,"paper-document-row");
      const heading=P.el("h2",item.term);
      heading.id="past-paper-"+item.code;
      row.append(heading,documentLink(item,"question","Question paper"),documentLink(item,"scheme","Suggested scheme"));
      if(paper===item)row.classList.add("paper-selected");
      list.append(row);
    }
    host.append(list);
    out.append(host);
    if(paper)requestAnimationFrame(()=>{
      const row=document.getElementById("past-paper-"+paper.code);
      row?.scrollIntoView({block:"nearest"});
    });
  }
  window.ICT200_PAPER_INDEX=index;
})();
