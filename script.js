(function(){
  var KEY="etudiants.v1";
  var FILIERES={"Informatique":"#2D5BFF","Gestion":"#D17A00","Droit":"#8A3FFC",
    "Médecine":"#D6336C","Lettres":"#1E8E5A"};
  var NIVEAUX=["L1","L2","L3","M1","M2"];
  var $=function(id){return document.getElementById(id)};
  var state={q:"",fil:"",niv:"",sort:"nom",asc:true,editId:null,delId:null,justAdded:null};

  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
  function norm(s){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}

  function seed(){
    var base=[["Amina","Ben Salah","amina.bensalah@univ.tn","Informatique","L3",16.4],
      ["Karim","Trabelsi","karim.trabelsi@univ.tn","Gestion","M1",13.2],
      ["Lina","Haddad","lina.haddad@univ.tn","Droit","L2",14.75],
      ["Youssef","Mansour","youssef.mansour@univ.tn","Médecine","M2",15.1],
      ["Sarra","Gharbi","sarra.gharbi@univ.tn","Lettres","L1",11.8],
      ["Omar","Jlassi","omar.jlassi@univ.tn","Informatique","M1",12.6]];
    return base.map(function(b,i){return{id:uid(),prenom:b[0],nom:b[1],email:b[2],
        filiere:b[3],niveau:b[4],moyenne:b[5],created:Date.now()-i*1000}});
  }
  function load(){
    try{var r=localStorage.getItem(KEY);if(r){var a=JSON.parse(r);if(Array.isArray(a))return a}}catch(e){}
    return seed();
  }
  var data=load();
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){toast("Sauvegarde locale indisponible")}
  }
  save();

  function toast(msg){
    var t=$("toast");t.textContent=msg;t.classList.add("show");
    clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove("show")},2200);
  }

  function fillSelect(sel,items,first){
    sel.innerHTML="";
    if(first){var o=document.createElement("option");o.value="";o.textContent=first;sel.appendChild(o)}
    items.forEach(function(v){var o=document.createElement("option");o.value=v;o.textContent=v;sel.appendChild(o)});
  }
  fillSelect($("fFil"),Object.keys(FILIERES),"Toutes les filières");
  fillSelect($("fNiv"),NIVEAUX,"Tous les niveaux");
  fillSelect($("filiere"),Object.keys(FILIERES));
  fillSelect($("niveau"),NIVEAUX);

  function visible(){
    var q=norm(state.q.trim());
    var list=data.filter(function(s){
      if(state.fil&&s.filiere!==state.fil)return false;
      if(state.niv&&s.niveau!==state.niv)return false;
      if(q&&norm(s.prenom+" "+s.nom+" "+s.email).indexOf(q)<0)return false;
      return true;
    });
    var k=state.sort;
    list.sort(function(a,b){
      var r=(k==="moyenne"||k==="created")?a[k]-b[k]:a[k].localeCompare(b[k],"fr",{sensitivity:"base"});
      return state.asc?r:-r;
    });
    return list;
  }

  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

  function card(s){
    var c=el("article","card");
    c.style.setProperty("--c",FILIERES[s.filiere]||"#2D5BFF");
    c.dataset.id=s.id;
    if(s.id===state.justAdded)c.classList.add("new");
    var top=el("div","top");
    top.appendChild(el("div","badge",(s.prenom[0]||"")+(s.nom[0]||"")));
    var id=el("div");
    id.appendChild(el("div","name",s.prenom+" "+s.nom));
    id.appendChild(el("div","mail",s.email));
    top.appendChild(id);
    var tags=el("div","tags");
    tags.appendChild(el("span","tag",s.filiere));
    tags.appendChild(el("span","tag",s.niveau));
    var m=el("div","meter");
    var tr=el("div","track");var f=el("div","fill");f.style.width=Math.min(100,s.moyenne/20*100)+"%";tr.appendChild(f);
    m.appendChild(tr);m.appendChild(el("b",null,s.moyenne.toFixed(2)+"/20"));
    var acts=el("div","acts");
    var e=el("button","ghost","Modifier");e.type="button";e.dataset.act="edit";
    var d=el("button","ghost","Supprimer");d.type="button";d.dataset.act="del";
    acts.appendChild(e);acts.appendChild(d);
    [top,tags,m,acts].forEach(function(x){c.appendChild(x)});
    return c;
  }

  function render(){
    var list=visible(),g=$("grid");
    g.innerHTML="";
    if(!list.length){
      var em=el("div","empty");
      em.appendChild(el("h2",null,data.length?"Aucun résultat":"Aucun étudiant enregistré"));
      em.appendChild(el("p",null,data.length?"Modifiez la recherche ou les filtres pour voir d’autres fiches.":"Ajoutez une première fiche pour démarrer."));
      g.appendChild(em);
    }else{
      list.forEach(function(s){g.appendChild(card(s))});
    }
    state.justAdded=null;
    $("sCount").textContent=list.length;
    $("sLabel").textContent=list.length>1?"étudiants affichés":"étudiant affiché";
    $("sAvg").textContent=list.length?(list.reduce(function(a,s){return a+s.moyenne},0)/list.length).toFixed(2):"–";
    $("dir").textContent=state.sort==="moyenne"||state.sort==="created"?(state.asc?"0 → 9":"9 → 0"):(state.asc?"A → Z":"Z → A");
  }

  // Recherche, filtres, tri
  $("q").addEventListener("input",function(e){state.q=e.target.value;render()});
  $("fFil").addEventListener("change",function(e){state.fil=e.target.value;render()});
  $("fNiv").addEventListener("change",function(e){state.niv=e.target.value;render()});
  $("sort").addEventListener("change",function(e){state.sort=e.target.value;state.asc=e.target.value!=="created"&&e.target.value!=="moyenne"?true:false;render()});
  $("dir").addEventListener("click",function(){state.asc=!state.asc;render()});

  // Formulaire (ajout / modification)
  var fields=["prenom","nom","email","moyenne"];
  function setErr(id,msg){
    var i=$(id);i.setAttribute("aria-invalid",msg?"true":"false");
    i.parentNode.querySelector(".err").textContent=msg||"";
  }
  function openForm(s){
    state.editId=s?s.id:null;
    $("dTitle").textContent=s?"Modifier la fiche":"Nouvel étudiant";
    fields.forEach(function(f){$(f).value=s?s[f]:"";setErr(f,"")});
    $("filiere").value=s?s.filiere:Object.keys(FILIERES)[0];
    $("niveau").value=s?s.niveau:NIVEAUX[0];
    $("dlg").showModal();$("prenom").focus();
  }
  $("add").addEventListener("click",function(){openForm(null)});
  $("cancel").addEventListener("click",function(){$("dlg").close()});

  $("form").addEventListener("submit",function(ev){
    ev.preventDefault();
    var v={prenom:$("prenom").value.trim(),nom:$("nom").value.trim(),email:$("email").value.trim(),moyenne:parseFloat($("moyenne").value)};
    var ok=true;
    setErr("prenom",v.prenom?"":"Indiquez le prénom.");
    setErr("nom",v.nom?"":"Indiquez le nom.");
    var mailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email);
    var dup=data.some(function(s){return s.id!==state.editId&&s.email.toLowerCase()===v.email.toLowerCase()});
    setErr("email",!mailOk?"Saisissez une adresse e-mail valide.":(dup?"Cette adresse existe déjà.":""));
    var mOk=!isNaN(v.moyenne)&&v.moyenne>=0&&v.moyenne<=20;
    setErr("moyenne",mOk?"":"La moyenne doit être comprise entre 0 et 20.");
    ok=v.prenom&&v.nom&&mailOk&&!dup&&mOk;
    if(!ok)return;
    v.filiere=$("filiere").value;v.niveau=$("niveau").value;
    if(state.editId){
      var s=data.filter(function(x){return x.id===state.editId})[0];
      Object.assign(s,v);toast("Fiche modifiée");
    }else{
      var n=Object.assign({id:uid(),created:Date.now()},v);
      data.push(n);state.justAdded=n.id;toast("Fiche ajoutée");
    }
    save();$("dlg").close();render();
  });

  // Suppression avec confirmation et animation de sortie
  $("grid").addEventListener("click",function(e){
    var b=e.target.closest("button[data-act]");if(!b)return;
    var id=b.closest(".card").dataset.id;
    var s=data.filter(function(x){return x.id===id})[0];if(!s)return;
    if(b.dataset.act==="edit")openForm(s);
    else{state.delId=id;$("delMsg").textContent=s.prenom+" "+s.nom+" sera retiré(e) du registre.";$("del").showModal()}
  });
  $("delNo").addEventListener("click",function(){$("del").close()});
  $("delYes").addEventListener("click",function(){
    var id=state.delId;$("del").close();
    var c=$("grid").querySelector('[data-id="'+id+'"]');
    function done(){
      data=data.filter(function(x){return x.id!==id});save();render();toast("Fiche supprimée");
    }
    if(c){c.classList.add("leaving");setTimeout(done,330)}else done();
  });

  // Fermeture au clic sur le fond
  ["dlg","del"].forEach(function(i){
    $(i).addEventListener("click",function(e){if(e.target===this)this.close()});
  });

  render();
})();