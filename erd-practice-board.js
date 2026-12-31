/* Native practice targets on an aligned layout. Shapes never contain the answers. */
(() => {
  "use strict";

  const ns="http://www.w3.org/2000/svg";
  function shape(tag,attributes){
    const node=document.createElementNS(ns,tag);
    for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value);
    return node;
  }


  function diagramZoom(board,canvas,controls,el,{fluid=false,firstTarget}={}){
    board.classList.add("erd-zoom-viewport");
    board.tabIndex=0;
    let scale=1, fitted=false, width=0, initialized=false;
    let overflow=()=>{};
    const toolbar=el("div","erd-diagram-zoom");
    toolbar.setAttribute("role","group");
    toolbar.setAttribute("aria-label","Diagram zoom");
    const status=el("span","erd-zoom-level","100%");
    status.setAttribute("role","status");
    const buttons=[
      ["Zoom out","−",()=>{if(scale>.5)change(Math.max(.5,scale/1.25));}],
      ["Fit diagram","Fit",fit],
      ["Zoom in","+",()=>change(Math.min(2,Math.max(.5,scale*1.25)))]
    ].map(([label,text,action])=>{
      const button=el("button","button secondary",text);
      button.type="button";
      button.setAttribute("aria-label",label);
      button.title=label;
      button.addEventListener("click",action);
      return button;
    });
    toolbar.append(buttons[0],buttons[1],buttons[2],status);
    controls.append(toolbar);

    function render(){
      canvas.style.zoom=scale;
      status.textContent=Math.round(scale*100)+"%";
      buttons[0].setAttribute("aria-disabled",String(scale<=.5));
      buttons[2].setAttribute("aria-disabled",String(scale>=2));
      overflow();
    }

    function change(next){
      if (next===scale) return;
      const viewport=board.getBoundingClientRect();
      const before=canvas.getBoundingClientRect();
      const x=(viewport.left+board.clientLeft+board.clientWidth/2-before.left)/scale;
      const y=(viewport.top+board.clientTop+board.clientHeight/2-before.top)/scale;
      fitted=false;
      scale=next;
      render();
      const after=canvas.getBoundingClientRect();
      board.scrollBy({
        left:after.left+x*scale-viewport.left-board.clientLeft-board.clientWidth/2,
        top:after.top+y*scale-viewport.top-board.clientTop-board.clientHeight/2,
        behavior:"instant"
      });
    }

    function fit(){
      const height=parseFloat(getComputedStyle(board).maxHeight);
      fitted=true;
      scale=Math.min(1,width/canvas.scrollWidth,(height-board.clientTop*2)/canvas.scrollHeight);
      if(!Number.isFinite(scale) || scale<=0) scale=1;
      render();
      // Zoom can change wrapping and rounding. Recheck the real scroll bounds.
      const ratio=Math.min(board.clientWidth/board.scrollWidth,board.clientHeight/board.scrollHeight);
      if (ratio>0 && ratio<1) {
        scale*=ratio*.99;
        render();
      }
      board.scrollTo({left:0,top:0,behavior:"instant"});
    }

    const observer=new ResizeObserver(()=>{
      if(!board.isConnected){observer.disconnect();return;}
      if(!board.clientWidth)return;
      const next=board.offsetWidth-board.clientLeft*2;
      if(next!==width){
        width=next;
        if (fluid) canvas.style.width=width+"px";
        if (fitted) fit();
      }
      if (!initialized && firstTarget && board.clientWidth<canvas.offsetWidth){
        const item=firstTarget.getBoundingClientRect(), region=board.getBoundingClientRect();
        board.scrollLeft+=item.left+item.width/2-region.left-board.clientWidth/2;
      }
      initialized=true;
      overflow();
    });
    observer.observe(board);
    return onOverflow=>{overflow=onOverflow;overflow();};
  }

  function network(board,exercise,{el,entity,slot,read,fieldPresent,tileLabel,controls}){
    const {cardSize,cases}=globalThis.ICT200_ERD_PRACTICE_LAYOUTS;
    const {size,cards,links,hierarchies}=cases[exercise.id];
    const canvas=el("div","erd-network-canvas");
    canvas.style.width=size[0]+"px";
    canvas.style.height=size[1]+"px";
    const layer=shape("svg",{viewBox:"0 0 "+size.join(" "),width:size[0],height:size[1],
      class:"erd-network-lines","aria-hidden":"true"});
    canvas.append(layer);
    board.append(canvas);
    board.tabIndex=0;
    board.setAttribute("aria-label","Diagram. Scroll or use Jump to to reach cards and relationship controls.");

    function point(node,x,y,className){
      node.style.left=x+"px";
      node.style.top=y+"px";
      node.classList.add(className);
      canvas.append(node);
    }

    function path(points,attrs={}){
      const line=shape("path",{d:"M"+points.map(p=>p.join(",")).join("L"),...attrs});
      layer.append(line);
      return line;
    }

    const targets=new Map();
    const recordCards=new Map();
    const navigator=el("label","erd-network-navigator","Jump to");
    navigator.hidden=true;
    const select=el("select","portal-picker");
    select.setAttribute("aria-label","Jump to diagram item");
    select.add(new Option("Choose a card or link",""));
    navigator.append(select);
    controls.append(navigator);

    function option(value,label,target){
      select.add(new Option(label,value));
      targets.set(value,target);
    }

    function show(target){
      const viewport=board.getBoundingClientRect();
      const place=target.getBoundingClientRect();
      board.scrollTo({
        left:board.scrollLeft+place.left-viewport.left-(board.clientWidth-place.width)/2,
        top:board.scrollTop+place.top-viewport.top-(board.clientHeight-place.height)/2,
        behavior:"instant"
      });
    }

    select.addEventListener("change",()=>{
      const target=targets.get(select.value);
      if(!target)return;
      show(target);
      const button=target.matches("button") ? target : target.querySelector("button");
      button?.focus({preventScroll:true});
      select.value="";
    });

    for(const [name,[x,y]] of Object.entries(cards)){
      const isSubtype=exercise.hierarchyForBoard.some(item=>Object.hasOwn(item.children,name));
      const card=entity(name,isSubtype?"erd-subtype":"");
      const title=el("strong","erd-network-label",exercise.schema[name].label);
      card.prepend(title);
      card.style.width=cardSize[0]+"px";
      card.style.height=cardSize[1]+"px";
      card.dataset.record=name;
      point(card,x,y,"erd-network-record");
      option(name,exercise.schema[name].label,card);
      recordCards.set(name,{card,title});
    }

    const connections=exercise.linksForBoard.map((link,i)=>{
      const [points,[x,y,anchorX,anchorY,lx,ly],width]=links[i];
      const line=path(points,{"data-from":link.parent,"data-to":link.child});
      if(x!==anchorX||y!==anchorY){
        path([[anchorX,anchorY],[lx,ly]],{class:"erd-network-label-stem"});
      }

      for(const [index,a,b] of [[0,points[0],points[1]],[2,points.at(-1),points.at(-2)]]){
        const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);
        const button=slot(link.slots[index],"erd-end-slot erd-network-end","End");
        const angle=Math.atan2(-dy,-dx)*180/Math.PI;
        button.style.setProperty("--end-rotation",angle+"deg");
        point(button,a[0]+23*dx,a[1]+23*dy,"erd-network-target");
      }

      const label=el("div","erd-network-link");
      label.style.width=width+"px";
      label.append(el("strong","erd-verb",link.verb),slot(link.slots[1],"erd-line-slot","Line"));
      point(label,x,y,"erd-network-target");
      option(link.slots[1],exercise.schema[link.parent].label+" · "+link.verb+" · "+exercise.schema[link.child].label,label);
      return {link,line};
    });

    const categories=exercise.hierarchyForBoard.map((group,i)=>{
      const [x,y,stems]=hierarchies[i];
      stems.forEach(points=>path(points));
      const row=el("div","erd-network-hierarchy");
      const text=el("span","erd-discriminator-label");
      row.append(text,slot(group.membership,"erd-category-slot","Circle"),slot(group.required,"erd-bars-slot","Bars"));
      point(row,x,y,"erd-network-target");
      option(group.membership,exercise.schema[group.parent].label+" · specialization",row);
      return {group,text};
    });

    const first=recordCards.values().next().value.card;
    const observeOverflow=diagramZoom(board,canvas,controls,el,{firstTarget:first});
    observeOverflow(()=>{
      navigator.hidden=board.scrollWidth<=board.clientWidth+1 && board.scrollHeight<=board.clientHeight+1;
    });

    return () => {
      for(const {link,line} of connections)line.dataset.line=read(link.slots[1]) || "";
      for(const {group,text} of categories){
        const visible=fieldPresent(group.parent,group.discriminator);
        text.textContent=visible?group.discriminator:"";
        for(const child of Object.keys(group.children)){
          const name=tileLabel(read(child+"Name"));
          const discriminator=visible&&group.children[name];
          recordCards.get(child).title.textContent=discriminator?
            group.discriminator+" = "+discriminator:exercise.schema[child].label;
        }
      }
    };
  }

  function chen(board,exercise,{el,slot,read,tileLabel,controls}){
    const connections=[];
    const canvas=el("div","erd-chen-board");
    board.append(canvas);
    board.setAttribute("aria-label","Diagram. Scroll to reach all Chen notation targets.");
    diagramZoom(board,canvas,controls,el,{fluid:true});
    function node(id,kind,label){
      return slot(id,"erd-chen-node erd-chen-"+kind,label);
    }
    function join(...children){
      const row=el("div","erd-chen-row");
      row.append(...children);
      return row;
    }
    function notationLine(mark){
      const line=el("div","erd-chen-wire");
      if(mark)line.append(mark);
      return line;
    }
    for(const row of exercise.chenRows){
      if(exercise.board==="chen"){
        canvas.append(join(node(row.left,"rectangle","Entity"),notationLine(slot(row.ends[0],"erd-chen-end","End")),
          node(row.verb,"diamond","Relationship"),notationLine(slot(row.ends[1],"erd-chen-end","End")),
          node(row.right,"rectangle","Entity")));
      } else if(exercise.board==="chen-connectivity"){
        const left=el("span","erd-chen-node erd-chen-rectangle",row.left);
        const right=el("span","erd-chen-node erd-chen-rectangle",row.right);
        const le=el("span","erd-chen-mark"),ri=el("span","erd-chen-mark");
        const diamond=el("span","erd-chen-node erd-chen-diamond",row.verb);
        const example=el("section","erd-chen-example");
        example.append(el("p",null,row.rule),join(left,notationLine(le),diamond,notationLine(ri),right),
          slot(row.pair,"erd-chen-pair","Place connectivity"));
        canvas.append(example);
        connections.push({row,le,ri});
      } else {
        const [a,b,c,d]=row.entities,[phone,work,home,phoneChild,idParent,idChild]=row.ovals;
        const branch=(label,diagram)=>{
          const section=el("section","erd-chen-example");
          section.append(el("h3",null,label),diagram);
          return section;
        };
        function withAttributes(record,attributes){
          const stem=el("div","erd-chen-attributes");
          const fields=join(...attributes.map(id=>node(id,"oval","Attribute")));
          fields.classList.add("erd-chen-oval-row");
          if(attributes.length>1)fields.classList.add("erd-chen-oval-pair");
          stem.append(node(record,"rectangle","Entity"),el("div","erd-chen-attribute-stem"),fields);
          return stem;
        }
        const fixed=withAttributes(b,[work,home]);
        const separate=join(withAttributes(c,[idParent]),notationLine(el("span","erd-chen-mark","1")),
          node(row.verb,"diamond","Relationship"),notationLine(el("span","erd-chen-mark","N")),
          withAttributes(d,[idChild,phoneChild]));
        canvas.append(branch("Multivalued attribute",join(node(a,"rectangle","Entity"),
          notationLine(),node(phone,"double-oval","Attribute"))),
          branch("Fixed phone roles",fixed),branch("Separate phone records",separate));
      }
    }
    return () => {
      for(const {row,le,ri} of connections){
        const [l,r]=(tileLabel(read(row.pair))||"").split(":");
        le.textContent=l||"";
        ri.textContent=r||"";
      }
    };
  }
  function classroom(board,controls,el,canvas){
    if (!canvas) {
      const layout=board.classList.contains("erd-board-relations") ? "erd-board-relations" : "erd-board-hierarchy";
      canvas=el("div","erd-classroom-canvas "+layout);
      canvas.append(...board.childNodes);
      board.append(canvas);
      diagramZoom(board,canvas,controls,el,{fluid:true});
    } else {
      diagramZoom(board,canvas,controls,el);
    }
  }
  globalThis.ICT200_ERD_PRACTICE_BOARD={network,chen,classroom};
})();
