import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://127.0.0.1:5178/repuestos',{waitUntil:'domcontentloaded'});
const result=await p.evaluate(async()=>{
 const {getPublicProductMedia}=await import('/src/components/public/productMedia.js');
 const data=await fetch('/api/products/public/active?pageSize=100').then(r=>r.json());
 const all=data.items.map(p=>({code:p.codigo,name:p.producto,...getPublicProductMedia(p)}));
 const real=getPublicProductMedia({producto:'Filtro de aceite',imagenPrincipal:'/images/parts-finder-piston.jpg',imagen2:'/uploads/actual-filter.jpg'});
 const unknown=getPublicProductMedia({producto:'Sin imagen',imagenPrincipal:'/images/parts-finder-tools.jpg'});
 const requests=await Promise.all(all.flatMap(p=>p.images).map(async url=>({url,status:(await fetch(url)).status})));
 return {all,unique:new Set(all.flatMap(p=>p.images)).size,real,unknown,requests};
});
if(result.unique!==17||result.real.illustrative||result.real.images[0]!=='/uploads/actual-filter.jpg'||result.unknown.images.length||result.requests.some(r=>r.status!==200))throw new Error('Media checks failed');
await fs.writeFile('/root/proyectos/Brasky/docs/public-refresh/media-validation.json',JSON.stringify(result,null,2));
console.log('17 productos con 17 imágenes distintas; fotos reales tienen prioridad; producto desconocido sin imagen inventada; todos los recursos HTTP 200.');
await b.close();
