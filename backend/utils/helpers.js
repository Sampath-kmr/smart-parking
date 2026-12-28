const {q}=require('../config/db');
const fail=(msg,status=400)=>{throw Object.assign(new Error(msg),{status})};
const expire=()=>q(`UPDATE bookings b JOIN slots s USING(slot_id) SET b.status='EXPIRED',s.status='AVAILABLE' WHERE b.status='RESERVED' AND b.expires_at<NOW()`);
const LIST=`SELECT b.booking_id,b.status,b.qr_token,b.created_at,b.start_time,b.end_time,v.vehicle_number,v.vehicle_type,s.slot_number,p.amount,p.payment_status FROM bookings b JOIN vehicles v USING(vehicle_id) JOIN slots s USING(slot_id) LEFT JOIN payments p USING(booking_id)`;
module.exports={fail,expire,LIST};
