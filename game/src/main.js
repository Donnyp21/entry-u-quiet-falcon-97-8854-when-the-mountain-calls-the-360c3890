// Boot + keyboard turns. ?seed=N fixes the pass; ?shot=... stages screenshots.
import {generate} from './world.js';
import {move,eat,hint,resolveEncounter,encounterOptions} from './rules.js';
import {createRenderer} from './render.js';
import {stageShot} from './shots.js';

const params=new URLSearchParams(location.search);
const seedParam=parseInt(params.get('seed')??'',10);
let seed=Number.isInteger(seedParam)?seedParam:Math.floor(Math.random()*900000)+1000;
const canvas=document.getElementById('game'),status=document.getElementById('status');
const renderer=createRenderer(canvas);
let state=params.get('shot')?stageShot(params.get('shot'),seed):generate(seed);
function draw(){renderer.draw(state);status.textContent=state.log[state.log.length-1]||'';}
draw();requestAnimationFrame(()=>{draw();window.__shotReady=true;});
window.__state=()=>state; // play-test hook

const DIRS={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
addEventListener('keydown',e=>{
  if(params.get('shot'))return;
  const acts={'1':'fight','2':'bribe','3':'detour','4':'gear'};
  if(state.encounter&&acts[e.key]){const o=encounterOptions(state,state.encounter).find(x=>x.key===e.key);
    if(o&&o.ok)resolveEncounter(state,acts[e.key]);else state.log.push('That choice is closed: '+(o?o.why:''));
    draw();e.preventDefault();return;}
  if(DIRS[e.code]){move(state,...DIRS[e.code]);draw();e.preventDefault();return;}
  if(e.code==='KeyR'){eat(state);draw();}
  else if(e.code==='KeyH'){state.log.push(hint(state));draw();}
  else if(e.code==='KeyN'){seed=Math.floor(Math.random()*900000)+1000;state=generate(seed);draw();}
  else if(e.code==='Enter'&&(state.phase==='won'||state.phase==='dead')){state=generate(seed);draw();}
});
canvas.addEventListener('pointerdown',()=>canvas.focus?.());
