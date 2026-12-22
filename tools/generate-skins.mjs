import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Original classic-arm 64x64 skins. Run: node tools/generate-skins.mjs
const designs = [
  ['umber','43291d','b78360','547b63','374c40','d6b678'],
  ['copper','a64c2c','e3a57d','54778c','344b61','f0ca87'],
  ['silver','b9bdc9','c99573','604e80','403459','d9b9ef'],
  ['midnight','25283b','a66e51','344969','26344b','79c4d4'],
  ['honey','d89c37','efba91','a55b46','723d35','f4d486'],
  ['moss','58432a','bb815d','64794c','394a31','bdca83'],
  ['rose','67322f','d79a78','a85d75','753d56','edb7bc'],
  ['frost','dce2e8','c28e70','638da4','3b6078','c0e7ef'],
  ['ochre','493027','975e42','b18139','73522e','e6bd66'],
  ['plum','482641','e1aa87','775175','503650','d49bc4'],
  ['cedar','793e27','bf8865','78543e','4d382b','c69b64'],
  ['ocean','273d47','d39e78','397b80','285358','86c7bd'],
  ['linen','a4794e','f0c19c','b4a17e','79694f','e8d7ae'],
  ['berry','382533','ad7459','903f56','592e40','e69fae'],
  ['slate','595863','d5a17d','65717a','3c4852','b9c8ca'],
  ['fern','6d472a','d7a078','4e825d','31543d','a8ce91'],
  ['sunset','b95e30','e8ae83','bc6942','784333','f1bc6a'],
  ['indigo','2e2949','b87b5a','51598e','343b66','a5a9e0'],
  ['sand','6b4b31','a96f4c','c09b61','806441','ead097'],
  ['lavender','9183a7','e2ad89','8876a5','5b4c7a','d4bce6'],
  ['pine','302721','c18b67','366453','254638','a9bc86'],
  ['brick','603222','e6aa84','a44e3e','67362d','e3a57d'],
  ['cloud','e2d2b6','a97758','7895b1','4c6681','e0e8e4'],
  ['charcoal','343038','bd886a','50515a','34353d','b6a59a'],
  ['olive','54412b','d49b70','85854d','555735','d0bd78'],
  ['peach','a74e37','efbc98','c67c69','8b5046','f4c8a2'],
  ['teal','232d32','a96f50','3f8585','285957','9ad2cc'],
  ['violet','493052','d6a080','70469a','492c68','c7a3e2'],
  ['wheat','bd8642','db9b70','aa9658','71613a','ebd390'],
  ['cranberry','713524','985d40','924653','5f303c','dca1a1'],
];
const rgb = s => [0,2,4].map(i=>parseInt(s.slice(i,i+2),16));
function crc32(buf) { let c=0xffffffff; for(const b of buf){c^=b; for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);} return (c^0xffffffff)>>>0; }
function chunk(type,data){const t=Buffer.from(type), n=Buffer.alloc(4), c=Buffer.alloc(4); n.writeUInt32BE(data.length); c.writeUInt32BE(crc32(Buffer.concat([t,data]))); return Buffer.concat([n,t,data,c]);}
function png(p){const h=Buffer.alloc(13);h.writeUInt32BE(64,0);h.writeUInt32BE(64,4);h[8]=8;h[9]=6;const rows=[];for(let y=0;y<64;y++)rows.push(Buffer.from([0]),p.subarray(y*256,(y+1)*256));return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('IDAT',deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))]);}
function make(d,index){
  const [,hair,skin,coat,pants,trim]=d, H=rgb(hair), S=rgb(skin), C=rgb(coat), P=rgb(pants), T=rgb(trim);
  const p=Buffer.alloc(64*64*4);
  const shade=(a,n)=>a.map(v=>Math.max(0,Math.min(255,v+n)));
  function pixel(x,y,c,a=255){if(x<0||x>=64||y<0||y>=64)return;const k=(y*64+x)*4;p[k]=c[0];p[k+1]=c[1];p[k+2]=c[2];p[k+3]=a;}
  function box(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)pixel(x+i,y+j,c);}
  // Minecraft UV layout: top, bottom, right, front, left, back.
  function cuboid(u,v,w,h,d,c){box(u+d,v,w,d,shade(c,9));box(u+d+w,v,w,d,shade(c,-12));box(u,v+d,d,h,shade(c,-9));box(u+d,v+d,w,h,c);box(u+d+w,v+d,d,h,shade(c,-5));box(u+2*d+w,v+d,w,h,shade(c,-12));}
  cuboid(0,0,8,8,8,S); cuboid(16,16,8,12,4,C);
  cuboid(40,16,4,12,4,C);cuboid(32,48,4,12,4,C);
  cuboid(0,16,4,12,4,P);cuboid(16,48,4,12,4,P);
  // Hair on the head and the hat layer.
  box(8,0,8,8,H);box(0,8,8,8,shade(H,-5));box(16,8,8,8,H);box(24,8,8,8,shade(H,-8));
  box(8,8,8,2,H);for(let x=0;x<8;x++){const depth=1+((x*3+index)%4===0?1:0);box(8+x,8,1,depth,H);}
  // Face with eyes, nose, mouth and a small highlight.
  pixel(9,11,[236,222,201]);pixel(10,11,shade(P,-14));pixel(13,11,shade(P,-14));pixel(14,11,[236,222,201]);
  pixel(11,13,shade(S,-20));pixel(12,13,shade(S,-20));box(11,15,2,1,shade(S,-30));
  // Shirt collar, jacket seams, pocket and belt.
  box(20,20,8,1,T);pixel(23,21,T);pixel(24,21,T);box(23,22,1,5,shade(C,-18));
  box(26,23,2,1,shade(C,18));box(20,29,8,1,shade(P,-9));pixel(23,29,T);pixel(24,29,T);
  for(const [u,v] of [[40,16],[32,48]]){box(u+4,v+12,4,5,S);box(u+4,v+11,4,1,T);}
  for(const [u,v] of [[0,16],[16,48]]){box(u+4,v+21,4,3,shade(P,-22));box(u+4,v+20,4,1,shade(P,8));}
  // Optional jacket overlay details, varied by design.
  if(index%3===0){box(20,36,1,7,shade(C,12));box(27,36,1,7,shade(C,12));box(22,36,4,1,T);}
  if(index%3===1){box(20,36,8,1,T);pixel(21,38,T);pixel(26,38,T);}
  if(index%3===2){box(21,38,2,2,T);box(25,38,2,2,T);}
  if(index%4===0){box(8,0,8,1,shade(H,12));pixel(9,10,T);}
  return png(p);
}
const out=resolve(process.argv[2] ?? 'src/main/resources/assets/naturalnpcs/textures/entity/skins');
mkdirSync(out,{recursive:true});
designs.forEach((d,i)=>writeFileSync(resolve(out,`skin${i+1}.png`),make(d,i)));
