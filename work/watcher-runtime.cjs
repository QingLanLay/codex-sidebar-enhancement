'use strict';
const net=require('node:net');
function createCdpPool({WebSocketImpl=WebSocket,timeoutMs=5000}={}){
  const sessions=new Map();let sequence=0;
  function dispose(url,error=new Error('CDP connection closed')){
    const session=sessions.get(url);if(!session)return;
    sessions.delete(url);for(const request of session.pending.values()){clearTimeout(request.timer);request.reject(error);}session.pending.clear();
    session.rejectOpen?.(error);try{session.ws.close();}catch{}
  }
  async function connect(url){
    if(sessions.has(url))return sessions.get(url).opened;
    const ws=new WebSocketImpl(url),session={ws,pending:new Map(),opened:null,rejectOpen:null};sessions.set(url,session);
    session.opened=new Promise((resolve,reject)=>{
      session.rejectOpen=reject;const timer=setTimeout(()=>dispose(url,new Error('CDP connect timeout')),timeoutMs);
      ws.addEventListener('open',()=>{clearTimeout(timer);session.rejectOpen=null;resolve(session);});
      const failed=()=>{clearTimeout(timer);dispose(url);};ws.addEventListener('error',failed);ws.addEventListener('close',failed);
    });
    ws.addEventListener('message',event=>{
      let message;try{message=JSON.parse(event.data);}catch{return dispose(url,new Error('Invalid CDP response'));}
      const request=session.pending.get(message.id);if(!request)return;session.pending.delete(message.id);clearTimeout(request.timer);
      if(message.error||message.result?.exceptionDetails)request.reject(new Error('Script evaluation failed'));
      else request.resolve(message.result?.result?.value);
    });
    return session.opened;
  }
  return {
    async evaluate(url,expression){
      const session=await connect(url),id=++sequence;
      return new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>dispose(url,new Error('CDP timeout')),timeoutMs);session.pending.set(id,{resolve,reject,timer});
        try{session.ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true,awaitPromise:true}}));}catch(error){dispose(url,error);}
      });
    },
    prune(urls){for(const url of sessions.keys())if(!urls.has(url))dispose(url);},
    close(){for(const url of [...sessions.keys()])dispose(url);},
    get size(){return sessions.size;}
  };
}
function changedFields(previous,next,force=false){
  const changed={},serialized={};for(const [key,value]of Object.entries(next)){const text=JSON.stringify(value);serialized[key]=text;if(force||previous[key]!==text)changed[key]=value;}
  return {changed,serialized};
}
function parseDebugPorts(rows){
  return [...new Set(rows.filter(row=>row.Name==='ChatGPT.exe'&&!/--type=/.test(row.CommandLine||'')).map(row=>Number(row.CommandLine?.match(/--remote-debugging-port[=\s]+(\d+)/)?.[1])).filter(port=>Number.isInteger(port)&&port>=1024&&port<=65535))];
}
async function acquireWatcher(port,onPort,pipeName,onStop=()=>{}){
  const server=net.createServer(socket=>{let input='';socket.setTimeout(2000,()=>socket.destroy());socket.on('error',()=>{});socket.on('data',chunk=>{input+=chunk;if(input.length>64)return socket.destroy();if(!input.includes('\n'))return;if(input.trim()==='stop'){onStop();socket.end('ok');return;}const next=Number(input.trim());if(Number.isInteger(next)&&next>=1024&&next<=65535)onPort(next);socket.end('ok');});});
  return new Promise((resolve,reject)=>{
    server.once('error',error=>{
      if(error.code!=='EADDRINUSE')return reject(error);
      const socket=net.connect(pipeName,()=>socket.write(String(port)+'\n'));socket.setTimeout(2000,()=>socket.destroy(new Error('Watcher handoff timeout')));
      socket.once('error',reject);socket.once('data',()=>{socket.end();resolve(null);});
    });
    server.listen(pipeName,()=>resolve(server));
  });
}
module.exports={createCdpPool,changedFields,parseDebugPorts,acquireWatcher};
