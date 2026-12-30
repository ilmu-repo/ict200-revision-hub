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
        navigation.querySelector(".portal-erd-mode-group").prepend(controls);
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
  function diagramTools(root, model) {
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
      const dialogBar=make("div","diagram-dialog-bar");
      dialogBar.append(close);
      dialog.append(dialogBar,copy);
      window.frameElement?.addEventListener("load",()=>dialog.remove(),{once:true});
      dialog.addEventListener("close",()=>{dialog.remove();enlarge.focus();},{once:true});
      host.body.append(dialog);
      dialog.showModal();
    });
    const zoom=button("Zoom in",()=>{
      const width=svg.getBoundingClientRect().width;
      reset();
      svg.style.setProperty("--v5-diagram-width",Math.ceil(width*1.3)+"px");
    });
    const jump=button("View diagram",()=>{
      if(window.frameElement) {
        const top=window.frameElement.getBoundingClientRect().top+viewport.parentElement.getBoundingClientRect().top;
        window.parent.scrollBy({top:top-118,behavior:"instant"});
      } else viewport.parentElement.scrollIntoView({block:"start",behavior:"instant"});
    });
    toolbar.append(fit,zoom,enlarge);
    controls.append(toolbar);
    viewport.before(controls);
    workedFocus(viewport,model);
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

  const cardinalities = {
    "1":["Exactly one","one"], "0..1":["Zero or one","zeroOne"],
    "1..*":["One or many","oneMany"], "0..*":["Zero or many","zeroMany"]
  };
  const lineStyles = {Identifying:"solid","Non-identifying":"dashed"};
  const relationshipSymbols = {...cardinalities,...Object.fromEntries(
    Object.entries(lineStyles).map(([name,mark])=>[name,[name,mark]]))};
  function make(tag, className, label) {
    const element=document.createElement(tag);
    if(className) element.className=className;
    if(label) element.textContent=label;
    return element;
  }
  function nameOf(value) {
    return relationshipSymbols[value]?.[0] || value;
  }
  function symbol(value, reverse=false) {
    const icon=window.ICT200_ERD.makeSymbol(relationshipSymbols[value][1]);
    if(reverse) icon.classList.add("link-reverse");
    return icon;
  }
  function modelCard(name, fields=[], role="") {
    const card=make("div","link-entity "+role);
    card.append(make("strong","link-entity-name",name));
    for(const field of fields) {
      const row=make("div","link-field");
      row.dataset.key=field.role.includes("PK") ? (field.role.includes("FK") ? "both" : "pk") :
        field.role.includes("FK") ? "fk" : "field";
      row.append(make("span","link-key",field.role),make("span","link-field-name",field.name));
      card.append(row);
    }
    return card;
  }
  function relationshipPractice(workbench, links, adapter) {
    if(!links.length) return;
    const panel=make("section","link-practice");
    panel.setAttribute("aria-label","Relationship practice");
    const toolbar=make("div","link-toolbar");
    const picker=make("select","portal-picker");
    picker.setAttribute("aria-label","Relationship");
    links.forEach((link,i)=>picker.add(new Option((i+1)+". "+link.parent+" "+link.verb+" "+link.child,String(i))));
    const back=button("Whole diagram",()=>swap(false));
    const focus=button("One relationship",()=>swap(true));
    focus.classList.add("link-open");
    const label=make("strong","link-counter");
    const hintLabel=make("label","link-hints","Colour hints");
    const hintSwitch=make("input");
    hintSwitch.type="checkbox";
    hintSwitch.checked=adapter.hints();
    hintSwitch.onchange=()=>{
      adapter.setHints(hintSwitch.checked);
      panel.dataset.hints=hintSwitch.checked?"on":"off";
    };
    hintLabel.prepend(hintSwitch);
    toolbar.append(label,picker,hintLabel,back);
    const body=make("div","link-body");
    panel.append(toolbar,body);
    panel.hidden=true;
    workbench.before(panel);
    workbench.querySelector(".portal-erd-actions").append(focus);

    let active=0, current=0, selected="";
    const linkNow=()=>links[active];
    const parts=["parent","line","child"];
    const marker=()=>linkNow().slots[current];
    const summary=make("p","link-status");
    summary.setAttribute("role","status");
    function swap(open) {
      panel.hidden=!open;
      workbench.hidden=open;
      if(open) {
        draw();
        picker.focus({preventScroll:true});
        const top=panel.getBoundingClientRect().top;
        if(top<65 || top>innerHeight-160) panel.scrollIntoView({block:"start"});
      } else {
        adapter.refresh();
        focus.focus({preventScroll:true});
        workbench.scrollIntoView({block:"start"});
      }
    }
    function changeLink(i) {
      active=i;
      current=0;
      selected="";
      summary.replaceChildren();
      draw();
      picker.focus({preventScroll:true});
    }
    picker.onchange=()=>changeLink(Number(picker.value));
    function prompt(link,part) {
      if(part===1) return "Is the foreign key part of the primary key in "+link.child+"?";
      return "For one "+link[parts[2-part]]+", how many "+link[parts[part]]+" records can there be?";
    }
    function draw() {
      picker.value=String(active);
      label.textContent="Link "+(active+1)+" of "+links.length;
      hintSwitch.checked=adapter.hints();
      panel.dataset.hints=hintSwitch.checked?"on":"off";
      const link=linkNow();
      const canvas=make("div","link-focus-board");
      const connector=make("div","link-focus-connector");
      const targets=make("div","link-targets");
      const slots=link.slots.map((id,i)=>{
        const value=adapter.read(id);
        const name=i===1?"Line style":link[parts[i]]+" end";
        const control=button(value?"":i===1?"Line":"End",()=>{
          if(selected && (i===1 ? selected in lineStyles : selected in cardinalities)) place(i,selected);
          else choose(i);
        });
        control.classList.add("link-target", "link-target-"+parts[i]);
        control.setAttribute("aria-label",name+" · "+(value?nameOf(value):"Empty"));
        control.setAttribute("aria-pressed",String(i===current));
        if(value && value in relationshipSymbols) control.append(symbol(value,i===0));
        control.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect="copy";};
        control.ondrop=e=>{
          e.preventDefault();
          const value=e.dataTransfer.getData("text/plain");
          if(i===1 ? value in lineStyles : value in cardinalities) place(i,value);
        };
        return control;
      });
      targets.append(...slots);
      connector.append(make("span","link-verb",link.verb),targets);
      canvas.append(modelCard(link.parent),connector,modelCard(link.child));
      const choices=make("div","link-choices");
      const options=current===1?Object.keys(lineStyles):Object.keys(cardinalities);
      const pieces=options.map(value=>{
        const tile=button(nameOf(value),()=>{
          selected=selected===value?"":value;
          pieces.forEach(p=>p.setAttribute("aria-pressed",String(p.dataset.value===selected)));
          summary.textContent=selected?"Selected "+nameOf(selected)+". Tap the target to place it.":"";
        });
        tile.dataset.value=value;
        tile.draggable=true;
        tile.setAttribute("aria-pressed",String(value===selected));
        tile.prepend(symbol(value));
        tile.ondragstart=e=>e.dataTransfer.setData("text/plain",value);
        return tile;
      });
      choices.append(...pieces);
      const which=make("select","portal-picker");
      which.setAttribute("aria-label","Target");
      [link.parent+" end","Line style",link.child+" end"].forEach((name,i)=>which.add(new Option(name,String(i))));
      which.value=String(current);
      which.onchange=()=>choose(Number(which.value),"picker");
      const controls=make("div","link-check-row");
      const check=button("Check link",()=>{
        summary.replaceChildren();
        const order=[0,2,1];
        const first=order.find(i=>!link.right(link.slots[i]));
        if(first!==undefined) {
          current=first;
          selected="";
          summary.dataset.result="retry";
          summary.append(make("span",null, prompt(link,first)),button("Retry",()=>body.querySelectorAll(".link-target")[first].focus()));
          draw();
          summary.querySelector("button").focus({preventScroll:true});
          scrollToFeedback(summary);
          return;
        }
        summary.dataset.result="correct";
        summary.append(make("strong",null,"Correct. Both ends and the line style match."),
          button(active===links.length-1?"Whole diagram":"Next link",()=>active===links.length-1?swap(false):changeLink(active+1)));
        draw();
        summary.querySelector("button").focus({preventScroll:true});
        scrollToFeedback(summary);
      });
      check.classList.add("v5-primary");
      controls.append(check,summary);
      const question=make("p","link-prompt",prompt(link,current));
      body.replaceChildren(canvas,which,question,choices,controls);
    }
    function resetMessage() {
      summary.replaceChildren();
      delete summary.dataset.result;
    }
    function choose(i,source="slot") {
      current=i;
      selected="";
      resetMessage();
      draw();
      (source==="picker"?body.querySelector("select"):body.querySelectorAll(".link-target")[i]).focus({preventScroll:true});
    }
    function place(i,value) {
      adapter.write(linkNow().slots[i],value);
      current=i;
      selected="";
      resetMessage();
      draw();
      body.querySelectorAll(".link-target")[i].focus({preventScroll:true});
      summary.textContent=nameOf(value)+" placed.";
    }
  }


  function connectorFor(link, vertical) {
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox",vertical?"0 0 42 100":"0 0 160 42");
    svg.setAttribute("class","worked-connector");
    const group=document.createElementNS(svg.namespaceURI,"g");
    if(vertical)group.setAttribute("transform","translate(21 0) rotate(90)");
    else group.setAttribute("transform","translate(0 21)");
    const length=vertical?100:160;
    const path=(d,dash=false)=>{
      const p=document.createElementNS(svg.namespaceURI,"path");
      p.setAttribute("d",d);
      p.setAttribute("fill","none");
      p.setAttribute("stroke","currentColor");
      p.setAttribute("stroke-width","2.5");
      if(dash)p.setAttribute("stroke-dasharray","6 4");
      group.append(p);
    };
    path("M0 0H"+length,!link.identifying);
    link.ends.forEach((value,i)=>{
      const edge=i?length:0,d=i?-1:1;
      const x=distance=>edge+distance*d;
      if(value.endsWith("*"))path("M"+edge+" -8L"+x(13)+" 0 "+edge+" 8");
      else path("M"+x(6)+" -8V8");
      if(value.startsWith("0")){
        const circle=document.createElementNS(svg.namespaceURI,"circle");
        circle.setAttribute("cx",String(x(22)));
        circle.setAttribute("cy","0");
        circle.setAttribute("r","5");
        circle.setAttribute("fill","var(--erd-diagram-bg,white)");
        circle.setAttribute("stroke","currentColor");
        circle.setAttribute("stroke-width","2.5");
        group.append(circle);
      } else path("M"+x(16)+" -8V8");
    });
    svg.setAttribute("role","img");
    svg.setAttribute("aria-label",link.parent+" end "+nameOf(link.ends[0])+" · "+link.child+" end "+nameOf(link.ends[1])+" · "+(link.identifying?"Identifying":"Non-identifying"));
    svg.append(group);
    const wrap=make("div","worked-connector-cell");
    wrap.append(make("span","worked-verb",link.verb),svg);
    return wrap;
  }
  function workedFocus(viewport, model) {
    if(!model || model.chen?.length) return null;
    const {entities,links,branches,chain}=model;
    if(!links?.length && !branches?.length) return null;
    const panel=make("section","worked-focus");
    panel.setAttribute("aria-label","Diagram detail");
    const choices=make("select","portal-picker");
    choices.setAttribute("aria-label","Diagram view");
    const views=[
      ...(chain?[{label:"Complete ERD",links:chain}]:[]),
      ...(branches||[]).map(branch=>({label:branch.parent+" subtypes",branch})),
      ...(links||[]).map(link=>({label:link.parent+" "+link.verb+" "+link.child,links:[link]})),
      {label:"Full diagram"}
    ];
    if(views.length>2) views.forEach((entry,i)=>choices.add(new Option(entry.label,String(i))));
    const tools=make("div","worked-focus-tools");
    const canvas=make("div","worked-focus-canvas");
    const toggle=button("Full diagram",()=>{
      choices.value=showingFull?"0":String(views.length-1);
      draw();
    });
    const attributes=button("Show attributes",()=>{
      allFields=!allFields;
      draw();
    });
    const legend=make("p","worked-legend");
    const toolbar=viewport.previousElementSibling;
    toolbar.classList.add("worked-full-controls");
    let allFields=false,showingFull=false;
    function card(name, subtype=false) {
      const fields=entities[name]||[];
      return modelCard(name,allFields?fields:fields.filter(field=>field.role),subtype?"link-subtype":"");
    }
    function draw() {
      const view=views[Number(choices.value || 0)];
      showingFull=!view.links && !view.branch;
      toggle.textContent=showingFull?"Diagram detail":"Full diagram";
      canvas.hidden=legend.hidden=showingFull;
      attributes.hidden=showingFull;
      attributes.textContent=allFields?"Keys only":"Show attributes";
      viewport.hidden=toolbar.hidden=!showingFull;
      canvas.replaceChildren();
      if(view.branch) {
        const branch=view.branch;
        canvas.className="worked-focus-canvas worked-subtypes";
        const head=card(branch.parent);
        const joint=make("div","worked-joint");
        const sign=make("span","worked-degree",branch.kind);
        sign.setAttribute("aria-label",branch.kind==="d"?"Disjoint":branch.kind==="o"?"Overlapping":"Membership circle");
        joint.append(make("span","worked-discriminator",branch.discriminator),sign);
        if(branch.bars)joint.append(make("i","worked-bars "+branch.bars));
        const children=make("div","worked-branches");
        const entries=Object.entries(branch.children);
        const ns="http://www.w3.org/2000/svg";
        const fork=document.createElementNS(ns,"svg");
        fork.setAttribute("class","worked-fork");
        fork.setAttribute("viewBox","0 0 "+100*entries.length+" 16");
        fork.setAttribute("preserveAspectRatio","none");
        fork.setAttribute("aria-hidden","true");
        const forkLine=document.createElementNS(ns,"path");
        const rootX=50*entries.length;
        const stems=entries.map((_,i)=>"M"+(50+100*i)+" 4V16");
        forkLine.setAttribute("d","M"+rootX+" 0V4 M50 4H"+(100*entries.length-50)+" "+stems.join(" "));
        forkLine.setAttribute("vector-effect","non-scaling-stroke");
        fork.append(forkLine);
        for(const [name,value] of entries){
          const subtype=card(name,true);
          if(value)subtype.append(make("div","worked-branch-value",value));
          children.append(subtype);
        }
        canvas.append(head,joint,fork,children);
        legend.textContent=[
          branch.kind==="d"?"Disjoint":branch.kind==="o"?"Overlapping":"",
          branch.bars==="total"?"Total completeness":branch.bars?"Partial completeness":""
        ].filter(Boolean).join(" · ");
      } else if(view.links) {
        const mobile=compact.matches;
        canvas.className="worked-focus-canvas "+(mobile?"worked-stacked":"worked-inline")+
          (view.links.length===2?" worked-chain":"");
        canvas.append(card(view.links[0].parent));
        for(const link of view.links) canvas.append(connectorFor(link,mobile),card(link.child));
        legend.textContent=[...new Set(view.links.flatMap(link=>[
          link.parent+" "+nameOf(link.ends[0]).toLowerCase()+" · "+link.child+" "+nameOf(link.ends[1]).toLowerCase(),
          link.identifying?"Identifying (solid)":"Non-identifying (dashed)"
        ]))].join(" / ");
      }
    }
    choices.onchange=draw;
    if(views.length>2) tools.append(choices);
    else tools.append(toggle);
    tools.append(attributes);
    panel.append(tools,canvas,legend);
    toolbar.before(panel);

    draw();
    const observe=new ResizeObserver(()=>{
      if(!panel.isConnected){observe.disconnect();return;}
      if(compact.matches!==observe.mobile){observe.mobile=compact.matches;draw();}
    });
    observe.mobile=compact.matches;
    observe.observe(panel);
    return panel;
  }

  window.ICT200_V5={tabs,erdWorkspace,diagramTools,scrollToFeedback,relationshipPractice,modelCard};
})();
