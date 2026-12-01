import { spawn } from 'node:child_process';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { POLICY_INSTRUCTIONS, RESPONSE_SCHEMA, usageComplete } from './ai-policy.mjs';

export const DEFAULT_MODEL = 'gpt-6.1-sol';

export function codexInvocation({cli, directory, model=DEFAULT_MODEL,env=process.env}) {
  if(!cli)throw new Error('Pass --codex-js with the installed official Codex CLI JavaScript entry');
  const cleanEnv={...env};
  for(const key of Object.keys(cleanEnv))if(/(?:API_KEY|TOKEN|SECRET|PASSWORD)$/i.test(key)||['OPENAI_BASE_URL','OPENAI_API_BASE','OPENAI_ORG_ID','OPENAI_ORGANIZATION','OPENAI_PROJECT_ID'].includes(key))delete cleanEnv[key];
  return {command:process.execPath,args:[resolve(cli),'exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--sandbox','read-only',
    ...['shell_tool','apps','plugins','browser_use','computer_use','multi_agent','view_image','workspace_dependencies'].flatMap(feature=>['--disable',feature]),
    '-c','web_search="disabled"','-c','features.skip_host_skill_discovery=true','-c','model_reasoning_effort="low"','--model',model,
    '--output-schema',join(directory,'schema.json'),'--json','--cd',directory,'-'],options:{cwd:directory,env:cleanEnv,windowsHide:true,stdio:['pipe','pipe','pipe']}};
}

export function parseCodexEvents(events) {
  let response,usage,completed=false;
  const warnings=[];
  for(const event of events){
    if(event.type==='item.started'||event.type==='item.updated'||event.type==='item.completed'){
      const item=event.item;
      if(!['agent_message','reasoning','error'].includes(item?.type))throw new Error('Forbidden model tool or execution item');
      if(item.type==='agent_message'&&event.type==='item.completed'){
        if(response!==undefined)throw new Error('Multiple policy responses');
        response=JSON.parse(item.text);
      }
      if(item.type==='error')warnings.push(String(item.message??'CLI warning'));
    }else if(event.type==='turn.completed'){completed=true;usage=event.usage;}
    else if(event.type==='turn.failed'||event.type==='error')throw new Error('Codex turn failed');
    else if(!['thread.started','turn.started'].includes(event.type))throw new Error('Unexpected Codex event');
  }
  if(!completed||response===undefined)throw new Error('No completed structured model response');
  return {response,usage,usage_complete:usageComplete(usage),warnings};
}

// Only the sanitized observation crosses stdin. Clean temp contains policy + schema,
// never this repository, source text, notebooks, expected answers or credentials.
export function decodeCodexReceipt(receipt) {
  if (receipt.transport !== 'official-codex-cli-chatgpt-auth' ||
      typeof receipt.stdout !== 'string' || typeof receipt.stderr !== 'string') {
    throw new Error('Invalid Codex CLI receipt');
  }
  if (receipt.reason || receipt.exit_code !== 0) {
    const error = new Error(receipt.reason ?? `Codex exited ${receipt.exit_code}`);
    if (receipt.timed_out) error.code = 'TIMEOUT';
    throw error;
  }
  return parseCodexEvents(receipt.stdout.split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line)));
}

export function decodeModelReceipt(receipt) {
  if (receipt?.transport === 'official-codex-cli-chatgpt-auth') return decodeCodexReceipt(receipt);
  throw new Error(`Unsupported model receipt transport: ${receipt?.transport ?? 'unknown'}`);
}

