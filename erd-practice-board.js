/* Native practice targets on the reviewed archive topology. SVG is used only
   for edges. The draggable entity cards and targets are shared with TurQ Water. */
(() => {
  "use strict";

  const ns="http://www.w3.org/2000/svg";
  function shape(tag,attributes){
    const node=document.createElementNS(ns,tag);
    for(const [name,value] of Object.entries(attributes))node.setAttribute(name,value);
    return node;
  }
  const numbers = text => (text.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
  function bounds(node){
    const data=numbers(node.querySelector("polygon").getAttribute("points"));
    const xs=data.filter((_,i)=>i%2===0),ys=data.filter((_,i)=>i%2===1);
    return {left:Math.min(...xs),top:Math.min(...ys),right:Math.max(...xs),bottom:Math.max(...ys)};
  }

  function network(board,exercise,{el,entity,slot,read,fieldPresent,tileLabel}){
    const original = new DOMParser().parseFromString(exercise.svg,"image/svg+xml").documentElement;
    const [, , width,height] = numbers(original.getAttribute("viewBox"));
    const [viewX,viewY] = numbers(original.getAttribute("viewBox"));
    const graph = original.querySelector("g.graph");
    const [offsetX,offsetY] = numbers(graph.getAttribute("transform").match(/translate\(([^)]+)\)/)[1]);
    const records = Object.keys(exercise.schema);
    const nodes = new Map([...graph.querySelectorAll("g.node")].map(node=>[node.querySelector("title").textContent,node]));
    const rectangles = new Map(records.map(name=>[name,bounds(nodes.get(name))]));
    const xScale = Math.max(1.85,...[...rectangles.values()].map(box=>160/(box.right-box.left)));
    const yScale = Math.max(1.95,...[...rectangles.values()].map(box=>178/(box.bottom-box.top)));
    const padding = 30;
    const size=[width*xScale+2*padding,height*yScale+2*padding];
    const px = x => (x+offsetX-viewX)*xScale+padding;
    const py = y => (y+offsetY-viewY)*yScale+padding;
    const canvas = el("div","erd-network-canvas");
    canvas.style.width=size[0]+"px";
    canvas.style.height=size[1]+"px";
    const layer=shape("svg",{viewBox:"0 0 "+size.join(" "),width:size[0],height:size[1],
      class:"erd-network-lines","aria-hidden":"true"});
    const routes=shape("g",{transform:"translate("+px(0)+" "+py(0)+") scale("+xScale+" "+yScale+")"});
    layer.append(routes);
    canvas.append(layer);
    board.append(canvas);
    board.tabIndex=0;
    board.setAttribute("aria-label","Diagram. Scroll to reach more records and relationship controls, or choose One relationship.");
    function point(node,x,y,center=true){
      node.style.left=px(x)+"px";
      node.style.top=py(y)+"px";
      node.classList.add(center?"erd-network-target":"erd-network-record");
      canvas.append(node);
    }
    for(const [name,box] of rectangles){
      const isSubtype=exercise.hierarchyForBoard.some(item=>Object.hasOwn(item.children,name));
      const card=entity(name,isSubtype?"erd-subtype":"");
      const title=el("strong","erd-network-label",exercise.schema[name].label);
      card.prepend(title);
      card.style.width=(box.right-box.left)*xScale+"px";
      card.style.height=(box.bottom-box.top)*yScale+"px";
      card.dataset.record=name;
      point(card,box.left,box.top,false);
    }
    const centerFirst=new ResizeObserver(()=>{
      if(!board.clientWidth)return;
      centerFirst.disconnect();
      if(board.clientWidth>=680)return;
      const first=[...canvas.querySelectorAll(".erd-network-record")].sort((a,b)=>
        a.offsetTop-b.offsetTop || a.offsetLeft-b.offsetLeft
      )[0];
      board.scrollTo({
        left:Math.max(0,first.offsetLeft-(board.clientWidth-first.offsetWidth)/2),
        top:Math.max(0,first.offsetTop-12)
      });
    });
    centerFirst.observe(board);

    const byEdge = new Map(exercise.linksForBoard.map(link=>[link.parent+"->"+link.child,link]));
    const connections=[];
    for(const graphic of graph.querySelectorAll("g.edge")){
      const name=graphic.querySelector("title").textContent;
      const edge=graphic.querySelector("path");
      if(!edge)continue;
      const path=shape("path",{d:edge.getAttribute("d"),"vector-effect":"non-scaling-stroke"});
      routes.append(path);
      const link=byEdge.get(name);
      if(!link)continue;
      path.dataset.from=link.parent;
      path.dataset.to=link.child;
      const length=path.getTotalLength();
      for(const i of [0,2]){
        const start=i===0?0:length, direction=i===0?1:-1;
        const towards=path.getPointAtLength(start);
        const peek=path.getPointAtLength(start+Math.min(4,length/4)*direction);
        const rate=Math.hypot((peek.x-towards.x)*xScale,(peek.y-towards.y)*yScale)/Math.min(4,length/4);
        const here=path.getPointAtLength(start+Math.min(26/rate,length*.28)*direction);
        const angle=Math.atan2(py(towards.y)-py(here.y),px(towards.x)-px(here.x))*180/Math.PI;
        const button=slot(link.slots[i],"erd-end-slot erd-network-end","End");
        button.style.setProperty("--end-rotation",angle+"deg");
        point(button,here.x,here.y);
      }
      const text=graphic.querySelector("a text") || graphic.querySelector("text");
      const mid=path.getPointAtLength(length/2);
      const label=el("div","erd-network-link");
      label.append(el("strong","erd-verb",link.verb),slot(link.slots[1],"erd-line-slot","Line"));
      point(label,text?.hasAttribute("x")?Number(text.getAttribute("x")):mid.x,
        text?.hasAttribute("y")?Number(text.getAttribute("y")):mid.y);
      connections.push({link,path});
    }

    const categories=exercise.hierarchyForBoard.map((group,i)=>{
      const layout=nodes.get("H"+i);
      const circle=layout.querySelector("circle");
      routes.append(shape("path",{d:layout.querySelector("path").getAttribute("d"),"vector-effect":"non-scaling-stroke"}));
      const row=el("div","erd-network-hierarchy");
      const text=el("span","erd-discriminator-label");
      row.append(text,slot(group.membership,"erd-category-slot","Circle"),slot(group.required,"erd-bars-slot","Bars"));
      point(row,Number(circle.getAttribute("cx")),Number(circle.getAttribute("cy"))+10);
      return {group,text};
    });
    return () => {
      for(const {link,path} of connections){
        path.dataset.line=read(link.slots[1]) || "";
        if(read(link.slots[1])){
          path.setAttribute("aria-label",link.child+"."+link.fk+" references "+link.parent);
        }
      }
      for(const {group,text} of categories){
        const visible=fieldPresent(group.parent,group.discriminator);
        text.textContent=visible?group.discriminator:"";
        for(const child of Object.keys(group.children)){
          const card=canvas.querySelector('[data-record="'+CSS.escape(child)+'"] > .erd-network-label');
          const name=tileLabel(read(child+"Name"));
          const discriminator=visible&&group.children[name];
          card.textContent=discriminator?group.discriminator+" = "+discriminator:exercise.schema[child].label;
        }
      }
    };
  }

  function chen(board,exercise,{el,slot,read,tileLabel}){
    const connections=[];
    board.classList.add("erd-chen-board");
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
        board.append(join(node(row.left,"rectangle","Entity"),notationLine(slot(row.ends[0],"erd-chen-end","End")),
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
        board.append(example);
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
        board.append(branch("Multivalued attribute",join(node(a,"rectangle","Entity"),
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
  globalThis.ICT200_ERD_PRACTICE_BOARD={network,chen};
})();
