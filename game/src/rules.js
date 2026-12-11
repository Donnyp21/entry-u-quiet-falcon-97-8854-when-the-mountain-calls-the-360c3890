// Turn rules + the ordinary-encounter tactical choice. Every option shows
// its cost before you commit; gear changes which options are good.
import {MAP,GEAR} from './config.js';
import {TILE,tileAt,changePass} from './world.js';
import {createRandom,ri} from './random.js';

export const has=(s,g)=>s.player.gear.includes(g);
function log(s,m){s.log.push(m);if(s.log.length>60)s.log.shift();}
function hurt(s,n,why){if(has(s,'cloak')&&(why==='cold'||why==='wind'))n=Math.ceil(n/2);
  s.player.hp-=n;log(s,`-${n} HP (${why}). HP ${Math.max(0,s.player.hp)}/${s.player.maxHp}.`);
  if(s.player.hp<=0){s.phase='dead';s.message='The mountain keeps you.';log(s,'You die on the pass. Death ends the run.');}}

// The four-way choice every ordinary beast offers. Costs are computed from
// the gear you actually carry, so the same wolf is a different problem
// with a spear, with salt, with a rope, or with none of them.
export function encounterOptions(s,beast){
  const spear=has(s,'spear'),salt=has(s,'salt'),bell=has(s,'bell'),rope=has(s,'rope'),lamp=has(s,'lantern');
  const wraith=beast.g==='W';
  return[
   {key:'1',label:`FIGHT ${spear?'with Ash Spear':'bare-handed'}`,
    cost:spear?`deal 3-5, take ~${Math.max(0,beast.dmg-1)}`:`deal 1-2, take ~${beast.dmg+1}`,
    ok:!wraith||lamp,why:wraith&&!lamp?'wraith: needs Lantern':'',act:'fight'},
   {key:'2',label:beast.greed==='salt'&&salt?'BRIBE with Salt Cake':'BRIBE with 2 rations',
    cost:beast.greed==='salt'&&salt?'keeps your food; beast calms for good':`rations ${s.player.rations} -> ${s.player.rations-2}; calms for good`,
    ok:beast.greed==='salt'&&salt?true:s.player.rations>=2,why:s.player.rations<2?'not enough rations':'',act:'bribe'},
   {key:'3',label:rope?'DETOUR by rope over the scree':'DETOUR through the scree',
    cost:rope?'+6 turns, no HP, beast keeps the trail':'+6 turns, -3 HP slipping, beast keeps the trail',
    ok:true,why:'',act:'detour'},
   {key:'4',label:bell?'RING the Bronze Bell':'THROW a stone + run',
    cost:bell?'beast flees 3 turns; free, but it returns':'50%: slip past; else take '+beast.dmg+' and stay',
    ok:true,why:'',act:'gear'}];
}
export function resolveEncounter(s,act){
  const beast=s.encounter;if(!beast)return;
  const rng=createRandom(s.seed+s.player.turns*97+beast.hp*13);
  s.player.turns++;
  if(act==='fight'){s.stats.fights++;if(has(s,'spear'))s.stats.gearUsed++;
    const dmg=has(s,'spear')?ri(rng,3,5):ri(rng,1,2);beast.hp-=dmg;
    log(s,`You hit ${beast.name} for ${dmg} (HP ${Math.max(0,beast.hp)}/${beast.maxHp}).`);
    if(beast.hp<=0){s.stats.kills++;log(s,`${beast.name} flees/dies. Trail is yours.`);removeBeast(s,beast);s.encounter=null;}
    else hurt(s,Math.max(0,beast.dmg-(has(s,'spear')?1:-1)),beast.name);
  }else if(act==='bribe'){s.stats.bribes++;
    if(beast.greed==='salt'&&has(s,'salt')){s.stats.gearUsed++;log(s,`Salt Cake: ${beast.name} licks it and calms for good.`);}
    else{s.player.rations-=2;log(s,`-2 rations. ${beast.name} eats, calms for good. Rations ${s.player.rations}.`);}
    beast.calm=true;s.encounter=null;
  }else if(act==='detour'){s.stats.detours++;s.player.turns+=5;
    if(has(s,'rope')){s.stats.gearUsed++;log(s,'Rope detour: +6 turns, no HP lost.');}
    else hurt(s,3,'scree detour');
    s.player.x=Math.max(1,s.player.x-3);s.encounter=null;
  }else if(act==='gear'){
    if(has(s,'bell')){s.stats.gearUsed++;beast.flee=3;log(s,`Bell rings: ${beast.name} flees for 3 turns.`);s.encounter=null;}
    else if(rng()<0.5){log(s,'Stone + run: you slip past!');s.player.x=Math.min(MAP.w-2,beast.x+1);s.encounter=null;}
    else{log(s,'Stone missed. It is on you.');hurt(s,beast.dmg,beast.name);}
  }
  if(s.phase==='dead')s.encounter=null;
}
function removeBeast(s,beast){const r=s.regions[s.player.region];r.beasts=r.beasts.filter(b=>b!==beast);}

