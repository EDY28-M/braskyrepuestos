import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const client=new Client({name:'brasky-reference-review',version:'1.0.0'});
await client.connect(new StdioClientTransport({command:'/root/.npm/_npx/9b9809298fe40d2c/node_modules/.bin/rea',args:['mcp'],stderr:'pipe'}));
for(const [name,url,width] of [['home-desktop','https://funcar.pe/',1440],['catalog-desktop','https://funcar.pe/collections/repuestos',1440],['home-mobile','https://funcar.pe/',390]]) {
 const result=await client.callTool({name:'capture_browser_scenario',arguments:{browser:{mode:'launch',executable_path:chromium.executablePath(),headless:true},start_url:{url},environment:{viewport:{width,height:900,device_scale_factor:1},locale:'es-PE',timezone:'America/Lima',color_scheme:'light',reduced_motion:'reduce',service_workers:'block'},actions:[{step_id:'settle',action:'wait_for_timeout',duration_ms:2500},{step_id:'dismiss-newsletter',action:'click',locator:{kind:'role',role:'button',name:'Close dialog'},timeout_ms:5000},{step_id:'show-catalog',action:'wait_for_timeout',duration_ms:500}],capture:{at_end:['screenshot','dom','accessibility','url'],events:['page-errors']}}},undefined,{timeout:90000});
 await fs.writeFile(`docs/public-refresh/rea-${name}.json`,JSON.stringify(result));
 console.log(name, 'saved', Object.keys(result), result.isError||false);
}
await client.close();
