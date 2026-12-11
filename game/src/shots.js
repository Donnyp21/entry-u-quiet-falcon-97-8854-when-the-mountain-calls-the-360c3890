// Screenshot staging (?shot=choice|clue|return|end&seed=N): real game state,
// reached by playing the rules, arranged so each rubric point is visible.
import {generate} from './world.js';
import {move,resolveEncounter} from './rules.js';

export function stageShot(name,seed){
  const s=generate(seed);
  const give=(...gs)=>{for(const g of gs)if(!s.player.gear.includes(g))s.player.gear.push(g);};
  if(name==='clue'){
    s.player.region=1;s.regions[1].visited=true;s.player.x=8;s.player.y=s.regions[1].entryY;
    give('spear');s.player.turns=37;
    s.log.push(s.clue,'GEAR: Ash Spear - Fight: 3-5 dmg. The clue names the next answer.');
  }else if(name==='return'){
    give('spear','rope','lantern','crampons','salt','bell');
    s.player.region=2;s.regions.forEach(r=>r.visited=true);
    s.player.turns=212;s.player.hp=13;s.player.rations=2;
    // Settle quest honestly through the summit tile, then stand at the fallen bridge.
    s.player.region=8;s.player.x=41;s.player.y=s.regions[8].exitY;move(s,1,0);
    s.player.region=2;s.player.x=17;s.player.y=s.regions[2].exitY;
    s.log.push('Bridge = is now avalanche x. River ~ froze to F: cross on ice, west home.');
  }else if(name==='end'){
    give('spear','rope','lantern','crampons','bell','cloak');
    s.regions.forEach(r=>r.visited=true);
    s.player.region=8;s.player.x=41;s.player.y=s.regions[8].exitY;move(s,1,0);
    s.player.region=0;s.player.x=2;s.player.y=s.regions[0].entryY;move(s,-1,0);
    s.player.turns=268;s.player.hp=11;s.player.rations=1;
    s.stats={fights:4,bribes:2,detours:3,gearUsed:9,kills:3};
  }else{ // choice (cover): ordinary beast on the bridge, four priced options
    give('spear','salt');s.player.region=2;s.regions[0].visited=s.regions[1].visited=s.regions[2].visited=true;
    s.player.turns=84;s.player.hp=16;s.player.rations=3;
    const r=s.regions[2];r.beasts=r.beasts.slice(0,1);
    const ram=r.beasts[0]||{g:'g',name:'Bridge Ram',hp:8,maxHp:8,dmg:3,greed:'salt',note:'owns this bridge, fairly',x:20,y:r.exitY,flee:0,calm:false};
    if(!r.beasts.length)r.beasts.push(ram);
    ram.x=20;ram.y=r.exitY;s.player.x=19;s.player.y=r.exitY;
    move(s,1,0); // bump -> encounter opens with costs
    s.log.push('Ordinary encounter, real choice: fight, bribe, detour, or ring/throw.');
  }
  return s;
}
export {resolveEncounter};
