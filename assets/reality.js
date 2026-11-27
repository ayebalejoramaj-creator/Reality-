(() => {
  const KEY = "reality_standalone_pilot_v1";
  const initial = {
    name:"Joram", age:18, location:"Kampala, Uganda", currency:"UGX", cash:500000,
    day:1, minutes:495, health:92, happiness:88, energy:90, hunger:25,
    fitness:55, hygiene:90, mood:"Good", job:"Exploring opportunities",
    relationships:{Amara:62, Daniel:48, Joan:70}, completed:[], posts:[],
    living:"Apartment", lastSaved:Date.now()
  };
  let state = load();
  const $ = s => document.querySelector(s);
  const pageTitle = $("#pageTitle"), pageSubtitle=$("#pageSubtitle"), content=$("#pageContent");
  const pages = {
    life:["Life","Your daily needs, routines and wellbeing."],
    people:["People","Friendships, relationships and your social circle."],
    world:["World","Your location, local life and places to explore."],
    work:["Work","Careers, jobs, businesses and professional development."],
    study:["Study","Build qualifications, knowledge and practical skills."],
    finance:["Finance","Manage your money and make financial decisions."],
    more:["More","Your profile, possessions, records and settings."]
  };
  function load(){try{return {...initial,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return {...initial}}}
  function save(){state.lastSaved=Date.now();localStorage.setItem(KEY,JSON.stringify(state));updateTop()}
  function money(n){return `${state.currency} ${Math.round(n).toLocaleString()}`}
  function clock(){let h=Math.floor(state.minutes/60)%24,m=state.minutes%60;return `${String((h%12)||12).padStart(2,"0")}:${String(m).padStart(2,"0")} ${h>=12?"PM":"AM"}`}
  function updateTop(){
    $("#dateLabel").textContent=`Day ${state.day}`;
    $("#timeLabel").textContent=clock();
    $("#locationLabel").textContent=state.location;
    $("#moneyLabel").textContent=money(state.cash);
  }
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
  function card(title,body,cls=""){return `<article class="glass ${cls}"><h2>${title}</h2>${body}</article>`}
  function meter(label,value){return `<div class="stat"><div style="flex:1"><b>${label}</b><div class="meter"><i style="width:${value}%"></i></div></div><strong>${value}%</strong></div>`}
  function button(label,action){return `<button class="action" data-action="${action}">${label}</button>`}
  function render(page="life"){
    if(page==="home"){ $("#appScreen").classList.remove("active");$("#homeScreen").classList.add("active");return; }
    $("#homeScreen").classList.remove("active");$("#appScreen").classList.add("active");
    pageTitle.textContent=pages[page]?.[0]||"Life";pageSubtitle.textContent=pages[page]?.[1]||"";
    document.querySelectorAll(".rail button").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
    const needs = `<div class="stat"><span>Hunger</span><b>${state.hunger}%</b></div>${meter("Health",state.health)}${meter("Happiness",state.happiness)}${meter("Energy",state.energy)}${meter("Fitness",state.fitness)}${meter("Hygiene",state.hygiene)}`;
    const quick = `<div class="action-row">${button("Eat a meal","meal")}${button("Work out","workout")}${button("Rest","rest")}${button("Shower","shower")}${button("Walk outside","walk")}</div>`;
    let html="";
    if(page==="life") html=card("Your wellbeing",needs,"wide")+card("Daily activities",`<p>Small choices shape your health, energy, mood and daily routine.</p>${quick}`)+card("Today’s schedule",`<div class="feed-item"><b>Morning</b><span class="muted">Breakfast, personal care and planning</span></div><div class="feed-item"><b>Afternoon</b><span class="muted">Work, study or explore opportunities</span></div><div class="feed-item"><b>Evening</b><span class="muted">Exercise, friends and downtime</span></div>`);
    if(page==="people") html=card("Your social circle",Object.entries(state.relationships).map(([n,v])=>`<div class="stat"><span><b>${n}</b><small class="muted">Friend · ${v>=65?"Close":v>=45?"Developing":"Distant"}</small></span><b>${v}/100</b></div>`).join(""),"wide")+card("Stay connected",`<p>Relationships grow through time, trust, communication and shared experiences.</p>${button("Message Amara","message")}${button("Meet a friend","meet")}`)+card("Your feed",state.posts.length?state.posts.map(p=>`<div class="feed-item">${p}</div>`).join(""):`<p>No new posts yet. Your social world will become more active as the pilot develops.</p>`);
    if(page==="world") html=card("Your current location",`<h2>${state.location}</h2><p>Local conditions: mostly sunny, 24°C (pilot placeholder).</p><p>Home: ${state.living}</p>${button("Explore neighbourhood","walk")}${button("Plan a trip","travel")}`,"wide")+card("Around you",`<div class="feed-item"><b>Community café</b><span class="muted">Meet people and buy refreshments</span></div><div class="feed-item"><b>City park</b><span class="muted">Walk, exercise or meet friends</span></div><div class="feed-item"><b>Local opportunities</b><span class="muted">Events and activities will expand in later builds</span></div>`);
    if(page==="work") html=card("Career direction",`<p><b>${state.job}</b></p><p>Explore employment, skilled trades, creative work, technology, public service, sport or entrepreneurship.</p>${button("Browse opportunities","jobs")}${button("Start a small business","business")}`,"wide")+card("Work profile",`<div class="stat"><span>Experience</span><b>Beginner</b></div><div class="stat"><span>Reputation</span><b>New</b></div><div class="stat"><span>Current status</span><b>Exploring</b></div>`);
    if(page==="study") html=card("Learning and qualifications",`<p>Build knowledge, practical skills and qualifications that open new paths.</p>${button("Study for one hour","study")}${button("Practise a skill","skill")}`,"wide")+card("Development",`<div class="stat"><span>Learning habit</span><b>Ready to begin</b></div><div class="stat"><span>Current qualification</span><b>Not set</b></div>`);
    if(page==="finance") html=card("Your finances",`<div class="stat"><span>Available balance</span><b>${money(state.cash)}</b></div><div class="stat"><span>Currency</span><b>${state.currency}</b></div><p>Financial decisions in this pilot are simulated and do not connect to real accounts.</p>${button("Record small expense","expense")}${button("Review budget","budget")}`,"wide")+card("Financial habits",`<p>Track spending, plan for transport, food and personal goals. Investment and business systems will be added in later stages.</p>`);
    if(page==="more") html=card("Player profile",`<div class="stat"><span>Name</span><b>${state.name}</b></div><div class="stat"><span>Age</span><b>${state.age}</b></div><div class="stat"><span>Home</span><b>${state.living}</b></div><div class="stat"><span>Location</span><b>${state.location}</b></div>${button("Edit demo location","location")}${button("Reset pilot progress","reset")}`,"wide")+card("Pilot information",`<p>This is a standalone prototype. It does not depend on the old Gme repository or its character creator.</p><p class="muted">Progress is saved in this browser using local storage.</p>`);
    content.innerHTML=html||card("Coming soon","This part of the pilot is being prepared.");
    updateTop();
  }
  function advance(mins){state.minutes+=mins;while(state.minutes>=1440){state.minutes-=1440;state.day++;state.energy=Math.min(100,state.energy+35);state.hunger=Math.min(100,state.hunger+25)}save();render(currentPage)}
  let currentPage="life";
  function act(a){
    switch(a){
      case "meal": if(state.cash<5000){toast("Not enough money for this meal.");return}state.cash-=5000;state.hunger=Math.max(0,state.hunger-35);state.energy=Math.min(100,state.energy+8);state.health=Math.min(100,state.health+1);advance(30);toast("You had a meal. UGX 5,000 spent.");return;
      case "workout":state.energy=Math.max(0,state.energy-22);state.fitness=Math.min(100,state.fitness+4);state.happiness=Math.min(100,state.happiness+2);advance(60);toast("Workout completed.");return;
      case "rest":state.energy=Math.min(100,state.energy+28);state.hunger=Math.min(100,state.hunger+8);advance(60);toast("You rested for an hour.");return;
      case "shower":state.hygiene=Math.min(100,state.hygiene+30);state.energy=Math.max(0,state.energy-2);advance(15);toast("You feel refreshed.");return;
      case "walk":state.energy=Math.max(0,state.energy-10);state.happiness=Math.min(100,state.happiness+4);advance(35);toast("You explored the neighbourhood.");return;
      case "message":state.relationships.Amara=Math.min(100,state.relationships.Amara+3);state.posts.unshift("You sent Amara a thoughtful message.");save();toast("Message sent.");break;
      case "meet":state.relationships.Amara=Math.min(100,state.relationships.Amara+5);state.cash=Math.max(0,state.cash-3000);advance(60);toast("You spent time with Amara.");return;
      case "study":state.energy=Math.max(0,state.energy-12);advance(60);toast("You completed a study session.");return;
      case "skill":state.energy=Math.max(0,state.energy-8);advance(30);toast("You practised a useful skill.");return;
      case "expense":state.cash=Math.max(0,state.cash-2000);save();toast("Small expense recorded: UGX 2,000.");break;
      case "budget":toast(`Available balance: ${money(state.cash)}`);break;
      case "jobs":state.job="Searching for first opportunities";save();toast("Career exploration started.");break;
      case "business":toast("Business ownership will be expanded in a later pilot build.");break;
      case "travel":toast("Travel planning will be expanded in a later pilot build.");break;
      case "location":{const v=prompt("Enter the pilot character's city and country:",state.location);if(v){state.location=v;save();toast("Demo location updated.");}break}
      case "profile":toast(`${state.name}, age ${state.age} · ${state.location}`);break;
      case "reset":if(confirm("Reset all Reality pilot progress in this browser?")){localStorage.removeItem(KEY);state={...initial};save();render("life");toast("Pilot reset.");}break;
    }
    render(currentPage);
  }
  document.addEventListener("click",e=>{
    const p=e.target.closest("[data-page]");if(p){currentPage=p.dataset.page;render(currentPage);return}
    const a=e.target.closest("[data-action]");if(a){act(a.dataset.action);return}
  });
  $("#advanceDay").addEventListener("click",()=>{advance(60);toast("One hour passed.")});
  updateTop();
  render("life");
})();