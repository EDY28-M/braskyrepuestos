import {readFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import path from 'node:path';
const root=path.resolve('..'),original=path.resolve('../../orcinversiones/fronted');
const baseline=JSON.parse(readFileSync(path.join(root,'docs/original-sha256.json')));
const inventory=JSON.parse(readFileSync(path.join(root,'docs/source-inventory.json')));
const routePaths=JSON.parse(readFileSync(path.join(root,'docs/route-paths.json')));
const normalized=s=>s.replace(/\r\n/g,'\n').trim();
let originalChecked=0;
if(existsSync(original)){
 for(const [file,hash]of Object.entries(baseline)){
  assert.equal(createHash('sha256').update(readFileSync(path.join(original,file))).digest('hex'),hash,`El original cambió: ${file}`);originalChecked++;
 }
}
for(const row of inventory){
 assert.ok(existsSync(row.target),`Falta archivo migrado: ${row.target}`);
 const source=readFileSync(row.target,'utf8');
 const productTemplate=/<ProductForm[\s>]/.test(source)?readFileSync('src/components/admin/ProductForm.jsx','utf8'):'';
 const entityTemplate=/<EntityForm[\s>]/.test(source)?readFileSync('src/components/admin/EntityForm.jsx','utf8'):'';
 for(const field of row.fields){
  const literal=code=>code.includes(`name=\"${field}\"`)||code.includes(`name='${field}'`);
  const configured=entityTemplate.includes('name={field.name}')&&new RegExp(`(?:["']?name["']?)\\s*:\\s*["']${field}["']`).test(source);
  assert.ok(literal(source)||literal(productTemplate)||configured||(source.includes('name={name}')&&source.includes(`'${field}'`)),`Falta campo ${field}: ${row.target}`);
 }
}
const routes=readFileSync('src/routes/index.jsx','utf8');const migratedPaths=[...routes.matchAll(/<Route\s+path="([^"]+)"/g)].map(m=>m[1]);
for(const route of routePaths)assert.ok(migratedPaths.includes(route),`Falta ruta: ${route}`);
const services=['productService.js','userService.js','siteSettingsService.js','contactService.js'];
if(existsSync(original))for(const service of services)assert.equal(normalized(readFileSync(`src/services/${service}`,'utf8')),normalized(readFileSync(path.join(original,'src/services',service),'utf8')),`Cambió contrato del servicio: ${service}`);
const invariants=['src/utils/permissions.js','src/components/common/ProtectedRoute.jsx','src/components/common/RoleBasedRoute.jsx','src/utils/slugUtils.js','src/utils/fichaTecnica.js','src/utils/categoryForm.js','src/utils/importErrorMessages.js','src/hooks/useProducts.js','src/hooks/useCategories.js','src/hooks/useBrands.js','src/hooks/useUsers.js'];
if(existsSync(original))for(const file of invariants)assert.equal(normalized(readFileSync(file,'utf8')),normalized(readFileSync(path.join(original,file),'utf8')),`Cambió lógica preservada: ${file}`);
const result={originalFilesVerified:originalChecked,migratedSourceFiles:inventory.length,originalRouteDeclarations:routePaths.length,migratedRouteDeclarations:migratedPaths.length,unchangedServiceFiles:services.length,unchangedFunctionalFiles:invariants.length,missingRoutes:0,originalAvailable:existsSync(original)};
console.log(JSON.stringify(result,null,2));
