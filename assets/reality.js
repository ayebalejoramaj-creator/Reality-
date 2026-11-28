(() => {
  'use strict';

  const STORAGE_KEY = 'realityPilotState_v3';
  const defaults = {
    name: 'Player', age: 18, location: 'Choose your location', currency: 'UGX',
    cash: 500000, day: 1, minutes: 495,
    health: 92, happiness: 88, energy: 90, hunger: 25, fitness: 55, hygiene: 90,
    relationships: { Amara: 62, Daniel: 48, Joan: 70 },
    posts: ['Your new chapter begins. What will you make of it?'],
    job: null, experience: 0, studyHours: 0, skills: { Communication: 0, Digital: 0, ProblemSolving: 0 },
    inventory: ['Phone', 'Everyday clothes'], expenses: [], completedTasks: [], lastAction: 'You woke up and started a new day.'
  };

  const clone = value => JSON.parse(JSON.stringify(value));
  let state;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    state = saved ? { ...clone(defaults), ...saved,
      relationships: { ...defaults.relationships, ...(saved.relationships || {}) },
      skills: { ...defaults.skills, ...(saved.skills || {}) },
      posts: Array.isArray(saved.posts) ? saved.posts : clone(defaults.posts),
      expenses: Array.isArray(saved.expenses) ? saved.expenses : [],
      completedTasks: Array.isArray(saved.completedTasks) ? saved.completedTasks : []
    } : clone(defaults);
  } catch { state = clone(defaults); }
  if (state.name === 'Joram') state.name = 'Player';
  if (state.location === 'Kampala, Uganda') state.location = 'Choose your location';

  let activePage = 'home';
  let toastTimer;
  const $ = selector => document.querySelector(selector);
  const clamp = value => Math.max(0, Math.min(100, Math.round(value)));
  const money = amount => `${state.currency} ${Math.round(amount).toLocaleString()}`;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  const pageInfo = {
    life: ['Life', 'Your daily living, wellbeing and routines.'],
    people: ['People', 'Friends, relationships and your social circle.'],
    world: ['World', 'Explore your surroundings and make your own plans.'],
    work: ['Work', 'Find work, build experience and shape a career.'],
    study: ['Study', 'Build useful knowledge, skills and qualifications.'],
    finance: ['Finance', 'Manage your money and everyday spending.'],
    more: ['More', 'Your profile, possessions, achievements and settings.']
  };

  const jobs = [
    { id:'shop', title:'Retail Assistant', sector:'Retail & customer service', pay:45000, skill:'Communication', detail:'Help customers and support daily shop operations.' },
    { id:'support', title:'Junior IT Support', sector:'Technology', pay:70000, skill:'Digital', detail:'Assist people with basic computer and software issues.' },
    { id:'intern', title:'Office Intern', sector:'Business & administration', pay:55000, skill:'ProblemSolving', detail:'Support a team while learning workplace skills.' },
    { id:'cafe', title:'Café Assistant', sector:'Hospitality', pay:40000, skill:'Communication', detail:'Serve customers and help run a neighbourhood café.' }
  ];

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateHeader();
  }
  function notify(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }
  function getTime() {
    const hour = Math.floor(state.minutes / 60) % 24;
    const minute = state.minutes % 60;
    return `${String(hour % 12 || 12).padStart(2,'0')}:${String(minute).padStart(2,'0')} ${hour >= 12 ? 'PM' : 'AM'}`;
  }
  function updateHeader() {
    const set = (selector, value) => { const el = $(selector); if (el) el.textContent = value; };
    set('#clock', getTime());
    set('#dayLabel', `Day ${state.day}`);
    set('#locationText', state.location);
    set('#cashText', money(state.cash));
    const hour = Math.floor(state.minutes / 60) % 24;
    set('#greeting', hour < 12 ? 'Good morning!' : hour < 17 ? 'Good afternoon!' : 'Good evening!');
    const meters = [['Health',state.health],['Happiness',state.happiness],['Energy',state.energy]];
    const homeMeters = $('#homeMeters');
    if (homeMeters) homeMeters.innerHTML = meters.map(([name,value]) =>
      `<div class="meter-row"><label>${name}</label><div class="meter"><i style="width:${clamp(value)}%"></i></div><span class="meter-value">${clamp(value)}%</span></div>`
    ).join('');
  }
  function card(title, body, extraClass='') {
    return `<article class="page-card ${extraClass}"><h2>${title}</h2>${body}</article>`;
  }
  function button(label, action, extra='') {
    return `<button class="action-button" data-action="${action}" ${extra}>${label}</button>`;
  }
  function rows(items) {
    return items.map(([label,value]) => `<div class="stat-line"><span>${label}</span><b>${value}</b></div>`).join('');
  }
  function meter(label, value) {
    const v = clamp(value);
    return `<div class="meter-row"><label>${label}</label><div class="meter"><i style="width:${v}%"></i></div><span class="meter-value">${v}%</span></div>`;
  }
  function advance(minutes, message) {
    state.minutes += minutes;
    while (state.minutes >= 1440) {
      state.minutes -= 1440;
      state.day += 1;
      state.energy = clamp(state.energy + 35);
      state.hunger = clamp(state.hunger + 24);
      state.hygiene = clamp(state.hygiene - 8);
      state.happiness = clamp(state.happiness - 2);
      state.completedTasks = [];
      state.lastAction = 'A new day has begun.';
    }
    if (message) state.lastAction = message;
    save();
    render(activePage);
  }
  function addExpense(label, amount) {
    state.cash = Math.max(0, state.cash - amount);
    state.expenses.unshift({ label, amount, day: state.day });
    state.expenses = state.expenses.slice(0, 12);
  }
  function completeTask(task) {
    if (!state.completedTasks.includes(task)) state.completedTasks.push(task);
  }

  function renderHome() {
    const list = $('#scheduleList');
    if (!list) return;
    const tasks = [
      ['Morning routine','Personal care and breakfast','▣','orange'],
      ['Build your future','Work, study or explore opportunities','◇','violet'],
      ['Move your body','Exercise or take a walk','✣','pink']
    ];
    list.innerHTML = tasks.map(([title,desc,icon,color],index) => {
      const key = ['routine','future','movement'][index];
      const done = state.completedTasks.includes(key);
      return `<div class="schedule-row"><span class="task-icon ${color}">${icon}</span><span><b>${title}</b><small>${desc}</small></span><i class="${done?'done':'pending'}">${done?'✓':''}</i></div>`;
    }).join('');
    updateHeader();
  }

  function render(page) {
    activePage = page;
    document.querySelectorAll('.side-nav button').forEach(el => el.classList.toggle('selected', el.dataset.page === page));
    const home = page === 'home';
    $('#homeScene').hidden = !home;
    $('#subpage').hidden = home;
    if (home) { renderHome(); return; }

    $('#pageTitle').textContent = pageInfo[page][0];
    $('#pageSubtitle').textContent = pageInfo[page][1];
    const balance = money(state.cash);
    let html = '';

    if (page === 'life') {
      const wellbeing = meter('Health',state.health)+meter('Happiness',state.happiness)+meter('Energy',state.energy)+meter('Hunger',100-state.hunger)+meter('Fitness',state.fitness)+meter('Hygiene',state.hygiene);
      const daily = `<p><b>Today:</b> ${escapeHTML(state.lastAction)}</p><p class="muted">Food, rest and activity affect your energy, health, mood and money.</p><div class="action-row">${button('Breakfast · UGX 5,000','meal')}${button('Exercise · 45 min','workout')}${button('Rest · 1 hour','rest')}${button('Take a shower · 15 min','shower')}${button('Walk · 30 min','walk')}${button('Mark morning routine done','routine')}</div>`;
      const routine = `<div class="feed-entry"><b>Morning</b><p>Eat, get ready and plan the day.</p></div><div class="feed-entry"><b>Afternoon</b><p>Work, study, run errands or explore.</p></div><div class="feed-entry"><b>Evening</b><p>Exercise, connect with people and rest.</p></div>`;
      html = card('Wellbeing',wellbeing)+card('Daily activities',daily)+card('Your routine',routine);
    }

    if (page === 'people') {
      const friends = Object.entries(state.relationships).map(([name,score]) =>
        `<div class="stat-line"><span>${escapeHTML(name)}<small class="muted"> · Friend</small></span><b>${score}/100</b></div>`
      ).join('');
      const social = `<p>Relationships grow through trust, communication and shared experiences. People have their own boundaries and schedules.</p><div class="action-row">${button('Message Amara','message')}${button('Call Daniel','call')}${button('Meet Joan','meet')}</div>`;
      const feed = state.posts.length ? state.posts.slice(0,5).map(post => `<div class="feed-entry">${escapeHTML(post)}</div>`).join('') : '<p>No recent updates.</p>';
      html = card('Your social circle',friends)+card('Connect with people',social)+card('Recent activity',feed);
    }

    if (page === 'world') {
      const current = `<p><b>${escapeHTML(state.location)}</b></p><p>Your current home base is an apartment. Choose an activity and decide how to spend your time.</p><div class="action-row">${button('Visit the park','park')}${button('Visit a café · UGX 8,000','cafe')}${button('Explore nearby streets','walk')}${button('Set my location','location')}</div>`;
      const places = `<div class="feed-entry"><b>City park</b><p>Walk, exercise and clear your head.</p></div><div class="feed-entry"><b>Neighbourhood café</b><p>Buy refreshments and spend time around other people.</p></div><div class="feed-entry"><b>Community spaces</b><p>Discover activities and meet people as the world expands.</p></div>`;
      html = card('Your current world',current)+card('Places to explore',places)+card('Your day',`<p>${escapeHTML(state.lastAction)}</p><p class="muted">Local weather and live events are not connected in this pilot.</p>`);
    }

    if (page === 'work') {
      const current = state.job
        ? `<p><b>${escapeHTML(state.job.title)}</b><br><span class="muted">${escapeHTML(state.job.sector)}</span></p>${rows([['Pay per shift',money(state.job.pay)],['Experience',state.experience+' XP'],['Required skill',state.job.skill]])}<div class="action-row">${button('Work a shift · 4 hours','workshift')}${button('Leave this job','leavejob')}</div>`
        : `<p>You haven't chosen a job yet. Explore entry-level opportunities and start building experience.</p><div class="muted">Choosing a job is optional. You can study, build skills or explore other paths first.</div>`;
      const listings = jobs.map(job => `<div class="feed-entry"><b>${job.title}</b><p>${job.detail}</p><small class="muted">${job.sector} · ${money(job.pay)} per shift</small><div class="action-row">${button('Apply','apply:'+job.id)}</div></div>`).join('');
      const career = `<p>Choose from professional, corporate, creative, technology, trades, public service, sport and independent work. More pathways will be added.</p><div class="action-row">${button('Build communication','skill-communication')}${button('Build digital skills','skill-digital')}${button('Build problem solving','skill-problem')}</div>`;
      html = card('Your work life',current)+card('Open opportunities',listings)+card('Career development',career);
    }

    if (page === 'study') {
      const learning = `<p>Study sessions develop knowledge and practical ability. They use time and energy, but help prepare you for work and future qualifications.</p><div class="action-row">${button('Study for 1 hour','study')}${button('Practise communication','skill-communication')}${button('Practise digital skills','skill-digital')}${button('Practise problem solving','skill-problem')}</div>`;
      const skills = rows(Object.entries(state.skills).map(([name,value]) => [name,`${value} / 100`]));
      const progress = rows([['Study hours',state.studyHours],['Experience',state.experience+' XP'],['Qualifications','Not yet earned']]);
      html = card('Learning activities',learning)+card('Your skills',skills)+card('Progress',progress);
    }

    if (page === 'finance') {
      const lastExpenses = state.expenses.length ? state.expenses.slice(0,5).map(x => `<div class="stat-line"><span>${escapeHTML(x.label)} <small class="muted">· Day ${x.day}</small></span><b>−${money(x.amount)}</b></div>`).join('') : '<p>No expenses recorded yet.</p>';
      const plan = `<p>This is a simulated pilot wallet. It is not connected to a real bank or mobile-money account.</p>${rows([['Available balance',balance],['Starting balance',money(defaults.cash)],['Recorded expenses',state.expenses.length]])}<div class="action-row">${button('Record transport · UGX 3,000','transport')}${button('Record personal expense · UGX 2,000','expense')}${button('Review spending','budget')}</div>`;
      const goals = `<p>Start with a simple goal. Your progress is saved in this browser.</p><div class="action-row">${button('Save UGX 10,000','save10')}${button('Save UGX 25,000','save25')}</div>`;
      html = card('Your money',plan)+card('Recent transactions',lastExpenses)+card('Savings goals',goals);
    }

    if (page === 'more') {
      const profile = rows([['Name',escapeHTML(state.name)],['Age',state.age],['Location',escapeHTML(state.location)],['Current day',state.day],['Character','Temporary placeholder']]);
      const inventory = state.inventory.map(item => `<div class="feed-entry">${escapeHTML(item)}</div>`).join('');
      const settings = `<p>Your pilot progress is saved locally in this browser.</p><div class="action-row">${button('Change location','location')}${button('Reset pilot','reset')}</div>`;
      html = card('Player profile',profile)+card('Possessions',inventory)+card('Settings & save data',settings);
    }

    $('#pageContent').innerHTML = html;
    updateHeader();
  }

  function perform(action) {
    if (action.startsWith('apply:')) {
      const job = jobs.find(item => item.id === action.split(':')[1]);
      if (!job) return;
      if (state.job) { notify('Leave your current job before applying elsewhere.'); return; }
      state.job = job;
      state.posts.unshift(`You accepted an opportunity as ${job.title}. A new chapter begins.`);
      save(); render(activePage); notify(`You got the ${job.title} position in this pilot.`); return;
    }
    if (action.startsWith('skill-')) {
      const key = action === 'skill-communication' ? 'Communication' : action === 'skill-digital' ? 'Digital' : 'ProblemSolving';
      if (state.energy < 8) { notify('You are too tired. Rest before practising.'); return; }
      state.skills[key] = clamp(state.skills[key] + 5);
      state.energy = clamp(state.energy - 8);
      advance(30,`You practised ${key.toLowerCase()}.`); notify(`${key} improved.`); return;
    }
    switch (action) {
      case 'advance': advance(60,'You let an hour pass.'); notify('One hour passed.'); return;
      case 'meal':
        if (state.cash < 5000) { notify('Not enough money for this meal.'); return; }
        addExpense('Breakfast',5000); state.hunger=clamp(state.hunger-35); state.energy=clamp(state.energy+8); state.happiness=clamp(state.happiness+2); completeTask('routine');
        advance(25,'You had a meal and feel more energised.'); notify('Meal completed · UGX 5,000 spent.'); return;
      case 'workout':
        if (state.energy < 18) { notify('You need more energy before exercising.'); return; }
        state.energy=clamp(state.energy-18); state.fitness=clamp(state.fitness+4); state.happiness=clamp(state.happiness+3); state.health=clamp(state.health+1); completeTask('movement');
        advance(45,'You completed a workout.'); notify('Workout completed.'); return;
      case 'rest': state.energy=clamp(state.energy+28); state.happiness=clamp(state.happiness+1); advance(60,'You rested for an hour.'); notify('You feel a little more rested.'); return;
      case 'shower': state.hygiene=clamp(state.hygiene+30); advance(15,'You took a shower and got ready.'); notify('You feel refreshed.'); return;
      case 'walk': state.energy=clamp(state.energy-8); state.happiness=clamp(state.happiness+4); completeTask('movement'); advance(30,'You took a walk around the neighbourhood.'); notify('You explored the neighbourhood.'); return;
      case 'routine': completeTask('routine'); save(); render(activePage); notify('Morning routine marked complete.'); return;
      case 'message':
        state.relationships.Amara=clamp(state.relationships.Amara+3); state.posts.unshift('You sent Amara a thoughtful message.'); advance(5,'You checked in with Amara.'); notify('Message sent.'); return;
      case 'call':
        state.relationships.Daniel=clamp(state.relationships.Daniel+4); state.posts.unshift('You had a good phone conversation with Daniel.'); advance(15,'You called Daniel.'); notify('Call completed.'); return;
      case 'meet':
        if (state.cash < 3000) { notify('You need UGX 3,000 for transport.'); return; }
        addExpense('Meet-up transport',3000); state.relationships.Joan=clamp(state.relationships.Joan+5); state.happiness=clamp(state.happiness+4); advance(60,'You spent time with Joan.'); notify('You had a nice time together.'); return;
      case 'park': state.happiness=clamp(state.happiness+5); state.energy=clamp(state.energy-7); completeTask('movement'); advance(45,'You spent time at the park.'); notify('A refreshing visit to the park.'); return;
      case 'cafe':
        if (state.cash < 8000) { notify('Not enough money for the café.'); return; }
        addExpense('Café visit',8000); state.happiness=clamp(state.happiness+4); advance(50,'You visited a neighbourhood café.'); notify('You enjoyed a café break.'); return;
      case 'study':
        if (state.energy < 10) { notify('You are too tired to study effectively.'); return; }
        state.studyHours += 1; state.energy=clamp(state.energy-10); state.skills.ProblemSolving=clamp(state.skills.ProblemSolving+2); advance(60,'You completed a focused study session.'); notify('Study session completed · progress saved.'); return;
      case 'workshift':
        if (!state.job) { notify('Choose a job first.'); return; }
        if (state.energy < 25) { notify('You need more energy before taking a shift.'); return; }
        state.cash += state.job.pay; state.experience += 10; state.energy=clamp(state.energy-25); state.hunger=clamp(state.hunger+10); state.skills[state.job.skill]=clamp(state.skills[state.job.skill]+3);
        state.posts.unshift(`You completed a shift as ${state.job.title} and earned ${money(state.job.pay)}.`);
        advance(240,`You worked a shift as ${state.job.title}.`); notify(`Shift complete · ${money(state.job.pay)} earned.`); return;
      case 'leavejob':
        if (!state.job) return;
        state.posts.unshift(`You left your position as ${state.job.title}.`);
        state.job=null; save(); render(activePage); notify('You left your job.'); return;
      case 'transport':
        if (state.cash < 3000) { notify('Insufficient balance.'); return; }
        addExpense('Transport',3000); save(); render(activePage); notify('Transport expense recorded.'); return;
      case 'expense':
        if (state.cash < 2000) { notify('Insufficient balance.'); return; }
        addExpense('Personal expense',2000); save(); render(activePage); notify('Expense recorded.'); return;
      case 'save10': case 'save25': {
        const amount = action === 'save10' ? 10000 : 25000;
        if (state.cash < amount) { notify('Not enough available money.'); return; }
        state.cash -= amount; state.inventory = state.inventory.filter(item => !item.startsWith('Savings:'));
        state.inventory.push(`Savings: ${money(amount)} set aside`); save(); render(activePage); notify(`${money(amount)} moved into simulated savings.`); return;
      }
      case 'budget':
        notify(`Available balance: ${money(state.cash)} · ${state.expenses.length} recorded expenses.`); return;
      case 'location': {
        const value = window.prompt('Enter the character’s current city and country:', state.location);
        if (value && value.trim()) { state.location=value.trim(); save(); render(activePage); notify('Location updated for this pilot.'); }
        return;
      }
      case 'profile': notify(`${state.name}, age ${state.age} · temporary pilot identity`); return;
      case 'reset':
        if (window.confirm('Reset Reality pilot progress in this browser?')) {
          localStorage.removeItem(STORAGE_KEY); state=clone(defaults); save(); render('home'); notify('Pilot progress reset.');
        }
        return;
      default: return;
    }
  }

  document.addEventListener('click', event => {
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) { render(pageButton.dataset.page); return; }
    const actionButton = event.target.closest('[data-action]');
    if (actionButton) perform(actionButton.dataset.action);
  });

  updateHeader();
  render('home');
})();