# مصاريفي الشخصي — Local PWA

تطبيق مستقل مستوحى من لقطات واجهة المستخدم المرفقة. لا يتطلب تسجيل دخول أو مفاتيح API أو قاعدة بيانات سحابية أو حزم npm.

## التشغيل والنشر

- لفحص من الكمبيوتر: افتح مجلد المشروع ثم نفّذ `python -m http.server 8080` وافتح `http://localhost:8080` في المتصفح.
- انشر محتويات المجلد على استضافة ثابتة HTTPS (مثل Vercel). في Vercel اختر Framework: Other، واترك Build Command وOutput Directory على الوضع الافتراضي. يجب نشر `index.html` وبقية الملفات في جذر الموقع. لا تغير النطاق بعد البدء باستخدام التطبيق، إذ أن بيانات المتصفح مرتبطة بنطاق الموقع.
- في iPhone: افتح عنوان HTTPS في Safari، ثم المشاركة > إضافة إلى الشاشة الرئيسية. افتح التطبيق من الأيقونة. قد يكون مخزن Safari منفصلاً عن مخزن التطبيق المثبت، لذلك ابدأ إدخال بياناتك من النسخة المثبتة.
- لا تستخدم `file://` لتشغيل نسخة PWA؛ التثبيت وService Worker يتطلبان HTTPS أو localhost.

## الخصوصية والحفظ

- IndexedDB للحفظ الأساسي: معاملة واحدة لكل تغيير؛ حفظ النسخة السابقة؛ فحص تعارض التعديلات بين النوافذ. نسخة مرآة في LocalStorage عندما يكون متاحاً. طلب `navigator.storage.persist()` من المتصفح.
- النسخ الاحتياطي والاستعادة بصيغة JSON من الإعدادات؛ احفظها في «الملفات» بشكل دوري. لا تُرفع البيانات إلى الخادم. قد تحذف Apple أو المتصفح البيانات عند حذف بيانات الموقع، إعادة ضبط الجهاز، أو ظروف التخزين الأخرى. لا توجد ضمانة مطلقة لعدم فقد البيانات.
- ملفات واجهة التطبيق مخزنة عبر Service Worker بعد أول تحميل ناجح؛ العمليات المحلية لا تحتاج اتصالاً. المصروفات المتكررة تُسجل عند فتح التطبيق وتُحسب مرة واحدة في كل شهر.
- التعرف الصوتي يستخدم SpeechRecognition / webkitSpeechRecognition إن توفر، باللغة ar-IQ. قد يرسل نظام التشغيل أو المتصفح الصوت إلى خدمة التعرف، وقد يحتاج الإنترنت. بديله إملاء لوحة المفاتيح. المحاسب المحلي يستخدم قواعد تحليل لغة طبيعية عراقية وحسابات مباشرة، وليس نموذج LLM توليدياً. لا توجد اشتراكات أو حدود استخدام مفروضة من التطبيق.
- يفضل مراجعة العمليات التلقائية من سجل المصاريف؛ يمكن تعديلها أو حذفها. الجمل التي لا تتضح مبالغها لا تُسجل تلقائياً. لا يشمل التحليل كل اللهجات أو الصيغ المحتملة.

## الاختبارات

`node test.cjs` — اختبارات المحرك المحلي (19 حالة ناجحة)؛ تشمل أرقاماً عربية وإنجليزية وفارسية، تصنيفاً متعدد العمليات، الرصيد، الادخار، حدود الميزانية، صلاحية النسخ الاحتياطية، وتكرار نهاية الشهر دون ازدواج. تم فحص صياغة ملفات JavaScript. لم يمكن إتمام اختبار واجهة Chromium بسبب سياسة بيئة الاختبار التي تمنع فتح localhost، ولم يُختبر ميكروفون iPhone أو تثبيت PWA فعلياً. النشر عبر Vercel رفضه الخادم بسبب عدم صلاحية إنشاء مشروع (HTTP 403).

## Gemini integration
Deploy on Vercel as an Other/static project with Node serverless functions. Set GEMINI_API_KEY in project environment variables (never commit it). Optional GEMINI_MODEL defaults to gemini-3.8-flash. Requests send only the current audio/text, local date, and category names/IDs to Google; expense history remains local. This endpoint should be protected by deployment access controls or authentication and quotas before public use; no persistent rate limiter is included. Test actual microphone on HTTPS/iOS.

## V3
- تسجيل Gemini يعرض النص والعمليات للمراجعة قبل الحفظ. فحص الاتصال من الإعدادات.
- الدينار العراقي فقط، تاريخ الإدخال والعرض DD/MM/YYYY، التكرار الشهري يبدأ في تاريخ الاستحقاق ويعوض المواعيد عند فتح التطبيق.
- نسخ تلقائية في IndexedDB وlocalStorage وOPFS (سبعة ملفات يومية دورية). لا تعتبر النسخ الداخلية حماية من مسح بيانات الموقع. لا يُرفع أي سجل إلى GitHub العام.
- المحاسب يرسل ملخص الحساب فقط عند السؤال، وليس عند تسجيل المصروف.

### Optional automatic encrypted external backup
Create a separate **private** GitHub repo and initialize its default branch. Set Vercel env BACKUP_GITHUB_REPO (owner/repo), BACKUP_GITHUB_TOKEN (fine-grained token, contents read/write for that private repository only), BACKUP_ACCESS_SECRET (random 24+ chars). Redeploy. Enter the same secret once in Settings > automatic external backup. It encrypts on device with AES-GCM/PBKDF2 before upload, and restores using the same secret. Keep secret outside the phone; do not place it in public repository. Local snapshot remains default. Server will reject public repositories.
