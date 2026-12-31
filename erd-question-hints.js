(() => {
  "use strict";

  const labels={
    entity:"Entity",attr:"Attribute or key",subtype:"Relationship or subtype",
    rule:"Participation",bars:"Completeness"
  };
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const literal=value=>value.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const mark=(text,kind)=>'<mark class="arc-'+kind+'">'+esc(text)+'</mark>';

  function legend(completeness){
    const entries=Object.entries(labels).filter(([kind])=>kind!=="bars"||completeness);
    return '<p class="arc-legend" role="group" aria-label="Colour hint key">'+entries.map(([kind,label])=>
      '<span class="arc-'+kind+'">'+label+'</span>').join(" ")+'</p>';
  }

  function render(text,matcher,kindFor,paint){
    let output="",end=0;
    for(const match of text.matchAll(matcher)){
      const kind=kindFor(match);
      output+=esc(text.slice(end,match.index))+(kind?paint(match[0],kind):esc(match[0]));
      end=match.index+match[0].length;
    }
    return output+esc(text.slice(end));
  }

  function highlightWith(patterns,paint) {
    const matcher=new RegExp("\\b(?:"+patterns.map(([,pattern])=>"("+pattern+")").join("|")+")\\b","gi");
    return text=>render(text,matcher,match=>{
      const [kind,,onlyExact]=patterns[match.slice(1).findIndex(Boolean)];
      return !onlyExact||onlyExact.includes(match[0]) ? kind : null;
    },paint);
  }

  const clinic=[
    ["attr","unique appointment ID|unique patient ID|unique doctor ID|appointment date|appointment time|phone number|name|specialty|AppointmentID|PatientID|DoctorID|PatientName|DoctorName|AppointmentDate|AppointmentTime|Phone|FK1|FK2|PK|primary keys?|foreign keys?"],
    ["rule","before they have any appointments|exactly one|zero or many|several|no visits|minimum and maximum participation"],
    ["subtype","may book|may attend|attended by|may see|repeat visit|both links|dashed lines|non-identifying relationship lines|identifying relationship lines"],
    ["entity","patients?|doctors?|appointments?"]
  ];
  const specialization=[
    ["attr","unique member ID|phone number|name(?! the membership)|main area of interest|preferred donation method|whether each member is registered|whether the member is registered|MemberID|MemberName|Phone|InterestArea|DonationMethod|IsVolunteer|IsDonor|discriminators?|inherited keys|FK1|PK|primary keys?|foreign keys?"],
    ["bars","not registered for either role|every member must register|every member must have a role|neither role is required|partial completeness|total completeness|one bar|two bars|at least one|No/No"],
    ["rule","not allowed to register for both roles|may register for both roles|or both|both roles are allowed|cannot hold both at once|overlapping membership|disjoint membership|exactly one role|at most one|Yes/Yes"],
    ["subtype","volunteers?|donors?|subtypes?"],
    ["entity","members?|supertype"],
    ["attr","Role",["Role"]],
    ["rule","[do]",["d","o"]]
  ];
  const chen=[
    ["rule","zero or more|one or more|exactly one|binary relationship|connectivity"],
    ["subtype","may teach|may take|teaches|studies|enrolment|teaching"],
    ["entity","lecturers?|students?|courses?"]
  ];

  function native(exercise,paint=mark){
    if(exercise.connectivities)return highlightWith(chen,paint);
    if(exercise.type==="erd")return highlightWith(clinic,paint);
    if(exercise.type!=="mixed")return highlightWith(specialization,paint);
    const fields=Object.values(exercise.schema).flatMap(model=>Object.keys(model.fields));
    return highlightWith([
      ["attr",[
        ...new Set(fields),"model ID","rental account number","product serial number","IC number","start date",
        "rental period","monthly payment amount","monthly payments","payment package","salary number","bank account number",
        "bank name","water capacity","name","address","phone number","email","occupation","description","ID","PK","discriminator"
      ].map(literal).concat("FK[123]","primary keys?","foreign keys?").join("|")],
      ["bars","must be specified|required package|rules out neither|two bars|total completeness"],
      ["rule","two payment package options|one agent only|many customers|more than one|cannot use both|exactly one|zero or many|disjoint"],
      ["subtype","salary deductions?|auto-debit(?: deductions)?|SALARY_DEDUCTION|AUTO_DEBIT|managed by|rented by|can be rented|may rent|dashed links"],
      ["entity","PRODUCT_MODEL|PRODUCT_UNIT|water filter (?:product )?models?|physical units?|customers?|rentals?|agents?"]
    ],paint);
  }

  const wordForms=name=>[name,name.replaceAll("_"," ").replace(/([a-z\d])([A-Z])/g,"$1 $2").replace(/([A-Z])([A-Z][a-z])/g,"$1 $2")];
  function plural(name){
    if(/[^aeiou]y$/i.test(name))return name.slice(0,-1)+"ies";
    if(/(?:s|ch|sh|x|z)$/i.test(name))return name+"es";
    return name+"s";
  }

  const archiveHighlights=new WeakMap();
  function archive(exercise){
    if(archiveHighlights.has(exercise))return archiveHighlights.get(exercise);
    const entries=new Map();
    const add=(kind,list)=>list.forEach(word=>{if(word)entries.set(word.toLowerCase(),kind);});
    add("entity",Object.keys(exercise.entities).flatMap(name=>wordForms(name).flatMap(word=>[word,plural(word)])));
    add("attr",Object.values(exercise.entities).flat().flatMap(field=>wordForms(field.name)));
    if(exercise.id==="feb2026-orders"){
      add("entity",["T-shirt style","T-shirt styles","style","styles","order line","order lines"]);
      add("attr",["quantity","total"]);
    }
    add("attr",["primary key","primary keys","foreign key","foreign keys"]);
    const genericVerbs=["is","has","have","are","identifies records in"];
    add("subtype",exercise.links.map(link=>link.verb).filter(verb=>!genericVerbs.includes(verb)));
    add("rule",["zero or more","one or more","zero or one","exactly one","at least one","one and only one","disjoint",
      "overlapping","exclusive","multiple","several","many","optional","one-to-one","one-to-many","many-to-many"]);
    for(const [,discriminator,,,children] of exercise.hierarchy){
      add("attr",wordForms(discriminator));
      for(const [name,value] of Object.entries(children))add("subtype",[...wordForms(name),value]);
    }
    if(exercise.hierarchy.length)add("bars",["total completeness","partial completeness","two completeness bars","one completeness bar"]);
    if(exercise.chen.length)add("subtype",exercise.chen.map(([,verb])=>verb).filter(verb=>!genericVerbs.includes(verb)));
    add("subtype",["subtype","subtypes"]);
    const words=[...entries.keys()].sort((a,b)=>b.length-a.length).map(literal);
    const matcher=new RegExp("\\b(?:"+words.join("|")+")\\b","gi");
    const apply=text=>render(text,matcher,match=>entries.get(match[0].toLowerCase()),mark);
    archiveHighlights.set(exercise,apply);
    return apply;
  }

  globalThis.ICT200_ERD_QUESTION_HINTS={legend,native,archive};
})();
