import { authenticatedUser, configured, json, readJson, RequestError, sameOrigin, submitRpc } from './_shared.js';
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export default async function handler(req,res){
 if(req.method!=='POST')return json(res,405,{error:'Method not allowed.'});
 if(!sameOrigin(req))return json(res,403,{error:'Request origin is not allowed.'});
 if(!configured())return json(res,503,{error:'Buyer enquiries are temporarily unavailable. Please contact our team.'});
 try{
  const body=await readJson(req);if(body.website)return json(res,200,{received:true});
  if(!body.consent||!String(body.name||'').trim()||!String(body.organization||'').trim()||!emailPattern.test(body.email||'')||!String(body.requirements||'').trim())return json(res,400,{error:'Please complete the required fields and confirm consent.'});
  const payload={name:String(body.name).trim().slice(0,180),organization:String(body.organization).trim().slice(0,180),email:String(body.email).trim().slice(0,240),buyer_type:String(body.buyer_type||'Other').slice(0,100),requirements:String(body.requirements).trim().slice(0,2000)};
  return await submitRpc(req,res,{rpcName:'submit_public_buyer_inquiry',kind:'buyer enquiry',limit:5,payload,ownerId:await authenticatedUser(req)});
 }catch(error){
  if(error instanceof RequestError)return json(res,error.status,{error:error.message});
  console.error('Buyer enquiry failed:',error.message);
  return json(res,500,{error:'The buyer enquiry could not be saved. Please try again.'});
 }
}
