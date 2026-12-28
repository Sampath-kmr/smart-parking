const router=require('express').Router();
const {q,hash}=require('../config/db');
const {makeToken}=require('../middleware/auth');
const {fail}=require('../utils/helpers');
router.post('/register',async(req,res)=>{
  const {name,email,phone,password}=req.body||{};
  if(!name?.trim()||!/^\S+@\S+\.\S+$/.test(email||'')||(password||'').length<8) fail('Enter name, valid email and a password of 8+ characters');
  await q('INSERT INTO users(name,email,phone,password_hash) VALUES(?,?,?,?)',[name.trim(),email.toLowerCase(),phone||null,hash(password)]);
  res.json({ok:true});
});
router.post('/login',async(req,res)=>{
  const {email='',password=''}=req.body||{};
  const [u]=await q('SELECT * FROM users WHERE email=?',[email.toLowerCase()]);
  if(!u||hash(password,u.password_hash.split(':')[0])!==u.password_hash) fail('Wrong email or password',401);
  res.json({token:makeToken(u),role:u.role,name:u.name});
});
module.exports=router;
