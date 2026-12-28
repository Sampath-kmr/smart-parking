const router=require('express').Router();
const {q,tx}=require('../config/db');
const {auth}=require('../middleware/auth');
const {fail,LIST}=require('../utils/helpers');
const {RATE_PER_HOUR=20}=process.env;
router.post('/scan',auth('staff','admin'),async(req,res)=>{
  const {code,action}=req.body||{};
  if(!code||!['entry','exit'].includes(action)) fail('Code and action are required');
  const message=await tx(async c=>{
    const [b]=await q('SELECT *,TIMESTAMPDIFF(SECOND,start_time,NOW()) secs FROM bookings WHERE qr_token=? FOR UPDATE',[String(code).trim()],c);
    if(!b) fail('Invalid QR code',404);
    if(action==='entry'){
      if(b.status!=='RESERVED') fail('Entry rejected: booking is '+b.status,409);
      await q("UPDATE bookings SET status='ACTIVE',start_time=NOW() WHERE booking_id=?",[b.booking_id],c);
      await q("UPDATE slots SET status='OCCUPIED' WHERE slot_id=?",[b.slot_id],c);
      return 'Entry recorded';
    }
    if(b.status!=='ACTIVE') fail('Exit rejected: booking is '+b.status,409);
    const fee=Math.max(1,Math.ceil(b.secs/3600))*Number(RATE_PER_HOUR);
    await q("UPDATE bookings SET status='COMPLETED',end_time=NOW() WHERE booking_id=?",[b.booking_id],c);
    await q("UPDATE slots SET status='AVAILABLE' WHERE slot_id=?",[b.slot_id],c);
    await q('INSERT INTO payments(booking_id,amount) VALUES(?,?)',[b.booking_id,fee],c);
    return `Exit recorded. Fee: ₹${fee}`;
  });
  res.json({message});
});
router.post('/pay/:id',auth('staff','admin'),async(req,res)=>{
  await q("UPDATE payments SET payment_status='PAID',paid_at=NOW() WHERE booking_id=? AND payment_status='PENDING'",[req.params.id]);
  res.json({ok:true});
});
module.exports=router;
