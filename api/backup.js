'use strict';
const REPO='albejawe/Masareefi-backup';
const validData=d=>d&&typeof d.cipher==='string'&&d.cipher.length>=24&&d.cipher.length<=950000&&/^[A-Za-z0-9+/]+={0,2}$/.test(d.cipher)&&typeof d.iv==='string'&&/^[A-Za-z0-9+/]{16}$/.test(d.iv)&&typeof d.salt==='string'&&/^[A-Za-z0-9+/]{22}==$/.test(d.salt)&&Number.isSafeInteger(d.rev)&&d.rev>=0;
module.exports=async(req,res)=>{
res.setHeader('Cache-Control','no-store');
if(!['GET','POST'].includes(req.method))return res.status(405).json({error:'method'});
if(req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return res.status(403).json({error:'origin'})}catch{return res.status(403).json({error:'origin'})}}
const token=String(req.headers['x-backup-token']||'');
if(!/^github_pat_[A-Za-z0-9_]{30,255}$/.test(token))return res.status(401).json({error:'backup_unauthorized'});
let data;if(req.method==='POST'){try{let b=typeof req.body==='string'?JSON.parse(req.body):req.body;data=b?.data;if(!validData(data))return res.status(400).json({error:'invalid_backup'})}catch{return res.status(400).json({error:'invalid_backup'})}}
try{
let headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'};
let base='https://api.github.com/repos/'+REPO;
let request=(url,opt={})=>fetch(url,{...opt,headers,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});
let meta=await request(base);
if(!meta.ok)return res.status(meta.status===401?401:403).json({error:meta.status===401?'backup_unauthorized':'backup_repo_or_permission'});
if(!(await meta.json()).private)return res.status(403).json({error:'private_repo_required'});
let url=base+'/contents/masareefi-encrypted.json',old=await request(url),prev=old.ok?await old.json():null;
if(!prev&&old.status!==404)return res.status(502).json({error:'backup_read_failed'});
let saved=prev?JSON.parse(Buffer.from(prev.content,'base64').toString('utf8')):null;
if(saved&&!validData(saved))return res.status(409).json({error:'invalid_backup'});
if(req.method==='GET')return saved?res.status(200).json({data:saved}):res.status(404).json({error:'no_backup'});
if(saved&&saved.rev>data.rev)return res.status(409).json({error:'newer_backup_exists'});
if(saved&&saved.rev===data.rev)return res.status(200).json({ok:true,unchanged:true});
let body={message:'Automatic encrypted backup',content:Buffer.from(JSON.stringify(data)).toString('base64'),...(prev?{sha:prev.sha}:{})};
let r=await request(url,{method:'PUT',body:JSON.stringify(body)});
return res.status(r.ok?200:r.status===409?409:r.status===401||r.status===403?403:502).json(r.ok?{ok:true}:{error:r.status===409?'backup_conflict':r.status===401||r.status===403?'backup_repo_or_permission':'backup_write_failed'});
}catch{return res.status(502).json({error:'backup_unavailable'})}
};
