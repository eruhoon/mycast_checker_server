const assert = require('node:assert/strict');
const ts = require('typescript');
const code = ts.transpileModule(require('fs').readFileSync('src/PushHook.ts','utf8'),{
  compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}
}).outputText;
const events=[];
const env={MYCAST_FCM_HOOK:'x'.repeat(32)};
const api={};
require('vm').runInNewContext(code,{exports:api,__dirname:'test',process:{env},require(name){
  if(name==='fs') return {};
  assert.equal(name,'http');
  return {request(options){
    assert.equal(options.host,'127.0.0.1');
    return {once(){},on(){},setTimeout(){},end(body){events.push(JSON.parse(body))}};
  }};
}});
const stream={keyid:'abcde',platform:'local',nickname:'Test',result:true,onair:true};
api.owners.set(stream,'full_account_hash');
api.announce(stream);
env.MYCAST_FCM='enabled';
for(const platform of ['chzzk','afreeca','youtube']){
  stream.platform=platform;
  api.announce(stream);
}
stream.platform='local';
stream.onair=false;
api.announce(stream);
stream.onair=true;
api.announce(stream);
assert.deepEqual(events,[{platform:'local',ref:'abcde',from:'full_account_hash',name:'Test'}]);
console.log('PASS: disabled, external, offline, internal stable owner');
