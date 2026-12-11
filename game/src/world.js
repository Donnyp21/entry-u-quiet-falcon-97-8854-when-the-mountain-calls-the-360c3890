// World generation: nine connected seeded regions, one quest, a true clue,
// gear that gates danger, and a pass that changes on the way back.
import {MAP,REGION_NAMES,REGION_KIND,QUESTS,GEAR,BEASTS} from './config.js';
import {createRandom,ri,pick,shuffle} from './random.js';

export const TILE={
 '.':{name:'trail',walk:true},',':{name:'grass',walk:true},'T':{name:'pine',walk:false},
 '^':{name:'peak rock',walk:false},'#':{name:'stone wall',walk:false},'~':{name:'river',walk:false},
 '=':{name:'bridge',walk:true},'%':{name:'scree',walk:true,hazard:'scree'},'*':{name:'ice',walk:true,hazard:'ice'},
 'O':{name:'chasm',walk:false,gear:'rope'},'D':{name:'dark hollow',walk:true,hazard:'dark'},
 '!':{name:'wind gust',walk:true,hazard:'wind'},'S':{name:'shrine',walk:true},'<':{name:'way back',walk:true},
 '>':{name:'way on',walk:true},'H':{name:'home gate',walk:true},'x':{name:'avalanche',walk:false},
 'F':{name:'frozen crossing',walk:true},'R':{name:'rubble',walk:true,hazard:'scree'}};

function blank(fill){return Array.from({length:MAP.h},()=>Array(MAP.w).fill(fill));}
function carvePath(g,rng,y0,y1){
  let y=y0;const path=[];
  for(let x=1;x<MAP.w-1;x++){g[y][x]='.';path.push([x,y]);
    if(rng()<0.45&&y!==y1){y+=Math.sign(y1-y);g[y][x]='.';path.push([x,y]);}}
  while(y!==y1){y+=Math.sign(y1-y);g[y][MAP.w-2]='.';path.push([MAP.w-2,y]);}
  return path;
}
function scatter(g,rng,ch,n,avoid){let placed=0,guard=0;
  while(placed<n&&guard++<600){const x=ri(rng,1,MAP.w-2),y=ri(rng,1,MAP.h-2);
    if(g[y][x]==='.'&&!avoid.has(x+','+y)){g[y][x]=ch;placed++;}}}

