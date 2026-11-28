import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, timingSafeEqual } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const production = process.env.NODE_ENV === 'production';
const port = Number(process.env.PORT || 4173);
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const generatedLocalPassword = !production && !process.env.ADMIN_PASSWORD ? randomBytes(18).toString('base64url') : '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || (production ? '' : generatedLocalPassword);
if (production && ADMIN_PASSWORD.length < 16) {
  process.stderr.write('XAVFSIZLIK: production muhitida ADMIN_PASSWORD kamida 16 belgidan iborat bo‘lishi shart.\n');
  process.exit(1);
}

const dataDir = process.env.DATA_DIR || path.join(root, 'data');
const uploadDir = process.env.UPLOAD_DIR || path.join(root, 'uploads');
const contentFile = path.join(dataDir, 'site-content.json');
const seedContentFile = path.join(root, 'data', 'site-content.json');
const sessions = new Map();
const loginAttempts = new Map();
const mime = {
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml',
  '.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg',
  '.webp':'image/webp','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8',
  '.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8'
};
const defaultContent = { text:{}, links:{}, images:{} };
await mkdir(dataDir,{recursive:true});
await mkdir(uploadDir,{recursive:true});
try { await readFile(contentFile); }
catch {
  let initialContent = JSON.stringify(defaultContent,null,2);
  if (contentFile !== seedContentFile) {
    try { initialContent = await readFile(seedContentFile,'utf8'); } catch {}
  }
  await writeFile(contentFile,initialContent);
}

const securityHeaders = res => {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  if (production) res.setHeader('Strict-Transport-Security','max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https://images.pexels.com; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
};
const json = (res,status,data) => {
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
};
const readBody = async (req, limit=14*1024*1024) => {
  const chunks=[]; let size=0;
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw Object.assign(new Error('Payload too large'),{status:413});
    chunks.push(c);
  }
  return Buffer.concat(chunks);
};
const readContent = async () => JSON.parse(await readFile(contentFile,'utf8'));
const getCookie = req => (req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith('afsona_admin='))?.slice('afsona_admin='.length);
const getSession = req => {
  const token=getCookie(req); const session=token&&sessions.get(token);
  if (!session) return null;
  if (Date.now()-session.created>8*60*60*1000) { sessions.delete(token); return null; }
  return session;
};
const safeEqual = (a,b) => {
  const x=Buffer.from(String(a??'')); const y=Buffer.from(String(b??''));
  return x.length===y.length && timingSafeEqual(x,y);
};
const PUBLIC_ORIGIN = process.env.PUBLIC_ORIGIN || 'https://afsona-maktabi.onrender.com';
const sameOrigin = (req,url) => req.headers.origin === (production ? PUBLIC_ORIGIN : url.origin);
const serve = async (req,res,file,cache='no-cache') => {
  const body=await readFile(file);
  res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':cache});
  if (req.method === 'HEAD') return res.end();
  res.end(body);
};
const isPlainObject = value => value && typeof value === 'object' && !Array.isArray(value);
const validImage = (bytes,ext) => {
  if (ext==='png') return bytes.length>8 && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (ext==='jpg') return bytes.length>3 && bytes[0]===0xff && bytes[1]===0xd8 && bytes[2]===0xff;
  if (ext==='webp') return bytes.length>12 && bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP';
  return false;
};

