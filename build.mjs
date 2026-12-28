import {readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync} from 'node:fs';

const read = path => readFileSync(path,'utf8');
const data = JSON.parse(read('coffees.json'));
if(!Array.isArray(data)||!data.length)throw Error('Add at least one coffee');
for(const c of data){
  if(!Number.isInteger(c.recordMonth)||c.recordMonth<1||c.recordMonth>12||!c.coffee || !c.roaster || !Number.isInteger(c.year) ||
    ![c.month??null,...(c.brewMonths??[])].every(m=>m===null || (Number.isInteger(m)&&m>=1&&m<=12)) || 'evidence' in c)
    throw Error('Check coffee record: '+c.coffee);
}
const template = read('src/index.html');
function render(standalone) {
  const css=read('src/style.css').replace(/url\((fonts\/[^)]+)\)/g,(m,path)=>standalone?'url(data:font/woff2;base64,'+readFileSync('public/'+path).toString('base64')+')':'url(/'+path+')');
  const licenses=standalone?readdirSync("public/fonts").filter(n=>n.endsWith(".txt")).map(n=>read("public/fonts/"+n)).join("\n"):"";
  return template.replace("</html>",()=>"</html>"+(standalone?"\n<!--"+licenses.replaceAll("--","—")+"-->":"")).replace('/* STYLE */',()=>css).replace('/* DATA */',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('/* APP */',()=>read('src/art.js')+'\n'+read('src/app.js'));
}
rmSync('site',{recursive:true,force:true});
mkdirSync('site');mkdirSync('site/fonts');for(const name of readdirSync('public/fonts'))writeFileSync('site/fonts/'+name,readFileSync('public/fonts/'+name));
writeFileSync('site/_headers',readFileSync('public/_headers'));
writeFileSync('site/index.html',render(false));
writeFileSync('preview.html',render(true));
