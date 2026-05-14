# Equations-
معادلات
```html
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>اختبار المعادلات التفاضلية الشامل</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
        
        body {
            font-family: 'Tajawal', sans-serif;
            background-color: #050505;
            color: #d4af37;
            padding: 20px;
        }

        .gold-gradient {
            background: linear-gradient(135deg, #d4af37 0%, #f2d06b 50%, #b8860b 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .card {
            background-color: #111111;
            border: 1px solid #222;
            border-radius: 15px;
            margin-bottom: 20px;
            padding: 20px;
        }

        .option-btn {
            display: block; width: 100%; text-align: right;
            padding: 15px; margin: 10px 0;
            border: 1px solid #333; border-radius: 10px;
            background: #1a1a1a; 
            color: #e5e5e5;
            transition: 0.3s;
        }

        .correct { 
            background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%) !important; 
            color: #000 !important; 
            font-weight: bold;
            border: none !important;
        }

        .wrong { 
            background: #7f1d1d !important; 
            color: #fff !important; 
        }

        .ai-box {
            background-color: #0c0c0c;
            border-right: 3px solid #d4af37;
            padding: 15px;
            margin-top: 10px;
            display: none;
            color: #ccc;
            font-size: 0.9rem;
        }

        .key-input {
            background: #000;
            border: 1px solid #d4af37;
            color: #d4af37;
            padding: 10px;
            border-radius: 8px;
            width: 100%;
            max-width: 400px;
            text-align: center;
        }

        .action-btn {
            background: linear-gradient(135deg, #d4af37 0%, #b8860b 100%);
            color: #000;
            font-weight: bold;
            padding: 12px 25px;
            border-radius: 10px;
            margin: 5px;
        }
    </style>
</head>
<body>

    <div class="max-w-4xl mx-auto">
        <!-- Setup -->
        <div class="text-center mb-10">
            <h1 class="text-4xl font-bold gold-gradient mb-6">اختبار المعادلات التفاضلية الذكي</h1>
            <input type="password" id="api-key" placeholder="أدخل API Key لتفعيل الذكاء الاصطناعي" class="key-input mb-4">
            <div class="flex justify-center flex-wrap">
                <button onclick="runSummary()" class="action-btn">تلخيص المادة ✨</button>
                <button onclick="askExpert()" class="action-btn">اسأل خبير الرياضيات ✨</button>
            </div>
        </div>

        <div id="global-ai-result" class="hidden card border-gold">
            <h3 class="text-gold font-bold mb-2">رد المساعد الذكي:</h3>
            <div id="ai-text" class="whitespace-pre-wrap"></div>
        </div>

        <!-- Questions -->
        <h2 class="text-2xl font-bold mb-6 border-r-4 border-gold pr-3">أولاً: أسئلة الصح والخطأ</h2>
        <div id="tf-container"></div>

        <h2 class="text-2xl font-bold mt-12 mb-6 border-r-4 border-gold pr-3">ثانياً: الاختيار من متعدد</h2>
        <div id="mcq-container"></div>
    </div>

    <script>
        const tfData = [
            { q: "المراحل السابقة ركزت على إيجاد الحلول الصريحة فقط.", a: true },
            { q: "النموذج الرياضي يصف الواقع بكل تفاصيله الدقيقة.", a: false },
            { q: "شرط لبشر ضروري لضمان وحدانية الحل.", a: true },
            { q: "إذا كانت المشتقة الجزئية بالنسبة لـ y مقيدة، يتحقق شرط لبشر.", a: true },
            { q: "ثابت لبشر L يمكن أن يكون سالباً.", a: false },
            { q: "المعادلات التفاضلية تظهر في نمذجة النمو السكاني.", a: true },
            { q: "النظرية الرياضية توفر ضماناً قبل الحساب العددي.", a: true },
            { q: "الاستمرارية وحدها تضمن وحدانية الحل.", a: false },
            { q: "تستخدم المعادلات التفاضلية في الاقتصاد لوصف التغيرات الزمنية.", a: true },
            { q: "إذا كانت الدالة تحقق شرط لبشر فهي مستمرة بالضرورة.", a: true },
            { q: "يتم التحقق من شرط لبشر بالنسبة للمتغير x فقط.", a: false },
            { q: "الدالة f(x,y)=x+y تحقق شرط لبشر عند L=1.", a: true },
            { q: "النماذج الفيزيائية مثل اهتزاز الجسم هي تطبيقات للمعادلات.", a: true },
            { q: "لا يمكن أبداً إيجاد حل صريح للمعادلات الواقعية.", a: false },
            { q: "شرط لبشر يدرس على مجموعة D في المستوى xy.", a: true },
            { q: "عندما يتغير الشرط الابتدائي يتغير سلوك الحل.", a: true },
            { q: "دراسة الوجود تعني التأكد من وجود دالة تحقق المعادلة.", a: true },
            { q: "ثابت لبشر يجب أن يكون ثابتاً موجباً.", a: true },
            { q: "مبرهنة بيكار تعتمد كلياً على شرط لبشر.", a: true },
            { q: "الهدف من النموذج هو فهم السلوك أو التنبؤ.", a: true }
        ];

        const mcqData = [
            { q: "ما هو الهدف من النموذج الرياضي؟", o: ["التنبؤ بالسلوك", "تعقيد المسألة", "الوصف التام", "لا شيء"], a: 0 },
            { q: "ثابت لبشر يرمز له بـ:", o: ["L", "K", "C", "M"], a: 0 },
            { q: "أي مما يلي تطبيق في الأحياء؟", o: ["النمو السكاني", "حركة الكواكب", "الأسعار", "الاهتزاز"], a: 0 },
            { q: "إذا كانت المشتقة مقيدة بـ M، فإن L هو:", o: ["M", "0", "1", "M^2"], a: 0 },
            { q: "وجود حل 'وحيد' يعني:", o: ["حل واحد فقط", "حلين", "صفر حلول", "مالانهاية"], a: 0 },
            { q: "أي علم يدرس التغيرات الزمنية للأسعار؟", o: ["الاقتصاد", "الفيزياء", "الكيمياء", "الفلك"], a: 0 },
            { q: "المستوى الأعمق يهتم بـ:", o: ["الوجود والوحدانية", "الحل الصريح فقط", "الحفظ", "الرسم"], a: 0 },
            { q: "الدالة f(x,y)=y تحقق لبشر بـ L يساوي:", o: ["1", "0", "x", "y"], a: 0 },
            { q: "أي دالة لا تحقق لبشر عند y=0؟", o: ["sqrt(y)", "y", "y^2", "sin(y)"], a: 0 },
            { q: "المنطقة D تكون في:", o: ["المستوى xy", "محور x", "الفراغ", "محور y"], a: 0 },
            { q: "مبرهنة الوجود والوحدانية هي مبرهنة:", o: ["بيكار", "نيوتن", "فيثاغورس", "أقليدس"], a: 0 },
            { q: "الاستمرارية شرط _____ للوجود:", o: ["ضروري", "كافٍ", "غير مطلوب", "مستحيل"], a: 0 },
            { q: "النماذج الفيزيائية تهتم بـ:", o: ["الحركة والاهتزاز", "اللغات", "التاريخ", "الرسم"], a: 0 },
            { q: "ثابت لبشر يجب أن يكون:", o: ["موجباً", "سالبباً", "تخيلياً", "صفراً"], a: 0 },
            { q: "التحليل النوعي يدرس:", o: ["سلوك الحل", "اللون", "الاسم", "التاريخ"], a: 0 },
            { q: "النموذج الرياضي هو _____ للظاهرة:", o: ["تمثيل", "نسخة طبق الأصل", "رسم عشوائي", "رقم"], a: 0 },
            { q: "المعادلة التفاضلية تصف:", o: ["معدل التغير", "الوزن", "اللون", "الطول"], a: 0 },
            { q: "إذا كانت المشتقة الجزئية مستمرة فهي تحقق لبشر:", o: ["صح", "خطأ", "أحياناً", "لا علاقة"], a: 0 },
            { q: "ثابت لبشر يمنع الدالة من التغير بـ:", o: ["شكل غير مقيد", "شكل خطي", "ثبات", "تدرج"], a: 0 },
            { q: "في الاقتصاد، ندرس التغيرات بالنسبة لـ:", o: ["الزمن", "المكان", "اللغة", "المناخ"], a: 0 }
        ];

        async function talkToAI(prompt) {
            const key = document.getElementById('api-key').value;
            if(!key) return "يرجى إدخال API Key أولاً.";
            const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${key}`;
            try {
                const res = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
                });
                const data = await res.json();
                return data.candidates[0].content.parts[0].text;
            } catch (e) { return "خطأ في الاتصال. تأكد من المفتاح."; }
        }

        async function explain(q, id) {
            const box = document.getElementById(id);
            box.style.display = "block";
            box.innerText = "جاري التحليل...";
            box.innerText = await talkToAI("اشرح لي باختصار وبالعربية لماذا هذه هي الإجابة لهذا السؤال: " + q);
        }

        async function runSummary() {
            const res = document.getElementById('global-ai-result');
            const txt = document.getElementById('ai-text');
            res.classList.remove('hidden');
            txt.innerText = "جاري التلخيص...";
            txt.innerText = await talkToAI("لخص أهم مفاهيم شرط لبشر والوجود والوحدانية في الرياضيات.");
        }

        async function askExpert() {
            const q = window.prompt("ما هو سؤالك؟");
            if(!q) return;
            const res = document.getElementById('global-ai-result');
            const txt = document.getElementById('ai-text');
            res.classList.remove('hidden');
            txt.innerText = "جاري التفكير...";
            txt.innerText = await talkToAI(q);
        }

        // Render Questions
        window.onload = () => {
            const tfC = document.getElementById('tf-container');
            tfData.forEach((d, i) => {
                const boxId = `tf-ai-${i}`;
                const div = document.createElement('div');
                div.className = 'card';
                div.innerHTML = `
                    <div class="flex justify-between items-center flex-wrap gap-4">
                        <p class="font-bold">${i+1}. ${d.q}</p>
                        <div class="flex gap-2">
                            <button onclick="checkTF(this, true, ${d.a})" class="px-6 py-2 border border-gold rounded-lg">صح</button>
                            <button onclick="checkTF(this, false, ${d.a})" class="px-6 py-2 border border-gold rounded-lg">خطأ</button>
                        </div>
                    </div>
                    <button onclick="explain('${d.q}', '${boxId}')" class="text-xs text-gold underline mt-2">شرح ذكي ✨</button>
                    <div id="${boxId}" class="ai-box"></div>
                `;
                tfC.appendChild(div);
            });

            const mcqC = document.getElementById('mcq-container');
            mcqData.forEach((d, i) => {
                const boxId = `mcq-ai-${i}`;
                const div = document.createElement('div');
                div.className = 'card';
                let opts = '';
                d.o.forEach((o, oi) => {
                    opts += `<button onclick="checkMCQ(this, ${oi}, ${d.a})" class="option-btn">${o}</button>`;
                });
                div.innerHTML = `
                    <p class="font-bold mb-4 gold-gradient">${i+21}. ${d.q}</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-2">${opts}</div>
                    <button onclick="explain('${d.q}', '${boxId}')" class="text-xs text-gold underline mt-4">شرح ذكي ✨</button>
                    <div id="${boxId}" class="ai-box"></div>
                `;
                mcqC.appendChild(div);
            });
        };

        function checkTF(btn, val, correct) {
            const btns = btn.parentElement.querySelectorAll('button');
            btns.forEach(b => b.disabled = true);
            if(val === correct) btn.classList.add('correct');
            else {
                btn.classList.add('wrong');
                btns.forEach(b => { if((b.innerText === 'صح' && correct) || (b.innerText === 'خطأ' && !correct)) b.classList.add('correct'); });
            }
        }

        function checkMCQ(btn, idx, correct) {
            const btns = btn.parentElement.querySelectorAll('button');
            btns.forEach(b => b.disabled = true);
            if(idx === correct) btn.classList.add('correct');
            else { btn.classList.add('wrong'); btns[correct].classList.add('correct'); }
        }
    </script>
</body>
</html>

```
