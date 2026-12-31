(() => {
  "use strict";

  const groups = {
    entity: "Entities",
    attribute: "Attributes",
    key: "Key roles",
    end: "Crow’s Foot ends",
    line: "Relationship lines",
    category: "Subtype membership",
    bars: "Completeness",
    verb: "Relationships",
    chenEnd: "Chen ends",
    chenPair: "Chen connectivity",
    oval: "Chen attributes"
  };
  const hintPreference = "ict200.erd.colourHints";
  let colourHints = true;
  try { colourHints = window.ICT200_STORE.getItem(hintPreference) === "on"; } catch {}
  const subtypeTiles = new Set(["volunteer","donor","SALARY_DEDUCTION","AUTO_DEBIT"]);
  function inkFor(id,tile) {
    if (tile.ink) return tile.ink;
    if (subtypeTiles.has(id)) return "subtype";
    if (id === "PK" || id === "FK") return id;
    return tile.kind;
  }

  const tiles = {
    patient: {kind: "entity", label: "PATIENT"},
    doctor: {kind: "entity", label: "DOCTOR"},
    appointment: {kind: "entity", label: "APPOINTMENT"},
    one: {kind: "end", label: "Exactly one", mark: "one"},
    zeroOne: {kind: "end", label: "Zero or one", mark: "zeroOne"},
    zeroMany: {kind: "end", label: "Zero or many", mark: "zeroMany"},
    oneMany: {kind: "end", label: "One or many", mark: "oneMany"},
    solid: {kind: "line", label: "Identifying", mark: "solid"},
    dashed: {kind: "line", label: "Non-identifying", mark: "dashed"},
    member: {kind: "entity", label: "MEMBER"},
    volunteer: {kind: "entity", label: "VOLUNTEER"},
    donor: {kind: "entity", label: "DONOR"},
    d: {kind: "category", label: "Disjoint", mark: "d"},
    o: {kind: "category", label: "Overlapping", mark: "o"},
    partial: {kind: "bars", label: "Partial completeness", mark: "partial"},
    total: {kind: "bars", label: "Total completeness", mark: "total"}
  };

  const clinicAttributes = ["AppointmentDate","AppointmentID","AppointmentTime",
    "DoctorID","DoctorName","PatientID","PatientName","Phone","Specialty"];
  const membershipAttributes = ["DonationMethod","InterestArea","IsDonor","IsVolunteer","MemberID","MemberName","Phone","Role"];
  const keyRoles = ["PK","FK"];
  for (const id of [...clinicAttributes,...membershipAttributes]) tiles[id] = {kind:"attribute",label:id};
  for (const id of keyRoles) tiles[id] = {kind:"key",label:id};

  const memberScenario = "A community organisation records all its members. Each member has a unique member ID, a name and a phone number. Members may register as volunteers, donors, or both. A member who has not registered for either role remains in the organisation's records. For each volunteer, the organisation records one main area of interest. For each donor, it records one preferred donation method. The database must also record whether each member is registered as a volunteer and whether the member is registered as a donor.";
  const memberTask = "Draw an Extended Entity Relationship Diagram (EERD). Show the supertype, subtypes, attributes, underlined primary keys, numbered foreign keys and subtype discriminators. Use the appropriate membership and completeness symbols.";
  const memberExplain = "Name the membership and completeness constraints. Support each decision with words from the scenario.";
  const policyTask = "Use the organisation and member details in Exercise 2. Treat (a) and (b) as separate alternatives to the original policy. For each part, redraw the specialization section of the EERD, show the subtype discriminator or discriminators, name both constraints, and explain the change.";
  const policyA = "The organisation changes its registration policy. Every member must register as either a volunteer or a donor. A member is not allowed to register for both roles.";
  const policyB = "In a separate policy proposal, every member must register as a volunteer or a donor, and a member may register for both roles.";
  const slot = (id, kind, label, hint) => ({id, kind, label, hint});
  const clinicSlots = [
    slot("leftName", "entity", "Entity that books", "Who books an appointment?"),
    slot("centreName", "entity", "Entity between the two links", "Which record has its own ID and connects the person who books with the person who attends?"),
    slot("rightName", "entity", "Entity that attends", "Who attends the appointment as the care provider?"),
    slot("booksParent", "end", "‘Books’ end at the entity that books", "For one appointment, how many patients are required?"),
    slot("booksChild", "end", "‘Books’ end at the middle entity", "For one patient, can there be no appointments? Can there be several?"),
    slot("attendsChild", "end", "‘Attends’ end at the middle entity", "For one doctor, can there be no appointments? Can there be several?"),
    slot("attendsParent", "end", "‘Attends’ end at the entity that attends", "For one appointment, how many doctors are required?"),
    slot("booksLine", "line", "‘Books’ line", "Is PatientID part of the appointment’s primary key, or only a foreign key?"),
    slot("attendsLine", "line", "‘Attends’ line", "Is DoctorID part of the appointment’s primary key, or only a foreign key?")
  ];
  const clinicSchema = {
    left:{label:"Entity that books", fields:{PatientID:"pk",PatientName:"regular",Phone:"regular"}},
    centre:{label:"Middle entity", fields:{AppointmentID:"pk",PatientID:"fk",DoctorID:"fk",AppointmentDate:"regular",AppointmentTime:"regular"}},
    right:{label:"Entity that attends", fields:{DoctorID:"pk",DoctorName:"regular",Specialty:"regular"}}
  };
  const memberSlots = [
    slot("centreName", "entity", "Supertype name", "Which entity includes everyone, regardless of their role?"),
    slot("leftName", "entity", "Left subtype name", "Choose one of the two roles for this branch."),
    slot("rightName", "entity", "Right subtype name", "Choose the other role for this branch."),
    slot("category", "category", "Category circle", "Can a member belong to both subtypes under this policy?"),
    slot("bars", "bars", "Completeness bars", "Can a member stay on record with neither role under this policy?")
  ];
  function specialization(id, title, policyPart, category, bars, discriminatorFields, explanation) {
    const answer = {centreName: "member", category, bars};
    const fields = {
      member:{MemberID:"pk",MemberName:"regular",Phone:"regular",...Object.fromEntries(discriminatorFields.map(name=>[name,"regular"]))},
      volunteer:{MemberID:"pkfk",InterestArea:"regular"},
      donor:{MemberID:"pkfk",DonationMethod:"regular"}
    };
    return {
      id, title, type: "eerd", scenario:[memberScenario], slots:memberSlots, fields,
      questions:policyPart ? [policyTask,`(${policyPart}) ${policyPart==="a" ? policyA : policyB}`] : [memberTask,memberExplain],
      palette:["donor","member","volunteer",...membershipAttributes,...keyRoles,"d","o","total","partial"],
      answers: [
        {...answer, leftName:"volunteer", rightName:"donor"},
        {...answer, leftName:"donor", rightName:"volunteer"}
      ],
      explanation
    };
  }
  const exercises = [
    {
      id:"clinic", type:"erd", title:"Clinic appointments", slots:clinicSlots, schema:clinicSchema,
      scenario:["A clinic keeps records of its patients, doctors and appointments. Each patient has a unique patient ID, a name and a phone number. Each doctor has a unique doctor ID, a name and a specialty. Patients and doctors may be registered before they have any appointments. A patient may book several appointments, and a doctor may attend several appointments. Each appointment is for exactly one patient and is attended by exactly one doctor. Each appointment has a unique appointment ID, an appointment date and an appointment time. The same patient may see the same doctor again on a different date or at a different time."],
      questions:["Draw an Entity Relationship Diagram (ERD) using Crow's Foot notation. Show all entities and attributes. Underline primary keys, label foreign keys as FK1, FK2 and so on within each entity, and show minimum and maximum participation. Use the appropriate identifying or non-identifying relationship lines."],
      palette:["doctor","appointment","patient",...clinicAttributes,...keyRoles,"zeroOne","oneMany","one","zeroMany","solid","dashed"],
      answers:[{
        leftName:"patient", centreName:"appointment", rightName:"doctor", booksParent:"one", booksChild:"zeroMany",
        attendsChild:"zeroMany", attendsParent:"one", booksLine:"dashed", attendsLine:"dashed"
      }],
      explanation:"Each appointment refers to exactly one patient and one doctor. Each parent may have zero or many appointments. Both links are dashed because PatientID and DoctorID are foreign keys outside the AppointmentID primary key."
    },
    specialization("roles", "Organisation membership", null,
      "o", "partial", ["IsVolunteer","IsDonor"], "The o circle permits both roles. One horizontal bar permits a member with neither role. IsVolunteer and IsDonor record the two independent choices."),
    specialization("one-role", "Policy A", "a",
      "d", "total", ["Role"], "The d circle rules out both roles and two horizontal bars rule out neither. The required Role field holds VOLUNTEER or DONOR."),
    specialization("at-least-one", "Policy B", "b",
      "o", "total", ["IsVolunteer","IsDonor"], "The o circle permits both roles and two horizontal bars require at least one. At least one of IsVolunteer and IsDonor must be Yes.")
  ];

  const exam = window.ICT200_TURQ;
  const names = Object.keys(exam.schema);
  const examFields = [...new Set(Object.values(exam.schema).flatMap(model => Object.keys(model.fields)))].sort();
  for (const name of names) tiles[name] = {kind:"entity",label:name};
  for (const name of examFields) tiles[name] = {kind:"attribute",label:name};
  const examAnswer = {category:"d",bars:"total"};
  const examSlots = names.map(name => {
    examAnswer[name+"Name"] = name;
    return slot(name+"Name","entity",exam.schema[name].label,"Which record holds these facts?");
  });
  exam.links.forEach(([parent,child,verb,field],i) => {
    const prefix = "link"+i;
    const label = exam.schema[parent].label+" "+verb+" ("+exam.schema[child].label+")";
    for (const [suffix,kind,value,hint] of [
      ["Parent","end","one","Count the parents for one child in this model."],
      ["Child","end","zeroMany","Allow registration before a related record exists. Can there be several later?"],
      ["Line","line","dashed","Does "+field+" form part of the child's primary key?"]
    ]) {
      examSlots.push(slot(prefix+suffix,kind,label+" · "+suffix,hint));
      examAnswer[prefix+suffix] = value;
    }
  });
  examSlots.push(slot("category","category","Package membership","Can the same account use both options?"),
    slot("bars","bars","Package completeness","May an account omit its package?"));
  exercises.push({...exam, slots:examSlots, answers:[examAnswer],
    palette:[...names.slice().sort(),...examFields,...keyRoles,"one","zeroMany","zeroOne","oneMany","solid","dashed","d","o","partial","total"],
    explanation:"All seven records, four ordinary relationships and the package hierarchy match the proposed model. For part (b), compare your two information outputs with the final walkthrough step."});
  const attempts = new Map();
  const attributes = new Map();
  const positions = ["left","centre","right"];
  const branchLabels = {left:"Left subtype", centre:"Supertype", right:"Right subtype"};
  const questions = [
    {section:"Classroom practice",source:"Exercise 1",title:"Clinic appointments",topics:"Entities, keys and Crow’s Foot cardinality",parts:["clinic"]},
    {section:"Classroom practice",source:"Exercise 2",title:"Organisation membership",topics:"Overlapping subtypes and partial completeness",parts:["roles"]},
    {section:"Classroom practice",source:"Exercise 3",title:"Changes to membership policy",topics:"Parts (a) and (b) · Compare two sets of subtype rules",parts:["one-role","at-least-one"]},
    {section:"February 2026 examination",source:"February 2026 · Part C, Question 1",title:"TurQ Water",topics:"Rental records, payment subtypes and information outputs",parts:[exam.id]}
  ];

  for (const c of globalThis.ICT200_EXAMS) {
    exercises.push(c);
    questions.push({section:c.term+" examination",source:c.ref,title:c.title,topics:c.chen.length?"Chen notation":c.hierarchy.length?"Crow’s Foot and specialization":"Crow’s Foot and keys",parts:[c.id]});
  }
  const febChenQuestion={section:"February 2026 examination",source:"February 2026 · Part B, Question 2(a)",
    title:"Teaching and enrolment",topics:"Chen notation and connectivity",parts:["feb2026-chen"]};
  const practiceQuestions=[...questions.slice(0,3),febChenQuestion,...questions.slice(3)];

  function evaluate(exercise, placed, byEntity) {
    const candidate = answer => {
      const schema = exercise.schema || Object.fromEntries(positions.map(position => [
        position,{label:branchLabels[position],fields:exercise.fields[answer[position+"Name"]]}
      ]));
      const fields = evaluateAttributes(schema,byEntity);
      // An explicitly chosen branch name takes precedence over its current attributes.
      const score = exercise.slots.filter(({id}) => placed[id] === answer[id]).length * (fields.totalAttributes + 1) + fields.correctAttributes;
      return {answer,fields,score};
    };
    const candidates = exercise.answers.map(candidate);
    const best = candidates.reduce((a,b) => b.score>a.score ? b : a);
    const slots = exercise.slots.map(spec => ({
      ...spec, state: placed[spec.id] === best.answer[spec.id] ? "correct" : placed[spec.id] ? "revise" : "missing"
    }));
    return {slots,fields:best.fields};
  }

  function evaluateAttributes(schema, byEntity) {
    const errors = [];
    const marks = new Map();
    let correctAttributes = 0, totalAttributes = 0, correctKeys = 0, totalKeys = 0;
    for (const [position, model] of Object.entries(schema)) {
      const actual = byEntity[position];
      const expected = Object.entries(model.fields);
      totalAttributes += expected.length;
      totalKeys += expected.reduce((sum,[,role])=>sum+(role==="pkfk" ? 2 : role==="regular" ? 0 : 1),0);
      const missing = expected.filter(([name]) => !actual.has(name)).map(([name]) => name);
      if (missing.length) errors.push({position, label:model.label + " · missing attributes", hint:"Add " + missing.join(", ") + "."});
      actual.forEach((roles, name) => {
        const expectedRole = model.fields[name];
        const id = position + ":" + name;
        if (!expectedRole) {
          marks.set(id,"revise");
          errors.push({position,name,label:model.label + " · " + name, hint:"This attribute belongs in a different entity. Check whose fact it describes."});
          return;
        }
        correctAttributes++;
        const expectsPK = expectedRole === "pk" || expectedRole === "pkfk";
        const expectsFK = expectedRole === "fk" || expectedRole === "pkfk";
        const correct = roles.includes("PK") === expectsPK && roles.includes("FK") === expectsFK;
        marks.set(id,correct?"correct":"revise");
        correctKeys += Number(expectsPK && roles.includes("PK")) + Number(expectsFK && roles.includes("FK"));
        if (!correct) {
          const clue = expectedRole === "regular" ? "This is a descriptive attribute. Remove the key label." :
            expectedRole === "pk" ? "This identifier uniquely identifies a row in this entity. Mark it as the PK." :
              expectedRole === "fk" ? "This ID references a parent entity. Mark it as an FK." :
                "This field helps identify the row and also references a parent entity. Mark it as both PK and FK.";
          errors.push({position,name,key:true,label:model.label + " · " + name + " key role",hint:clue});
        }
      });
    }
    return {errors,marks,correctAttributes,totalAttributes,correctKeys,totalKeys};
  }

  function savedStep(id) {
    const step = Number(window.ICT200_STORE.getItem("ict200-erd-step-"+id));
    return Number.isInteger(step) && step > 0 ? step : 1;
  }

  function focusTarget(target) {
    if (!target) return;
    target.focus({preventScroll:true});
    const viewport = target.closest(".arc-figure,.erd-board");
    if (viewport) {
      const bounds = viewport.getBoundingClientRect();
      const slot = target.getBoundingClientRect();
      if (slot.left < bounds.left || slot.right > bounds.right) {
        viewport.scrollLeft += (slot.left + slot.right - bounds.left - bounds.right) / 2;
      }
      if (slot.top < bounds.top || slot.bottom > bounds.bottom) {
        viewport.scrollTop += (slot.top + slot.bottom - bounds.top - bounds.bottom) / 2;
      }
    }
    target.scrollIntoView({block:"center",inline:"nearest"});
  }

  function navigationBar(question, active, steps, currentStep) {
    const walkthrough=Boolean(steps);
    const prefix=walkthrough ? "#" : "#erd/";
    const bar=document.createElement("nav");
    bar.className="erd-topbar";
    bar.setAttribute("aria-label","Exercise navigation");
    const panels=[];
    function closeMenus() {
      for(const {trigger,panel} of panels) {
        trigger.setAttribute("aria-expanded","false");
        panel.hidden=true;
      }
    }
    function disclosure(label,id) {
      const trigger=document.createElement("button");
      trigger.type="button";
      trigger.textContent=label;
      trigger.setAttribute("aria-controls",id);
      trigger.setAttribute("aria-expanded","false");
      const panel=document.createElement("div");
      panel.id=id;
      panel.className="erd-menu-panel";
      panel.hidden=true;
      panels.push({trigger,panel});
      trigger.onclick=()=>{
        const opening=panel.hidden;
        closeMenus();
        panel.hidden=!opening;
        trigger.setAttribute("aria-expanded",String(opening));
      };
      panel.addEventListener("click",event=>{
        const anchor=event.target.closest("a");
        if (!anchor || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        closeMenus();
        if(anchor.href===location.href) {
          trigger.focus({preventScroll:true});
          if(id==="erd-step-list") focusStep();
        }
      });
      bar.append(trigger,panel);
      return panel;
    }
    function item(panel,text,href,current,target) {
      const anchor=document.createElement("a");
      anchor.textContent=text;
      anchor.href=href;
      if(current) anchor.setAttribute("aria-current",current);
      if(target) anchor.target=target;
      panel.append(anchor);
    }
    const menu=disclosure("Questions","erd-question-list");
    const embedded=walkthrough && document.body.classList.contains("portal-embedded");
    item(menu,"Question library",embedded?"index.html#erd":walkthrough?"erd-walkthrough.html":"#erd",null,embedded?"_parent":null);
    const available=walkthrough?questions:practiceQuestions;
    for(const section of new Set(available.map(q=>q.section))) {
      const heading=document.createElement("strong");
      heading.textContent=section;
      menu.append(heading);
      for(const q of available.filter(entry=>entry.section===section)) {
        const part=q===question?active:q.parts[0];
        const suffix=walkthrough?"/"+(q===question?currentStep+1:savedStep(part)):"";
        item(menu,(q.section.endsWith(" examination")?q.source+" · ":"")+q.title,prefix+part+suffix,q===question?"page":null);
      }
    }
    const title=document.createElement("span");
    const part=question.parts.indexOf(active);
    title.textContent=question.title+(question.parts.length>1?" · Part ("+String.fromCharCode(97+part)+")":"");
    title.title=title.textContent;
    bar.append(title);
    bar.addEventListener("keydown",event=>{
      const open=panels.find(entry=>!entry.panel.hidden);
      if(event.key==="Escape" && open) {
        closeMenus();
        open.trigger.focus();
        event.preventDefault();
      }
    });
    bar.addEventListener("focusout",event=>{if(!bar.contains(event.relatedTarget)) closeMenus();});
    return bar;
  }
  document.addEventListener("pointerdown",event=>{
    const expanded=document.querySelector('.erd-topbar button[aria-expanded="true"]');
    if(expanded && !expanded.parentElement.contains(event.target)) expanded.click();
  });

  function questionNavigation(question, destination, source=questions) {
    const index = source.indexOf(question);
    const nav = document.createElement("nav");
    nav.className = "question-nav erd-case-nav";
    nav.setAttribute("aria-label", "Question navigation");
    if(index<0)return nav;
    for (const [other, direction, label, arrow] of [
      [source[index - 1], "previous", "Previous question", "←"],
      [source[index + 1], "next", "Next question", "→"]
    ]) {
      if (!other) continue;
      const anchor = document.createElement("a");
      anchor.className = direction + "-question";
      anchor.href = destination(other.parts[0]);
      const icon = document.createElement("span");
      icon.className = "erd-case-arrow";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = arrow;
      const copy = document.createElement("span");
      const caption = document.createElement("small");
      caption.textContent = label;
      const title = document.createElement("strong");
      title.textContent = other.title;
      copy.append(caption, title);
      anchor.append(icon, copy);
      nav.append(anchor);
    }
    return nav;
  }

  function mount(parent, {active,completed,saveComplete,diagram}) {
    const el = (tag, className, value) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (value !== undefined) element.textContent = value;
      return element;
    };
    const button = (className, label) => {
      const element = el("button", className, label);
      element.type = "button";
      return element;
    };
    function link(label,href,className) {
      const anchor=el("a",className,label);
      anchor.href=href;
      return anchor;
    }
    try { colourHints=window.ICT200_STORE.getItem(hintPreference)==="on"; } catch {}
    const container = el("section", "erd-builder");
    const adaptedChen = active==="feb2026-chen" ? window.ICT200_FEB_PRACTICE?.practice : null;
    const question = practiceQuestions.find(q=>q.parts.includes(active));
    const workspace = el("div", "erd-workspace");
    const activityRoute = diagram?.route || "erd/"+active;
    const hintId = diagram ? activityRoute : active;
    parent.append(container);
    if(diagram){
      container.classList.add("portal-erd-activity","norm-erd-editor");
      container.append(workspace);
      openBoard(diagram.exercise);
      return;
    }
    if (!question) {
      container.classList.add("portal-erd-library");
      container.append(el("h1","erd-library-title","ERD Studio question library"));
      const sections=[...new Set(practiceQuestions.map(q=>q.section))];
      const select=el("select","portal-picker");
      select.setAttribute("aria-label","ERD question collection");
      sections.forEach((section,i)=>select.add(new Option(section,i)));
      const collection=el("section","erd-collection");
      function paintCollection() {
        const section=sections[Number(select.value)];
        const list=el("ul");
        list.addEventListener("click",event=>{
          const choice=event.target.closest("a[href^=\"#erd/\"]");
          if(!choice)return;
          const id=choice.hash.split("/")[1];
          window.ICT200_STORE.update("ict200-erd-library-origin",{},state=>{state[id]=true;});
          window.ICT200_STORE.write("ict200-erd-list-location",{id,scroll:window.scrollY});
        });
        for (const q of practiceQuestions.filter(item=>item.section===section)) {
          const entry=el("li");
          const anchor=link(undefined,"#erd/"+q.parts[0]);
          anchor.append(el("small",null,q.source),el("strong",null,q.title),el("span",null,q.topics));
          if(q.parts.every(completed)) {
            const helped=q.parts.some(id=>window.ICT200_PORTAL?.progress(id)==="Completed with help");
            anchor.append(el("small",null,helped?"Completed with help":"Completed"));
          } else if(q.parts.some(id=>window.ICT200_PORTAL?.progress(id)==="Reviewed")) {
            anchor.append(el("small",null,"Reviewed"));
          }
          entry.append(anchor,link("Worked answer","#erd/"+q.parts[0]+"/answer/"+savedStep(q.parts[0]),"erd-library-answer"));
          list.append(entry);
        }
        collection.replaceChildren(list);
      }
      select.value=String(Math.max(0,sections.indexOf(window.ICT200_STORE.getItem("ict200-erd-collection"))));
      select.onchange=()=>{
        window.ICT200_STORE.setItem("ict200-erd-collection",sections[Number(select.value)]);
        paintCollection();
      };
      container.append(select,collection);
      paintCollection();
      const position=window.ICT200_STORE.read("ict200-erd-list-location",null);
      if(position)requestAnimationFrame(()=>{
        if(!container.isConnected)return;
        container.querySelector('a[href="#erd/'+CSS.escape(position.id)+'"]')?.focus({preventScroll:true});
        window.scrollTo({top:position.scroll,behavior:"instant"});
      });
      return;
    }
    container.classList.add("portal-erd-activity");
    const navigation = questionNavigation(question, id => "#erd/" + id, practiceQuestions);
    const questionHeader=el("div","erd-question-header");
    questionHeader.append(el("small","erd-question-source",question.source),navigationBar(question,active));
    container.append(questionHeader);
    if (question.parts.length>1) {
      const parts=el("nav","erd-part-nav");
      parts.setAttribute("aria-label","Question parts");
      question.parts.forEach((id,i)=>{
        const anchor=link("Part ("+String.fromCharCode(97+i)+") · "+exercises.find(ex=>ex.id===id).title,"#erd/"+id);
        if (id===active) anchor.setAttribute("aria-current","page");
        parts.append(anchor);
      });
      container.append(parts);
    }
    container.append(workspace,navigation);
    function openExercise() {
      const original = adaptedChen || exercises.find(item => item.id === active);
      const archive = window.ICT200_ERD_ARCHIVE_PRACTICE;
      const exercise = original.archive || adaptedChen ? archive.adapt(original) : original;
      openBoard(exercise);
    }
    function openBoard(exercise) {
      const catalog = exercise.tiles || tiles;
      if (!attempts.has(active)) attempts.set(active, {});
      const storage = window.ICT200_STORE;
      const draftKey = "ict200-erd-draft-"+active;
      const draft = storage.read(draftKey,null) || (diagram ? {placed:diagram.initialPlaced} :
        exercise.board && window.ICT200_ERD_ARCHIVE_PRACTICE.migrate(exercise,storage));
      const placed = draft?.placed || attempts.get(active);
      attempts.set(active, placed);
      const boardPositions = exercise.schema ? Object.keys(exercise.schema) : positions;
      if (!attributes.has(active)) attributes.set(active,Object.fromEntries(boardPositions.map(id=>[id,new Map()])));
      if(draft?.fields) attributes.set(active,Object.fromEntries(boardPositions.map(id=>[id,new Map(draft.fields[id]||[])])));
      const byEntity = attributes.get(active);
      const responses = draft?.responses || {};
      const checks = exercise.checks || [];
      let diagramComplete = false;
      const entityLabel = position => exercise.displayNames?.[position] || exercise.schema?.[position].label || branchLabels[position];
      const shownName = position => exercise.displayNames?.[position] || position;
      const specs = new Map(exercise.slots.map(item => [item.id, item]));
      const slotButtons = new Map();
      const paletteButtons = new Map();
      const attributeZones = new Map();
      const fieldTargets = new Map();
      let selectedTile = "";
      let selectedSlot = "";
      let selectedAttribute = null;
      let currentGroup = draft?.group || "entity";
      let dragging = null;
      let outcome = [];
      let fieldOutcome = null;
      let updateBranchLabels = () => {};

      workspace.replaceChildren();
      const title = el("h1", "erd-title", question?.title);
      const mixed = exercise.type === "mixed";
      let scenario = el("details", "erd-scenario erd-disclosure");
      scenario.open = matchMedia("(min-width: 960px)").matches;
      const passage = el("div", "erd-disclosure-body");
      scenario.append(el("summary", null, "Read the full question"), passage);
      if (!diagram && exercise.archive) {
        const template=document.createElement("template");
        template.innerHTML=window.ICT200_ARCHIVE.paper(exercise,scenario.open);
        scenario=template.content.firstElementChild;
        scenario.querySelector("summary").textContent="Read the full question";
      } else if (!diagram) {
        const hints=window.ICT200_ERD_QUESTION_HINTS;
        const annotate=hints.native(exercise);
        passage.insertAdjacentHTML("beforeend",hints.legend(mixed||exercise.type==="eerd"));
        function paragraph(text,className){
          const node=el("p",className);
          node.innerHTML=annotate(text);
          passage.append(node);
        }
        exercise.scenario.forEach(text=>paragraph(text));
        exercise.connectivities?.forEach(([, , , , rule])=>paragraph(rule));
        exercise.questions.forEach(text=>paragraph(text,"erd-task"));
        if(exercise.connectivities){
          passage.append(link("Original exam question","past-papers/feb2026-question.pdf#page=6","button secondary"));
        }
      }
      if (!diagram && exercise.assumptions) {
        const ref = el("details", "erd-disclosure erd-model-assumptions");
        const notes = el("div", "erd-disclosure-body");
        notes.append(el("p", null, exercise.assumptions));
        ref.append(el("summary", null, "Model assumptions"), notes);
        passage.append(ref);
      }
      const instructions = el("p", "muted", exercise.board?.startsWith("chen")
        ? "Drag a tile to its target, or select the tile and then its destination. Chen diagrams use their own shapes and connectivity labels."
        : "Drag a tile onto the diagram, or select the tile and then its destination. Put attributes inside their entity. Place PK or FK on an attribute. The Studio numbers each FK for you.");
      const palette = el("section", "erd-palette");
      const hintLabel = el("label","erd-hint-switch");
      const hintSwitch = el("input");
      hintSwitch.type = "checkbox";
      hintSwitch.checked = colourHints;
      hintLabel.append(hintSwitch,document.createTextNode("Colour hints"));
      const groupLabel = el("label","erd-group-label","Tile group");
      const groupNav = el("select","erd-group-select");
      const availableGroups = Object.keys(groups).filter(kind => exercise.palette.some(id => catalog[id].kind === kind));
      if (!availableGroups.includes(currentGroup)) currentGroup = availableGroups[0];
      availableGroups.forEach(kind => groupNav.add(new Option(groups[kind],kind)));
      groupLabel.append(groupNav);
      const search = el("input","erd-attribute-search");
      search.type = "search";
      search.placeholder = "Find an attribute";
      search.setAttribute("aria-label","Find an attribute");
      const searchable = exercise.palette.filter(id=>catalog[id].kind==="attribute").length > 10;
      groupNav.addEventListener("change", () => {
        currentGroup = groupNav.value;
        selectedSlot = selectedTile = "";
        selectedAttribute = null;
        search.value = "";
        update();
      });
      const paletteContent = el("div", "erd-tiles");
      const noMatches = el("p","erd-no-matches","No matching attributes.");
      noMatches.setAttribute("role","status");
      search.addEventListener("input",()=>{
        selectedTile = "";
        update();
      });
      const toSlot = button("button secondary", "Go to a matching target");
      const clear = button("button ghost", "Clear selected slot");
      const selection = el("p", "erd-selection");
      selection.setAttribute("role", "status");
      const paletteHeader = el("div","erd-bank-heading");
      paletteHeader.append(groupLabel);
      if(exercise.reading)scenario.querySelector(".erd-disclosure-body").prepend(hintLabel);
      else paletteHeader.append(hintLabel);
      palette.append(paletteHeader,search,paletteContent,noMatches);
      const board = el("div", "erd-board " + (exercise.board==="network" ? "erd-board-network" :
        exercise.board ? "" : mixed ? "erd-board-exam" : exercise.type === "erd" ? "erd-board-relations" : "erd-board-hierarchy"));
      board.setAttribute("role", "group");
      board.setAttribute("aria-label", "Diagram");
      const controls = el("div", "button-row");
      const check = button("button", "Check diagram");
      const reset = button("button secondary", "Reset diagram");
      const feedback = el("div", "erd-feedback");
      feedback.hidden = true;
      const scoreAnnouncement = el("span","erd-sr-only");
      scoreAnnouncement.setAttribute("role","status");
      controls.classList.add("portal-erd-actions");
      controls.append(check,toSlot);
      const workbench = el("div","erd-workbench erd-individual");
      workbench.dataset.hints = colourHints ? "on" : "off";
      workspace.dataset.hints=workbench.dataset.hints;
      if (colourHints) window.ICT200_PORTAL?.assisted(hintId);
      hintSwitch.addEventListener("change",()=>{
        colourHints = hintSwitch.checked;
        if (colourHints) window.ICT200_PORTAL?.assisted(hintId);
        workbench.dataset.hints = colourHints ? "on" : "off";
        workspace.dataset.hints=workbench.dataset.hints;
        try { window.ICT200_STORE.setItem(hintPreference,workbench.dataset.hints); } catch {}
      });
      workbench.append(palette,controls,selection,scoreAnnouncement,feedback,board);
      const walkthrough = el("a", "button secondary", diagram ? "View worked answer" : "View step-by-step worked answer");
      walkthrough.href = diagram?.workedHref || "#erd/"+exercise.id+"/answer/"+savedStep(exercise.id);
      const taskHelp = el("details", "erd-short-help erd-disclosure");
      const tools = el("div", "erd-disclosure-body erd-tools-body");
      const actions = el("div", "erd-tool-actions");
      actions.append(walkthrough, clear, reset);
      tools.append(instructions, actions);
      if(Object.keys(exercise.rules || {}).length){
        const decisions=portalDetails("Model assumptions and guidance",Object.values(exercise.rules));
        decisions.classList.add("erd-model-assumptions");
        decisions.addEventListener("toggle",()=>{if(decisions.open)window.ICT200_PORTAL?.assisted(hintId);});
        tools.append(decisions);
      }
      taskHelp.append(el("summary", null, "Tile help and diagram tools"), tools);
      const source = el("div","erd-study-question");
      source.append(scenario,taskHelp);
      const layout = el("div","erd-study-grid");
      let practicePane=workbench;
      let ruleStatus;
      if(checks.length){
        const quiz=el("details","erd-case-checks erd-disclosure");
        quiz.open=Boolean(exercise.reading);
        const form=el("div","erd-disclosure-body");
        quiz.append(el("summary",null,exercise.reading?"Answer the exam question":"Check the business rules"),form);
        const outcomes=checks.map(([prompt,...options],i)=>{
          const set=el("fieldset");
          set.append(el("legend",null,prompt));
          for(const option of options.slice().sort((a,b)=>a.localeCompare(b))){
            const choice=el("label","choice");
            const input=el("input");
            input.type="radio";
            input.name="erd-rule-"+i;
            input.checked=responses[i]===option;
            input.addEventListener("change",()=>{
              responses[i]=option;
              saveDraft();
              mark.textContent=ruleStatus.textContent="";
            });
            choice.append(input,el("span",null,option));
            set.append(choice);
          }
          const mark=el("small");
          set.append(mark);
          form.append(set);
          return mark;
        });
        const checkRules=button("button secondary","Check answers");
        ruleStatus=el("p","erd-rule-status");
        ruleStatus.setAttribute("role","status");
        checkRules.addEventListener("click",()=>{
          const score=checks.filter((item,i)=>responses[i]===item[1]).length;
          outcomes.forEach((mark,i)=>{
            mark.textContent=responses[i]===checks[i][1]?"Correct.":responses[i]?"Review the wording and try again.":"Choose an answer.";
          });
          if(score!==checks.length)window.ICT200_PORTAL?.miss(activityRoute,exercise.title);
          const result=score===checks.length && !exercise.reading && !diagramComplete
            ? evaluate(exercise,placed,byEntity) : null;
          const completeDiagram=diagramComplete || (result && !result.fields.errors.length &&
            result.slots.every(item=>item.state==="correct"));
          const done=score===checks.length && (exercise.reading || completeDiagram);
          if(done)saveComplete(active);
          ruleStatus.textContent=score+" of "+checks.length+" correct."+(done?" Exercise complete.":score===checks.length?" Continue with the diagram.":"");
        });
        form.append(checkRules,ruleStatus);
        practicePane=el("div","erd-archive-practice");
        if(exercise.reading){
          const optional=el("details","erd-case-checks erd-disclosure erd-optional-diagram");
          optional.append(el("summary",null,"Optional diagram practice"),workbench);
          practicePane.append(quiz,optional);
        } else {
          practicePane.append(quiz,workbench);
        }
      }
      if(diagram){
        workspace.append(practicePane,taskHelp);
        window.ICT200_V5.erdWorkspace(workspace,null,workbench);
      } else {
        layout.append(source,practicePane);
        workspace.append(title,layout);
        window.ICT200_V5.erdWorkspace(layout,scenario,workbench);
      }

      function portalDetails(label,paragraphs){
        const panel=el("details","erd-disclosure");
        const inside=el("div","erd-disclosure-body");
        for(const text of paragraphs)inside.append(el("p",null,text));
        panel.append(el("summary",null,label),inside);
        return panel;
      }
      function saveDraft(){
        storage.write(draftKey,{placed,group:currentGroup,responses,fields:Object.fromEntries(
          Object.entries(byEntity).map(([id,rows])=>[id,[...rows]]))});
      }

      function tileLabel(tile) {
        return tile.label;
      }
      function tileContent(element, tile, visualOnly = false) {
        if (tile.mark) element.append(makeSymbol(tile.mark));
        if (!visualOnly || !tile.mark) {
          element.append(el("span", "erd-tile-label", tile.label));
        }
      }
      function placementMessage() {
        const base = Object.keys(placed).length + " of " + exercise.slots.length + " diagram slots filled.";
        const actual = Object.values(byEntity).reduce((sum,values)=>sum+values.size,0);
        return base + " " + actual + " attributes placed.";
      }
      function place(spec, tileId, sourceSlot) {
        if (!exercise.palette.includes(tileId) || catalog[tileId].kind !== spec.kind) {
          selection.textContent = "Choose a " + groups[spec.kind].toLowerCase() + " tile for this slot.";
          return false;
        }
        if (sourceSlot && sourceSlot !== spec.id) {
          if (placed[spec.id]) placed[sourceSlot] = placed[spec.id];
          else delete placed[sourceSlot];
        }
        // Entity-name tiles appear once, unless a slot swap already moved the other name.
        if (spec.kind === "entity" && exercise.board!=="chen-attributes") {
          const previous = Object.keys(placed).find(id => id !== spec.id && placed[id] === tileId);
          if (previous) delete placed[previous];
        }
        placed[spec.id] = tileId;
        selectedTile = "";
        selectedSlot = "";
        selectedAttribute = null;
        clearFeedback();
        update(tileLabel(catalog[tileId]) + " placed. " + placementMessage());
        return true;
      }
      function clearDrag() {
        dragging = null;
        delete workbench.dataset.dragging;
        workbench.querySelector("[data-moving]")?.removeAttribute("data-moving");
        workbench.querySelectorAll(".erd-drag-target,.erd-drop-hover").forEach(node=>node.classList.remove("erd-drag-target","erd-drop-hover"));
      }
      function startDrag(event, id, origin = {}) {
        event.stopPropagation();
        dragging = {id,...origin};
        workbench.dataset.dragging = catalog[id].kind;
        event.currentTarget.dataset.moving = "true";
        event.dataTransfer.setData("text/plain",id);
        event.dataTransfer.effectAllowed = origin.slot || origin.entity ? "move" : "copy";
        workbench.querySelectorAll("[data-accept]").forEach(node=>{
          node.classList.toggle("erd-drag-target",node.dataset.accept===catalog[id].kind);
        });
      }
      function dropTarget(target, kind, onDrop) {
        target.dataset.accept = kind;
        target.addEventListener("dragover", event => {
          if (!dragging || catalog[dragging.id].kind !== kind) return;
          event.preventDefault();
          event.stopPropagation();
          event.dataTransfer.dropEffect = dragging.slot || dragging.entity ? "move" : "copy";
          target.classList.add("erd-drop-hover");
        });
        target.addEventListener("dragleave", event => {
          if (!(event.relatedTarget instanceof Node) || !target.contains(event.relatedTarget)) target.classList.remove("erd-drop-hover");
        });
        target.addEventListener("drop", event => {
          if (!dragging || catalog[dragging.id].kind !== kind) return;
          event.preventDefault();
          event.stopPropagation();
          const payload = dragging;
          clearDrag();
          onDrop(payload);
        });
      }
      function addSlot(id, className, placeholder) {
        const spec = specs.get(id);
        const target = button("erd-slot " + className);
        target.dataset.slot = id;
        target.addEventListener("click", () => {
          if (selectedTile && catalog[selectedTile].kind === spec.kind) {
            place(spec, selectedTile);
          } else if (selectedTile) {
            selection.textContent = destinationPrompt(selectedTile);
          } else if (placed[id]) {
            selectedTile = "";
            selectedAttribute = null;
            if (selectedSlot === id) selectedSlot = "";
            else selectedSlot = id;
            update();
          } else {
            selection.textContent = "Select a tile from the bank, then select this slot.";
          }
        });
        dropTarget(target,spec.kind,payload=>{if(place(spec,payload.id,payload.slot)) target.focus({preventScroll:true});});
        target.addEventListener("dragstart",event=>{
          if (placed[id]) startDrag(event,placed[id],{slot:id});
        });
        target.addEventListener("dragend",clearDrag);
        slotButtons.set(id, {target, placeholder});
        return target;
      }
      function entity(prefix, style) {
        const card = el("div", "erd-entity " + style);
        const rows = el("div","erd-attribute-rows");
        const drop = button("erd-slot erd-attribute-drop","Add attribute");
        drop.dataset.entity = prefix;
        drop.setAttribute("aria-label","Add attribute: " + entityLabel(prefix));
        drop.addEventListener("click",()=>{
          const source = selectedAttribute;
          const chosen = selectedTile;
          if (source) placeAttribute(prefix,source.id,source.entity);
          else if (chosen && catalog[chosen].kind === "attribute") placeAttribute(prefix,catalog[chosen].field || chosen);
          else selection.textContent = "Select an attribute from the bank or a placed attribute to move.";
        });
        dropTarget(card,"attribute",payload=>placeAttribute(prefix,catalog[payload.id].field || payload.id,payload.entity));
        card.append(addSlot(prefix + "Name", "erd-name-slot", "Entity name"),rows,drop);
        attributeZones.set(prefix,{card,rows,drop});
        return card;
      }
      function placeAttribute(entityId, name, source) {
        const destination = byEntity[entityId];
        if (destination.has(name)) {
          selection.textContent = name + " is already in this entity.";
          return;
        }
        const roles = source ? byEntity[source].get(name) || [] : [];
        if (source) byEntity[source].delete(name);
        destination.set(name,roles);
        finishChange(name + (source ? " moved. " : " added. "));
        fieldTargets.get(entityId + ":" + name)?.focus({preventScroll:true});
      }
      function finishChange(message) {
        selectedAttribute = null;
        selectedTile = "";
        selectedSlot = "";
        clearFeedback();
        update(message + placementMessage());
      }
      function placeKey(entityId, name, role, origin) {
        if (origin?.entity && (origin.entity !== entityId || origin.field !== name)) {
          const previous = byEntity[origin.entity].get(origin.field);
          if (previous) byEntity[origin.entity].set(origin.field,previous.filter(value=>value!==role));
        }
        const previous = byEntity[entityId].get(name);
        byEntity[entityId].set(name,keyRoles.filter(value => value === role || previous.includes(value)));
        finishChange(role + " assigned to " + name + ". ");
        fieldTargets.get(entityId + ":" + name)?.focus({preventScroll:true});
      }
      function paintAttributes() {
        fieldTargets.clear();
        attributeZones.forEach(({card,rows,drop},entityId)=>{
          const acceptsAttributes = Boolean(selectedAttribute || (selectedTile && catalog[selectedTile].kind==="attribute"));
          card.classList.toggle("erd-attribute-target",acceptsAttributes);
          drop.classList.toggle("erd-accepts",acceptsAttributes);
          rows.replaceChildren();
          const numbers=exercise.fkNumbers?.[entityId] || {};
          let fkNumber = Math.max(0,...Object.values(numbers));
          byEntity[entityId].forEach((roles,name)=>{
            const id = entityId + ":" + name;
            const row = el("div","erd-attribute-row");
            row.dataset.attribute = name;
            row.dataset.ink = roles.includes("PK") ? (roles.includes("FK") ? "subtype" : "PK") : roles.includes("FK") ? "FK" : "attribute";
            row.dataset.attributeEntity = entityId;
            row.dataset.result = fieldOutcome?.marks.get(id) || "";
            const field = button("erd-attribute-name" + (roles.includes("PK") ? " erd-underlined" : ""),name);
            const badges = roles.map(role => role==="FK" ? "FK"+(numbers[name] || ++fkNumber) : role);
            field.setAttribute("aria-label",name + " in " + entityLabel(entityId) +
              (badges.length ? ", " + badges.join(", ") : ""));
            const activeAttribute = selectedAttribute?.id === name && selectedAttribute.entity === entityId;
            field.setAttribute("aria-pressed",String(activeAttribute));
            field.draggable = true;
            field.addEventListener("dragstart",event=>startDrag(event,exercise.tiles?"attribute:"+name:name,{entity:entityId}));
            field.addEventListener("dragend",clearDrag);
            field.addEventListener("click",()=>{
              const role = selectedTile;
              if (role && catalog[role].kind==="key") {
                placeKey(entityId,name,role);
                return;
              }
              selectedTile = "";
              selectedSlot = "";
              selectedAttribute = activeAttribute ? null : {id:name,entity:entityId};
              update();
              fieldTargets.get(id)?.focus({preventScroll:true});
            });
            fieldTargets.set(id,field);
            row.append(field);
            const chips = el("div","erd-key-chips");
            roles.forEach((role,index)=>{
              const badge = badges[index];
              const chip = button("erd-key-chip " + (role==="PK" ? "erd-primary" : "erd-foreign"),badge + " ×");
              chip.setAttribute("aria-label","Remove " + badge + " from " + name + " in " + entityLabel(entityId));
              chip.draggable = true;
              chip.addEventListener("dragstart",event=>startDrag(event,role,{entity:entityId,field:name}));
              chip.addEventListener("dragend",clearDrag);
              chip.addEventListener("click",()=>{
                byEntity[entityId].set(name,roles.filter(value=>value!==role));
                finishChange(role + " removed. ");
                fieldTargets.get(id)?.focus({preventScroll:true});
              });
              chips.append(chip);
            });
            const remove = button("erd-remove-attribute","×");
            remove.setAttribute("aria-label","Remove " + name + " from " + entityLabel(entityId));
            remove.addEventListener("click",()=>{
              byEntity[entityId].delete(name);
              finishChange(name + " removed. ");
              drop.focus({preventScroll:true});
            });
            row.append(chips,remove);
            if (row.dataset.result) {
              const status = row.dataset.result === "correct" ? "Correct" : "Retry";
              row.append(el("small","erd-attribute-status",status));
              field.setAttribute("aria-label",field.getAttribute("aria-label")+". "+status);
            }
            row.classList.toggle("erd-key-target",Boolean(selectedTile && catalog[selectedTile].kind==="key"));
            dropTarget(row,"key",payload=>placeKey(entityId,name,payload.id,payload));
            rows.append(row);
          });
        });
      }
      function linkControl(verb, from, to, label = verb) {
          const connector = el("div", "erd-connector");
          const row = el("div", "erd-link-row");
          const line = addSlot(verb + "Line", "erd-line-slot", "Line");
          row.append(addSlot(from, "erd-end-slot erd-first-end", "End"),
            line, addSlot(to, "erd-end-slot erd-last-end", "End"));
          connector.append(el("span", "erd-verb", label), row);
          return connector;
      }
      if (exercise.board) {
        const boardType = exercise.board==="network"?"network":"chen";
        updateBranchLabels=window.ICT200_ERD_PRACTICE_BOARD[boardType](board,exercise,{
          el,entity,controls,slot:addSlot,read:id=>placed[id],tileLabel:id=>catalog[id]?.label,
          fieldPresent:(id,name)=>byEntity[id]?.has(name)
        });
      } else if (exercise.type === "erd") {
        board.append(entity("left", ""), linkControl("books", "booksParent", "booksChild"), entity("centre", ""),
          linkControl("attends", "attendsChild", "attendsParent", "is attended by"), entity("right", ""));
      } else {
        const [centreId,leftId,rightId] = mixed ? ["RENTAL","SALARY_DEDUCTION","AUTO_DEBIT"] : ["centre","left","right"];
        const canvas = mixed ? el("div","exam-canvas") : board;
        if (mixed) {
          board.tabIndex = 0;
          board.setAttribute("aria-label","TurQ Water diagram. Scroll sideways to reach all entities on a narrow screen.");
          board.append(canvas);
          for (const id of ["PRODUCT_MODEL","PRODUCT_UNIT","CUSTOMER","AGENT"]) {
            const card = entity(id,"");
            card.prepend(el("strong","erd-verb",entityLabel(id)));
            card.style.gridArea = id;
            card.dataset.record=id;
            canvas.append(card);
          }
          exercise.links.forEach(([parent,child,verb],i)=>{
            const id = "link"+i;
            const connector=linkControl(id,id+"Parent",id+"Child",verb);
            connector.style.gridArea=id;
            connector.dataset.from=parent;
            connector.dataset.to=child;
            connector.dataset.relationship=verb;
            // AGENT sits to the right of RENTAL. Its one-end belongs on the right.
            if (parent==="AGENT") connector.classList.add("exam-reverse");
            if (parent==="PRODUCT_UNIT") connector.classList.add("exam-vertical");
            canvas.append(connector);
          });
        }
        const hierarchy = el("div", "erd-hierarchy");
        const categoryRow = el("div", "erd-category-row");
        const leftLabel = el("span", "erd-discriminator-label");
        const rightLabel = el("span", "erd-discriminator-label");
        categoryRow.append(leftLabel, addSlot("category", "erd-category-slot", "Circle"), rightLabel);
        const branch = el("div", "erd-branch");
        branch.setAttribute("aria-hidden", "true");
        const subtypes = el("div", "erd-subtypes");
        const voluntaryRole = el("span", "erd-role-value");
        const donorRole = el("span", "erd-role-value");
        const left = entity(leftId, "erd-subtype");
        const right = entity(rightId, "erd-subtype");
        left.prepend(voluntaryRole);
        right.prepend(donorRole);
        subtypes.append(left,right);
        const supertype = entity(centreId, "erd-supertype");
        if (mixed) {
          supertype.prepend(el("strong","erd-verb",entityLabel(centreId)));
          supertype.style.gridArea=centreId;
          supertype.dataset.record=centreId;
          canvas.append(supertype);
        } else hierarchy.append(supertype);
        hierarchy.append(el("div", "erd-stem"), categoryRow,
          addSlot("bars", "erd-bars-slot", "Bars"), branch, subtypes);
        canvas.append(hierarchy);
        updateBranchLabels = () => {
          if (mixed) {
            const hasPackage = byEntity.RENTAL.has("PAYMENT_PACKAGE");
            rightLabel.textContent = hasPackage ? "PAYMENT_PACKAGE" : "";
            for (const [id,target] of [[leftId,voluntaryRole],[rightId,donorRole]]) {
              const branch = placed[id+"Name"];
              const value = {SALARY_DEDUCTION:"Salary deduction",AUTO_DEBIT:"Auto-debit"}[branch];
              target.textContent = hasPackage && value ? "PAYMENT_PACKAGE = "+value : entityLabel(id);
            }
            return;
          }
          const name = side => placed[side + "Name"];
          const flag = side => name(side) === "volunteer" ? "IsVolunteer" : name(side) === "donor" ? "IsDonor" : "";
          const supertypeFields = byEntity.centre;
          leftLabel.textContent = supertypeFields.has(flag("left")) ? flag("left") : "";
          rightLabel.textContent = supertypeFields.has("Role") ? "Role" : supertypeFields.has(flag("right")) ? flag("right") : "";
          const role = side => supertypeFields.has("Role") && ["volunteer","donor"].includes(name(side)) ? "Role = " + catalog[name(side)].label : "";
          voluntaryRole.textContent = role("left");
          donorRole.textContent = role("right");
        };
      }
      if (!exercise.board) {
        window.ICT200_ERD_PRACTICE_BOARD.classroom(board,controls,el,mixed?board.querySelector(".exam-canvas"):null);
      }
      const relationshipSlots = exercise.linksForBoard || (mixed
        ? exercise.links.map(([parent,child,verb],i)=>({parent,child,verb,
          slots:["link"+i+"Parent","link"+i+"Line","link"+i+"Child"]}))
        : exercise.type==="erd" ? [
          {parent:"PATIENT",child:"APPOINTMENT",verb:"books",slots:["booksParent","booksLine","booksChild"]},
          {parent:"DOCTOR",child:"APPOINTMENT",verb:"attends",slots:["attendsParent","attendsLine","attendsChild"]}
        ] : []);
      const relationshipTiles = {
        "1":"one","0..1":"zeroOne","1..*":"oneMany","0..*":"zeroMany",
        Identifying:"solid","Non-identifying":"dashed"
      };
      const relationshipValues=Object.fromEntries(Object.entries(relationshipTiles).map(([value,id])=>[id,value]));
      window.ICT200_V5.relationshipPractice(workbench,relationshipSlots.map(link=>({
        ...link,parent:shownName(link.parent),child:shownName(link.child),
        right:id=>exercise.answers.some(answer=>answer[id]===placed[id])
      })),{
        read:id=>relationshipValues[placed[id]],
        write:(id,value)=>place(specs.get(id),relationshipTiles[value]),
        hints:()=>colourHints,
        setHints:on=>{hintSwitch.checked=on;hintSwitch.dispatchEvent(new Event("change"));},
        refresh:update
      });
      exercise.palette.forEach(id => {
        const tile = catalog[id];
        const piece = button("erd-tile");
        piece.draggable = true;
        piece.dataset.tile = id;
        piece.dataset.ink = inkFor(id,tile);
        piece.setAttribute("aria-label", tileLabel(tile));
        tileContent(piece, tile);
        piece.addEventListener("click", () => {
          selectedSlot = "";
          selectedAttribute = null;
          selectedTile = selectedTile === id ? "" : id;
          update();
        });
        piece.addEventListener("dragstart", event => startDrag(event,id));
        piece.addEventListener("dragend",clearDrag);
        paletteButtons.set(id, piece);
        paletteContent.append(piece);
      });

      function destinationPrompt(id) {
        const destinations = {
          entity:"Choose an entity name slot.", attribute:"Choose Add attribute inside an entity.",
          key:fieldTargets.size ? "Choose a placed attribute." : "Place an attribute first, then give it a key.",
          end:"Choose an end of a relationship.", line:"Choose the line between two relationship ends.",
          category:"Choose the membership circle.", bars:"Choose the completeness bars.",
          verb:"Choose the relationship diamond.",chenEnd:"Choose a Chen connectivity end.",
          chenPair:"Choose a connectivity target.",oval:"Choose an attribute oval."
        };
        return tileLabel(catalog[id]) + " selected. " + destinations[catalog[id].kind];
      }
      function update(message) {
        saveDraft();
        groupNav.value = currentGroup;
        search.hidden = currentGroup !== "attribute" || !searchable;
        const term = search.hidden ? "" : search.value.trim().replaceAll(" ","_").toLowerCase();
        let visibleTiles = 0;
        paletteButtons.forEach((piece, id) => {
          piece.hidden = catalog[id].kind !== currentGroup || !catalog[id].label.toLowerCase().includes(term);
          if (!piece.hidden) visibleTiles++;
          piece.setAttribute("aria-pressed", String(selectedTile === id));
        });
        noMatches.hidden = visibleTiles !== 0;
        slotButtons.forEach(({target, placeholder}, id) => {
          const spec = specs.get(id);
          const tile = catalog[placed[id]];
          const result = outcome.find(item => item.id === id);
          target.replaceChildren();
          if (tile) tileContent(target, tile, true);
          else target.append(el("span", null, placeholder));
          target.dataset.filled = String(Boolean(tile));
          target.dataset.ink = tile ? inkFor(placed[id],tile) : spec.kind;
          target.draggable = Boolean(tile);
          target.dataset.result = result?.state || "";
          target.setAttribute("aria-pressed", String(selectedSlot === id));
          target.setAttribute("aria-label", spec.label + ": " + (tile ? tileLabel(tile) : "empty") + (result ? ". " + result.state : ""));
          target.classList.toggle("erd-accepts", Boolean(selectedTile && catalog[selectedTile].kind === spec.kind));
          if (result) target.append(el("small", "erd-slot-status", {correct:"Correct", revise:"Retry", missing:"Missing"}[result.state]));
        });
        paintAttributes();
        updateBranchLabels();
        clear.disabled = !selectedSlot || !placed[selectedSlot];
        toSlot.disabled = (!selectedTile && !selectedAttribute) || (catalog[selectedTile]?.kind==="key" && !fieldTargets.size);
        selection.textContent = message || (selectedSlot ? "Selected slot: " + specs.get(selectedSlot).label :
          selectedAttribute ? "Selected " + selectedAttribute.id + ". Choose an entity to move it to." :
          selectedTile ? destinationPrompt(selectedTile) :
            "");
      }
      function clearFeedback() {
        diagramComplete = false;
        outcome = [];
        fieldOutcome = null;
        feedback.replaceChildren();
        feedback.hidden = true;
        scoreAnnouncement.textContent = "";
      }
      toSlot.addEventListener("click", () => {
        focusTarget(board.querySelector(".erd-key-target .erd-attribute-name") ||
          board.querySelector(".erd-accepts[data-filled='false']") || board.querySelector(".erd-accepts"));
      });
      clear.addEventListener("click", () => {
        const target = slotButtons.get(selectedSlot).target;
        delete placed[selectedSlot];
        selectedSlot = "";
        clearFeedback();
        update("Slot cleared. Choose a tile to try again.");
        target.focus();
      });
      reset.addEventListener("click", () => {
        if (!window.confirm("Reset this diagram? All placed tiles and attributes in this case will be cleared.")) return;
        Object.keys(placed).forEach(id => delete placed[id]);
        Object.values(byEntity).forEach(collection=>collection.clear());
        selectedTile = "";
        selectedSlot = "";
        selectedAttribute = null;
        currentGroup = availableGroups[0];
        search.value = "";
        clearFeedback();
        update("Diagram cleared.");
      });
      check.addEventListener("click", () => {
        const result = evaluate(exercise, placed, byEntity);
        outcome = result.slots;
        fieldOutcome = result.fields;
        const remaining = outcome.filter(item => item.state !== "correct");
        const right = outcome.length - remaining.length;
        const fieldErrors = fieldOutcome.errors;
        const incomplete = remaining.length || fieldErrors.length;
        diagramComplete=!incomplete;
        const fieldScore = fieldOutcome.totalAttributes ? " " + fieldOutcome.correctAttributes + "/" + fieldOutcome.totalAttributes +
          " attributes and " + fieldOutcome.correctKeys + "/" + fieldOutcome.totalKeys + " key roles correct." : "";
        const score = right + " of " + outcome.length + " diagram slots correct." + fieldScore;
        feedback.replaceChildren(el("strong", null, score));
        scoreAnnouncement.textContent = score;
        feedback.className = "erd-feedback feedback " + (incomplete ? "bad" : "good");
        feedback.hidden = false;
        window.ICT200_V5.scrollToFeedback(feedback);
        if (incomplete) {
          if(!exercise.reading)window.ICT200_PORTAL?.miss(activityRoute,exercise.title);
          const issues = [
            ...remaining.filter(item=>item.state==="revise"), ...fieldErrors.filter(item=>item.name),
            ...remaining.filter(item=>item.state==="missing"), ...fieldErrors.filter(item=>!item.name)
          ];
          function reviewItem(item) {
            const entry = el("div","erd-review-item");
            const state = item.state === "revise" ? " · Retry" : item.state === "missing" ? " · Missing" : "";
            const jump = button("erd-review-jump",item.label + state);
            jump.addEventListener("click",()=>{
              const group = item.id ? specs.get(item.id).kind : item.name && item.key ? "key" : "attribute";
              if (currentGroup !== group) {
                currentGroup = group;
                selectedTile = "";
                search.value = "";
                update();
              }
              const target = item.id ? slotButtons.get(item.id).target : item.name ?
                fieldTargets.get(item.position+":"+item.name) : attributeZones.get(item.position).drop;
              if(target && !target.getClientRects().length)workbench.dispatchEvent(new Event("ict200-focus-target"));
              focusTarget(target);
            });
            entry.append(jump,el("p",null,item.hint));
            return entry;
          }
          feedback.append(el("h4",null,"Review this first"),reviewItem(issues[0]));
          if (issues.length>1) {
            const details=el("details","erd-review-more");
            details.append(el("summary",null,"Other items to review ("+(issues.length-1)+")"));
            issues.slice(1).forEach(item=>details.append(reviewItem(item)));
            feedback.append(details);
          }
        } else {
          feedback.append(el("p", null, exercise.explanation));
          if(exercise.board==="network"){
            const references=exercise.linksForBoard.map(({child,parent,fk})=>[child,fk,parent]);
            for(const group of exercise.hierarchyForBoard){
              for(const child of Object.keys(group.children)){
                const field=Object.keys(exercise.schema[child].fields).find(name=>exercise.schema[child].fields[name]==="pkfk");
                if(field)references.push([child,field,group.parent]);
              }
            }
            const lines=references.map(([child,fk,parent])=>{
              const parentKey=Object.entries(exercise.schema[parent].fields)
                .filter(([,role])=>role==="pk"||role==="pkfk").map(([name])=>name).join(" + ");
              return shownName(child)+"."+fk+" → "+shownName(parent)+"."+parentKey;
            });
            if(lines.length)feedback.append(portalDetails("Foreign-key references",lines));
          }
          if(checks.every((item,i)=>responses[i]===item[1]))saveComplete(exercise.id);
          else feedback.append(el("p",null,"Complete the business-rule questions to finish this exercise."));
        }
        update();
      });
      update();
    }

    openExercise();
  }

  function makeSymbol(mark) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 52 26");
    svg.setAttribute("class", "erd-symbol");
    svg.setAttribute("aria-hidden", "true");
    function draw(tag, attrs) {
      const shape = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([key, value]) => shape.setAttribute(key, value));
      svg.append(shape);
      return shape;
    }
    const line = (d, dashed = false) => draw("path", {d, fill:"none", stroke:"currentColor", "stroke-width":2,
      "stroke-linecap":"round", ...(dashed ? {"stroke-dasharray":"6 5"} : {})});
    if (mark === "solid" || mark === "dashed") {
      line("M2 13H50", mark === "dashed");
    } else if (mark === "d" || mark === "o") {
      draw("circle", {cx:26, cy:13, r:11, fill:"white", stroke:"currentColor", "stroke-width":2});
      draw("text", {x:26, y:17, "text-anchor":"middle", fill:"currentColor", "font-size":14, "font-weight":700}).textContent = mark;
    } else if (mark === "partial" || mark === "total") {
      line(mark === "total" ? "M10 9H42 M10 17H42" : "M10 13H42");
    } else {
      line("M4 13H49");
      if (mark === "zeroOne" || mark === "zeroMany") {
        draw("circle", {cx:21, cy:13, r:5, fill:"white", stroke:"currentColor", "stroke-width":2});
      } else {
        line("M21 6V20");
      }
      if (mark === "zeroMany" || mark === "oneMany") line("M49 5L34 13L49 21");
      else line("M37 6V20");
    }
    return svg;
  }

  window.ICT200_ERD = {exercises, questions, practiceQuestions, mount, makeSymbol, navigationBar, questionNavigation, savedStep, focusTarget};
})();