export function generate(seed){
  const rng=createRandom(seed);
  const questKey=pick(rng,Object.keys(QUESTS));
  // Gear spread: key gear early enough to matter, each in a different region.
  const gearOrder=shuffle(rng,['spear','rope','lantern','crampons','salt','bell','cloak']);
  const gearAt={};gearOrder.forEach((g,i)=>{gearAt[Math.min(1+i,7)]=g;});
  const clueGear=gearOrder[2]; // the clue truly points at this gear's region
  const clueRegion=Object.keys(gearAt).find(r=>gearAt[r]===clueGear);
  const regions=[];
  for(let idx=0;idx<9;idx++){
    const kind=REGION_KIND[idx];
    const base=kind==='tarn'?'*':kind==='hollow'?'D':kind==='scree'?'%':'.';
    const g=blank(base);
    for(let x=0;x<MAP.w;x++){g[0][x]='^';g[MAP.h-1][x]='^';}
    for(let y=0;y<MAP.h;y++){g[y][0]='^';g[y][MAP.w-1]='^';}
    const entryY=ri(rng,6,14),exitY=ri(rng,6,14);
    const path=carvePath(g,rng,entryY,exitY);
    const avoid=new Set(path.map(p=>p[0]+','+p[1]));
    // Region flavour + its gated danger, always with a gear answer somewhere.
    scatter(g,rng,',',36,avoid);
    if(kind==='pines'){scatter(g,rng,'T',46,avoid);}
    if(kind==='steps'){scatter(g,rng,'#',30,avoid);scatter(g,rng,'T',14,avoid);}
    if(kind==='bridge'){for(let y=1;y<MAP.h-1;y++)for(let x=20;x<=22;x++)g[y][x]='~';
      for(let x=19;x<=23;x++)g[exitY][x]='=';scatter(g,rng,'T',16,avoid);}
    if(kind==='hollow'){scatter(g,rng,'#',38,avoid);}
    if(kind==='scree'){scatter(g,rng,'^',26,avoid);for(let y=1;y<MAP.h-1;y++)g[y][26]='O';g[exitY][26]='O';}
    if(kind==='tarn'){scatter(g,rng,'^',16,avoid);}
    if(kind==='wind'){scatter(g,rng,'!',34,avoid);scatter(g,rng,'^',18,avoid);}
    if(kind==='stones'){scatter(g,rng,'#',34,avoid);scatter(g,rng,'S',4,avoid);}
    if(kind==='summit'){scatter(g,rng,'^',30,avoid);scatter(g,rng,'*',24,avoid);}
    g[entryY][1]=idx===0?'H':'<';g[exitY][MAP.w-2]=idx===8?'S':'>';
    if(idx===8){g[exitY][MAP.w-3]='S';}
    // Items: gear, rations, clue signpost (region 2), hermit (region 2).
    const items=[];
    const freeSpot=()=>{for(let t=0;t<200;t++){const x=ri(rng,3,MAP.w-4),y=ri(rng,2,MAP.h-3);
      if('. ,%*D'.includes(g[y][x])&&!items.some(i=>i.x===x&&i.y===y))return{x,y};}return{x:5,y:5};};
    if(gearAt[idx]){const s=freeSpot();items.push({kind:'gear',gear:gearAt[idx],...s});}
    if(idx%2===0){const s=freeSpot();items.push({kind:'rations',n:2,...s});}
    if(idx===1){const s=freeSpot();items.push({kind:'clue',...s});}
    // Beasts: none in region 1, denser higher up; wraith only in the Hollow.
    const beasts=[];const nBeast=idx===0?0:idx<4?1:2;
    for(let b=0;b<nBeast;b++){const s=freeSpot();
      const tpl=kind==='hollow'?BEASTS[3]:kind==='bridge'?BEASTS[1]:pick(rng,BEASTS.filter(x=>x.g!=='W'));
      beasts.push({g:tpl.g,name:tpl.name,hp:tpl.hp,maxHp:tpl.hp,dmg:tpl.dmg,greed:tpl.greed,note:tpl.note,x:s.x,y:s.y,flee:0,calm:false});}
    regions.push({idx,name:REGION_NAMES[idx],kind,grid:g,entryY,exitY,items,beasts,visited:false,changed:false});
  }
  const clue=`TRUE CLUE: "The ${GEAR[clueGear].name} waits in region ${Number(clueRegion)+1}, ${REGION_NAMES[clueRegion]}. You will need it." - Hermit`;
  return{seed,questKey,quest:QUESTS[questKey],regions,clue,clueGear,
    player:{region:0,x:2,y:regions[0].entryY,hp:20,maxHp:20,rations:4,gear:[],turns:0},
    phase:'out', // out -> return -> won | dead
    log:[`Seed ${seed}. Quest: ${QUESTS[questKey].verb}. Cross 9 regions, then come home.`,'Arrows/WASD move one turn. Bump a beast to choose. H = hint.'],
    encounter:null,stats:{fights:0,bribes:0,detours:0,gearUsed:0,kills:0},message:''};
}

// The pass changes behind you: called the moment the quest is settled.
export function changePass(state){
  state.phase='return';
  for(const r of state.regions){
    r.changed=true;
    for(let y=0;y<MAP.h;y++)for(let x=0;x<MAP.w;x++){
      const c=r.grid[y][x];
      if(c==='=')r.grid[y][x]='x';            // avalanche takes the bridge
      else if(c==='~'&&y%3===0)r.grid[y][x]='F'; // river freezes: new crossing
      else if(c==='.'&&((x*7+y*13+r.idx)%17===0))r.grid[y][x]='R'; // rubble on the trail
      else if(c==='T'&&(x+y)%5===0)r.grid[y][x]='x'; // fallen pines
    }
    // A fresh beast dens where you already walked.
    if(r.idx>0&&r.idx<8)r.beasts.push({g:'w',name:'Storm Wolf',hp:7,maxHp:7,dmg:3,greed:'rations',note:'came with the storm',x:22,y:r.entryY,flee:0,calm:false});
  }
  state.log.push('THE PASS CHANGES: avalanche on the bridge, river frozen, rubble + storm wolves. Home is west.');
}
export function tileAt(state,region,x,y){
  const r=state.regions[region];
  if(x<0||y<0||x>=MAP.w||y>=MAP.h)return'^';
  return r.grid[y][x];
}