export function codexPolicy({cli,model=DEFAULT_MODEL,env=process.env,instructions=POLICY_INSTRUCTIONS,responseSchema=RESPONSE_SCHEMA,captureReceipt=false}) {
  const secrets=Object.entries(env).filter(([key,value])=>/(API_KEY|TOKEN|SECRET|PASSWORD)$/i.test(key)&&value&&value.length>=6).map(([,value])=>value);
  const redact=text=>secrets.reduce((s,value)=>s.split(value).join('[REDACTED]'),String(text)).replace(/https?:\/\/[^\s/@:]+:[^\s/@]+@[^\s]+/g,'[REDACTED_URL]');
  return async (observation,{signal,timeout_ms=120000,onSpawn}={})=>{
    const started=Date.now(),directory=await mkdtemp(join(tmpdir(),'moonmm-policy-'));
    await writeFile(join(directory,'schema.json'),JSON.stringify(responseSchema));
    await writeFile(join(directory,'AGENTS.md'),'Return the structured proof actions requested on stdin. Do not use tools or access files.\n');
    const invocation=codexInvocation({cli,directory,model,env});
    const run=await new Promise((resolveRun,reject)=>{
      const child=spawn(invocation.command,invocation.args,invocation.options);
      if (child.pid) onSpawn?.(child.pid);
      child.stdout.setEncoding('utf8');
      child.stderr.setEncoding('utf8');
      let stdout='',stderr='',pending='',stopped=false,reason;
      const stop=message=>{
        if(stopped)return;stopped=true;reason=message;
        if (process.platform === 'win32' && child.pid) {
          const killer = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
          const force = () => { if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL'); };
          killer.on('error', force);
          killer.on('close', code => { if (code !== 0) force(); });
        } else child.kill('SIGKILL');
      };
      const timer=setTimeout(()=>stop('Model call timed out'),timeout_ms);
      const abort=()=>stop('Model call aborted'); signal?.addEventListener('abort',abort,{once:true});
      if(signal?.aborted)abort();
      child.stdout.on('data',chunk=>{
        stdout+=chunk.toString();
        if(Buffer.byteLength(stdout)>2*1024*1024)stop('Model output exceeded 2 MiB');
        // Abort immediately if a completed or announced tool item is observed.
        pending+=chunk.toString();const lines=pending.split(/\r?\n/);pending=lines.pop();
        for(const line of lines){
          try{const e=JSON.parse(line);if(e.type?.startsWith('item.')&&!['agent_message','reasoning','error'].includes(e.item?.type))stop('Forbidden model tool or execution item');}catch{}
        }
      });
      child.stderr.on('data',chunk=>{stderr+=chunk.toString();if(Buffer.byteLength(stderr)>2*1024*1024)stop('Model stderr exceeded 2 MiB');});
      child.on('error',error=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);reject(new Error(redact(error.message)));});
      child.on('close',code=>{clearTimeout(timer);signal?.removeEventListener('abort',abort);resolveRun({code,stdout,stderr,reason});});
      child.stdin.on('error',()=>{});
      child.stdin.end(JSON.stringify({instructions,observation}));
    });
    const warnings=redact(run.stderr);
    if (captureReceipt) {
      const bound = value => Buffer.from(value).subarray(0, 2 * 1024 * 1024).toString();
      const stdout = bound(run.stdout).split(/\r?\n/).filter(line => {
        try { return JSON.parse(line)?.item?.type !== 'reasoning'; }
        catch { return true; }
      }).map(line => {
        // Preserve the model reply string before attempting to parse the proposed actions.
        try {
          const event = JSON.parse(line);
          if (typeof event?.item?.text === 'string') {
            const safe = redact(event.item.text);
            if (safe !== event.item.text) {
              event.item.text = safe;
              return JSON.stringify(event);
            }
          }
        } catch {}
        return redact(line);
      }).join('\n');
      return {
        transport: 'official-codex-cli-chatgpt-auth',
        stdout,
        stderr: bound(warnings),
        exit_code: run.code,
        reason: run.reason ? redact(run.reason) : null,
        timed_out: run.reason === 'Model call timed out' || (signal?.aborted ?? false),
        duration_ms: Date.now() - started,
      };
    }
    if(run.reason||run.code!==0){const error=new Error(redact(run.reason??`Codex exited ${run.code}`));error.warnings=warnings;error.duration_ms=Date.now()-started;throw error;}
    let parsed;
    try{parsed=parseCodexEvents(run.stdout.split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line)));}
    catch(error){error.warnings=warnings;throw error;}
    return {...parsed,warnings:[...parsed.warnings.map(redact),...(warnings?[warnings]:[])],duration_ms:Date.now()-started,
      provenance:{transport:'official-codex-cli-chatgpt-auth',requested_model:model,reasoning_effort:'low',backend_model:'not_exposed',tools:'disabled',ephemeral:true}};
  };
}
