/** Local-only API emulator. Imported exclusively by Vite in explicit `--mode demo`. */
import { randomBytes, createHmac, timingSafeEqual, scryptSync } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import * as XLSX from 'xlsx';

const json = (value, status = 200) => new Response(JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const fail = (status, message) => json({ message }, status);
const normal = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const camel = value => Object.fromEntries(Object.entries(value).map(([k,v]) => [k[0].toLowerCase() + k.slice(1), v]));
const passwordHash = (password, salt) => scryptSync(password, salt, 32).toString('hex');

export function getDemoCredentials(directory = '.demo') {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = `${directory}/credentials.json`;
  if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8'));
  const accounts = [
    { username: 'admin.demo', email: 'admin@brasky.example', role: 'Administrador', password: `Bk!${randomBytes(9).toString('base64url')}7` },
    { username: 'vendedor.demo', email: 'vendedor@brasky.example', role: 'Vendedor', password: `Bk!${randomBytes(9).toString('base64url')}7` },
  ];
  writeFileSync(path, JSON.stringify({ accounts }, null, 2), { mode: 0o600 });
  return { accounts };
}

export function createDemoApi(credentials) {
  const secret = randomBytes(32), salt = randomBytes(16).toString('hex');
  const now = () => new Date().toISOString();
  let categories = ['Motor', 'Sistema de frenos', 'Suspensión', 'Transmisión', 'Sistema eléctrico'].map((name,i) => ({ id:i+1, name, description:`Repuestos de ${name.toLowerCase()} · datos de ejemplo`, isActive:true, displayOrder:i+1, imageUrl:null, overlayImageUrl:null, createdAt:now() }));
  let brands = ['Hyundai', 'Toyota', 'Isuzu', 'JAC', 'Foton', 'Nissan'].map((nombre,i) => ({ id:i+1, nombre, isActive:true, createdAt:now() }));
  let users = credentials.accounts.map((a,i) => ({ id:i+1, username:a.username, email:a.email, role:a.role, roleId:a.role === 'Administrador' ? 1 : 2, isActive:true, createdAt:now(), passwordHash:passwordHash(a.password,salt) }));
  const samples = ['Filtro de aceite', 'Pastillas de freno', 'Amortiguador delantero', 'Kit de embrague', 'Alternador', 'Empaque de culata', 'Disco de freno', 'Terminal de dirección', 'Rodamiento de caja', 'Motor de arranque', 'Filtro de combustible', 'Cilindro de freno', 'Buje de suspensión', 'Cruceta de cardán', 'Sensor de temperatura', 'Anillo de pistón', 'Bomba de agua', 'Correa de distribución'];
  let products = samples.map((producto,i) => ({ id:i+1, codigo:`BK-${String(i+1).padStart(5,'0')}`, codigoComer:`RP-${String(1001+i)}`, producto, descripcion:`${producto} para transporte liviano y pesado. Registro de demostración local.`, fichaTecnica:JSON.stringify([{ label:'Aplicación', value:'Ejemplo de catálogo' }, { label:'Material', value:'Consultar ficha del fabricante' }]), marcaId:i%6+1, categoryId:i%5+1, isActive:i%5!==3, isFeatured:i<4, imagenPrincipal:i<13 ? ['/images/parts-finder-piston.jpg','/images/parts-finder-hardware.jpg','/images/parts-finder-tools.jpg'][i%3] : null, imagen2:null, imagen3:null, imagen4:null, createdAt:new Date(Date.now()-i*3600_000).toISOString(), updatedAt:null }));
  let settings = { logoUrl:'/brand/braksy-original.png', showcaseShape:'plate', updatedAt:now() };
  const resets = new Map(), revoked = new Set(), uploads = new Map();
  const publicUser = ({passwordHash:ignored,...u}) => u;
  const enrich = p => ({ ...p, categoryName:categories.find(c => c.id===p.categoryId)?.name || '', marcaNombre:brands.find(b => b.id===p.marcaId)?.nombre || '' });
  const hasImage = p => !!(p.imagenPrincipal || p.imagen2 || p.imagen3 || p.imagen4);
  const orderedCategories = () => [...categories].sort((a,b) => (a.displayOrder || Infinity) - (b.displayOrder || Infinity) || a.name.localeCompare(b.name,'es'));
  const publicCategories = () => orderedCategories().filter(c=>c.isActive).map(c => ({ ...c, productCount:products.filter(p=>p.categoryId===c.id&&p.isActive&&hasImage(p)).length }));
  function sign(u) {
    const payload = { sub:String(u.id), unique_name:u.username, email:u.email, role:u.role, exp:Math.floor(Date.now()/1000)+8*3600, iss:'brasky-local-demo', jti:randomBytes(16).toString('hex') };
    const data = `${Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url')}.${Buffer.from(JSON.stringify(payload)).toString('base64url')}`;
    return `${data}.${createHmac('sha256',secret).update(data).digest('base64url')}`;
  }
  function verify(token) {
    try {
      const [h,p,s] = token.split('.'); if (!h||!p||!s||revoked.has(token)) return null;
      const signature = Buffer.from(s,'base64url'), expected = createHmac('sha256',secret).update(`${h}.${p}`).digest();
      if (signature.length!==expected.length || !timingSafeEqual(signature,expected)) return null;
      const payload=JSON.parse(Buffer.from(p,'base64url').toString());
      if (payload.iss!=='brasky-local-demo'||payload.exp<=Date.now()/1000) return null;
      const u=users.find(u=>String(u.id)===payload.sub&&u.isActive); return u || null;
    } catch { return null; }
  }
  function page(items, params) {
    const page = Math.max(1,Number(params.get('page'))||1), pageSize=Math.min(100,Math.max(1,Number(params.get('pageSize'))||12));
    return { items:items.slice((page-1)*pageSize,page*pageSize).map(enrich), total:items.length, page, pageSize };
  }
  function search(items, params) {
    const q=normal(params.get('q')); const categoryId=Number(params.get('categoryId')); const brandIds=(params.get('brandIds')||'').split(',').map(Number).filter(Boolean);
    return items.filter(p => (!q || q.split(/\s+/).every(t=>normal(Object.values(enrich(p)).join(' ')).includes(t))) && (!categoryId || p.categoryId===categoryId) && (!brandIds.length || brandIds.includes(p.marcaId)));
  }
  function validateProduct(data, id) {
    if (!String(data.codigo||'').trim() || !String(data.codigoComer||'').trim() || !String(data.producto||'').trim()) return 'Código, código comercial y producto son obligatorios.';
    if (!brands.some(b=>b.id===Number(data.marcaId)) || !categories.some(c=>c.id===Number(data.categoryId))) return 'Selecciona una marca y categoría válidas.';
    if (products.some(p=>p.id!==id && (normal(p.codigo)===normal(data.codigo)||normal(p.codigoComer)===normal(data.codigoComer)))) return 'El código o código comercial ya existe.';
    return null;
  }
  function upsertProduct(data,id) {
    const previous=products.find(p=>p.id===id);
    const product={ isActive:true, isFeatured:false, ...previous, ...data, id:id || Math.max(0,...products.map(p=>p.id))+1, marcaId:Number(data.marcaId), categoryId:Number(data.categoryId), createdAt:previous?.createdAt||now(), updatedAt:now() };
    if (previous) products=products.map(p=>p.id===id?product:p); else products.unshift(product);
    return enrich(product);
  }
  function importRows(rows) {
    const result={ imported:0,updated:0,failed:0,skipped:0,duplicates:0,removed:0,marcasCreated:0,categoriasCreated:0,errors:[] };
    const seen=new Set();
    for (const [index,raw] of rows.entries()) {
      const data=camel(raw); const marca=String(data.marcaNombre||'').trim(), category=String(data.categoriaNombre||'').trim();
      if (!data.codigo || !data.producto || !marca || !category || ['anulado','sin marca','sin categoria','eliminado','n/a','-'].includes(normal(marca)) || ['anulado','sin categoria','eliminado','n/a','-'].includes(normal(category))) { result.skipped++; continue; }
      if (seen.has(normal(data.codigo))) {result.duplicates++;result.skipped++;continue;} seen.add(normal(data.codigo));
      let b=brands.find(b=>normal(b.nombre)===normal(marca)); if (!b) {b={id:Math.max(0,...brands.map(b=>b.id))+1,nombre:marca,isActive:true,createdAt:now()};brands.push(b);result.marcasCreated++;}
      let c=categories.find(c=>normal(c.name)===normal(category)); if (!c) {c={id:Math.max(0,...categories.map(c=>c.id))+1,name:category,description:category,isActive:true,createdAt:now()};categories.push(c);result.categoriasCreated++;}
      const previous=products.find(p=>normal(p.codigo)===normal(data.codigo));
      const payload={...data,codigoComer:data.codigoComer||`DEMO-${data.codigo}`,marcaId:b.id,categoryId:c.id};
      if (previous) for (const key of ['imagenPrincipal','imagen2','imagen3','imagen4']) if (!payload[key]) delete payload[key];
      const error=validateProduct(payload,previous?.id);
      if (error) {result.failed++;result.errors.push(`Fila ${index+2}: ${error}`);continue;}
      upsertProduct(payload,previous?.id); result[previous?'updated':'imported']++;
    }
    return result;
  }
  return async function handle(request) {
    const url=new URL(request.url), path=url.pathname.replace(/^\/api/,'').replace(/\/$/,'') || '/', method=request.method;
    const token=request.headers.get('authorization')?.replace(/^Bearer\s+/i,'') || '', user=verify(token);
    try {
      if (path==='/demo/access' && method==='GET') return json(credentials);
      if (path==='/demo/mail' && method==='GET') {const r=[...resets.entries()].find(([,v])=>normal(v.email)===normal(url.searchParams.get('email'))&&v.expires>Date.now());return json({resetUrl:r?`/admin/reset-password?token=${r[0]}`:null});}
      if (path.startsWith('/demo/uploads/') && method==='GET') {const file=uploads.get(path);return file?new Response(file.bytes,{headers:{'Content-Type':file.type,'Cache-Control':'no-store'}}):fail(404,'Archivo demo no encontrado');}
      if (path==='/auth/ping') return json({status:'ok',mode:'demo-local'});
      if (path==='/auth/login' && method==='POST') {
        const {username,password}=await request.json(); const u=users.find(u=>u.username===username&&u.isActive);
        if (!u || passwordHash(String(password),salt)!==u.passwordHash) return fail(401,'Usuario o contraseña incorrectos.');
        return json({token:sign(u),username:u.username,email:u.email,role:u.role,expiresAt:new Date(Date.now()+8*3600_000).toISOString()});
      }
      if (path==='/auth/forgot-password' && method==='POST') {
        const {email}=await request.json();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email||''))return fail(400,'Ingresa un correo válido.');
        if (users.some(u=>normal(u.email)===normal(email))) resets.set(randomBytes(24).toString('hex'),{email,expires:Date.now()+15*60_000});
        return json({message:'Si la cuenta existe, recibirás instrucciones. Modo demo: buzón local.'});
      }
      if (path==='/auth/reset-password' && method==='POST') {
        const {token,newPassword}=await request.json(), reset=resets.get(token);
        if (!reset || reset.expires<Date.now()) return fail(400,'El enlace es inválido o ha expirado.');
        if (String(newPassword||'').length<6) return fail(400,'La contraseña debe tener al menos 6 caracteres.');
        const u=users.find(u=>normal(u.email)===normal(reset.email));if(!u)return fail(400,'Cuenta no disponible.');u.passwordHash=passwordHash(newPassword,salt);resets.delete(token);return json({message:'Contraseña actualizada.'});
      }
      if (path==='/products/public/active' && method==='GET') return json(page(search(products.filter(p=>p.isActive&&hasImage(p)),url.searchParams),url.searchParams));
      if (path==='/products/public/featured' && method==='GET') return json(page(products.filter(p=>p.isActive&&p.isFeatured&&hasImage(p)),url.searchParams));
      if (['/products/public/categories','/categories/public'].includes(path) && method==='GET') return json(publicCategories());
      if (path==='/products/public/brands' && method==='GET') return json(brands.filter(b=>b.isActive&&products.some(p=>p.marcaId===b.id&&p.isActive&&hasImage(p))));
      if (/^\/products\/public\/\d+$/.test(path) && method==='GET') {const p=products.find(p=>p.id===Number(path.split('/').pop())&&p.isActive&&hasImage(p));return p?json(enrich(p)):fail(404,'Producto no disponible.');}
      if (path==='/site-settings/public' && method==='GET') return json(settings);
      if (path==='/contact' && method==='POST') {await request.json();return json({message:'Mensaje recibido en la demostración local. No se ha enviado ningún correo.'});}
      if (!user) return fail(401,'La sesión ha expirado. Inicia sesión de nuevo.');
      if (path==='/auth/logout' && method==='POST') {revoked.add(token);return json({message:'Sesión cerrada.'});}
      if (user.role!=='Administrador' && (method!=='GET'||path.startsWith('/users')||path.startsWith('/site-settings'))) return fail(403,'Tu rol solo permite consultar productos.');
      if (path==='/products' && method==='GET') return json(products.map(enrich));
      if (path==='/products/recent' && method==='GET') return json([...products].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,Math.max(1,Math.min(100,Number(url.searchParams.get('limit'))||10))).map(enrich));
      if (path==='/products/available' && method==='GET') return json(page(search(products.filter(p=>(url.searchParams.get('onlyActive')==='false'||p.isActive)&&hasImage(p)),url.searchParams),url.searchParams));
      if (path==='/products/generate-codes') {const n=Math.max(0,...products.map(p=>p.id))+1;return json({codigo:`BK-${String(n).padStart(5,'0')}`,codigoComer:`RP-${1000+n}`});}
      if (path.startsWith('/products/check-codigo')) {const comercial=path.includes('comercial'),field=comercial?'codigoComer':'codigo',value=url.searchParams.get(field);return json({available:!products.some(p=>normal(p[field])===normal(value))});}
      if (path==='/products/bulk-import'&&method==='POST') {const body=await request.json();return json(importRows(body.products||[]));}
      if (path==='/products/bulk-import-file'&&method==='POST') {
        const form=await request.formData(), file=form.get('file'),mapping=JSON.parse(form.get('mappingJson')||'{}');if(!file||file.size>32*1024*1024)return fail(400,'Archivo inválido o demasiado grande.');
        const book=XLSX.read(await file.arrayBuffer()), rows=XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]],{defval:''});
        const keyMap={codigo:'codigo',codigoComercial:'codigoComer',producto:'producto',marca:'marcaNombre',categoria:'categoriaNombre',descripcion:'descripcion',fichaTecnica:'fichaTecnica',imagenPrincipal:'imagenPrincipal',imagen2:'imagen2',imagen3:'imagen3',imagen4:'imagen4',activo:'isActive'};
        return json(importRows(rows.map(row=>Object.fromEntries(Object.entries(mapping).filter(([,column])=>column&&column!=='__none__').map(([key,column])=>[keyMap[key]||key,key==='activo'?!['no','false','0','inactivo'].includes(normal(row[column])):row[column]])))));
      }
      if (path==='/products/delete-all'&&method==='DELETE') {products=[];return json({message:'Todos los productos demo fueron eliminados.'});}
      if (path==='/products'&&method==='POST') {const data=camel(await request.json()),error=validateProduct(data);return error?fail(400,error):json(upsertProduct(data),201);}
      const productMatch=path.match(/^\/products\/(\d+)(?:\/(status|featured))?$/);
      if (productMatch) {
        const id=Number(productMatch[1]),p=products.find(p=>p.id===id);if(!p)return fail(404,'Producto no encontrado.');
        if(method==='GET')return json(enrich(p));
        if(method==='DELETE'){products=products.filter(p=>p.id!==id);return json({message:'Producto eliminado.'});}
        if(method==='PATCH'){const data=camel(await request.json());if(productMatch[2]==='status')p.isActive=!!data.isActive;if(productMatch[2]==='featured')p.isFeatured=!!data.isFeatured;p.updatedAt=now();return json(enrich(p));}
        if(method==='PUT'){const data=camel(await request.json()),error=validateProduct(data,id);return error?fail(400,error):json(upsertProduct(data,id));}
      }
      if(path.startsWith('/site-settings')) {
        if(path==='/site-settings'&&method==='GET')return json(settings);
        if(path==='/site-settings/categories'&&method==='GET')return json(publicCategories());
        const catMatch=path.match(/^\/site-settings\/categories\/(\d+)(?:\/(image|overlay))?$/), cat=catMatch?categories.find(c=>c.id===Number(catMatch[1])):null;
        if(catMatch&&!cat)return fail(404,'Categoría no encontrada.');
        if(method==='POST') {
          const form=await request.formData(),file=form.get('file');if(!file||file.size>5*1024*1024||!/^image\/(png|jpeg|gif|webp|svg\+xml)$/.test(file.type))return fail(400,'Usa una imagen válida de hasta 5 MB.');
          const uploadPath=`/demo/uploads/${randomBytes(12).toString('hex')}`;uploads.set(uploadPath,{bytes:await file.arrayBuffer(),type:file.type});const fileUrl=`/api${uploadPath}`;
          if(cat){cat[catMatch[2]==='overlay'?'overlayImageUrl':'imageUrl']=fileUrl;cat.updatedAt=now();return json(cat);}
          settings.logoUrl=fileUrl;settings.updatedAt=now();return json(settings);
        }
        if(method==='PUT'){const data=camel(await request.json());if(cat){Object.assign(cat,data,{updatedAt:now()});return json(cat);}if(path.endsWith('/logo'))settings.logoUrl=data.logoUrl||null;if(path.endsWith('/showcase'))settings.showcaseShape=data.shape;settings.updatedAt=now();return json(settings);}
      }
      if(path==='/categories/order'&&method==='PUT') {
        const {categoryIds}=await request.json();
        if(!Array.isArray(categoryIds)||categoryIds.length!==categories.length||new Set(categoryIds).size!==categories.length||categoryIds.some(id=>!categories.some(c=>c.id===id)))return fail(400,'La lista de categorías cambió. Recarga la página e inténtalo de nuevo.');
        categories.forEach(c=>{c.displayOrder=categoryIds.indexOf(c.id)+1;c.updatedAt=now();});
        return json(orderedCategories());
      }
      const entityMatch=path.match(/^\/(categories|nombremarcas|users)(?:\/(\d+|delete-all))?(?:\/(password))?$/);
      if(entityMatch) {
        const kind=entityMatch[1], id=Number(entityMatch[2]), isDeleteAll=entityMatch[2]==='delete-all';let collection=kind==='categories'?categories:kind==='nombremarcas'?brands:users;
        const item=collection.find(x=>x.id===id), clean=kind==='users'?publicUser:x=>x;
        if(method==='GET')return id?(item?json(clean(item)):fail(404,'Registro no encontrado.')):json((kind==='categories'?orderedCategories():collection).map(clean));
        if(method==='DELETE') {
          if(isDeleteAll){if(kind==='categories'&&products.length)return fail(400,'Reasigna o elimina los productos antes de borrar las categorías.');if(kind==='nombremarcas'&&products.length)return fail(400,'Reasigna o elimina los productos antes de borrar las marcas.');collection=[];}
          else {if(!item)return fail(404,'Registro no encontrado.');if(kind==='categories'&&products.some(p=>p.categoryId===id)||kind==='nombremarcas'&&products.some(p=>p.marcaId===id))return fail(400,'Este registro tiene productos asociados.');if(kind==='users'&&id===user.id)return fail(400,'No puedes eliminar tu propia cuenta.');collection=collection.filter(x=>x.id!==id);}
          if(kind==='categories')categories=collection;else if(kind==='nombremarcas')brands=collection;else users=collection;return json({message:'Registro eliminado.'});
        }
        if(method==='POST'||method==='PUT') {
          if(method==='PUT'&&!item)return fail(404,'Registro no encontrado.');
          const data=camel(await request.json());const field=kind==='categories'?'name':kind==='nombremarcas'?'nombre':'username';
          if(entityMatch[3]==='password'){if(String(data.newPassword||data.password||'').length<6)return fail(400,'La contraseña debe tener al menos 6 caracteres.');item.passwordHash=passwordHash(data.newPassword||data.password,salt);return json({message:'Contraseña actualizada.'});}
          if(!String(data[field]||'').trim())return fail(400,'El nombre es obligatorio.');
          if(kind==='categories'&&(String(data.name).trim().length<3||!/[\p{L}]/u.test(data.name)))return fail(400,'El nombre debe contener letras y al menos 3 caracteres.');
          if(collection.some(x=>x.id!==id&&normal(x[field])===normal(data[field])))return fail(400,'Ya existe un registro con ese nombre.');
          if(kind==='users') {if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email||''))return fail(400,'Ingresa un correo válido.');if(collection.some(x=>x.id!==id&&normal(x.email)===normal(data.email)))return fail(400,'El correo ya existe.');if(method==='POST'&&String(data.password||'').length<6)return fail(400,'La contraseña debe tener al menos 6 caracteres.');if(data.password)data.passwordHash=passwordHash(data.password,salt);data.roleId=Number(data.roleId || (data.role==='Vendedor'?2:data.role==='Administrador'?1:item?.roleId||1));data.role=data.roleId===2?'Vendedor':'Administrador';delete data.password;delete data.confirmPassword;}
          const record={isActive:true,...item,...data,id:id||Math.max(0,...collection.map(x=>x.id))+1,createdAt:item?.createdAt||now(),updatedAt:now()};
          if(kind==='categories'&&!item)record.displayOrder=Math.max(0,...categories.map(c=>c.displayOrder||0))+1;
          if(item)Object.assign(item,record);else collection.push(record);return json(clean(record),method==='POST'?201:200);
        }
      }
      return fail(404,'Este endpoint no está implementado en la demostración local. El frontend real conserva su contrato.');
    } catch(err) { return fail(400,`Solicitud demo no válida: ${err.message}`); }
  };
}

