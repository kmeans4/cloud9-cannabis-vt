import { test } from 'node:test';
import assert from 'node:assert/strict';
import inquiry from '../netlify/functions/inquiry.mjs';

const url = 'https://example.test/api/inquiry';
const data = {
  kind:'wholesale', name:'Test buyer', email:'buyer@example.test', store:'Test store',
  license:'Test license', message:'Example message', strains:['Mule Fuel']
};
const submit = (body, origin = new URL(url).origin) => inquiry(new Request(url, {
  method:'POST', headers:{Origin:origin, 'Content-Type':'application/json'}, body:JSON.stringify(body)
}));

test('reject invalid messages before calling a provider', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', () => { throw Error('Unexpected request'); });
  assert.equal((await inquiry(new Request(url))).status,405);
  assert.equal((await submit(data,'https://other.example.test')).status,403);
  for (const invalid of [
    {kind:'unknown'}, {name:'   '}, {store:''}, {email:'bad@address'},
    {license:''}, {message:'x'.repeat(3001)}, {strains:['Not listed']}, {website:'spam'}
  ]) assert.equal((await submit({...data,...invalid})).status,400);
  assert.equal(fetch.mock.callCount(),0);
});

test('only confirm messages accepted by the provider', async t => {
  const previous = {RESEND_API_KEY:process.env.RESEND_API_KEY,CLOUD9_FROM:process.env.CLOUD9_FROM};
  t.after(() => {
    for (const [key,value] of Object.entries(previous)) {
      if (value == null) delete process.env[key];
      else process.env[key] = value;
    }
  });
  let reply = () => Response.json({id:'test-only'});
  const fetch = t.mock.method(globalThis,'fetch',async () => reply());
  delete process.env.RESEND_API_KEY;
  assert.deepEqual(await (await submit(data)).json(),{sent:false});
  assert.equal(fetch.mock.callCount(),0);
  process.env.RESEND_API_KEY = 'test-only';
  process.env.CLOUD9_FROM = 'test@example.test';
  assert.deepEqual(await (await submit({...data,to:'other@example.test'})).json(),{sent:true});
  const mail = JSON.parse(fetch.mock.calls[0].arguments[1].body);
  assert.deepEqual(mail.to,['carl@cloud9cannavt.com']);
  assert.equal(mail.reply_to,data.email);
  assert(mail.text.includes(data.store) && mail.text.includes(data.strains[0]));
  assert.deepEqual(await (await submit({...data,kind:'general',store:'',license:''})).json(),{sent:true});
  const general = JSON.parse(fetch.mock.calls[1].arguments[1].body);
  assert.deepEqual(general.to,['carl@cloud9cannavt.com']);
  assert(!general.text.includes('License:'));
  for (const failure of [
    () => Response.json({}), () => Response.json({id:'error'},{status:403}),
    () => { throw Error('No network'); }
  ]) {
    reply = failure;
    assert.deepEqual(await (await submit(data)).json(),{sent:false});
  }
});