http.createServer(async (req,res)=>{
  securityHeaders(res);
  try {
    const url=new URL(req.url||'/',`http://${req.headers.host||'localhost'}`);
    let pathname;
    try { pathname=decodeURIComponent(url.pathname); }
    catch { return json(res,400,{error:'Manzil noto‘g‘ri formatda.'}); }

    if (!['GET','HEAD','POST','PUT'].includes(req.method||'GET')) {
      res.setHeader('Allow','GET, HEAD, POST, PUT');
      return json(res,405,{error:'So‘rov usuli qo‘llab-quvvatlanmaydi.'});
    }
    if (pathname==='/api/health' && req.method==='GET') return json(res,200,{ok:true,service:'afsona-maktabi'});
    if (pathname==='/api/content' && req.method==='GET') return json(res,200,await readContent());

    if (pathname==='/api/login' && req.method==='POST') {
      if (!sameOrigin(req,url)) return json(res,403,{error:'So‘rov manbasi ruxsat etilmagan.'});
      const ip=req.socket.remoteAddress||'unknown';
      const attempts=loginAttempts.get(ip)||{count:0,until:0};
      if (attempts.until>Date.now() && attempts.count>=8) return json(res,429,{error:'Juda ko‘p urinish. 10 daqiqadan keyin qayta urinib ko‘ring.'});
      const body=JSON.parse((await readBody(req,4096)).toString('utf8'));
      if (!safeEqual(body.username,ADMIN_USER)||!safeEqual(body.password,ADMIN_PASSWORD)) {
        attempts.count++; attempts.until=Date.now()+10*60*1000; loginAttempts.set(ip,attempts);
        return json(res,401,{error:'Login yoki parol noto‘g‘ri.'});
      }
      loginAttempts.delete(ip);
      const token=randomBytes(32).toString('hex');
      sessions.set(token,{created:Date.now()});
      res.writeHead(200,{
        'Content-Type':'application/json; charset=utf-8',
        'Set-Cookie':`afsona_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${production?'; Secure':''}`,
        'Cache-Control':'no-store'
      });
      return res.end(JSON.stringify({ok:true}));
    }

    if (pathname==='/api/logout' && req.method==='POST') {
      if (!sameOrigin(req,url)) return json(res,403,{error:'So‘rov manbasi ruxsat etilmagan.'});
      const token=getCookie(req); if(token) sessions.delete(token);
      res.writeHead(200,{'Content-Type':'application/json','Set-Cookie':'afsona_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0','Cache-Control':'no-store'});
      return res.end('{"ok":true}');
    }

    if (pathname.startsWith('/api/admin/')) {
      if (!getSession(req)) return json(res,401,{error:'Avval admin sifatida kiring.'});
      if (req.method!=='GET' && !sameOrigin(req,url)) return json(res,403,{error:'So‘rov manbasi ruxsat etilmagan.'});
      if (pathname==='/api/admin/content' && req.method==='GET') return json(res,200,await readContent());
      if (pathname==='/api/admin/content' && req.method==='PUT') {
        const incoming=JSON.parse((await readBody(req)).toString('utf8'));
        if (!isPlainObject(incoming)||!isPlainObject(incoming.text)||!isPlainObject(incoming.links)||!isPlainObject(incoming.images)) {
          return json(res,400,{error:'Kontent formati noto‘g‘ri.'});
        }
        if (JSON.stringify(incoming).length>2_000_000) return json(res,413,{error:'Kontent hajmi juda katta.'});
        for (const [key,value] of Object.entries(incoming.links)) {
          if (typeof value!=='string'||(value===''&&key!=='phone')||(value!==''&&! /^(https?:|tel:|mailto:)/i.test(value))) return json(res,400,{error:'Havola http, https, tel yoki mailto bilan boshlanishi kerak.'});
        }
        for (const value of Object.values(incoming.text)) {
          if (typeof value!=='string'||value.length>12000) return json(res,400,{error:'Matn formati yoki hajmi noto‘g‘ri.'});
        }
        for (const value of Object.values(incoming.images)) {
          if (typeof value!=='string'||(!value.startsWith('/uploads/')&&!value.startsWith('assets/'))) return json(res,400,{error:'Rasm manzili ruxsat etilmagan.'});
        }
        await writeFile(contentFile,JSON.stringify(incoming,null,2));
        return json(res,200,{ok:true});
      }
      if (pathname==='/api/admin/upload' && req.method==='POST') {
        const incoming=JSON.parse((await readBody(req,16*1024*1024)).toString('utf8'));
        const match=String(incoming.data||'').match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/);
        if (!match) return json(res,400,{error:'Faqat PNG, JPG yoki WEBP rasm yuklang.'});
        const ext=match[1]==='jpeg'?'jpg':match[1];
        const bytes=Buffer.from(match[2],'base64');
        if (bytes.length>10*1024*1024) return json(res,413,{error:'Rasm 10 MB dan kichik bo‘lsin.'});
        if (!validImage(bytes,ext)) return json(res,400,{error:'Rasm fayli haqiqiy PNG, JPG yoki WEBP bo‘lishi kerak.'});
        const name=`${Date.now()}-${randomBytes(5).toString('hex')}.${ext}`;
        await writeFile(path.join(uploadDir,name),bytes,{flag:'wx'});
        return json(res,200,{url:`/uploads/${name}`});
      }
      return json(res,404,{error:'API topilmadi.'});
    }

    if (pathname.startsWith('/uploads/')) {
      if (req.method!=='GET'&&req.method!=='HEAD') return json(res,405,{error:'Ruxsat etilmagan.'});
      const name=path.basename(pathname);
      if (name!==pathname.slice('/uploads/'.length)) return json(res,404,{error:'Fayl topilmadi.'});
      return await serve(req,res,path.join(uploadDir,name),'public, max-age=86400');
    }
    if (pathname==='/admin' || pathname==='/admin/') {
      if (req.method!=='GET'&&req.method!=='HEAD') return json(res,405,{error:'Ruxsat etilmagan.'});
      res.setHeader('X-Robots-Tag','noindex, nofollow, noarchive');
      return await serve(req,res,path.join(root,'admin.html'),'no-store');
    }

    if (req.method!=='GET'&&req.method!=='HEAD') return json(res,405,{error:'Ruxsat etilmagan.'});
    const relative=pathname==='/'?'index.html':pathname.replace(/^\/+/,'');
    const firstSegment=relative.split('/')[0];
    if (!relative || relative.startsWith('.') || relative.split('/').some(part=>part.startsWith('.')) ||
        ['data','uploads','node_modules'].includes(firstSegment) ||
        ['server.mjs','package.json','README.md','QA-TESTS.md','admin.html'].includes(relative)) {
      res.writeHead(404); return res.end('Not found');
    }
    const target=path.resolve(root,relative);
    if (!target.startsWith(root+path.sep)) { res.writeHead(404); return res.end('Not found'); }
    const ext=path.extname(target).toLowerCase();
    if (!['.html','.css','.js','.svg','.png','.jpg','.jpeg','.webp','.ico','.txt','.xml'].includes(ext)) {
      res.writeHead(404); return res.end('Not found');
    }
    const cache=ext==='.html'?'no-cache':'public, max-age=86400';
    return await serve(req,res,target,cache);
  } catch(err) {
    if (err.code==='ENOENT') { res.writeHead(404); return res.end('Not found'); }
    console.error(err);
    if (!res.headersSent) json(res,err.status||500,{error:err.status===413?'Fayl hajmi juda katta.':'Server xatoligi.'});
  }
}).listen(port,'0.0.0.0',()=>{
  process.stdout.write(`Afsona Maktabi running at http://localhost:${port}\n`);
  if (generatedLocalPassword) process.stdout.write(`Lokal admin login: ${ADMIN_USER}\nLokal admin paroli (faqat shu ishga tushirish uchun): ${generatedLocalPassword}\n`);
});