export function demoPlugin() {
  const handle=createDemoApi(getDemoCredentials());
  return {name:'brasky-local-demo',configureServer(server){
    server.middlewares.use(async (req,res,next)=>{
      if(!req.url?.startsWith('/api/'))return next();
      try {
        const chunks=[];let size=0;
        for await(const chunk of req){size+=chunk.length;if(size>32*1024*1024){res.statusCode=413;res.end('Archivo demasiado grande');return;}chunks.push(chunk);}
        const headers=new Headers();for(const [key,value] of Object.entries(req.headers))if(value)headers.set(key,Array.isArray(value)?value.join(','):value);
        const method=req.method||'GET',body=['GET','HEAD'].includes(method)?undefined:Buffer.concat(chunks);
        const request=new Request(`http://localhost${req.url}`,{method,headers,body});
        const response=await handle(request);res.statusCode=response.status;response.headers.forEach((v,k)=>res.setHeader(k,v));
        if(response.headers.get('content-type')?.includes('application/json')) {
          const data=await response.json();
          function qualify(value,key='') { if(Array.isArray(value))return value.map(v=>qualify(v));if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,qualify(v,k)]));if(typeof value==='string'&&key.startsWith('imagen')&&value.startsWith('/'))return new URL(value,`http://${req.headers.host}`).href;return value; }
          res.end(JSON.stringify(qualify(data)));
        } else res.end(Buffer.from(await response.arrayBuffer()));
      }catch{res.statusCode=500;res.end(JSON.stringify({message:'Error en el servidor de demostración local.'}));}
    });
  }};
}
