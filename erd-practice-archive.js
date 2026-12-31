/* Adapt the verified archive to the same tile model as TurQ Water. The archive
   diagrams remain the source for the printed questions and worked answers. */
(() => {
  "use strict";

  const ends = {"1":"one","0..1":"zeroOne","0..*":"zeroMany","1..*":"oneMany"};
  const commonTiles = {
    PK:{kind:"key",label:"PK"}, FK:{kind:"key",label:"FK"},
    one:{kind:"end",label:"Exactly one",mark:"one"},
    zeroOne:{kind:"end",label:"Zero or one",mark:"zeroOne"},
    zeroMany:{kind:"end",label:"Zero or many",mark:"zeroMany"},
    oneMany:{kind:"end",label:"One or many",mark:"oneMany"},
    solid:{kind:"line",label:"Identifying",mark:"solid"},
    dashed:{kind:"line",label:"Non-identifying",mark:"dashed"},
    d:{kind:"category",label:"Disjoint",mark:"d"},
    o:{kind:"category",label:"Overlapping",mark:"o"},
    partial:{kind:"bars",label:"Partial completeness",mark:"partial"},
    total:{kind:"bars",label:"Total completeness",mark:"total"}
  };
  const entity = name => "entity:" + name;
  const attribute = name => "attribute:" + name;
  const roleFor = role => role.includes("FK") ? (role.includes("PK") ? "pkfk" : "fk") : role.includes("PK") ? "pk" : "regular";
  const captions = {
    ACADEMIC_BOOK:"Educational branch", ADVISOR:"Person giving guidance", AGENT:"Person handling transactions",
    ANIMAL:"Individual in the zoo", ASSIGNMENT:"Work allocation", ATHLETE:"Competitor",
    ATTENDANCE:"Link recording who was present", AUTHOR:"Person who wrote a work", AUTHORSHIP:"Work and writer link",
    AWARD:"Recognition received", BANK:"Lending institution", BANK_EMPLOYEE:"Worker at a lending institution",
    BED:"Place for one patient", BOOK:"Published work", BOOKING:"Reservation record",
    BOOKING_SERVICE:"Extra selected for a reservation", BRANCH:"Local outlet", BRANCH_PRODUCT:"Stock offered by an outlet",
    CAR:"Vehicle being serviced", CASHIER:"Person handling checkout", CENTRE:"Community location",
    CHECKUP:"Health visit", CITIZEN:"Person with citizenship", CLUB:"Group people can join",
    COLLEGE:"Place where a student studied", CONDITION:"Current equipment state", CONTRACT:"Agreement",
    CONTRACT_STAFF:"Person assigned under an agreement", COUNTRY:"Nation issuing documents", COURSE:"Unit of study",
    CUSTOMER:"Person buying or booking", DISTRIBUTION:"Copies shipped under an invoice",
    DISTRIBUTOR:"Recipient of published copies", DRUG:"Medication", EMPLOYEE:"Person employed",
    ENCLOSURE:"Space housing animals", ENROLMENT:"Study registration", EVENT:"Activity taking place",
    EVIDENCE:"File documenting work", FACILITY:"Amenity", FACULTY:"Academic division",
    FEDERAL_LOAN:"Government-funded branch", FLIGHT:"Air travel branch", FULL_TIME:"Salaried branch",
    FUNDER:"Source of money", FUNDING:"Contribution to an activity", GENERAL_BOOK:"General readership branch",
    GUEST:"Person making a reservation", HOLDING:"Link between items and storage locations",
    HOTEL:"Accommodation branch", INSTRUMENT:"Equipment being tracked", INVOICE:"Transaction document",
    INVOICE_LINE:"Item on the document", ITEM:"Item sold", KID_MEMBER:"Younger membership branch",
    LABORATORY:"Workroom holding instruments", LECTURER:"Person teaching", LOAN:"Borrowing agreement",
    LONG_TERM:"Extended-stay branch", MAINTENANCE:"Service visit", MAINTENANCE_TYPE:"Kind of service performed", MECHANIC:"Person servicing vehicles",
    MEMBER:"Person registered with the organisation", MEMBERSHIP:"Person and group link", MENU:"Selection offered by a restaurant",
    MONITOR:"Animal and keeper assignment", OFFICER:"Person overseeing operations", ORDER:"Purchase record",
    ORDER_HEADER:"Transaction header", ORDER_ITEM:"Product listed on a purchase", ORDER_LINE:"Line on a purchase",
    ORGANISATION:"Awarding body", PACKAGE:"Bundle offered to customers", PARTICIPATION:"Person joining an activity",
    PART_TIME:"Hours-based branch", PASSPORT:"Travel document", PATIENT:"Person receiving care",
    PAYMENT:"Money received", PRESCRIPTION:"Medication instructions", PRIVATE_LOAN:"Privately funded branch",
    PRODUCT:"Catalogue item", PROFESSOR:"Academic staff member", PROJECT:"Work being planned",
    PURCHASE:"Buying transaction", RAW_MATERIAL:"Input for production", RECEIPT:"Proof of purchase",
    RECEIPT_BOOK:"Numbered booklet", RECEIPT_LINE:"Item listed on a receipt", RESERVATION:"Room being held",
    RESTAURANT:"Place offering meals", REVIEW:"Opinion submitted", REVIEWER:"Person giving an opinion",
    ROOM:"Space reserved for a guest", ROOM_FACILITY:"Amenity available in one room", SERVICE:"Extra offered",
    SPECIES:"Animal classification", SPONSOR:"Person or body providing funds", SPONSORSHIP:"Financial support for one animal",
    SPORT:"Competition event", STAFF:"Person working for the organisation", STOCK:"Goods being held",
    STUDENT:"Person studying", SUPPLIER:"Provider of goods", SUPPLY:"Provider and material link",
    TEACHING:"Teaching assignment", TOY:"Item made for play", TOY_MANUFACTURER:"Company making the items",
    TRANSIENT:"Short-stay branch", TRAVEL_INSURANCE:"Coverage branch", TSHIRT:"Garment in the catalogue",
    TSHIRT_ORDER:"Garment listed on a purchase", T_SHIRT:"Garment in the catalogue", VEHICLE:"Item being serviced", VENUE:"Site hosting an event",
    VILLA:"Property available to book", VILLA_FACILITY:"Amenity at one property",
    WARD:"Hospital unit", WAREHOUSE:"Goods storage site", WORKER:"Person assigned to a job",
    YOUTH_MEMBER:"Older membership branch", ZOOKEEPER:"Person caring for animals"
  };

  function adapt(source) {
    const {id,entities,links,hierarchy,chen,slots:oldSlots} = source;
    const subtypes = new Set(hierarchy.flatMap(([, , , , children]) => Object.keys(children)));
    const tiles = {};
    const schema = Object.fromEntries(Object.entries(entities).map(([name,fields],i) => {
      return [name,{
        label:captions[name] || "Record " + (i+1),
        fields:Object.fromEntries(fields.map(field=>[field.name,roleFor(field.role)]))
      }];
    }));
    const slots = [];
    const answer = {};
    const legacy = {};
    const oldByKind = kind => Object.entries(oldSlots).filter(([,spec])=>spec.kind===kind).map(([key])=>key);
    function add(key,kind,label,expected,old) {
      slots.push({id:key,kind,label,hint:{
        entity:"Which entity owns these facts?",end:"Hold one record fixed and count how many can be linked at the opposite end.",
        line:"Does the foreign key form part of the child’s primary key?",
        category:"Can a record belong to more than one subtype?",
        bars:"Can a record exist in the supertype without a subtype?",
        chenEnd:"Use the business rule to decide whether this end shows one or many.",
        chenPair:"Read the rule from both ends, then choose the matching connectivity.",
        verb:"Choose the verb that describes this relationship.",
        oval:"Use the wording to identify the attribute represented by this oval."
      }[kind]});
      answer[key]=expected;
      if(old)legacy[key]=old;
    }
    function addEntity(key,name,label,old){
      tiles[entity(name)]={kind:"entity",label:name,ink:subtypes.has(name)?"subtype":"entity"};
      add(key+"Name","entity",label,entity(name),old);
    }
    function addAttribute(name){
      tiles[attribute(name)]={kind:"attribute",label:name,field:name};
    }
    const legacyNames=oldByKind("Entity");
    const linksForBoard=[];
    const hierarchyForBoard=[];
    const chenRows=[];
    let board="network";
    if (source.connectivities) {
      board="chen-connectivity";
      for(const label of ["1:1","1:M","M:N"])tiles["chenPair:"+label]={kind:"chenPair",label};
      source.connectivities.forEach(([left,verb,right,expected,rule],i)=>{
        const key="connectivity"+i;
        add(key,"chenPair",left+" "+verb+" "+right,"chenPair:"+expected);
        chenRows.push({left,verb,right,rule,pair:key});
      });
    } else if (chen.length) {
      const relationship=oldByKind("Relationship");
      const cardinalities=oldByKind("Cardinality");
      if (chen[0].length===2) {
        board="chen-attributes";
        const cardKeys=legacyNames.map((old,i)=>{
          const key="chenEntity"+i;
          addEntity(key,oldSlots[old].value,"Entity "+(i+1),old);
          return key+"Name";
        });
        const ovals=oldByKind("Attribute").map((old,i)=>{
          const name=oldSlots[old].value,key="oval"+i,tile="oval:"+name;
          tiles[tile]={kind:"oval",label:name,ink:"attribute"};
          add(key,"oval","Attribute "+(i+1),tile,old);
          return key;
        });
        tiles["verb:has"]={kind:"verb",label:"has"};
        add("chenVerb0","verb","Relationship between employee and phone records","verb:has",relationship[0]);
        chenRows.push({entities:cardKeys,ovals,verb:"chenVerb0"});
      } else {
        board="chen";
        for(const label of ["1","M","N"])tiles["chenEnd:"+label]={kind:"chenEnd",label};
        chen.forEach(([left,verb,right,leftEnd,rightEnd],i)=>{
          const l="chenLeft"+i,r="chenRight"+i;
          addEntity(l,left,"First Chen entity",legacyNames[2*i]);
          addEntity(r,right,"Second Chen entity",legacyNames[2*i+1]);
          tiles["verb:"+verb]={kind:"verb",label:verb};
          const rel="chenVerb"+i,le="chenStart"+i,ri="chenEnd"+i;
          add(rel,"verb","Chen relationship","verb:"+verb,relationship[i]);
          add(le,"chenEnd","Connectivity at the first entity","chenEnd:"+leftEnd,cardinalities[2*i]);
          add(ri,"chenEnd","Connectivity at the second entity","chenEnd:"+rightEnd,cardinalities[2*i+1]);
          chenRows.push({left:l+"Name",right:r+"Name",verb:rel,ends:[le,ri]});
        });
      }
    } else {
      for(const [i,[name,fields]] of Object.entries(entities).entries()){
        addEntity(name,name,schema[name].label,legacyNames[i]);
        fields.forEach(field=>addAttribute(field.name));
      }
      [commonTiles.PK,commonTiles.FK].forEach(tile=>{tiles[tile.label]=tile;});
      if(links.length){
        for(const key of [...Object.values(ends),"solid","dashed"])tiles[key]=commonTiles[key];
        links.forEach((link,i)=>{
          const {parent,child,verb,fk} = link;
          const exactKey = entities[child].find(field=>field.name===fk);
          const [start,line,finish]=["link"+i+"Parent","link"+i+"Line","link"+i+"Child"];
          const name=schema[parent].label+" "+verb+" "+schema[child].label;
          add(start,"end",name+" · first end",ends[link.ends[0]],"end"+i+"_0");
          add(finish,"end",name+" · second end",ends[link.ends[1]],"end"+i+"_1");
          add(line,"line",name+" · line",exactKey.pk?"solid":"dashed","strength"+i);
          linksForBoard.push({...link,slots:[start,line,finish]});
        });
      }
      if(hierarchy.length){
        for(const key of ["d","o","partial","total"])tiles[key]=commonTiles[key];
        const circles=oldByKind("Subtype rule"),bars=oldByKind("Completeness");
        hierarchy.forEach(([parent,discriminator,circle,completeness,children],i)=>{
          const membership="hierarchy"+i+"Category", required="hierarchy"+i+"Bars";
          add(membership,"category",schema[parent].label+" · membership",circle,circles[i]);
          add(required,"bars",schema[parent].label+" · completeness",completeness,bars[i]);
          hierarchyForBoard.push({parent,discriminator,children,membership,required});
        });
      }
    }
    const activeSchema=board==="network"?schema:{};
    return {...source,board,tiles,palette:Object.keys(tiles).sort((a,b)=>tiles[a].label.localeCompare(tiles[b].label)),
      schema:activeSchema,slots,oldSlots,answers:[answer],legacy,linksForBoard,hierarchyForBoard,chenRows,
      explanation:"Your diagram matches the suggested model."};
  }

  function migrate(exercise,store) {
    if (exercise.connectivities) {
      const old=store.read("ict200-feb-chen",{});
      return {placed:Object.fromEntries(exercise.chenRows.flatMap(({pair},i)=>old[i]?[[pair,"chenPair:"+old[i]]]:[])),
        fields:{},group:"chenPair",responses:{}};
    }
    const prior=store.read("ict200-erd-archive-"+exercise.id,null);
    if(!prior)return null;
    const placed={};
    const fields={};
    const {tiles,legacy,slots:specs}=exercise;
    function tileFor(kind,value){
      if(kind==="end")return ends[value];
      if(kind==="line")return value==="Identifying"?"solid":value==="Non-identifying"?"dashed":null;
      if(kind==="bars")return value==="══"?"total":value==="─"?"partial":null;
      if(kind==="category")return value;
      return kind+":"+value;
    }
    for(const {id,kind} of specs){
      const old=prior.placed?.[legacy[id]];
      if(!old)continue;
      const tile=tileFor(kind,old);
      if(tiles[tile]?.kind===kind)placed[id]=tile;
    }
    if(exercise.board==="network"){
      for(const [key,spec] of Object.entries(exercise.oldSlots)){
        if(spec.kind!=="Attribute" || !spec.owner)continue;
        const field=prior.placed?.[key];
        if(!tiles[attribute(field)])continue;
        const keyId="s"+(Number(key.slice(1))-1);
        const roles=prior.placed[keyId] || "";
        const rows=fields[spec.owner] ||= [];
        if(!rows.some(([name])=>name===field))rows.push([field,["PK","FK"].filter(role=>roles.includes(role))]);
      }
    }
    const group={Entity:"entity",Attribute:exercise.board==="chen-attributes"?"oval":"attribute",Key:"key",
      Relationship:"verb",Cardinality:exercise.board==="network"?"end":"chenEnd","Line style":"line","Subtype rule":"category",Completeness:"bars"}[prior.kind];
    return {placed,fields,group,responses:prior.responses || {}};
  }

  globalThis.ICT200_ERD_ARCHIVE_PRACTICE={adapt,migrate};
})();
