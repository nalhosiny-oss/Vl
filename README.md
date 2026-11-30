# المعامل الافتراضية

موقع vl.najmalhosiny.com — ملفات الموقع في مجلد public، وينشره Cloudflare تلقائياً عند كل تحديث.

آخر تحديث: 2026-11-30

عدّاد الزوار: src/worker.js (Durable Object واحد، لا يحتاج إعداداً في Cloudflare). الأرقام: /api/stats

## الاختبار الآلي

عند كل تحديث يفتح GitHub كل صفحات المعامل (public/assets/*/sim) ويضغط كل تبويب، ويفشل إن ظهر خطأ برمجي أو ملف مفقود. النتيجة في تبويب Actions بالمستودع.
تشغيله محليًا: `python -m http.server 8765 --directory public &` ثم `python tests/smoke.py` (أو `python tests/smoke.py laser` لمقرر واحد).

## تحديث أرقام الواجهة

أرقام الصفحة الرئيسية (المقررات، المعامل، التجارب العملية) تُحسب تلقائيًا من بيانات الصفحة. عدد تجارب المحاكاة يُحدَّث بعد إضافة معامل جديدة بالأمر:

```
python tools/update_counts.py
```
