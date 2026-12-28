const router=require('express').Router();
const crypto=require('crypto'),QR=require('qrcode');
const {q,tx}=require('../config/db');
const {auth}=require('../middleware/auth');
const {fail,LIST}=require('../utils/helpers');
router.get('/slots',auth(),async(req,res)=>res.json(await q('SELECT * FROM slots ORDER BY slot_id')));

router.post('/book',auth('driver'),async(req,res)=>{
  const {slotId,type}=req.body||{};
  const number=String(req.body?.vehicle||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(number.length<6||number.length>12||!['Car','Bike','SUV'].includes(type)||!slotId) fail('Enter a valid vehicle number, type and slot');
  await tx(async c=>{
    const [slot]=await q('SELECT status FROM slots WHERE slot_id=? FOR UPDATE',[slotId],c);
    if(slot?.status!=='AVAILABLE') fail('Slot is not available',409);
    await q('INSERT IGNORE INTO vehicles(user_id,vehicle_number,vehicle_type) VALUES(?,?,?)',[req.user.id,number,type],c);
    const [v]=await q('SELECT * FROM vehicles WHERE vehicle_number=?',[number],c);
    if(v.user_id!==req.user.id) fail('Vehicle is registered to another account',409);
    await q('UPDATE vehicles SET vehicle_type=? WHERE vehicle_id=?',[type,v.vehicle_id],c);
    await q('INSERT INTO bookings(user_id,vehicle_id,slot_id,expires_at,qr_token) VALUES(?,?,?,NOW()+INTERVAL 30 MINUTE,?)',[req.user.id,v.vehicle_id,slotId,crypto.randomBytes(24).toString('hex')],c);
    await q("UPDATE slots SET status='RESERVED' WHERE slot_id=?",[slotId],c);
  });
  res.json({ok:true});
});

router.get('/my',auth('driver'),async(req,res)=>{
  const rows=await q(LIST+' WHERE b.user_id=? ORDER BY b.booking_id DESC LIMIT 20',[req.user.id]);
  for(const r of rows){ if(['RESERVED','ACTIVE'].includes(r.status)) r.qr=await QR.toDataURL(r.qr_token,{width:220}); else delete r.qr_token; }
  res.json(rows);
});
router.post('/cancel/:id',auth('driver','admin'),async(req,res)=>{
  const r=await q(`UPDATE bookings b JOIN slots s USING(slot_id) SET b.status='CANCELLED',s.status='AVAILABLE' WHERE b.booking_id=? AND b.status='RESERVED' AND (b.user_id=? OR ?='admin')`,[req.params.id,req.user.id,req.user.role]);
  if(!r.affectedRows) fail('This booking cannot be cancelled',409);
  res.json({ok:true});
});

module.exports=router;
