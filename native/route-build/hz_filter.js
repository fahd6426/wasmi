// يشيل أي نقطة على شارع مسفلت أو جنبه: node hz_filter.js
const fs=require('fs'),D=__dirname+'/../app/route/';global.fflate=require(D+'fflate.js');const R=require(D+'router.js');R.load(new Uint8Array(fs.readFileSync(D+'roads.wsr')));
const j=JSON.parse(fs.readFileSync(D+'hz.json')),n=j.p.length;j.p=j.p.filter(p=>{const r=R.near(p[1],p[2]);return !(r.paved&&r.paved.d<30)});fs.writeFileSync(D+'hz.json',JSON.stringify(j));console.log(n,'→',j.p.length)
