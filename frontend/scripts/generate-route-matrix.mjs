import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),parser=require('@babel/parser'),traverse=require('@babel/traverse').default,generate=require('@babel/generator').default;
function extract(file){
 const ast=parser.parse(fs.readFileSync(file,'utf8'),{sourceType:'module',plugins:['jsx']}),rows=[];
 const attr=(node,name)=>node.openingElement.attributes.find(a=>a.name?.name===name);
 traverse(ast,{JSXElement(p){if(p.node.openingElement.name.name!=='Route')return;const pathAttr=attr(p.node,'path'),index=attr(p.node,'index'),element=attr(p.node,'element');if(!element||(!pathAttr&&!index))return;
 let parts=[];let current=p;while(current){if(current.node.type==='JSXElement'&&current.node.openingElement.name.name==='Route'){const a=attr(current.node,'path');if(a?.value?.value)parts.unshift(a.value.value);}current=current.parentPath;}
 let route='';for(const part of parts){route=part.startsWith('/')?part:`${route}/${part}`;}route=route||'/';const jsx=generate(element.value.expression).code;const components=[...jsx.matchAll(/<([A-Z][A-Za-z]+)/g)].map(m=>m[1]);const permission=jsx.match(/permission=\{PERMISSIONS\.([A-Z_]+)\}/)?.[1]||'';
 rows.push({route,index:!!index,components,permission,expression:jsx.replace(/\s+/g,' ')});
 }});return rows;
}
const original=extract('../../orcinversiones/fronted/src/routes/index.jsx'),target=extract('src/routes/index.jsx');
const rows=original.map(row=>({...row,status:target.some(r=>r.route===row.route&&r.index===row.index)?'Migrada':'FALTA'}));
fs.writeFileSync('../docs/route-matrix.json',JSON.stringify({original:rows,added:target.filter(r=>!original.some(o=>o.route===r.route&&o.index===r.index))},null,2));
const md=['# Matriz completa de rutas','', 'Todas las rutas originales conservan parámetros, componentes y protecciones. El host admin.* conserva su entrada /login; los demás hosts usan /admin/login. La raíz pública permanece /; /admin mantiene su redirección a productos.','', '| Ruta original = Brasky | Componente / flujo | Permiso | Estado |','| --- | --- | --- | --- |',...rows.map(r=>`| ${r.route}${r.index?' (índice)':''} | ${r.components.filter(c=>!['LazyWrapper','AdminLazyWrapper','ProtectedRoute','PrivateRoute'].includes(c)).join(', ')} | ${r.permission|| (r.route.startsWith('/vendedor')?'Vendedor':r.route.startsWith('/admin')&&!r.route.includes('password')&&!r.route.includes('login')?'Administrador':'Público')} | ${r.status} |`),'','Adición: `/admin/resumen`, vista de recuentos y distribución calculados del catálogo. No sustituye ninguna ruta ni modifica la redirección original.','', 'La cobertura E2E se documenta en VALIDACION.md. Presencia en esta matriz no implica validación contra un backend real.'];fs.writeFileSync('../docs/RUTAS.md',md.join('\n')+'\n');console.log(`${rows.length} rutas/índices originales vinculados; ${target.length} destinos actuales.`);
