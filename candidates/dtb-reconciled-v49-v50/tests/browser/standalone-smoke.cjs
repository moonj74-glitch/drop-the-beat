const {chromium}=require('playwright'), assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path');
const folder=path.resolve('dist/drop-the-beat');
const server=require('node:http').createServer((req,res)=>{
 const f=path.resolve(folder,'.'+(req.url==='/'?'/index.html':req.url));
 if(!f.startsWith(folder+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',({'.js':'application/javascript','.css':'text/css','.html':'text/html'})[path.extname(f)]||'application/octet-stream'); res.end(fs.readFileSync(f))
});
(async()=>{
 const b=await chromium.launch();try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 for(const protocol of ['file','http']) for(const page of ['index.html','studio.html']){
 const p=await b.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
   Object.defineProperty(window,'PointerEvent',{value:undefined,configurable:true});
   window.touchUnlocks=0;
   const listen=document.addEventListener.bind(document);
   document.addEventListener=(name,fn,options)=>{
     if(name==='touchend' && fn.name==='unlock' && options?.passive && options?.capture) window.touchUnlocks++;
     return listen(name,fn,options);
   };
 });
 await p.goto(protocol==='file'?require('node:url').pathToFileURL(path.join(folder,page)).href:'http://127.0.0.1:'+server.address().port+'/'+page);
 await p.waitForSelector('button:visible',{timeout:5500});
 assert.equal(await p.evaluate(()=>window.touchUnlocks),1);
 console.log(protocol,page,(await p.innerText('body')).slice(0,75),errors);assert.deepEqual(errors,[]); assert.ok(await p.locator('button:visible').count()>=2);await p.close();
 }
 }finally{server.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
