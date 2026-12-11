// Tuning, palette, region/quest/gear/beast tables. All names and art are original.
export const FIELD={width:1280,height:720};
export const MAP={w:44,h:21};
export const PAL={bg:'#0b0f14',panel:'#131a24',panel2:'#1a2432',ink:'#e8eef4',muted:'#93a5b8',gold:'#f2c94c',cyan:'#6ee7e0',green:'#7ee08a',red:'#ff7a6b',orange:'#ffb35c',violet:'#c4a6ff',blue:'#7ab8ff',rock:'#8b93a3',snow:'#ffffff'};
export const REGION_NAMES=['Trailhead Pines','Hermit Steps','Goat Bridge','Lantern Hollow','Scree Teeth','Frozen Tarn','Wind Gallery','Curse Stones','The Summit Shrine'];
export const REGION_KIND=['pines','steps','bridge','hollow','scree','tarn','wind','stones','summit'];
export const QUESTS={
 relic:{verb:'RECOVER THE RELIC',thing:'Sun Relic',glyph:'*',done:'Relic in your pack. Get home alive.'},
 curse:{verb:'BREAK THE CURSE',thing:'Curse Stone',glyph:'&',done:'Curse broken. The pass objects. Get home.'},
 beast:{verb:'DRIVE OUT THE BEAST',thing:'Alpha Beast',glyph:'A',done:'Alpha driven off. Get home before dark.'}};
export const GEAR={
 spear:{glyph:'/',name:'Ash Spear',use:'Fight: 3-5 dmg, beast hits back less'},
 rope:{glyph:'~',name:'Climbing Rope',use:'Cross chasms; detour costs no HP'},
 lantern:{glyph:'o',name:'Storm Lantern',use:'See + fight wraiths in the Hollow'},
 crampons:{glyph:'+',name:'Crampons',use:'Ice/scree: no slips, sure footing'},
 salt:{glyph:'s',name:'Salt Cake',use:'Bribe beasts for 1 salt, keep rations'},
 bell:{glyph:'b',name:'Bronze Bell',use:'Ring: beasts/wraiths flee 3 turns'},
 cloak:{glyph:'c',name:'Wool Cloak',use:'Storm/cold damage halved'},
 rations:{glyph:'%',name:'Rations',use:'Eat (R): +4 HP. Bribe: -2 rations'}};
export const BEASTS=[
 {g:'w',name:'Pass Wolf',hp:6,dmg:2,greed:'rations',note:'hungry, not evil'},
 {g:'g',name:'Bridge Ram',hp:8,dmg:3,greed:'salt',note:'owns this bridge, fairly'},
 {g:'B',name:'Scree Bear',hp:11,dmg:4,greed:'rations',note:'slow, enormous'},
 {g:'W',name:'Hollow Wraith',hp:7,dmg:3,greed:'bell',note:'fears lantern + bell'},
 {g:'k',name:'Wind Kite',hp:5,dmg:2,greed:'salt',note:'steals shiny things'},
 {g:'Y',name:'Snow Yeti',hp:13,dmg:5,greed:'rations',note:'the pass, walking'}];
export const CREDITS='Credits: original ASCII art + code by traviz.';
