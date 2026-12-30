(() => {
  "use strict";
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const titles=c=>c.walk.map(stage=>stage.title);
  function paper(c,open,colour=true){ if(c.adapted)return '<details class="source-paper erd-disclosure" '+(open?'open':' ')+'><summary>Practice scenario · '+esc(c.ref)+'</summary><div class="erd-disclosure-body">'+c.prompt.map(x=>'<p>'+esc(x)+'</p>').join("")+'</div></details>';
    const marks=src=>colour?(globalThis.ICT200_EVIDENCE?.[src]||[]).map(([k,x,y,w,h])=>'<i aria-hidden="true" class="arc-'+k+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></i>').join(''):'';
    const legend=colour?'<p class="arc-legend" role="group" aria-label="Colour hint key"><span class="arc-entity">Entity</span> <span class="arc-attr">Attribute or key</span> <span class="arc-subtype">Relationship or subtype</span> <span class="arc-rule">Participation</span>'+(c.hierarchy.length?' <span class="arc-bars">Completeness</span>':'')+'</p>':"";
    const equivalent=globalThis.ICT200_EXAM_TEXT?.[c.id];
    const paragraphs=equivalent?.text.trim().split(/\n+/).map(s=>'<p>'+(colour?marked(s,c):esc(s))+'</p>').join("") ?? "";
    const figure=equivalent?.figure?'<section class="arc-readable-figure"><h3>Figure in words</h3>'+equivalent.figure.trim().split(/\n+/).map(s=>'<p>'+esc(s)+'</p>').join("")+'</section>':"";
    return '<details class="source-paper archive-paper erd-disclosure" '+(open?'open':'')+'><summary>Read the original exercise</summary><div class="erd-disclosure-body"><p class="arc-source-ref">'+esc(c.term)+' · '+esc(c.ref)+' · '+(c.pages.length>1?'pp. ':'p. ')+c.pages.map(p=>p[0]).join('–')+'</p>'+
      legend+paragraphs+figure+'<details class="arc-scans" '+(equivalent?'':'open')+'><summary>Printed pages</summary>'+
      c.images.map((src,i)=>'<a class="source-scan" href="'+src+'" target="_blank" rel="noopener"><img loading="lazy" src="'+src+'" alt="'+esc(c.title)+' · open printed question, page '+c.pages[i][0]+' in a new tab">'+marks(src)+'</a>').join("")+'</details></div></details>';
  }
  const list=items=>'<ul class="teaching-points">'+items.map(x=>'<li>'+x+'</li>').join("")+'</ul>';
  function marked(s,c){
    const names=Object.keys(c.entities),fields=Object.values(c.entities).flat().map(f=>f.name);
    const words=new Map([...fields.map(f=>[f.toLowerCase(),"attr"]),...names.map(n=>[n.toLowerCase(),"entity"]),...names.map(n=>[n.toLowerCase().replaceAll("_"," "),"entity"]),...["disjoint","overlapping","exclusive","exactly one","at least one","multiple","many","optional"].map(w=>[w,"rule"]),...["total","partial","two bars","one bar"].map(w=>[w,"bars"]),["subtype","subtype"]]);
    for(const [, , , ,kids] of c.hierarchy)for(const [name,value] of Object.entries(kids)){words.set(name.toLowerCase(),"subtype");words.set(value.toLowerCase(),"subtype");}
    const patterns=[...words.keys()].sort((a,b)=>b.length-a.length).map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
    if(!patterns.length)return esc(s);
    const rx=new RegExp("\\b("+patterns.join("|")+")\\b","gi");
    let html="",at=0;for(const m of s.matchAll(rx)){html+=esc(s.slice(at,m.index))+'<mark class="arc-'+words.get(m[0].toLowerCase())+'">'+esc(m[0])+'</mark>';at=m.index+m[0].length;}return html+esc(s.slice(at));
  }
  let fixedLayout=false;
  try{fixedLayout=window.ICT200_STORE.getItem("ict200.erd.fixedLayout")==="on";}catch{}
  const svgCache=new Map();
  function growingDiagram(c,index){
    const cacheKey=c.id+"/"+index;
    if(svgCache.has(cacheKey))return svgCache.get(cacheKey);
    const parse=s=>new DOMParser().parseFromString(s,"image/svg+xml");
    const drawing=parse(c.svg);
    const seen=new Set(), active=new Set();
    for(const stage of c.walk.slice(0,index+1)){
      if(!stage.svg)continue;
      const layer=parse(stage.svg);
      for(const group of layer.querySelectorAll("g.node,g.edge"))seen.add(group.querySelector("title")?.textContent);
      for(const anchor of layer.querySelectorAll("a"))active.add(anchor.getAttribute("xlink:href"));
    }
    for(const group of drawing.querySelectorAll("g.node,g.edge")){
      if(!seen.has(group.querySelector("title")?.textContent))group.remove();
    }
    for(const anchor of drawing.querySelectorAll("a")){
      if(!active.has(anchor.getAttribute("xlink:href")))anchor.remove();
    }
    const result=new XMLSerializer().serializeToString(drawing.documentElement);
    svgCache.set(cacheKey,result);
    return result;
  }
  function bindStepView(root,refresh){
    const toggle=root.querySelector(".arc-fixed-layout");
    if(toggle)toggle.onchange=()=>{
      fixedLayout=toggle.checked;
      try{window.ICT200_STORE.setItem("ict200.erd.fixedLayout",fixedLayout?"on":"off");}catch{}
      refresh();
      root.querySelector(".arc-fixed-layout")?.focus({preventScroll:true});
    };
  }
  function step(c,index){
    const stage = c.walk[index];
    const hasLayout=stage.svg && !c.chen.length;
    const showDiagram=Boolean(stage.svg) || index===c.walk.length-1;
    const layoutControl=hasLayout?'<label class="arc-layout-option"><input type="checkbox" class="arc-fixed-layout" '+(fixedLayout?'checked':'')+'> Keep entities in the same positions</label>':'';
    const drawing = (hasLayout && fixedLayout?growingDiagram(c,index):stage.svg || c.svg).replace(/<a\b[^>]*>/g,"<g>").replaceAll("</a>","</g>").replaceAll(">—</text>","></text>");
    const final = index === c.walk.length-1;
    const clue = stage.clue ? " · "+marked(stage.clue,c) : "";
    const reports = final && c.reports.length ? "<h4>Two information outputs</h4>"+list(c.reports.map(s=>marked(s,c))) : "";
    const evidence = stage.evidence ? "<details><summary>Find these words in the question</summary>"+list(stage.evidence.map(s=>marked(s,c)))+"</details>" : "";
    return '<article class="step"><small>Step '+(index+1)+' of '+c.walk.length+'</small><h3 tabindex="-1">'+esc(stage.title)+'</h3>'+
      '<blockquote class="clue"><span class="label">'+esc(stage.label)+'</span>'+clue+'</blockquote>'+
      '<p><strong>'+esc(stage.ask)+'</strong></p>'+list(stage.points.map(s=>marked(s,c)))+
      layoutControl+(showDiagram?'<div class="arc-figure" tabindex="0" aria-label="'+esc(c.title+" · "+stage.title)+'">'+drawing+'</div>':'')+evidence+reports+'</article>';
  }
  globalThis.ICT200_ARCHIVE={paper,step,titles,bindStepView};
})();
