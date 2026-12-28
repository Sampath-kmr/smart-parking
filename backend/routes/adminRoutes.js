const router=require('express').Router();
const {q,tx}=require('../config/db');
const {auth}=require('../middleware/auth');
const {fail,LIST}=require('../utils/helpers');
router.get('/dashboard',auth('staff','admin'),async(req,res)=>{
  const slots=await q('SELECT * FROM slots ORDER BY slot_id');
  const bookings=await q(LIST+' ORDER BY COALESCE(b.end_time,b.start_time,b.created_at) DESC LIMIT 30');
  bookings.forEach(b=>delete b.qr_token);
  const [money]=await q("SELECT COALESCE(SUM(amount),0) total FROM payments WHERE payment_status='PAID' AND DATE(paid_at)=CURDATE()");
  const types=await q("SELECT v.vehicle_type type,COUNT(*) n FROM bookings b JOIN vehicles v USING(vehicle_id) WHERE b.status='ACTIVE' GROUP BY v.vehicle_type");
  const users=req.user.role==='admin'?await q('SELECT name,email,phone,role FROM users'):[];
  res.json({slots,bookings,revenue:money.total,types,users});
});
router.post('/slots',auth('admin'),async(req,res)=>{
  const number=String(req.body?.number||'').trim().toUpperCase();
  if(!/^[A-Z]\d{1,3}$/.test(number)) fail('Use a slot number like B1');
  await q('INSERT INTO slots(slot_number,location) VALUES(?,?)',[number,'Area '+number[0]]);
  res.json({ok:true});
});
module.exports=router;
