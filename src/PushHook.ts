import { readFileSync } from 'fs';
import * as http from 'http';
import { StreamInfo } from './model/Stream';

// Owner identity stays local to the checker, never added to its public JSON.
export const owners = new WeakMap<StreamInfo,string>();
let inFlight = 0;
export function announce(stream:StreamInfo) {
  let key=process.env.MYCAST_FCM_HOOK;
  const managed=!process.env.MYCAST_FCM && __dirname==='/var/lib/jenkins/workspace/vega-checker-server/dist';
  if(managed) {
    try {key=readFileSync('/var/lib/jenkins/mycast-data/fcm/hook','utf8').trim()} catch {return}
  }
  if((!managed && process.env.MYCAST_FCM!=='enabled')||!key||key.length<32||stream.platform!=='local'||
      !stream.onair||!stream.result||inFlight>=4) return;
  const from=owners.get(stream) || (stream.keyid.startsWith('bot') ? stream.keyid : null);
  if(!from) return;
  try {
    const req=http.request({host:'127.0.0.1',port:18992,method:'POST',path:'/stream',
      headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'}},res=>res.resume());
    inFlight++;
    req.once('close',()=>{inFlight--;});
    req.on('error',()=>{});
    req.setTimeout(1500,()=>req.destroy());
    req.end(JSON.stringify({platform:'local',ref:stream.keyid,from,name:stream.nickname}));
  } catch { /* The normal broadcast list must still work. */ }
}
