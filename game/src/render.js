// Rendering only: ASCII map + panel (seed/region/quest/clue/gear) +
// encounter choices with costs + log. Sized to stay legible shrunk.
import {FIELD,MAP,PAL,GEAR,CREDITS} from './config.js';
import {encounterOptions,has,hermitSays} from './rules.js';

const TILE_COLOR={'.':'#7d8f6a',',':'#4a6b45','T':'#57b06a','^':'#aeb9c6','#':'#8b93a3','~':'#4aa3ff','=':'#d9a45c','%':'#c98a5a','*':'#bfe8ff','O':'#ff7a6b','D':'#6b5a8a','!':'#6ee7e0','S':'#f2c94c','<':'#7ee08a','>':'#7ee08a','H':'#f2c94c','x':'#e8eef4','F':'#bfe8ff','R':'#c98a5a'};
function wrap(ctx,text,maxW){const words=text.split(' ');const lines=[];let cur='';
  for(const w of words){if(ctx.measureText(cur+' '+w).width>maxW&&cur){lines.push(cur);cur=w;}else cur=cur?cur+' '+w:w;}
  if(cur)lines.push(cur);return lines;}

export function createRenderer(canvas){
  const ctx=canvas.getContext('2d');
  function resize(){const r=window.devicePixelRatio||1;canvas.width=innerWidth*r;canvas.height=innerHeight*r;}
  addEventListener('resize',resize);resize();
  function text(t,x,y,size,color,align='left',bold=false){ctx.font=`${bold?'700 ':''}${size}px ui-monospace,Menlo,Consolas,monospace`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='top';ctx.fillText(t,x,y);}
  function box(x,y,w,h,fill,stroke){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);}}

  function draw(s){
    const scale=Math.min(canvas.width/FIELD.width,canvas.height/FIELD.height);
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=PAL.bg;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(scale,0,0,scale,(canvas.width-FIELD.width*scale)/2,(canvas.height-FIELD.height*scale)/2);
    const p=s.player,r=s.regions[p.region];
    // Title + original ASCII peaks + 9-region progress spine
    text('WHEN THE MOUNTAIN CALLS',18,10,30,PAL.gold,'left',true);
    text('/\\  /\\/\\    /\\',560,8,20,PAL.snow);text('/  \\/    \\  /  \\  ASCII ROGUELIKE',560,30,15,PAL.muted);
    for(let i=0;i<9;i++){const x=18+i*82;const cur=i===p.region,done=s.regions[i].visited||i<p.region;
      box(x,50,74,26,cur?PAL.gold:done?'#24402e':PAL.panel2,cur?PAL.gold:PAL.rock);
      text(`${i+1}${s.regions[i].changed?'!':''}`,x+37,54,17,cur?'#111':'#e8eef4','center',true);}
    text(s.phase==='won'?'RUN COMPLETE: quest done + home':s.phase==='dead'?'RUN OVER: death ends the run':s.phase==='return'?'RETURN: pass CHANGED (!) - go WEST home':'OUTBOUND: go EAST to region 9',770,54,17,s.phase==='return'||s.phase==='dead'?PAL.red:PAL.cyan,'left',true);
    // Map
    const mx=18,my=86,cw=17,ch=21;
    box(mx-4,my-4,MAP.w*cw+8,MAP.h*ch+8,'#0e141d',PAL.rock);
    for(let y=0;y<MAP.h;y++)for(let x=0;x<MAP.w;x++){const c=r.grid[y][x];
      text(c,mx+x*cw+cw/2,my+y*ch+1,19,TILE_COLOR[c]||PAL.ink,'center',c==='>'||c==='<'||c==='S'||c==='H');}
    for(const i of r.items){const g=i.kind==='gear'?GEAR[i.gear].glyph:i.kind==='clue'?'?':'%';
      text(g,mx+i.x*cw+cw/2,my+i.y*ch,PAL.gold===g?19:20,PAL.gold,'center',true);}
    for(const b of r.beasts)text(b.g,mx+b.x*cw+cw/2,my+b.y*ch-1,21,b.calm?PAL.green:PAL.red,'center',true);
    // Player with halo so @ reads at a glance, shrunk
    ctx.fillStyle=PAL.gold;ctx.beginPath();ctx.arc(mx+p.x*cw+cw/2,my+p.y*ch+ch/2,13,0,7);ctx.fill();
    text('@',mx+p.x*cw+cw/2,my+p.y*ch-1,22,'#111','center',true);
    text(`Region ${p.region+1}/9: ${r.name}${r.changed?' - CHANGED':''}`,mx,my+MAP.h*ch+12,20,PAL.ink,'left',true);
    // Side panel: everything the brief asks, named
    const px=782,pw=480;box(px,86,pw,466,PAL.panel,PAL.rock);
    let y=96;
    const line=(t,size=18,color=PAL.ink,bold=false)=>{for(const l of wrap(ctx,t,pw-24)){text(l,px+12,y,size,color,'left',bold);y+=size+5;}};
    ctx.font='18px ui-monospace,monospace';
    line(`SEED ${s.seed}   TURN ${p.turns}   ${s.phase.toUpperCase()}`,19,PAL.cyan,true);
    line(`HP ${Math.max(0,p.hp)}/${p.maxHp}   RATIONS ${p.rations}   REGION ${p.region+1} OF 9`,19,p.hp<=6?PAL.red:PAL.green,true);
    // HP bar
    box(px+12,y,pw-24,12,'#2a1414');box(px+12,y,(pw-24)*Math.max(0,p.hp)/p.maxHp,12,p.hp<=6?PAL.red:PAL.green);y+=20;
    line(`QUEST: ${s.quest.verb}`,20,PAL.gold,true);
    line(s.phase==='return'?s.quest.done:`Settle the ${s.quest.thing} at Summit Shrine S (region 9), then return home H.`,15.5,PAL.ink);
    line(s.clue,15.5,PAL.violet);
    line('GEAR (shapes your choices):',17,PAL.orange,true);
    const SHORT={spear:'fight 3-5 dmg',rope:'cross chasm, free detour',lantern:'fight wraiths, no dark hurt',crampons:'no ice/scree slips',salt:'bribe beasts, keep food',bell:'beasts flee 3 turns',cloak:'cold/wind dmg halved'};
    for(const g of Object.keys(SHORT)){const owned=has(s,g);
      text(`${owned?'[x]':'[ ]'} ${GEAR[g].glyph} ${GEAR[g].name} - ${SHORT[g]}`,px+12,y,14.5,owned?PAL.green:PAL.muted);y+=19;}
    y+=2;line(hermitSays(s),14.5,PAL.cyan);
    line('@ you  > east  < west  S shrine  H home  ? clue  red = beast',13,PAL.muted);
    line(CREDITS,12,PAL.muted);
    // Bottom: encounter choice (the game) or log
    const by=560;box(18,by,1244,146,s.encounter?'#2a1a12':PAL.panel,s.encounter?PAL.orange:PAL.rock);
    if(s.encounter){const b=s.encounter;
      text(`ENCOUNTER: ${b.name} ${b.g}  HP ${b.hp}/${b.maxHp}  dmg ${b.dmg} - ${b.note}.  YOUR MOVE? (press 1-4)`,30,by+8,21,PAL.orange,'left',true);
      const opts=encounterOptions(s,b);
      opts.forEach((o,i)=>{const x=30+i*308;box(x,by+42,296,92,o.ok?'#1c2a1c':'#241a1a',o.ok?PAL.green:PAL.red);
        text(`${o.key}. ${o.label}`,x+10,by+48,16.5,o.ok?PAL.ink:PAL.muted,'left',true);
        ctx.font='15px ui-monospace,monospace';
        wrap(ctx,o.ok?o.cost:o.why,276).slice(0,3).forEach((l,j)=>text(l,x+10,by+74+j*19,15,o.ok?PAL.gold:PAL.red));});
    }else{
      text('LOG  (arrows/WASD move - bump beast = choose - R eat - H hint - N new seed)',30,by+8,17,PAL.cyan,'left',true);
      ctx.font='16px ui-monospace,monospace';
      s.log.slice(-5).forEach((l,i)=>text(l.slice(0,118),30,by+36+i*21,16,i===4?PAL.ink:PAL.muted));
    }
    if(s.phase==='won'||s.phase==='dead'){
      box(290,180,700,330,'#101820',s.phase==='won'?PAL.gold:PAL.red);
      text(s.phase==='won'?'*** YOU CAME HOME ***':'*** YOU DIED ***',640,205,38,s.phase==='won'?PAL.gold:PAL.red,'center',true);
      const lines=[s.message,`Quest: ${s.quest.verb} - ${s.phase==='won'?'DONE + returned':'unfinished'}`,
        `Seed ${s.seed} - ${p.turns} turns - HP ${Math.max(0,p.hp)}/${p.maxHp} - rations ${p.rations}`,
        `Choices made: fights ${s.stats.fights} - bribes ${s.stats.bribes} - detours ${s.stats.detours} - gear used ${s.stats.gearUsed} - beasts beaten ${s.stats.kills}`,
        `Gear carried: ${p.gear.map(g=>GEAR[g].name).join(', ')||'none'}`,
        'Death ends the run. Press N for a new seed, Enter to retry this seed.',CREDITS];
      ctx.font='18px ui-monospace,monospace';
      lines.forEach((l,i)=>wrap(ctx,l,640).forEach((w,j)=>text(w,640,262+i*34+j*20,17,PAL.ink,'center')));
    }
  }
  return{draw};
}
