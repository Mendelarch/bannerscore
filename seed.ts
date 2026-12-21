import { createClient } from '@supabase/supabase-js';
import { randomInt, createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const names = [
'Abdul Azeez Mariam','Adetunji Sururoh','Amuda Sukrat','AbdulAzeez Ibrahim','Afolabi Lateefat','Agbolade Islamiyat','Abdullateef Awwal Akorede','Atanda Abdulsalam','Abiola Abdulsomod','Olaleye Jamiu','Oyewole Rohimot','Sonibare Aishat','Adegoke Fawaz','Abidoye Sofiyat','Ibuoye Sodiq','Iyiola Khadijat','Badmus Fatima','Abdulhameed Nimotallahi','Ayodele Qudus','Oyewole Anuoluwapo','Salaudeen Abdulsomod','Salaudeen Abdullahi','Raji Azeez','Babalola AbdulMalik','Salahudeen Abdullah'
];
const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
const db=createClient(url,key,{auth:{persistSession:false}});
const rows=[]; const csv=['Student,Access code'];
for(const name of names){ const code=String(randomInt(1000,10000)); rows.push({name,access_code_hash:createHash('sha256').update(code).digest('hex')}); csv.push(`"${name}","${code}"`); }
for(const row of rows){ const {error}=await db.from('students').upsert(row,{onConflict:'name'}); if(error) throw error; }
writeFileSync('student-access-codes.csv',csv.join('\n'));
console.log(`Seeded/updated ${names.length} students. Print student-access-codes.csv and distribute each code privately.`);
