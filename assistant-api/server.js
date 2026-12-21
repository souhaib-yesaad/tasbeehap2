const express=require('express');
const cors=require('cors');
const app=express();
const PORT=process.env.PORT||3000;
const MODEL=process.env.GROQ_MODEL||'openai/gpt-oss-120b';
const keys=[process.env.GROQ_API_KEY,process.env.GROQ_API_KEY_2].filter(Boolean);
app.disable('x-powered-by');app.use(express.json({limit:'32kb'}));
const allowed=(process.env.APP_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
app.use(cors({origin(origin,cb){if(!origin||allowed.includes(origin))return cb(null,true);return cb(new Error('Origin not allowed'));},methods:['GET','POST','OPTIONS'],allowedHeaders:['Content-Type']}));
const windows=new Map();function limit(req,res,next){const ip=req.headers['x-forwarded-for']?.split(',')[0]||req.socket.remoteAddress||'unknown';const now=Date.now(),a=(windows.get(ip)||[]).filter(t=>now-t<60000);if(a.length>=12)return res.status(429).json({error:'تم تجاوز عدد الطلبات مؤقتاً. حاول بعد دقيقة.'});a.push(now);windows.set(ip,a);next();}
app.get('/health',(req,res)=>res.json({status:'ok',configured:keys.length>0,model:MODEL,keysConfigured:keys.length}));
app.post('/api/assistant',limit,async(req,res)=>{const message=String(req.body?.message||'').trim();if(!message)return res.status(400).json({error:'اكتب سؤالك أولاً.'});if(message.length>6000)return res.status(413).json({error:'الرسالة طويلة جداً.'});if(!keys.length)return res.status(503).json({error:'لم يتم إعداد مفاتيح الاتصال بالخادم.'});
const system='أنت المساعد الإسلامي داخل تطبيق المسبحة الإلكترونية، واسمك المساعد الإسلامي – يسعد صهيب. أجب بالعربية الواضحة والرفق. ساعد في الأدعية والأذكار وشرح المعاني والمعلومات الإسلامية. لا تختلق آيات أو أحاديث أو تخريجات أو فتاوى، ولا تنسب نصاً لمصدر دون يقين. ميّز بين القرآن والحديث الصحيح والأقوال العامة، وصرّح بعدم العلم عند عدم التحقق. المسائل الشرعية الدقيقة والخلافية تستلزم الرجوع إلى عالم موثوق. لا تدّع أنك عالم أو جهة إفتاء.';
let lastError;for(let i=0;i<keys.length;i++){try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),35000);let response;try{response=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+keys[i],'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,messages:[{role:'system',content:system},{role:'user',content:message}],temperature:0.4,max_tokens:1200}),signal:controller.signal});}finally{clearTimeout(timer);}if(!response.ok){const body=await response.text();lastError='Groq '+response.status+': '+body.slice(0,500);if([401,403,429,500,502,503,504].includes(response.status)&&i<keys.length-1)continue;throw new Error(lastError);}const data=await response.json(),reply=data.choices?.[0]?.message?.content;if(!reply)throw new Error('Empty model response');return res.json({reply,model:MODEL,provider:'Groq'});}catch(e){lastError=e.message;if(i===0&&keys.length>1)continue;}}
console.error('Assistant request failed:',lastError);return res.status(502).json({error:'تعذر الحصول على إجابة من المساعد حالياً. حاول لاحقاً.'});});
app.use((err,req,res,next)=>{if(err.message==='Origin not allowed')return res.status(403).json({error:'مصدر الطلب غير مسموح'});console.error('Server error:',err.message);res.status(500).json({error:'حدث خطأ داخلي.'});});
app.listen(PORT,'0.0.0.0',()=>console.log('Islamic assistant API listening on '+PORT));
