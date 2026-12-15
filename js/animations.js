(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v,a,b){return Math.min(b,Math.max(a,v))}
  function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2}

  var items=document.querySelectorAll('.reveal');
  if(reduce||!('IntersectionObserver' in window)){items.forEach(function(el){el.classList.add('in')})}
  else{
    var rio=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}})},{threshold:.15});
    items.forEach(function(el,i){el.style.transitionDelay=(i%3)*80+'ms';rio.observe(el)});
  }

  var glows=[].slice.call(document.querySelectorAll('.glow'));
  if(!reduce){
    window.addEventListener('scroll',function(){
      var y=window.scrollY;
      glows.forEach(function(g){g.style.transform='translate3d(0,'+(y*parseFloat(g.dataset.speed||0))+'px,0)'});
    },{passive:true});
  }

  // Scroll-scrubbed canvas: scattered nodes converge into rings, then an alert pulse radiates.
  var stage=document.getElementById('scrub'),cv=document.getElementById('scrubCanvas');
  if(!stage||!cv)return;
  var ctx=cv.getContext('2d'),beats=[].slice.call(stage.querySelectorAll('.beat'));
  var W=0,H=0,dpr=1,cur=0,target=0,nodes=[];
  var rings=[.13,.23,.34],perRing=[14,30,66];
  (function build(){
    var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
    var k=0;
    rings.forEach(function(r,ri){for(var i=0;i<perRing[ri];i++){
      nodes.push({x0:rnd(),y0:rnd(),ring:r,a:i/perRing[ri]*Math.PI*2,d:rnd()*.35,ri:ri,i:i,n:perRing[ri],k:k++});
    }});
  })();
  function size(){
    dpr=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function progress(){
    var r=stage.getBoundingClientRect();
    return clamp(-r.top/(r.height-window.innerHeight),0,1);
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    var cx=W/2,cy=H*.44,m=Math.min(W,H),rot=cur*1.6,pos=[];
    nodes.forEach(function(n){
      var e=ease(clamp(cur*1.7-n.d,0,1)),dir=n.ri%2?-1:1;
      var tx=cx+Math.cos(n.a+rot*dir)*n.ring*m*1.25;
      var ty=cy+Math.sin(n.a+rot*dir)*n.ring*m*1.25;
      var sx=n.x0*W,sy=n.y0*H;
      pos.push({x:sx+(tx-sx)*e,y:sy+(ty-sy)*e,e:e,n:n});
    });
    ctx.lineWidth=1;
    pos.forEach(function(p){
      var n=p.n;if(p.e<.95)return;
      var nx=pos[n.k-n.i+((n.i+1)%n.n)];
      ctx.strokeStyle='rgba(255,42,77,'+(.28*p.e)+')';
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(nx.x,nx.y);ctx.stroke();
    });
    pos.forEach(function(p){
      ctx.fillStyle=p.e>.95?'rgba(255,42,77,.95)':'rgba(236,232,222,'+(.35+.4*p.e)+')';
      ctx.beginPath();ctx.arc(p.x,p.y,p.e>.95?2.6:1.8,0,6.283);ctx.fill();
    });
    if(cur>.55){
      var s=(cur-.55)/.45,maxR=m*.5;
      for(var k=0;k<3;k++){
        var t=(s*2.2+k/3)%1;
        ctx.strokeStyle='rgba(255,42,77,'+(0.5*(1-t)*clamp(s*4,0,1))+')';
        ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,t*maxR,0,6.283);ctx.stroke();
      }
    }
    var g=ctx.createRadialGradient(cx,cy,0,cx,cy,28);
    g.addColorStop(0,'rgba(255,42,77,'+(.3+.7*clamp(cur*2,0,1))+')');g.addColorStop(1,'rgba(255,42,77,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,28,0,6.283);ctx.fill();
    ctx.fillStyle='#ff2a4d';ctx.beginPath();ctx.arc(cx,cy,5,0,6.283);ctx.fill();
    beats.forEach(function(b){
      var f=parseFloat(b.dataset.from),t=parseFloat(b.dataset.to),w=t-f,
          inn=f===0?1:clamp((cur-f)/(w*.25),0,1),
          out=t>1?1:clamp((t-cur)/(w*.25),0,1),o=Math.min(inn,out);
      b.style.opacity=o;b.style.transform='translateY('+((1-o)*16)+'px)';
    });
  }
  var running=false;
  function tick(){
    target=progress();cur+=(target-cur)*(reduce?1:.09);
    draw();
    if(Math.abs(target-cur)>.0005){requestAnimationFrame(tick)}else{cur=target;draw();running=false}
  }
  function kick(){if(!running){running=true;requestAnimationFrame(tick)}}
  window.addEventListener('scroll',kick,{passive:true});
  window.addEventListener('resize',size);
  size();cur=target=progress();draw();
})();

