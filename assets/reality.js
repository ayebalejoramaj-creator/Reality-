(() => {
  const STORAGE_KEY = 'realityPilotState_v2';
  const defaults = {
    name: 'Player', age: 18, location: 'Choose your location', currency: 'UGX', cash: 500000,
    day: 1, minutes: 495, health: 92, happiness: 88, energy: 90, hunger: 25,
    fitness: 55, hygiene: 90,
    relationships: { Amara: 62, Daniel: 48, Joan: 70 }, posts: []
  };
  let state;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
  catch { state = { ...defaults }; }
  if (state.name === 'Joram') state.name = 'Player';
  if (state.location === 'Kampala, Uganda') state.location = 'Choose your location';
  let activePage = 'home';
  const $ = selector => document.querySelector(selector);
  const pageInfo = {
    life: ['Life', 'Your daily living, wellbeing and routines.'],
    people: ['People', 'Friends, relationships and your social circle.'],
    world: ['World', 'Your location, places, travel and local opportunities.'],
    work: ['Work', 'Careers, employment and businesses.'],
    study: ['Study', 'Education, qualifications and intelligence development.'],
    finance: ['Finance', 'Money, spending, assets and financial decisions.'],
    more: ['More', 'Your profile, possessions, achievements and settings.']
  };
  const money = amount => `${state.currency} ${Math.round(amount).toLocaleString()}`;
  function getTime() {
    const hour = Math.floor(state.minutes / 60) % 24;
    const minute = state.minutes % 60;
    const displayHour = hour % 12 || 12;
    return `${String(displayHour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
  }
  function updateHeader() {
    $('#clock').textContent = getTime();
    $('#dayLabel').textContent = `Day ${state.day}`;
    $('#locationText').textContent = state.location;
    $('#cashText').textContent = money(state.cash);
    const meters = [['Health', state.health], ['Happiness', state.happiness], ['Energy', state.energy]];
    $('#homeMeters').innerHTML = meters.map(([name, value]) => {
      return `<div class="meter-row"><label>${name}</label><div class="meter"><i style="width:${value}%"></i></div><span class="meter-value">${value}%</span></div>`;
    }).join('');
    const hour = Math.floor(state.minutes / 60) % 24;
    $('#greeting').textContent = hour < 12 ? 'Good morning!' : hour < 17 ? 'Good afternoon!' : 'Good evening!';
  }
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    updateHeader();
  }
  function notify(message) {
    const element = $('#toast');
    element.textContent = message;
    element.classList.add('show');
    window.setTimeout(() => element.classList.remove('show'), 2100);
  }
  function card(title, body, extraClass = '') {
    return `<article class="page-card ${extraClass}"><h2>${title}</h2>${body}</article>`;
  }
  function actionButton(label, action) {
    return `<button class="action-button" data-action="${action}">${label}</button>`;
  }
  function statRows(items) {
    return items.map(item => `<div class="stat-line"><span>${item[0]}</span><b>${item[1]}</b></div>`).join('');
  }
  function render(page) {
    activePage = page;
    document.querySelectorAll('.side-nav button').forEach(button => {
      button.classList.toggle('selected', button.dataset.page === page);
    });
    const isHome = page === 'home';
    $('#homeScene').hidden = !isHome;
    $('#subpage').hidden = isHome;
    if (isHome) return;
    $('#pageTitle').textContent = pageInfo[page][0];
    $('#pageSubtitle').textContent = pageInfo[page][1];
    let html = '';
    if (page === 'life') {
      const wellbeing = statRows([
        ['Health', `${state.health}%`], ['Happiness', `${state.happiness}%`],
        ['Energy', `${state.energy}%`], ['Hunger', `${state.hunger}%`],
        ['Fitness', `${state.fitness}%`], ['Hygiene', `${state.hygiene}%`]
      ]);
      const actions = `<p>Your choices affect energy, health, mood, time and money.</p><div class="action-row">${actionButton('Eat a meal', 'meal')}${actionButton('Work out', 'workout')}${actionButton('Rest', 'rest')}${actionButton('Shower', 'shower')}${actionButton('Walk outside', 'walk')}</div>`;
      const routine = `<div class="feed-entry"><b>Morning</b><p>Breakfast, personal care and planning.</p></div><div class="feed-entry"><b>Afternoon</b><p>Work, study or explore opportunities.</p></div><div class="feed-entry"><b>Evening</b><p>Exercise, friends and downtime.</p></div>`;
      html = card('Your wellbeing', wellbeing, 'wide') + card('Daily activities', actions) + card("Today's routine", routine);
    }
    if (page === 'people') {
      const friends = Object.entries(state.relationships).map(([name, score]) => `<div class="stat-line"><span>${name}<small class="muted"> · Friend</small></span><b>${score}/100</b></div>`).join('');
      const socialActions = `<p>Trust, communication, reliability and shared experiences shape relationships.</p><div class="action-row">${actionButton('Message Amara', 'message')}${actionButton('Meet a friend', 'meet')}</div>`;
      const feed = state.posts.length ? state.posts.map(post => `<div class="feed-entry">${post}</div>`).join('') : '<p>No new posts yet. Your social world will become more active as the pilot develops.</p>';
      html = card('Your social circle', friends, 'wide') + card('Keep in touch', socialActions) + card('Your social feed', feed);
    }
    if (page === 'world') {
      const currentHome = `<p><b>${state.location}</b></p><p>Home environment: apartment. Local weather is a demo placeholder at this stage.</p><div class="action-row">${actionButton('Explore neighbourhood', 'walk')}${actionButton('Change location', 'location')}${actionButton('Plan a trip', 'travel')}</div>`;
      const nearby = '<div class="feed-entry"><b>Community café</b><p>Meet people and buy refreshments.</p></div><div class="feed-entry"><b>City park</b><p>Walk, exercise or meet friends.</p></div><div class="feed-entry"><b>Local opportunities</b><p>Events and activities will expand in later builds.</p></div>';
      html = card('Your current home', currentHome, 'wide') + card('Places nearby', nearby);
    }
    if (page === 'work') {
      const career = `<p>Explore every career sector: professional, corporate, creative, technology, trades, public service, sport or entrepreneurship.</p><div class="action-row">${actionButton('Explore careers', 'careers')}${actionButton('Explore businesses', 'business')}</div>`;
      html = card('Career direction', career, 'wide') + card('Your work profile', statRows([['Current status', 'Exploring'], ['Experience', 'Beginner'], ['Career plan', 'Not chosen']]));
    }
    if (page === 'study') {
      const learning = `<p>Build knowledge, practical skills and qualifications that open new opportunities.</p><div class="action-row">${actionButton('Study for one hour', 'study')}${actionButton('Practise a skill', 'skill')}</div>`;
      html = card('Learning & qualifications', learning, 'wide') + card('Development', statRows([['Learning habit', 'Ready to begin'], ['Qualifications', 'To be added']]));
    }
    if (page === 'finance') {
      const finances = `<div class="stat-line"><span>Available balance</span><b>${money(state.cash)}</b></div><p>All transactions in this pilot are simulated. No real bank or mobile-money account is connected.</p><div class="action-row">${actionButton('Record small expense', 'expense')}${actionButton('Review budget', 'budget')}</div>`;
      html = card('Your money', finances, 'wide') + card('Financial planning', '<p>Plan for food, transport, savings and future goals. Investing and business finance will be expanded in later stages.</p>');
    }
    if (page === 'more') {
      const profile = statRows([['Name', state.name], ['Age', state.age], ['Location', state.location], ['Character', 'Temporary placeholder']]) + `<div class="action-row">${actionButton('Change demo location', 'location')}${actionButton('Reset pilot', 'reset')}</div>`;
      html = card('Player profile', profile, 'wide') + card('Pilot notes', '<p>Character customization is intentionally bypassed for this pilot. The temporary portrait is a replaceable asset, not the final player identity.</p><p class="muted">Progress saves in this browser.</p>');
    }
    $('#pageContent').innerHTML = html;
    updateHeader();
  }
  function advance(minutes) {
    state.minutes += minutes;
    while (state.minutes >= 1440) {
      state.minutes -= 1440;
      state.day += 1;
      state.energy = Math.min(100, state.energy + 35);
      state.hunger = Math.min(100, state.hunger + 25);
    }
    save();
    render(activePage);
  }
  function perform(action) {
    switch (action) {
      case 'advance': advance(60); notify('One hour passed.'); return;
      case 'meal':
        if (state.cash < 5000) { notify('Not enough money for this meal.'); return; }
        state.cash -= 5000; state.hunger = Math.max(0, state.hunger - 35); state.energy = Math.min(100, state.energy + 8);
        advance(30); notify('Meal completed · UGX 5,000 spent.'); return;
      case 'workout': state.energy = Math.max(0, state.energy - 22); state.fitness = Math.min(100, state.fitness + 4); state.happiness = Math.min(100, state.happiness + 2); advance(60); notify('Workout completed.'); return;
      case 'rest': state.energy = Math.min(100, state.energy + 28); advance(60); notify('You rested for an hour.'); return;
      case 'shower': state.hygiene = Math.min(100, state.hygiene + 30); advance(15); notify('You feel refreshed.'); return;
      case 'walk': state.energy = Math.max(0, state.energy - 10); state.happiness = Math.min(100, state.happiness + 4); advance(35); notify('You explored the neighbourhood.'); return;
      case 'message': state.relationships.Amara = Math.min(100, state.relationships.Amara + 3); state.posts.unshift('You sent Amara a thoughtful message.'); save(); notify('Message sent.'); break;
      case 'meet': state.relationships.Amara = Math.min(100, state.relationships.Amara + 5); state.cash = Math.max(0, state.cash - 3000); advance(60); notify('You spent time with Amara.'); return;
      case 'study': case 'skill': state.energy = Math.max(0, state.energy - 10); advance(action === 'study' ? 60 : 30); notify(action === 'study' ? 'Study session completed.' : 'You practised a skill.'); return;
      case 'expense': state.cash = Math.max(0, state.cash - 2000); save(); notify('Expense recorded: UGX 2,000.'); break;
      case 'budget': notify(`Available: ${money(state.cash)}`); break;
      case 'careers': notify('Career exploration is the next expansion.'); break;
      case 'business': notify('Business ownership will be expanded in the next build.'); break;
      case 'travel': notify('Travel planning will be expanded in the next build.'); break;
      case 'location': {
        const value = window.prompt('Enter the pilot character’s city and country:', state.location);
        if (value) { state.location = value; save(); render(activePage); notify('Demo location updated.'); }
        break;
      }
      case 'profile': notify(`${state.name}, age ${state.age} · temporary pilot identity`); break;
      case 'reset':
        if (window.confirm('Reset Reality pilot progress in this browser?')) {
          localStorage.removeItem(STORAGE_KEY); state = { ...defaults }; save(); render('home'); notify('Pilot reset.');
        }
        return;
      default: break;
    }
    render(activePage);
  }
  document.addEventListener('click', event => {
    const pageButton = event.target.closest('[data-page]');
    if (pageButton) { render(pageButton.dataset.page); return; }
    const action = event.target.closest('[data-action]');
    if (action) perform(action.dataset.action);
  });
  updateHeader();
  render('home');
})();
