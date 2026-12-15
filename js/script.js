(function(){
  document.documentElement.classList.add('js');
  var nav=document.getElementById('nav'),toggle=document.getElementById('navToggle'),links=document.getElementById('navLinks');
  document.getElementById('year').textContent=new Date().getFullYear();
  function setOpen(o){toggle.setAttribute('aria-expanded',o);links.classList.toggle('open',o)}
  toggle.addEventListener('click',function(){setOpen(toggle.getAttribute('aria-expanded')!=='true')});
  links.addEventListener('click',function(e){if(e.target.tagName==='A')setOpen(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setOpen(false)});
  window.addEventListener('scroll',function(){nav.classList.toggle('solid',window.scrollY>40)},{passive:true});

  var anchors=[].slice.call(links.querySelectorAll('a'));
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){anchors.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id)})}
  })},{rootMargin:'-45% 0px -50% 0px'});
  document.querySelectorAll('main section[id]').forEach(function(s){io.observe(s)});

  // Skills come from the resume: project stacks, internships and certifications.
  var skills={
    'Programming Languages':['Python','PHP'],
    'Web Development':['React','Node.js','Express.js','MERN Stack','PHP','Leaflet.js'],
    'Mobile Development':['Flutter'],
    'Databases':['MongoDB','MySQL','Firebase'],
    'AI and Machine Learning':['NLP','Whisper','LLMs','Groq AI','ChatGPT API','Prompt Engineering'],
    'IoT and Security':['ESP32','IoT','Cybersecurity fundamentals']
  };
  var grid=document.getElementById('skillGrid');
  Object.keys(skills).forEach(function(k,i){
    var c=document.createElement('div');c.className='sk-card';c.dataset.enter=['left','rise','right'][i%3];
    var h=document.createElement('h3'),n=document.createElement('span');h.textContent=k;n.textContent='0'+(i+1);h.appendChild(n);c.appendChild(h);
    var w=document.createElement('div');w.className='tech-wrap';
    skills[k].forEach(function(t){var e=document.createElement('span');e.className='tech';e.textContent=t;e.tabIndex=0;w.appendChild(e)});
    c.appendChild(w);grid.appendChild(c);
  });
  function hl(txt,on){[].forEach.call(grid.querySelectorAll('.tech'),function(t){if(t.textContent===txt)t.classList.toggle('hl',on)})}
  ['mouseover','focusin'].forEach(function(ev){grid.addEventListener(ev,function(e){if(e.target.classList.contains('tech'))hl(e.target.textContent,true)})});
  ['mouseout','focusout'].forEach(function(ev){grid.addEventListener(ev,function(e){if(e.target.classList.contains('tech'))hl(e.target.textContent,false)})});
})();

