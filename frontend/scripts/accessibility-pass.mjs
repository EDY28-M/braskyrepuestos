import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const parser=require('@babel/parser'),traverse=require('@babel/traverse').default,generate=require('@babel/generator').default,t=require('@babel/types');
const labels={name:'Nombre',description:'Descripción',nombre:'Nombre de la marca',codigo:'Código',codigoComer:'Código comercial',producto:'Nombre del producto',descripcion:'Descripción',marcaId:'Marca',categoryId:'Categoría',isActive:'Activo',username:'Nombre de usuario',email:'Correo electrónico',password:'Contraseña',confirmPassword:'Confirmar contraseña',roleId:'Rol',role:'Rol',newPassword:'Nueva contraseña'};
const icons={edit:'Editar registro',delete:'Eliminar registro',west:'Página anterior',east:'Página siguiente',chevron_left:'Página anterior',chevron_right:'Página siguiente',first_page:'Primera página',last_page:'Última página',close:'Cerrar',visibility:'Ver detalle',remove:'Reducir cantidad',add:'Agregar',expand_more:'Expandir',search:'Buscar'};
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,entry.name);if(entry.isDirectory())walk(f);else if(f.endsWith('.jsx')&&!f.includes('/system/')&&!f.endsWith('AppShell.jsx')){
 const ast=parser.parse(fs.readFileSync(f,'utf8'),{sourceType:'module',plugins:['jsx']});let changed=false;
 const add=(node,name,value)=>{if(node.attributes.some(a=>a.name?.name===name))return;node.attributes.push(t.jsxAttribute(t.jsxIdentifier(name),value===true?t.jsxExpressionContainer(t.booleanLiteral(true)):t.stringLiteral(value)));changed=true;};
 traverse(ast,{JSXElement(p){const n=p.node.openingElement,tag=n.name.name;const attr=name=>n.attributes.find(a=>a.name?.name===name);if(tag==='span' && n.attributes.some(a=>a.name?.name==='className'&&((a.value?.value||a.value?.expression?.quasis?.map(q=>q.value.raw).join('')||'').includes('material-symbols-outlined'))))add(n,'aria-hidden',true);if(tag==='th')add(n,'scope','col');if(tag==='svg'&&!attr('role')&&!attr('aria-label'))add(n,'aria-hidden',true);
 if(['input','textarea','select'].includes(tag)){
  const name=attr('name')?.value?.value;if(name&&labels[name]){add(n,'aria-label',labels[name]);if(!attr('id'))add(n,'id',name);}
  if(!attr('aria-label')&&!attr('name')&&tag==='select')add(n,'aria-label',f.includes('ProductosDestacados')?'Filtrar por categoría':'Registros por página');
 }
 if(['button','Link'].includes(tag)&&!attr('aria-label')){
  const kids=p.node.children.filter(c=>c.type!=='JSXText'||c.value.trim());
  if(kids.length===1&&kids[0].type==='JSXElement'&&kids[0].openingElement.name.name==='X')add(n,'aria-label','Cerrar mensaje');
  if(kids.length===1&&kids[0].type==='JSXElement'&&kids[0].openingElement.name.name==='span'){
   const text=kids[0].children.find(c=>c.type==='JSXText')?.value.trim();if(icons[text])add(n,'aria-label',icons[text]);
  }
 }
 }});
 if(changed)fs.writeFileSync(f,generate(ast,{retainLines:true,jsescOption:{minimal:true}},fs.readFileSync(f,'utf8')).code+'\n');
}}}walk('src');
