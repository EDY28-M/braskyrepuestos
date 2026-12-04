import { defineConfig } from '@playwright/test';
const externalBase = process.env.BRASKY_TEST_BASE_URL;
export default defineConfig({
  testDir:'./tests/e2e', fullyParallel:false, workers:1, timeout:45000,
  expect:{timeout:10000}, reporter:[['list'],['json',{outputFile:'../docs/e2e-results.json'}]],
  use:{baseURL:externalBase || 'http://127.0.0.1:5188',viewport:{width:1440,height:1000},trace:'retain-on-failure',screenshot:'only-on-failure',headless:true},
  webServer:externalBase ? undefined : {command:'npm run demo -- --port 5188',url:'http://127.0.0.1:5188/admin/login',reuseExistingServer:false,timeout:30000},
});