function beastsTurn(s){
  const r=s.regions[s.player.region];
  for(const b of r.beasts){
    if(b.calm)continue;
    if(b.flee>0){b.flee--;continue;}
    const dx=Math.sign(s.player.x-b.x),dy=Math.sign(s.player.y-b.y);
    if(Math.abs(s.player.x-b.x)+Math.abs(s.player.y-b.y)===1){s.encounter=b;log(s,`${b.name} (${b.note}) blocks you. Choose 1-4.`);return;}
    if(Math.abs(s.player.x-b.x)+Math.abs(s.player.y-b.y)<=6){
      const nx=b.x+dx,ny=b.y+dy;
      if(TILE[tileAt(s,s.player.region,nx,b.y)]?.walk)b.x=nx;
      else if(TILE[tileAt(s,s.player.region,b.x,ny)]?.walk)b.y=ny;
    }
  }
}
function settleQuest(s){
  log(s,s.quest.done);changePass(s);
}
export function move(s,dx,dy){
  if(s.phase==='won'||s.phase==='dead'||s.encounter)return;
  const p=s.player,r=s.regions[p.region];
  const nx=p.x+dx,ny=p.y+dy;
  const beast=r.beasts.find(b=>b.x===nx&&b.y===ny&&!b.calm);
  if(beast){s.encounter=beast;log(s,`${beast.name} (${beast.note}) blocks the trail. Choose 1-4.`);return;}
  const tile=tileAt(s,p.region,nx,ny),info=TILE[tile];
  if(tile==='O'&&!has(s,'rope')){log(s,'Chasm: you need the Climbing Rope (see the clue).');return;}
  if(!info||(!info.walk&&!(tile==='O'&&has(s,'rope')))){log(s,`Blocked: ${info?info.name:tile}.`);return;}
  p.x=nx;p.y=ny;p.turns++;
  if(info.hazard==='scree'&&!has(s,'crampons')&&p.turns%3===0)hurt(s,1,'scree slip (crampons stop this)');
  if(info.hazard==='ice'&&!has(s,'crampons')&&p.turns%4===0)hurt(s,1,'ice slip (crampons stop this)');
  if(info.hazard==='dark'&&!has(s,'lantern')&&p.turns%5===0)hurt(s,1,'dark hollow (lantern stops this)');
  if(info.hazard==='wind'&&p.turns%4===0){hurt(s,1,'wind');p.x=Math.max(1,p.x-1);}
  if(s.phase==='dead')return;
  // Pickups
  const item=r.items.find(i=>i.x===p.x&&i.y===p.y);
  if(item){r.items=r.items.filter(i=>i!==item);
    if(item.kind==='gear'){p.gear.push(item.gear);log(s,`GEAR: ${GEAR[item.gear].name} - ${GEAR[item.gear].use}.`);}
    if(item.kind==='rations'){p.rations+=item.n;log(s,`+${item.n} rations (now ${p.rations}). Eat with R.`);}
    if(item.kind==='clue')log(s,s.clue);
  }
  // Region gates
  if(tile==='>'&&p.region<8){p.region++;const nr=s.regions[p.region];nr.visited=true;p.x=2;p.y=nr.entryY;
    log(s,`Region ${p.region+1}/9: ${nr.name}${nr.changed?' (CHANGED)':''}.`);return;}
  if(tile==='<'&&p.region>0){p.region--;const nr=s.regions[p.region];p.x=MAP.w-3;p.y=nr.exitY;
    log(s,`Back to region ${p.region+1}/9: ${nr.name}${nr.changed?' (CHANGED: rubble/storm)':''}.`);return;}
  if(tile==='H'&&s.phase==='return'){s.phase='won';s.message='Home. The mountain lets you go.';log(s,'HOME. Quest done and returned alive.');return;}
  if(tile==='S'&&p.region===8&&s.phase==='out'){
    if(s.questKey==='beast'){log(s,'The Alpha Beast rises at the shrine!');}
    settleQuest(s);return;
  }
  beastsTurn(s);
}
export function eat(s){if(s.player.rations>0&&s.player.hp<s.player.maxHp){s.player.rations--;s.player.hp=Math.min(s.player.maxHp,s.player.hp+4);s.player.turns++;log(s,`Eat ration: +4 HP (${s.player.hp}/${s.player.maxHp}), rations ${s.player.rations}.`);}else log(s,'No ration to eat, or already full.');}
export function hint(s){
  const p=s.player;
  if(s.phase==='return')return 'HINT: Home is WEST through changed regions. Frozen river (F) crosses where the bridge (x) fell.';
  if(p.gear.length<3)return `HINT: ${s.clue} Gear first, summit second.`;
  return 'HINT: Summit shrine (S) is region 9, east. Bump beasts to see your 4 choices and their costs.';
}
export function hermitSays(s){
  const p=s.player;
  if(s.phase==='return')return 'Hermit (raven relays): "Bridge is gone. Trust the ice, distrust the quiet."';
  if(p.hp<=6)return 'Hermit: "You bleed on my steps. Eat (R), or bribe - pride is not gear."';
  if(p.gear.length===0)return 'Hermit: "Empty hands, full mountain. Take gear before glory."';
  if(p.gear.includes(s.clueGear))return 'Hermit: "You listened. The clue was true, was it not?"';
  return 'Hermit: "The pass reads you back, @. Carry answers, not wishes."';
}
