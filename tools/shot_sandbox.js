// Capture d'une ou plusieurs zones dans le bac à sable (sans GPU, SwiftShader).
// Piste B VALIDÉE le 20/12 : WebP 480x270 Q0.5 ≈ 15 Ko -> base64 ≈ 20 000 caractères,
// collé dans <img src="data:image/webp;base64,..."> puis passé en html à browser_inspect
// (affichage 960x540). Le critique (review_visual) note ensuite la capture.
// Usage : cd /tmp && W=480 H=270 Q=0.5 node shot_sandbox.js 1 7   (zones = ordre de ?start=)
// Sortie : /tmp/shots/z<N>.webp ; puis base64 -w0 /tmp/shots/zN.webp
// Pré-requis : jeu construit dans /tmp/w/jeu/medina_fps.html (python3 tools/bundle.py).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const [W,H,Q]=[+process.env.W||480,+process.env.H||270,+process.env.Q||0.6];
 require('fs').mkdirSync('/tmp/shots',{recursive:true});
 for (const z of process.argv.slice(2)) { const p=await b.newPage({viewport:{width:W,height:H}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  const t0=Date.now();
  await p.goto('file:///tmp/w/jeu/medina_fps.html?shot&zone='+z,{waitUntil:'commit'});
  await p.waitForFunction('window.__ready===true',null,{timeout:300000});
  await p.waitForTimeout(+process.env.WAIT||6000);
  const d=await p.evaluate((q)=>{const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];return c.toDataURL('image/webp',q)},Q);
  require('fs').writeFileSync(`/tmp/shots/z${z}.webp`,Buffer.from(d.split(',')[1],'base64'));
  console.log('zone',z,'ok',(Date.now()-t0)/1000+'s',errs.join(';')); await p.close(); }
 await b.close();})().catch(e=>console.log('ERR',e.message.split('\n')[0]));