/* ---- certification index (data below mirrors the resume and verified LinkedIn details) ---- */
(function(){
  var cats=['Certifications and Technical Learning','Internships and Professional Development','Awards and Recognitions','Memberships and Event Participation'];
  var items=[
    {c:0,t:'Cyber Security and Privacy',o:'NPTEL, IIT Madras',d:'October 2026',n:'Elite Certificate. 12 weeks (July to October 2026). Consolidated score 72%.',f:1},
    {c:0,t:'Lean Six Sigma Foundations',o:'LinkedIn',d:'November 2026',n:'Process quality and continuous improvement. Includes NASBA CPE-related recognition.'},
    {c:0,t:'Introduction to Prompt Engineering Fundamentals',o:'Simplilearn',d:'December 2024'},
    {c:0,t:'Building Systems with the ChatGPT API',o:'DeepLearning.AI',d:'November 2024'},
    {c:0,t:'Data Visualization with Power BI',o:'Great Learning Academy',d:'November 2024'},
    {c:0,t:'NxtWave Mega Gen AI Workshop',o:'NxtWave',d:'December 2024',n:'Two certificates from one workshop: "Build Your Own Generative AI Model" (project completion) and "AI for Students: Build Your Own Generative AI Model".'},
    {c:0,t:'Project Management Job Simulation',o:'Forage (Accenture North America)',d:'June 2024'},
    {c:0,t:'Data Visualisation: Empowering Business with Effective Insights',o:'Forage (Tata Group)',d:'June 2024'},
    {c:0,t:'Information Security Education Awareness (ISEA)',o:'MeitY, Government of India',d:'January 2025',n:'Participation in the Secure Digital Practices online quiz.'},
    {c:0,t:'Foundations of Cyber Security',o:'Google',d:'September 2023'},
    {c:0,t:'UiPath Academy Automation Explorer Training',o:'UiPath',d:'March 2024',n:'Completed training. Credential expired March 2026.'},
    {c:0,t:'The Resume Makeover',o:'Presidency College, Bangalore',d:'July 2024',n:'Student Development Program workshop.'},
    {c:1,t:'MERN Stack Internship',o:'EY Global Delivery Services and AICTE',d:'February 2025',n:'Building Modern Web Applications with MERN Stack. Six weeks, Next Gen Employability Program.',f:1},
    {c:1,t:"IEEE CS Bangalore Chapter, IAmPro'26",o:'IEEE Computer Society',d:'',n:'Selected for the Internship & Mentorship Program (AI Research Intern).',f:1},
    {c:2,t:'Second Prize, TCS Research Project Presentation',o:'TCS',d:'',n:'For VISION.',f:1},
    {c:2,t:'Third Prize, COMEDKARES Innovation Internship Project Showcase',o:'COMEDKARES',d:'',n:'For VISION.',f:1},
    {c:2,t:"NCC 'C' Certificate",o:'National Cadet Corps',d:'',n:'Demonstrating leadership, discipline and teamwork.'},
    {c:3,t:'IEEE Computer Society 80th Anniversary Member',o:'IEEE Computer Society',d:'July 2026',n:'Professional membership.'},
    {c:3,t:'Business Visitor, Bengaluru Tech Summit 2026',o:'Bengaluru Tech Summit',d:'November 2026',n:'Registered business visitor.',f:1}
  ];
  var tabs=document.getElementById('catTabs'),list=document.getElementById('catList');
  if(!tabs||!list)return;
  function show(i){
    [].forEach.call(tabs.children,function(b,k){b.setAttribute('aria-selected',k===i)});
    list.textContent='';
    items.filter(function(x){return x.c===i}).forEach(function(x,k){
      var li=document.createElement('li');li.style.setProperty('--i',k);li.dataset.enter='rise';li.dataset.i=k%3;
      var a=document.createElement('div'),h=document.createElement('h3');h.textContent=x.t;
      if(x.f){var f=document.createElement('span');f.className='feat';f.textContent='Featured';h.appendChild(f)}
      a.appendChild(h);
      if(x.n){var n=document.createElement('p');n.className='n';n.textContent=x.n;a.appendChild(n)}
      var o=document.createElement('span');o.className='o';o.textContent=x.o;
      var t=document.createElement('time');t.textContent=x.d;
      li.appendChild(o);li.appendChild(a);li.appendChild(t);list.appendChild(li);
    });
  }
  cats.forEach(function(name,i){
    var count=items.filter(function(x){return x.c===i}).length;
    var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.textContent=name+' ('+count+')';
    b.addEventListener('click',function(){show(i)});tabs.appendChild(b);
  });
  show(0);
})();

/* ---- resume modal: shows the sequence, then downloads the real PDF ---- */
(function(){
  var modal=document.getElementById('resumeModal');if(!modal)return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FILE='assets/documents/Kamal_Kannan_Resume.pdf',NAME='Kamal_Kannan_Resume.pdf';
  var card=modal.querySelector('.modal-card'),closeBtn=modal.querySelector('.modal-close'),status=document.getElementById('rmStatus');
  var timers=[],last=null;
  function later(fn,ms){timers.push(setTimeout(fn,reduce?ms/4:ms))}
  function stage(s){card.setAttribute('data-stage',s)}
  function download(){var a=document.createElement('a');a.href=FILE;a.download=NAME;document.body.appendChild(a);a.click();a.remove()}
  function open(trigger){
    last=trigger;modal.hidden=false;document.body.classList.add('lock');stage('1');status.textContent='';
    later(function(){stage('2')},2000);
    later(function(){stage('3');status.textContent='Preparing your resume...'},4000);
    later(function(){download();stage('4');status.textContent='Your download has started. Thank you for exploring my work.'},6600);
    closeBtn.focus();
  }
  function close(){
    timers.forEach(clearTimeout);timers=[];modal.hidden=true;document.body.classList.remove('lock');
    if(last)last.focus();
  }
  document.addEventListener('click',function(e){
    var t=e.target.closest('[data-resume]');
    if(t){e.preventDefault();open(t);return}
    if(e.target.closest('[data-close]'))close();
  });
  document.addEventListener('keydown',function(e){
    if(modal.hidden)return;
    if(e.key==='Escape'){close();return}
    if(e.key==='Tab'){
      var f=[].filter.call(card.querySelectorAll('button,a[href]'),function(x){return x.offsetParent!==null});
      if(!f.length)return;
      var first=f[0],end=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}
      else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}
    }
  });
})();
