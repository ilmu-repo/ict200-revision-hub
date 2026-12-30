(() => {
  "use strict";
  const compact=matchMedia("(max-width: 860px)");
  function button(label,action) {
    const control=document.createElement("button");
    control.type="button";
    control.className="button secondary";
    control.textContent=label;
    control.addEventListener("click",action);
    return control;
  }
  function tabs(host,panes,active) {
    const controls=document.createElement("div");
    controls.className="v5-view-tabs";
    controls.setAttribute("role","group");
    controls.setAttribute("aria-label","Workspace views");
    function show(index, focus) {
      active=index;
      panes.forEach(([label,pane,open],i)=>{
        pane.classList.add("v5-view");
        pane.classList.toggle("v5-inactive",i!==active);
        controls.children[i].setAttribute("aria-pressed",String(i===active));
        if(i===active && focus) open?.();
      });
      if(focus) controls.scrollIntoView({block:"nearest"});
    }
    for(const [i,[label]] of panes.entries()) controls.append(button(label,()=>show(i,true)));
    host.before(controls);
    show(active,false);
    return controls;
  }
  function scrollToFeedback(node) {
    requestAnimationFrame(()=>{
      if(!node.isConnected || node.hidden)return;
      const header=document.querySelector(".portal-bar")?.getBoundingClientRect().bottom||0;
      const area=node.getBoundingClientRect();
      if(area.top<header+8 || area.bottom>innerHeight-10) node.scrollIntoView({block:"center",behavior:"instant"});
    });
  }
  function erdWorkspace(layout,scenario,workbench) {
    const source=layout.querySelector(".erd-study-question");
    const work=layout.lastElementChild;
    if(source && work && scenario) {
      const controls=tabs(layout,[["Question",source,()=>{scenario.open=true;}],["Practise",work]],1);
      controls.classList.add("v5-erd-views");
      const navigation=document.querySelector(".portal-erd-tabs");
      if(navigation){
        navigation.prepend(controls);
        navigation.addEventListener("click",event=>{
          if(event.target.closest(".v5-erd-views button"))return;
          if(event.target.closest("a[aria-current]")) controls.lastElementChild.click();
        });
      }
      if(compact.matches) scenario.open=true;
    }
    const bank=workbench.querySelector(".erd-palette");
    if(bank) {
      const recall=button("Tiles",()=>bank.scrollIntoView({block:"start"}));
      workbench.querySelector(".portal-erd-actions").append(recall);
      recall.classList.add("erd-recall-tiles");
    }
  }
  function diagramTools(root) {
    const viewport=root.querySelector(".step .diagram, .step .arc-figure");
    const svg=viewport?.querySelector("svg");
    if(!svg) return;
    const initial=svg.getAttribute("viewBox");
    const controls=document.createElement("div");
    controls.className="v5-diagram-tools";
    const toolbar=document.createElement("div");
    toolbar.className="v5-diagram-actions";
    const reset=()=>{
      if(initial) svg.setAttribute("viewBox",initial);
      svg.style.removeProperty("--v5-diagram-width");
      viewport.classList.remove("v5-fit");
    };
    const fit=button("Fit",()=>{
      if(initial) svg.setAttribute("viewBox",initial);
      viewport.classList.add("v5-fit");
      svg.style.setProperty("--v5-diagram-width","100%");
      viewport.scrollLeft=0;
    });
    let dialog;
    const enlarge=button("Full screen",()=>{
      // A lesson is embedded in a same-origin, auto-height frame. Its own
      // dialog would center within the full document rather than the screen.
      const host=window.frameElement?window.parent.document:document;
      dialog=host.createElement("dialog");
      dialog.className="v5-diagram-dialog";
      dialog.setAttribute("aria-label","Full screen diagram");
      const close=button("Close diagram",()=>dialog.close());
      const copy=svg.cloneNode(true);
      if(initial)copy.setAttribute("viewBox",initial);
      copy.style.removeProperty("--v5-diagram-width");
      if(document.body.dataset.walkthroughHints==="off")copy.style.filter="grayscale(1)";
      dialog.append(close,copy);
      dialog.addEventListener("close",()=>{dialog.remove();enlarge.focus();},{once:true});
      host.body.append(dialog);
      dialog.showModal();
    });
    const zoom=button("Zoom in",()=>{
      const width=svg.getBoundingClientRect().width;
      reset();
      svg.style.setProperty("--v5-diagram-width",Math.ceil(width*1.3)+"px");
    });
    const jump=button("View diagram",()=>controls.scrollIntoView({block:"start",behavior:"instant"}));
    toolbar.append(fit,zoom,enlarge);
    controls.append(toolbar);
    viewport.before(controls);
    const near=root.querySelector(".worked-step-nav");
    if(near){
      jump.classList.add("v5-jump-diagram");
      near.append(jump);
    }
    const rental=[...svg.querySelectorAll("text")].find(t=>t.textContent==="RENTAL");
    if(compact.matches && rental && viewport.classList.contains("water-diagram")){
      requestAnimationFrame(()=>{const box=viewport.getBoundingClientRect();const item=rental.getBoundingClientRect();
        viewport.scrollLeft=Math.max(0,item.left+item.width/2-box.left-box.width/2+viewport.scrollLeft);});
    }
  }
  window.ICT200_V5={tabs,erdWorkspace,diagramTools,scrollToFeedback};
})();
