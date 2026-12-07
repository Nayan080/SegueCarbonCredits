const bucket = 'project-documents';
const accepted = ['application/pdf','image/jpeg','image/png'];
const pathPart = value => String(value).split('/').map(encodeURIComponent).join('/');

export function workspaceStorage({url,key,session,request}) {
  const upload = async (assessmentId,file) => {
    if (!accepted.includes(file.type)||file.size===0||file.size>10*1024*1024) {
      throw Object.assign(new Error('Choose a readable PDF, JPEG or PNG no larger than 10 MB.'),{fileInvalid:true});
    }
    const active=await session();
    const filename=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-160);
    const storagePath=`${active.user.id}/${assessmentId}/${crypto.randomUUID()}-${filename}`;
    const headers={apikey:key,Authorization:`Bearer ${active.access_token}`};
    const objectUrl=`${url}/storage/v1/object/${bucket}`;
    const response=await fetch(`${objectUrl}/${pathPart(storagePath)}`,{method:'POST',headers:{...headers,'content-type':file.type,'x-upsert':'false'},body:file});
    if(!response.ok)throw new Error('The file could not be uploaded. Check your connection and try again.');
    let linked;
    try {
      linked=await request('project_documents',{method:'POST',body:{
        assessment_id:assessmentId,owner_id:active.user.id,storage_path:storagePath,
        original_name:file.name.slice(0,240),mime_type:file.type,size_bytes:file.size,
      }});
    } catch {
      throw Object.assign(new Error('The file was uploaded, but its link could not be confirmed. Reload the assessment before trying again.'),{refreshRequired:true});
    }
    if (!linked.ok) {
      await fetch(objectUrl,{method:'DELETE',headers:{...headers,'content-type':'application/json'},body:JSON.stringify({prefixes:[storagePath]})}).catch(()=>{});
      throw new Error('The file could not be linked to your assessment. Please try again.');
    }
  };
  const download = async file => {
    const active=await session();
    const response=await fetch(`${url}/storage/v1/object/authenticated/${bucket}/${pathPart(file.storage_path)}`,{
      headers:{apikey:key,Authorization:`Bearer ${active.access_token}`},
    });
    if(!response.ok)throw new Error('The file could not be downloaded with this account.');
    const temporaryUrl=URL.createObjectURL(await response.blob());
    const anchor=document.createElement('a');
    anchor.href=temporaryUrl;
    anchor.download=file.original_name || 'project-document';
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(temporaryUrl),1000);
  };
  return {upload,download};
}
