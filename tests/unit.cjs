const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const root={addEventListener(){},innerHTML:''};
const sandbox={console,Math,Date,Map,Set,JSON,Number,String,Array,Intl,Promise,crypto:require('crypto').webcrypto,setTimeout,clearTimeout,document:{querySelector:()=>root,getElementById:()=>null},Store:{open:()=>new Promise(()=>{})}};
sandbox.window=sandbox;sandbox.globalThis=sandbox;
vm.createContext(sandbox);for(const n of ['world-data.js','origins-data.js','features.js','origins-guide.js','app.js'])vm.runInContext(fs.readFileSync(`app/src/main/assets/${n}`,'utf8'),sandbox,{filename:n});
function calc(s){return vm.runInContext(s,sandbox)}
calc("data=ensureState({format:'koffee-track',schema:1,coffees:[],recipes:[],brews:[],templates:[]})");
assert.equal(calc("countryFor({origin:'Yémen'}).id"),'YEM');assert.equal(calc("countryFor({origin:'Yemen, Bura'}).id"),'YEM');assert.equal(calc("countryFor({origin:'not a country'})"),null);assert.equal(calc("countryFor({origin:'unknown',mapCountry:'YEM'}).id"),'YEM');
assert.equal(calc("defaultCaffeineRate('V60')"),10.19);assert.equal(calc("Math.round(caffeineForBrew({dose:20,method:'V60',caffeineFraction:0.5}))"),102);
assert.equal(calc("allTemplates().filter(t=>methodKey(t.method)===methodKey('V60')).length"),2);assert.equal(calc("allTemplates().filter(t=>methodKey(t.method)===methodKey('French press')).length"),1);
calc("calculator={method:'V60',dose:'15',cups:'2',price:'15',weight:'250',rate:'10.19'}");assert.equal(calc('calcNumbers().costCup'),.9);assert.equal(calc('Math.round(calcNumbers().daily)'),306);
assert.equal(calc('WORLD_COUNTRIES.length'),176);assert.equal(calc('WORLD_COUNTRIES.every(x=>Number.isFinite(x.x)&&Number.isFinite(x.y))'),true);
assert.equal(calc("ORIGINS.find(o=>o.id==='mexico').continent"),'North America');
assert.equal(calc('ORIGINS.length'),48);assert.equal(calc('ORIGINS.reduce((n,x)=>n+x.regions.length,0)'),144);
assert.equal(calc('ORIGINS.filter(o=>o.photo&&o.photo.src&&o.photo.credit&&o.photo.license).length'),2);
assert.equal(calc("ORIGINS.find(o=>o.id==='colombia').varieties.includes('Castillo')"),true);
assert.equal(calc("ORIGINS.every(o=>o.url.startsWith('https://coffee-infos.com/en/origins/')&&originPlace(o)&&o.regions.every(r=>r.altitude&&r.processes.length))"),true);
assert.equal(calc("originSearchText(ORIGINS.find(o=>o.id==='ethiopia')).includes('yirgacheffe')"),true);
console.log('PASS: map recognition, method filtering, caffeine calculations and 48 origin datasets');