/* ---- scroll progress, pointer tilt, showcase arrows ---- */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar=document.getElementById('progress'),root=document.documentElement;
  if(bar&&!reduce){
    window.addEventListener('scroll',function(){
      bar.style.transform='scaleX('+(root.scrollTop/((root.scrollHeight-root.clientHeight)||1))+')';
    },{passive:true});
  }
  if(!reduce&&window.matchMedia('(hover: hover)').matches){
    document.querySelectorAll('[data-tilt]').forEach(function(el){
      el.addEventListener('pointermove',function(e){
        var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
        el.style.setProperty('--ry',((x-.5)*12).toFixed(2)+'deg');
        el.style.setProperty('--rx',((.5-y)*12).toFixed(2)+'deg');
        el.style.setProperty('--gx',(x*100)+'%');el.style.setProperty('--gy',(y*100)+'%');
      });
      el.addEventListener('pointerleave',function(){el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
    });
  }
  var track=document.getElementById('track');
  function step(d){var c=track.querySelector('.doc-card');track.scrollBy({left:d*(c.offsetWidth+26),behavior:reduce?'auto':'smooth'})}
  if(track){
    document.getElementById('prevCard').addEventListener('click',function(){step(-1)});
    document.getElementById('nextCard').addEventListener('click',function(){step(1)});
  }
})();

/* ---- cinematic layer: particles, scene lighting, magnetic buttons, cursor light ---- */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover=window.matchMedia('(hover: hover)').matches;
  [].forEach.call(document.querySelectorAll('.nav-links a'),function(a,i){a.style.setProperty('--k',i)});

  var amb=document.querySelector('.ambient'),secs=[].slice.call(document.querySelectorAll('main>section'));
  if(amb&&'IntersectionObserver' in window){
    var sio=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting)amb.classList.toggle('b',secs.indexOf(e.target)%2===1)})},{rootMargin:'-50% 0px -50% 0px'});
    secs.forEach(function(s){sio.observe(s)});
  }

  if(!reduce&&hover){
    document.querySelectorAll('.btn').forEach(function(b){
      b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();
        b.style.setProperty('--tx',((e.clientX-r.left-r.width/2)*.25)+'px');b.style.setProperty('--ty',((e.clientY-r.top-r.height/2)*.35)+'px')});
      b.addEventListener('pointerleave',function(){b.style.removeProperty('--tx');b.style.removeProperty('--ty')});
    });
    document.addEventListener('pointermove',function(e){
      var c=e.target.closest&&e.target.closest('.pc-in,.sk-card,.rcard,.timeline li,.cat-list li');if(!c)return;
      var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');
    },{passive:true});
  }

  var cv=document.getElementById('heroBg');if(!cv)return;
  if(reduce){cv.remove();return}
  var ctx=cv.getContext('2d'),W,H,P=[],mx=0,my=0,looping=false,vis=true;
  var N=window.matchMedia('(max-width: 700px)').matches?30:60;
  function size(){var d=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
  size();window.addEventListener('resize',size);
  for(var i=0;i<N;i++)P.push({x:Math.random()*W,y:Math.random()*H,z:.3+Math.random()*.7,vx:(Math.random()-.5)*.2,vy:-.05-Math.random()*.2});
  window.addEventListener('pointermove',function(e){mx=e.clientX/window.innerWidth-.5;my=e.clientY/window.innerHeight-.5},{passive:true});
  function frame(){
    if(!vis){looping=false;return}
    ctx.clearRect(0,0,W,H);
    P.forEach(function(p){
      p.x+=p.vx*p.z;p.y+=p.vy*p.z;
      if(p.y<-5)p.y=H+5;if(p.x<-5)p.x=W+5;if(p.x>W+5)p.x=-5;
      ctx.fillStyle='rgba(255,120,140,'+(.12+.5*p.z)+')';
      ctx.beginPath();ctx.arc(p.x+mx*p.z*30,p.y+my*p.z*30,p.z*1.7,0,6.283);ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis&&!looping){looping=true;requestAnimationFrame(frame)}}).observe(cv);
})();

