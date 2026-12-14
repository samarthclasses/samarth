'use strict';
(() => {
  const get = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const icon = id => '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';

  // Sticky navigation, keyboard controls and current section.
  const menu = get('menu'), nav = get('nav');
  const links = [...document.querySelectorAll('#nav a, .nav-actions a[href="#registration"]')]
    .sort((a,b) => get(a.hash.slice(1)).compareDocumentPosition(get(b.hash.slice(1))) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  const sections = links.map(link => get(link.hash.slice(1)));
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!get('topbar').contains(e.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  function highlight() {
    let active = 0;
    const line = get('topbar').offsetHeight + 70;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) active = i;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3) active = links.length - 1;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', () => {
    if (innerWidth > 990) toggleMenu(false);
    highlight();
  });
  window.addEventListener('load', highlight);

  // Each enquiry lives only in the open dialog. No student data is stored.
  const year = '2027–28';
  const whatsapp = 'https://wa.me/918668410379?text=';
  const finder = get('finder'), form = get('chooser'), review = get('recommendation');
  const draft = get('draft'), send = get('send');
  const schoolInfo = 'Mathematics, Science, English, Sanskrit, Hindi, Marathi, History and Geography, with regular tests and revision.';
  const cetInfo = 'Build concepts, practise topic-wise questions and previous years’ papers, and check progress with tests.';
  const courses = {
    all: ['Find your course', 'Choose the class your child is joining to see the right programme and prepare a WhatsApp enquiry.'],
    school: ['Classes 8–10 · Maharashtra Board', schoolInfo],
    science: ['Classes 11–12 Science', 'Choose PCM, PCB or PCMB for Science coaching. You can also ask about MHT-CET preparation alongside the board syllabus.'],
    cet: ['MHT-CET preparation', cetInfo]
  };
  const streamInfo = {
    PCM:'Physics, Chemistry and Mathematics',
    PCB:'Physics, Chemistry and Biology',
    PCMB:'Physics, Chemistry, Mathematics and Biology',
    unsure:'Ask us to help you choose a subject combination.'
  };
  let mode = 'all';
  const field = name => form.elements.namedItem(name)?.value || '';
  function makeChoices(container, group, options) {
    const target = get(container);
    target.replaceChildren();
    for (const [value, label] of options) {
      const wrap = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.value = value;
      input.name = group;
      if (group === 'grade' && value !== 'only') input.setAttribute('aria-label','Class ' + value);
      const caption = document.createElement('span');
      caption.textContent = label;
      wrap.append(input,caption);
      target.append(wrap);
    }
  }
  makeChoices('goal-options','goal',[['science','Science'],['cet','MHT-CET'],['both','Both']]);
  makeChoices('stream-options','stream',[['PCM','PCM'],['PCB','PCB'],['PCMB','PCMB'],['unsure','Not sure']]);
  function senior() { return ['11','12'].includes(field('grade')); }
  function currentGoal() {
    if (field('grade') === 'only') return 'cet';
    if (!senior()) return 'school';
    return field('goal');
  }
  function updateOptions() {
    const grade = field('grade'), goal = currentGoal();
    const advanced = senior() || grade === 'only';
    get('goals').hidden = !senior();
    get('streams').hidden = !advanced || !goal;
    get('subjects').textContent = streamInfo[field('stream')] || 'PCM includes Maths, PCB includes Biology, and PCMB covers both. All three include Physics and Chemistry.';
    form.querySelector('[type=submit]').disabled = !grade || !goal || (advanced && !field('stream'));
    if (senior() && mode !== 'all') {
      const display = goal === 'both' ? ['Science and MHT-CET', 'Ask about board coaching and entrance preparation together.'] : courses[goal];
      get('finder-title').textContent = display[0];
      get('description').textContent = display[1].replace('MHT-CET','MHT‑CET');
    } else {
      get('finder-title').textContent = courses[mode][0];
      get('description').textContent = courses[mode][1].replace('MHT-CET','MHT‑CET');
    }
  }
  function focusStart() {
    finder.scrollTop = 0;
    get('finder-title').focus({preventScroll:true});
  }
  function setup(nextMode) {
    mode = nextMode;
    form.reset();
    const options = [];
    if (mode === 'school' || mode === 'all') options.push(['8','8'],['9','9'],['10','10']);
    if (mode !== 'school') options.push(['11','11'],['12','12']);
    if (mode === 'cet' || mode === 'all') options.push(['only','CET only']);
    makeChoices('grades','grade',options);
    if (['cet','science'].includes(mode)) form.elements.namedItem('goal').value = mode;
    get('start-over').hidden = mode === 'all';
    review.hidden = true;
    form.hidden = false;
    get('description').hidden = false;
    updateOptions();
  }
  all('[data-find]').forEach(button => {
    button.setAttribute('aria-haspopup','dialog');
    button.addEventListener('click', () => {
      toggleMenu(false);
      setup(button.dataset.find);
      finder.showModal();
      focusStart();
    });
  });
  form.addEventListener('change', updateOptions);
  get('start-over').addEventListener('click', () => {setup('all'); focusStart();});
  function updateLink() {
    const message = draft.value.trim();
    if (message) {
      send.href = whatsapp + encodeURIComponent(message);
      send.removeAttribute('aria-disabled');
    } else {
      send.removeAttribute('href');
      send.setAttribute('aria-disabled','true');
    }
  }
  draft.addEventListener('input',updateLink);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (form.querySelector('[type=submit]').disabled) return;
    const grade = field('grade'), goal = currentGoal(), stream = field('stream');
    const standard = 'Class ' + grade;
    let name, info, request, guidance = '';
    if (goal === 'school') {
      name = standard + ' · Maharashtra Board';
      info = schoolInfo;
      request = standard + ' Maharashtra State Board coaching';
    } else {
      const subjects = stream === 'unsure' ? '' : ' (' + stream + ')';
      const level = grade === 'only' ? '' : standard + ' ';
      const focus = {science:'Science',cet:'MHT-CET preparation',both:'Science and MHT-CET preparation'}[goal];
      name = level + focus + subjects;
      request = name;
      if (stream === 'unsure') guidance = ' We would also like guidance on choosing subjects.';
      const scope = stream === 'unsure' ? 'We can help you choose between Maths, Biology or both.' : streamInfo[stream] + '.';
      info = scope + ' ' + (goal === 'science' ? 'Build board exam skills with regular tests, individual feedback and guided revision.' :
        goal === 'both' ? 'Combine board revision with topic-wise MCQs, previous years’ questions and entrance tests.' : cetInfo);
    }
    get('finder-title').textContent = 'Recommended programme';
    get('description').hidden = true;
    get('match-name').textContent = name.replace('MHT-CET','MHT‑CET');
    get('match-info').textContent = info;
    draft.value = 'Hello SAMARTH CLASSES, I am enquiring about ' + request + ' for my child in the ' + year + ' academic year. Please share the fees, batch timings and admission process.' + guidance;
    updateLink();
    form.hidden = true;
    review.hidden = false;
    focusStart();
  });
  get('revise').addEventListener('click', () => {
    form.hidden = false;
    review.hidden = true;
    get('description').hidden = false;
    updateOptions();
    focusStart();
  });
  finder.addEventListener('close', () => {
    draft.value = '';
    updateLink();
    form.reset();
  });

  // Use the local Indian time printed on the official test registration form.
  const testEnd = Date.parse('2026-12-20T12:00:00+05:30');
  function updateTestBanner() {
    if (Date.now() < testEnd) return;
    get('test-offer').textContent = 'Ask about upcoming tests';
    get('test-when').hidden = true;
    const link = get('test-link');
    link.textContent = 'Ask on WhatsApp';
    link.setAttribute('aria-label','Ask about upcoming scholarship tests on WhatsApp');
    link.href = whatsapp + encodeURIComponent('Hello SAMARTH CLASSES, are there any upcoming scholarship tests for Class 12 Science and MHT-CET ' + year + '?');
  }
  updateTestBanner();
  window.addEventListener('pageshow',updateTestBanner);
  document.addEventListener('visibilitychange',updateTestBanner);
  if (Date.now() < testEnd && testEnd - Date.now() < 2147483647) {
    window.setTimeout(updateTestBanner, testEnd - Date.now() + 100);
  }

  // Registration stays on this device until the parent opens WhatsApp or copies the message.
  const registration = get('register-form'), confirmation = get('reg-review');
  const regGrade = get('reg-grade'), regGoal = get('reg-goal'), regStream = get('reg-stream');
  const mobile = get('guardian-phone'), student = get('student-name'), guardian = get('guardian-name');
  const outgoing = get('submit-registration'), copyBox = get('manual-copy');
  const clean = value => value.trim().replace(/\s+/gu,' ');
  function displayProgramme() {
    const grade = regGrade.value;
    const isSenior = grade === '11' || grade === '12';
    const isSchool = ['8','9','10'].includes(grade);
    const streamNeeded = isSenior || grade === 'only';
    regGoal.disabled = get('reg-goal-field').hidden = !isSenior;
    regStream.disabled = get('reg-stream-field').hidden = !streamNeeded;
    get('reg-stream-field').classList.toggle('reg-span',grade === 'only');
    if (!isSenior) regGoal.value = '';
    if (!streamNeeded) regStream.value = '';
    get('reg-programme').hidden = !isSchool;
    get('reg-programme').textContent = isSchool ? 'Class ' + grade + ' · Maharashtra State Board' : '';
  }
  regGrade.addEventListener('change',displayProgramme);
  displayProgramme();
  get('use-course').addEventListener('click',() => {
    regGrade.value = field('grade');
    displayProgramme();
    if (!regGoal.disabled) regGoal.value = currentGoal();
    if (!regStream.disabled) regStream.value = field('stream');
    finder.close();
    get('register-heading').focus({preventScroll:true});
  });

  function normalisePhone(raw) {
    const digits = raw.replace(/[\s().-]/g,'');
    const match = /^(?:(?:\+?91)|0)?([6-9]\d{9})$/.exec(digits);
    return match ? match[1] : '';
  }
  function validateName(input) {
    const name = clean(input.value);
    const letters = name.match(/\p{L}/gu) || [];
    const valid = letters.length >= 2 && !/[\p{N}<>]/u.test(name);
    input.setCustomValidity(!input.value || valid ? '' : 'Please enter a name with at least two letters and no numbers.');
  }
  function validateRegistration() {
    validateName(student);
    validateName(guardian);
    mobile.setCustomValidity(!mobile.value || normalisePhone(mobile.value) ? '' : 'Enter a 10-digit Indian mobile number beginning with 6, 7, 8 or 9.');
  }
  registration.addEventListener('input', validateRegistration);
  get('review-registration').disabled = false;
  registration.addEventListener('submit',event => {
    event.preventDefault();
    validateRegistration();
    if (!registration.reportValidity()) return;

    const grade = regGrade.value;
    const course = grade === 'only' ? 'MHT-CET preparation' :
      regGoal.disabled ? 'Maharashtra State Board' : regGoal.selectedOptions[0].textContent;
    const rows = [
      ['Student',clean(student.value)],
      ['Parent or guardian',clean(guardian.value)],
      ['Mobile','+91 ' + normalisePhone(mobile.value)]
    ];
    if (grade !== 'only') rows.push(['Class',grade]);
    rows.push(['Programme',course]);
    if (!regStream.disabled) {
      rows.push(['Subjects',regStream.value === 'unsure' ? 'Guidance requested' : regStream.value]);
    }
    const school = clean(get('reg-school').value);
    if (school) rows.push(['School or college',school]);

    get('registration-data').replaceChildren();
    for (const [label, value] of rows) {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      get('registration-data').append(dt,dd);
    }
    copyBox.value = ['SAMARTH CLASSES · Admission registration ' + year,'',
      ...rows.map(([label,value]) => label + ': ' + value),'',
      'Please contact me to confirm batch availability, fees and the next steps for admission.'
    ].join('\n');
    outgoing.href = whatsapp + encodeURIComponent(copyBox.value);
    confirmation.showModal();
    confirmation.scrollTop = 0;
    get('review-heading').focus({preventScroll:true});
  });
  get('reg-copy').addEventListener('click',async () => {
    try {
      await navigator.clipboard.writeText(copyBox.value);
      if (confirmation.open) get('copy-status').textContent = 'Message copied. Paste it in WhatsApp and tap Send.';
    } catch {
      copyBox.hidden = false;
      copyBox.focus();
      copyBox.select();
      get('copy-status').textContent = 'Copy the message below and send it to +91 86684 10379.';
    }
  });
  confirmation.addEventListener('close',() => {
    outgoing.removeAttribute('href');
    get('registration-data').replaceChildren();
    get('copy-status').textContent = '';
    copyBox.value = '';
    copyBox.hidden = true;
  });

  // Published Class 10 results. Each preview uses the institute's result artwork.
  const results = [
    ['sarthaki','Sarthaki Vedpathak','99%'],
    ['prajakta','Prajakta Patil','95.80%'],
    ['aditi','Aditi Jagadale','92.40%'],
    ['sakshi','Sakshi Bhalerao','92%'],
    ['sujata','Sujata Vanjari','91%']
  ].map(([key,name,score]) => ({
    type:'result',name,score,title:name + ' · ' + score,
    thumb:'assets/results/' + key + '.webp',src:'assets/results/' + key + '-result.webp',
    alt:'Published result for ' + name + ', ' + score
  }));
  // Each gallery file is local and uses a lowercase, space-free path.
  const photos = [
    ['class','Classroom teaching','Two classroom scenes with students facing their teachers'],
    ['attention','Personal attention','A teacher working through questions with three students'],
    ['activities','Student activities','Students and teachers on a group outing'],
    ['celebrations','Events & celebrations','Students receiving awards at a Samarth Classes event']
  ].map(([key,title,alt]) => ({
    type:'photo',title,alt,thumb:'assets/media/' + key + '-thumb.webp',src:'assets/media/' + key + '.webp'
  }));
  const videos = [
    ['prajakta','Prajakta Patil','0:51'],
    ['joel','Joel Balli','0:31'],
    ['sahil','Sahil Sorate','0:20'],
    ['amey','Amey Sawant','0:26'],
    ['shivam','Shivam Jadhav','0:23']
  ].map(([key,title,time]) => ({
    type:'video',title,time,thumb:'assets/media/' + key + '.webp',src:'assets/media/' + key + '.mp4'
  }));
  let playlist = [], cursor = 0, filter = 'all';
  const viewer = get('viewer'), stage = get('stage');
  function clearStage() {
    const video = stage.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    stage.replaceChildren();
    stage.classList.remove('zoom');
  }
  function showMedia(step) {
    clearStage();
    cursor = (cursor + step + playlist.length) % playlist.length;
    const item = playlist[cursor];
    get('media-title').textContent = item.title;
    get('position').textContent = (cursor + 1) + ' / ' + playlist.length;
    const isVideo = item.type === 'video';
    const media = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
      media.controls = true;
      media.playsInline = true;
      media.preload = 'auto';
      media.setAttribute('aria-label', item.title + ' student testimonial');
    } else {
      media.alt = item.alt;
      media.tabIndex = 0;
      media.setAttribute('role','button');
      media.setAttribute('aria-label',item.alt + '. Toggle zoom');
      media.setAttribute('aria-pressed','false');
      function zoom() {
        const expanded = stage.classList.toggle('zoom');
        media.setAttribute('aria-pressed',String(expanded));
        stage.scrollLeft = expanded ? (stage.scrollWidth - stage.clientWidth)/2 : 0;
        stage.scrollTop = 0;
      }
      media.addEventListener('click',zoom);
      media.addEventListener('keydown',e => {
        if (e.key === 'Enter' || e.key === ' ') {e.preventDefault(); zoom();}
      });
    }
    media.addEventListener('error', () => {
      if (media.parentNode !== stage) return;
      const retry = document.createElement('button');
      retry.className = 'button primary';
      retry.textContent = 'Unable to load. Try again';
      retry.addEventListener('click',() => showMedia(0));
      stage.replaceChildren(retry);
    },{once:true});
    media.src = item.src;
    stage.append(media);
    if (isVideo) media.play().catch(() => { /* Native controls remain available. */ });
  }
  function populate(id,items) {
    for (const item of items) {
      const button = document.createElement('button');
      button.setAttribute('aria-haspopup','dialog');
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.src = item.thumb;
      if (item.type === 'result') {
        button.className = 'achiever';
        button.setAttribute('aria-label','View result for ' + item.title);
        button.innerHTML = icon('expand') + '<strong>' + item.score + '</strong><span>' + item.name + '</span>';
      } else {
        const video = item.type === 'video';
        button.className = 'media';
        button.setAttribute('aria-label',video ? 'Play testimonial by ' + item.title : 'View ' + item.title);
        button.innerHTML = '<span class="mini-icon">' + icon(video ? 'play' : 'expand') + '</span><strong>' + item.title + '</strong>' +
          (video ? '<span class="duration">' + item.time + '</span>' : '');
      }
      button.prepend(image);
      button.addEventListener('click',() => {
        playlist = item.type === 'result' ? results : (filter === 'all' ? [...photos,...videos] : items);
        cursor = playlist.indexOf(item);
        viewer.showModal();
        showMedia(0);
      });
      get(id).append(button);
    }
  }
  populate('achievers',results);
  populate('photos',photos);
  populate('videos',videos);
  all('[data-filter]').forEach(tab => {
    tab.addEventListener('click',() => {
      filter = tab.dataset.filter;
      all('[data-filter]').forEach(other => other.setAttribute('aria-pressed',String(other === tab)));
      get('photos').hidden = filter === 'video';
      get('video-area').hidden = filter === 'photo';
      highlight();
    });
  });
  get('prev').addEventListener('click',() => showMedia(-1));
  get('next').addEventListener('click',() => showMedia(1));
  viewer.addEventListener('keydown',e => {
    if (e.target.tagName === 'VIDEO' || stage.classList.contains('zoom')) return;
    if (e.key === 'ArrowLeft') showMedia(-1);
    if (e.key === 'ArrowRight') showMedia(1);
  });
  viewer.addEventListener('close',clearStage);
  all('[data-close]').forEach(button => button.addEventListener('click',() => button.closest('dialog').close()));
  all('dialog').forEach(dialog => {
    dialog.addEventListener('click',e => {
      if (e.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
    });
  });
})();
