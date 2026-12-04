import {chromium} from 'playwright';
const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:5178/repuestos',{waitUntil:'networkidle'});
console.log('before',await p.getByLabel('Motor',{exact:true}).isChecked());
await p.getByLabel('Motor',{exact:true}).click();await p.waitForTimeout(1200);
console.log('after',p.url(),await p.getByLabel('Motor',{exact:true}).isChecked(),await p.locator('.pf-catalog__count').innerText());
console.log(await p.locator('.pf-filter input[type=radio]').evaluateAll(es=>es.map(e=>({label:e.parentElement.textContent,checked:e.checked}))));
await b.close();