/* ---- crimson world: particles, scenes, cursor light, journey, projects pin ---- */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hover=window.matchMedia('(hover: hover)').matches;
  function clamp(v,a,b){return Math.min(b,Math.max(a,v))}
  var vh=window.innerHeight;

  // site-wide particles: soft glowing orbs plus dust
  var cv=document.createElement('canvas');cv.id='fx';cv.setAttribute('aria-hidden','true');document.body.insertBefore(cv,document.body.firstChild);
  var ctx=cv.getContext('2d'),W,H,dpr,sy=0,orbs=[],dust=[],small=window.matchMedia('(max-width: 700px)').matches;
  var sp=document.createElement('canvas');sp.width=sp.height=128;var sc=sp.getContext('2d'),g=sc.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,70,100,1)');g.addColorStop(.35,'rgba(255,42,77,.35)');g.addColorStop(1,'rgba(255,42,77,0)');sc.fillStyle=g;sc.fillRect(0,0,128,128);
  function size(){dpr=Math.min(window.devicePixelRatio||1,1.5);W=window.innerWidth;H=window.innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
  size();window.addEventListener('resize',function(){size();vh=window.innerHeight});
  var i;for(i=0;i<(small?5:9);i++)orbs.push({x:Math.random()*W,y:Math.random()*H,r:30+Math.random()*80,a:.08+Math.random()*.2,vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.1,z:.3+Math.random()*.7});
  for(i=0;i<(small?30:80);i++)dust.push({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.2,a:.3+Math.random()*.6,vy:-.08-Math.random()*.3,z:.3+Math.random()*.9,ph:Math.random()*6});
  window.addEventListener('scroll',function(){sy=window.scrollY},{passive:true});
  function wrap(v,m){return((v%m)+m)%m}
  var raf=0;
  function frame(t){
    ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
    orbs.forEach(function(o){o.x+=o.vx;o.y+=o.vy;var x=wrap(o.x,W),y=wrap(o.y-sy*.25*o.z,H),r=o.r;
      ctx.globalAlpha=o.a*(.8+.2*Math.sin(t/2200+o.x));ctx.drawImage(sp,x-r,y-r,r*2,r*2)});
    dust.forEach(function(d){d.y+=d.vy*d.z;var x=wrap(d.x,W),y=wrap(d.y-sy*.5*d.z,H);
      ctx.globalAlpha=d.a*(.6+.4*Math.sin(t/900+d.ph));ctx.fillStyle='#ff8fa3';ctx.beginPath();ctx.arc(x,y,d.r*d.z,0,6.283);ctx.fill()});
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    raf=document.hidden||reduce?0:requestAnimationFrame(frame);
  }
  frame(0);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&!reduce&&!raf)raf=requestAnimationFrame(frame)});

  // cursor light
  if(hover&&!reduce){
    var cl=document.createElement('div');cl.className='cursor-light';document.body.appendChild(cl);
    var tx=0,ty=0,cx=0,cy=0,lraf=0;
    window.addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;cl.style.opacity=1;if(!lraf)lraf=requestAnimationFrame(move)},{passive:true});
    function move(){cx+=(tx-cx)*.15;cy+=(ty-cy)*.15;cl.style.transform='translate3d('+cx+'px,'+cy+'px,0)';lraf=(Math.abs(tx-cx)+Math.abs(ty-cy)>.5)?requestAnimationFrame(move):0}
  }

  // scene backgrounds with parallax ghost words
  var ghosts={about:'STORY',skills:'STACK',projects:'BUILD',experience:'JOURNEY',research:'LAB',achievements:'AWARDS',certifications:'LEARN',contact:'HELLO'};
  var secs=[].slice.call(document.querySelectorAll('main>section.section'));
  secs.forEach(function(s,k){
    var b=document.createElement('div');b.className='scene-bg sv'+(k%4);b.setAttribute('aria-hidden','true');
    var e=document.createElement('i');e.dataset.ghost=ghosts[s.id]||'';b.appendChild(e);s.insertBefore(b,s.firstChild);s._g=e;
  });
  var tl=document.querySelector('.timeline'),ticking=false;
  function onScroll(){
    ticking=false;
    secs.forEach(function(s){var r=s.getBoundingClientRect();if(r.bottom>0&&r.top<vh)s._g.style.setProperty('--py',((r.top+r.height/2-vh/2)*-.12).toFixed(1)+'px')});
    if(tl){var r=tl.getBoundingClientRect();tl.style.setProperty('--p',clamp((vh*.65-r.top)/r.height,0,1).toFixed(3))}
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  onScroll();

  // count-up stats
  var counts=document.querySelectorAll('.count');
  function run(el){var to=+el.dataset.to;if(reduce){el.textContent=to;return}var t0=performance.now();
    (function s(t){var p=clamp((t-t0)/1100,0,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(s)})(t0)}
  if('IntersectionObserver' in window){
    var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);cio.unobserve(e.target)}})},{threshold:.6});
    counts.forEach(function(c){cio.observe(c)});
  }else counts.forEach(run);

  // rotating focus word
  var cy2=document.getElementById('cycle');
  if(cy2&&!reduce){var w=['AI','IoT','Full-stack','Applied research'],n=0;
    setInterval(function(){cy2.classList.add('out');setTimeout(function(){n=(n+1)%w.length;cy2.textContent=w[n];cy2.classList.remove('out')},350)},2400)}

  // projects: pinned horizontal showcase on large screens, plain grid elsewhere
  var sec=document.getElementById('projects'),pin=document.getElementById('projPin'),track=document.getElementById('projTrack'),
      bar=document.getElementById('projBar'),cnt=document.getElementById('projCount');
  if(!sec||!pin||!track)return;
  var mq=window.matchMedia('(min-width: 901px) and (min-height: 560px)'),on=false,cur=0,tgt=0,pr=0,cards=track.children.length;
  function pad(x){return '0'+x}
  function setup(){
    on=mq.matches&&!reduce;sec.classList.toggle('hs',on);
    if(!on){pin.style.height='';track.style.transform='';return}
    pin.style.height='';
    var max=track.scrollWidth-window.innerWidth;pin.style.height=(max+window.innerHeight)+'px';loop();
  }
  function loop(){
    var r=pin.getBoundingClientRect(),d=pin.offsetHeight-window.innerHeight;tgt=clamp(-r.top/Math.max(d,1),0,1);
    cur+=(tgt-cur)*.12;
    track.style.transform='translate3d('+(-cur*(track.scrollWidth-window.innerWidth))+'px,0,0)';
    bar.style.transform='scaleX('+cur+')';
    cnt.textContent=pad(Math.min(cards,Math.floor(cur*cards+.001)+1))+' / '+pad(cards);
    pr=Math.abs(tgt-cur)>.0005?requestAnimationFrame(loop):0;
  }
  window.addEventListener('scroll',function(){if(on&&!pr)pr=requestAnimationFrame(loop)},{passive:true});
  window.addEventListener('resize',setup);
  if(mq.addEventListener)mq.addEventListener('change',setup);
  window.addEventListener('load',setup);setup();
})();

