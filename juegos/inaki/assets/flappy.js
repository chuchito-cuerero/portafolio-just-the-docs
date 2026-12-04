'use strict';
(() => {
  const canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
  const {box,text,overlay,beep,announce}=Arcade, pauseButton=document.getElementById('pause');
  const W=960,H=540,ground=488;
  let state='ready',paused=false,score=0,best=0,clock=0,spawn=0,scroll=0,obstacles=[],sparks=[];
  let wolf={x:245,y:250,v:0,r:19},last=0;
  try { best=Math.max(0,Number(localStorage.getItem('ibero-flight-best'))||0); } catch (_) {}
  function start() {
    score=0; clock=0; spawn=1.05; obstacles=[];sparks=[];wolf={x:245,y:250,v:-335,r:19};
    state='playing';paused=false;pauseButton.textContent='Pausar';beep(640);announce('Partida iniciada. Pulsa espacio para impulsarte.');
  }
  function lose() {
    if(state!=='playing')return;
    state='over';beep(120,.3,'sawtooth');
    if(score>best){best=score;try{localStorage.setItem('ibero-flight-best',String(best));}catch(_){}}
    announce(`Fin del vuelo. ${score} puntos. Récord ${best}. Pulsa espacio para reintentar.`);
    for(let i=0;i<22;i++)sparks.push({x:wolf.x,y:wolf.y,vx:(Math.random()-.5)*250,vy:(Math.random()-.5)*250,t:.65});
  }
  function pause(){if(state!=='playing')return;paused=!paused;pauseButton.textContent=paused?'Continuar':'Pausar';announce(paused?'Juego pausado.':'Juego reanudado.');}
  pauseButton.addEventListener('click',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing'&&!paused)pause();});
  window.addEventListener('blur',()=>{if(state==='playing'&&!paused)pause();});
  window.addEventListener('keydown',e=>{
    if(e.code!=='Space'||/^(BUTTON|SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName))return;
    e.preventDefault();if(e.repeat)return;
    if(state!=='playing'){start();return;}
    if(paused){pause();return;}
    wolf.v=-335;beep(650,.07,'triangle');
  });
  function update(dt){
    if(paused)return;
    for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=500*dt;s.t-=dt;}sparks=sparks.filter(s=>s.t>0);
    if(state==='ready'){clock+=dt;wolf.y=250+Math.sin(clock*2.5)*12;return;}
    if(state!=='playing')return;
    clock+=dt;const speed=Math.min(290,190+score*4),gap=Math.max(158,190-score*1.2);
    scroll+=speed*dt;wolf.v+=940*dt;wolf.y+=wolf.v*dt;spawn-=dt;
    if(spawn<=0){const top=65+Math.random()*(ground-gap-135);obstacles.push({x:W+30,top,gap,passed:false});spawn=1.72;}
    for(const o of obstacles){
      o.x-=speed*dt;
      if(!o.passed&&o.x+72<wolf.x-wolf.r){o.passed=true;score++;beep(920,.1);announce(`${score} puntos.`);}
      if(wolf.x+wolf.r>o.x&&wolf.x-wolf.r<o.x+72&&(wolf.y-wolf.r<o.top||wolf.y+wolf.r>o.top+o.gap))lose();
    }
    obstacles=obstacles.filter(o=>o.x>-100);
    if(wolf.y+wolf.r>=ground||wolf.y-wolf.r<=0)lose();
  }
  function background(){
    const sky=ctx.createLinearGradient(0,0,0,ground);sky.addColorStop(0,'#e8a4a0');sky.addColorStop(.7,'#f8d6b0');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffedc7';ctx.beginPath();ctx.arc(740,102,46,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff0d355';for(let i=0;i<5;i++){const x=((i*230-scroll*.12)%1200+1200)%1200-100;box(ctx,x,85+i%2*42,100,9,5,'#fff0d366');box(ctx,x+30,76+i%2*42,43,12,6,'#fff0d366');}
    ctx.fillStyle='#bd8e98';ctx.beginPath();ctx.moveTo(0,261);for(let x=0;x<=W;x+=60)ctx.lineTo(x,235+Math.sin(x*.017)*28);ctx.lineTo(W,400);ctx.lineTo(0,400);ctx.fill();
    // Brick buildings, open walkways and central plaza.
    box(ctx,0,239,335,187,0,'#a65e62');box(ctx,11,228,315,15,0,'#d48679');
    for(let row=0;row<3;row++)for(let col=0;col<9;col++){box(ctx,16+col*36,257+row*50,23,33,0,'#653f52');box(ctx,18+col*36,258+row*50,19,9,0,'#d8b59a');}
    box(ctx,345,270,405,149,0,'#c57d70');box(ctx,335,257,425,15,0,'#e3a58a');
    for(let i=0;i<10;i++){box(ctx,358+i*38,281,25,48,0,'#73535e');box(ctx,358+i*38,346,25,74,0,'#624957');box(ctx,355+i*38,335,31,6,0,'#e1a18a');}
    box(ctx,765,210,195,219,0,'#ba706a');box(ctx,755,199,205,16,0,'#d99b80');
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(ctx,781+i*37,233+j*53,24,35,0,'#754b56');
    text(ctx,'IBERO',541,252,18,'#763b46','center','900');
    box(ctx,0,419,W,69,0,'#dcad94');
    ctx.strokeStyle='#b6867866';ctx.lineWidth=1;
    for(let y=427;y<ground;y+=16){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
    for(let x=-300;x<W+300;x+=100){ctx.beginPath();ctx.moveTo(480+(x-480)*.5,419);ctx.lineTo(x,ground);ctx.stroke();}
    for(const x of [83,680,869]){box(ctx,x,370,8,62,1,'#7e6656');for(let i=0;i<3;i++){ctx.fillStyle=['#6a8269','#849778','#96a583'][i];ctx.beginPath();ctx.arc(x+4+(i-1)*15,363+(i%2)*12,25,0,Math.PI*2);ctx.fill();}}
    box(ctx,401,444,155,6,1,'#9e716b');box(ctx,417,450,7,19,0,'#805b5d');box(ctx,532,450,7,19,0,'#805b5d');
    box(ctx,0,ground,W,7,0,'#965b64');box(ctx,0,ground+7,W,45,0,'#663d51');
    for(let i=0;i<20;i++)box(ctx,((i*60-scroll)%1200+1200)%1200,ground+20,27,4,0,'#91566b');
  }
  function locker(x,y,h){
    if(h<=0)return;ctx.save();ctx.beginPath();ctx.rect(x,y,72,h);ctx.clip();
    box(ctx,x,y,72,h,3,'#733f5b');box(ctx,x+5,y+4,62,h-8,2,'#bf677d');box(ctx,x+9,y+4,5,h-8,0,'#e58c95');
    for(let yy=y+10;yy<y+h;yy+=76){box(ctx,x+17,yy,44,66,2,'#b65873');ctx.strokeStyle='#814157';ctx.strokeRect(x+17,yy,44,66);for(let j=0;j<3;j++)box(ctx,x+25,yy+10+j*5,27,2,0,'#743b53');box(ctx,x+48,yy+35,4,14,2,'#efb8ab');}
    ctx.restore();box(ctx,x-4,y,80,8,2,'#e29aa0');box(ctx,x-4,y+h-8,80,8,2,'#e29aa0');
  }
  function drawWolf(){
    ctx.save();ctx.translate(wolf.x,wolf.y);ctx.rotate(Math.max(-.3,Math.min(.85,wolf.v/700)));ctx.scale(.52,.52);
    // Iñaki: gray wolf, pointed ears, pale muzzle and Ibero shirt.
    ctx.fillStyle='#dc354c';ctx.beginPath();ctx.moveTo(-26,24);ctx.lineTo(28,22);ctx.lineTo(39,55);ctx.lineTo(-30,53);ctx.fill();
    text(ctx,'IBERO',3,45,10,'#fff','center','900');
    ctx.fillStyle='#a9b5c7';ctx.beginPath();ctx.moveTo(-37,-5);ctx.lineTo(-41,-48);ctx.lineTo(-11,-29);ctx.lineTo(22,-28);ctx.lineTo(43,-48);ctx.lineTo(42,-5);ctx.lineTo(53,12);ctx.lineTo(26,34);ctx.lineTo(-26,29);ctx.lineTo(-44,14);ctx.closePath();ctx.fill();
    ctx.fillStyle='#de8292';ctx.beginPath();ctx.moveTo(-34,-37);ctx.lineTo(-29,-14);ctx.lineTo(-17,-26);ctx.fill();ctx.beginPath();ctx.moveTo(36,-37);ctx.lineTo(25,-25);ctx.lineTo(35,-13);ctx.fill();
    ctx.fillStyle='#f1eee4';ctx.beginPath();ctx.moveTo(-35,3);ctx.lineTo(-9,0);ctx.lineTo(1,15);ctx.lineTo(11,0);ctx.lineTo(38,2);ctx.lineTo(29,27);ctx.lineTo(-23,25);ctx.fill();
    ctx.fillStyle='#172139';ctx.beginPath();ctx.ellipse(-15,-7,5,7,0,0,7);ctx.ellipse(21,-7,5,7,0,0,7);ctx.fill();
    ctx.beginPath();ctx.ellipse(5,12,10,7,0,0,7);ctx.fill();ctx.strokeStyle='#172139';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(5,18);ctx.lineTo(5,24);ctx.moveTo(-3,23);ctx.quadraticCurveTo(5,30,15,22);ctx.stroke();
    ctx.restore();
  }
  function draw(){background();for(const o of obstacles){locker(o.x,-20,o.top+20);locker(o.x,o.top+o.gap,ground-o.top-o.gap);}
    drawWolf();for(const s of sparks){ctx.globalAlpha=s.t/.65;box(ctx,s.x,s.y,5,5,1,'#ffdb8d');}ctx.globalAlpha=1;
    box(ctx,24,21,136,55,10,'#37283bcc');text(ctx,'LOCKERS',38,40,10,'#f0ccbe');text(ctx,String(score).padStart(2,'0'),38,66,25);
    box(ctx,806,21,130,55,10,'#37283bcc');text(ctx,'TU RÉCORD',820,40,10,'#f0ccbe');text(ctx,String(best).padStart(2,'0'),820,66,25);
    if(state==='ready')overlay(ctx,'Haz volar a Iñaki','Cruza los lockers y conquista la explanada.','ESPACIO PARA EMPEZAR');
    if(state==='over')overlay(ctx,'¡Nos vemos en el recreo!',`${score} lockers superados  ·  Récord: ${best}`,'ESPACIO PARA REINTENTAR');
    if(paused)overlay(ctx,'Una pausa en el campus','Tu vuelo continúa cuando tú quieras.','ESPACIO O CONTINUAR');
  }
  function frame(now){const dt=Math.min((now-last)/1000||0,1/30);last=now;update(dt);draw();requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
})();
