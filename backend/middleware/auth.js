const crypto=require('crypto');
const {SECRET}=process.env;
if(!SECRET) throw new Error('SECRET is missing in .env');
const sign=d=>crypto.createHmac('sha256',SECRET).update(d).digest('base64url');
const makeToken=u=>{const d=Buffer.from(JSON.stringify({id:u.user_id,role:u.role,exp:Date.now()+864e5})).toString('base64url');return d+'.'+sign(d)};
const auth=(...roles)=>(req,res,next)=>{
  const [d,s]=(req.headers.authorization||'').split('.');
  if(!d||s!==sign(d)) return res.status(401).json({error:'Please log in'});
  req.user=JSON.parse(Buffer.from(d,'base64url'));
  if(req.user.exp<Date.now()) return res.status(401).json({error:'Please log in again'});
  if(roles.length&&!roles.includes(req.user.role)) return res.status(403).json({error:'Not allowed'});
  next();
};
module.exports={auth,makeToken};