/* ---- scroll-scrubbed cinematic entrances + word-mask titles ---- */
(function(){
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v,a,b){return Math.min(b,Math.max(a,v))}
  if(!reduce){
    document.querySelectorAll('.section h2').forEach(function(h){
      var words=h.textContent.trim().split(/\s+/);
      h.setAttribute('aria-label',h.textContent.trim());
      h.innerHTML=words.map(function(w,i){return '<span class="w" aria-hidden="true"><span style="transition-delay:'+(i*80)+'ms">'+w+'</span></span>'}).join(' ');
    });
  }
  if(reduce)return;
  var vh=window.innerHeight,vw=window.innerWidth;
  function measure(el){var tr=el.style.transition,t=el.style.transform;el.style.transition='none';el.style.transform='none';el._y=el.getBoundingClientRect().top+window.scrollY;el.style.transform=t;el.style.transition=tr;
    var sib=el.parentNode?[].indexOf.call(el.parentNode.children,el):0;el._even=sib%2===0}
  function ease(t){return 1-Math.pow(1-t,3)}
  function pose(el,v,q){
    var f=vw<700?.5:1;
    switch(v){
      case 'left':return 'perspective(1200px) translate3d('+(-q*260*f)+'px,'+(q*40)+'px,'+(-q*200)+'px) rotateY('+(q*38)+'deg)';
      case 'right':return 'perspective(1200px) translate3d('+(q*260*f)+'px,'+(q*40)+'px,'+(-q*200)+'px) rotateY('+(-q*38)+'deg)';
      case 'flip':return 'perspective(1200px) translate3d(0,'+(q*60)+'px,'+(-q*120)+'px) rotateY('+(q*70)+'deg) scale('+(1-q*.18)+')';
      default:return 'perspective(1200px) translate3d(0,'+(q*120*f)+'px,'+(-q*170)+'px) rotateX('+(q*30)+'deg)';
    }
  }
  function run(){
    var y=window.scrollY;
    document.querySelectorAll('[data-enter]').forEach(function(el){
      if(el.closest('#projects.hs'))return;
      if(el._y===undefined)measure(el);
      var v=el.dataset.enter;
      if(v==='side')v=vw<900?'rise':(el._even?'left':'right');
      var top=el._y-y,idx=+el.dataset.i||0;
      var p=clamp((vh*.98-top)/(vh*.55)-idx*.12,0,1),q=1-ease(p);
      if(p===el._p)return;el._p=p;
      if(p>=1){el.style.transform='';el.style.opacity='';el.classList.remove('scrubbing');el.classList.add('in');return}
      el.classList.add('scrubbing');el.classList.toggle('in',p>.5);
      el.style.transform=pose(el,v,q);el.style.opacity=clamp(p*1.7,0,1).toFixed(3);
    });
  }
  var tick=false;
  function kick(){if(!tick){tick=true;requestAnimationFrame(function(){tick=false;run()})}}
  function remeasure(){vh=window.innerHeight;vw=window.innerWidth;document.querySelectorAll('[data-enter]').forEach(function(e){e._p=undefined;measure(e)});run()}
  window.addEventListener('scroll',kick,{passive:true});
  window.addEventListener('resize',remeasure);
  window.addEventListener('load',function(){setTimeout(remeasure,300)});
  new MutationObserver(kick).observe(document.getElementById('catList')||document.body,{childList:true});
  setTimeout(remeasure,50);

  // coverflow entrance for the pinned projects track
  var tr=document.getElementById('projTrack'),sec=document.getElementById('projects');
  if(tr&&sec){
    var last=0;
    (function cf(){
      if(sec.classList.contains('hs')){
        var m=new DOMMatrix(getComputedStyle(tr).transform),kids=tr.children;
        for(var k=0;k<kids.length;k++){
          var c=kids[k],d=clamp((c.offsetLeft+c.offsetWidth/2+m.m41-vw/2)/vw,-1.2,1.2),a=Math.abs(d);
          c.style.transform='perspective(1400px) rotateY('+(-d*26)+'deg) translateZ('+(-a*140)+'px) scale('+(1-Math.min(a,1)*.1)+')';
          c.style.opacity=clamp(1.15-a*.6,.3,1);
          c.classList.toggle('in',a<.85);
        }
        last=1;
      }else if(last){var kd=tr.children;for(var z=0;z<kd.length;z++){kd[z].style.transform='';kd[z].style.opacity='';kd[z]._p=undefined}last=0;kick()}
      requestAnimationFrame(cf);
    })();
  }
})();
