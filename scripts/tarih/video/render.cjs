const { chromium } = require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const dir=__dirname, out=process.argv[2]||path.join(dir,'frames'), N=+(process.argv[3]||300), w=+(process.argv[4]||1280), h=+(process.argv[5]||720), only=process.argv[6];
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.jpg':'image/jpeg','.f32':'application/octet-stream','.npy':'application/octet-stream','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(0,async()=>{
  const port=srv.address().port;
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:w,height:h}});
  p.on('console',m=>console.log('console',m.text())); p.on('pageerror',e=>console.log('pageerror',e.message));
  await p.goto(`http://127.0.0.1:${port}/scene.html?w=${w}&h=${h}&scene=${process.env.SCENE||'ucus'}`);await p.waitForFunction(()=>window.ready,null,{timeout:60000});
  const list= only? only.split(',').map(Number): [...Array(N).keys()];
  const t0=Date.now();
  for(const i of list){await p.evaluate(t=>window.frame(t),N>1?i/(N-1):0);await p.locator('canvas').screenshot({path:path.join(out,`f${String(i).padStart(4,'0')}.png`)});}
  console.log('frames',list.length,'ms',Date.now()-t0);
  await b.close();srv.close();});
