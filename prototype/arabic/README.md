# Arabic: the words and how they sound

[words.json](words.json) has every English line of the product with its Arabic. Use the words as they are. Pictures: [ARABIC.md](../ARABIC.md). To see it live, choose العربية in the account menu or the settings of the prototype.

- Switch: the language of the person. It changes at once, with Undo, also before sign-in.
- Letters: Alexandria. Numbers: 0 to 9.
- The page reads from the right. Arrows, Back, Send, sliders and lists turn around. Pictures of people, the office, the clock, Play, code, links and file names do not.
- A new line that is not in the list: write it by the rules below, put it in your pull request. The design agent adds it here.

So we do NOT translate. Read the English to learn what the person needs to know or do at that spot, look away, then write what
an Arab product writer at a good Cairo or Dubai company would put there. If the back-translation gives you the same English
word order, it is probably wrong. Shorter is better. Nothing that sounds like an advert, a school book or a machine.

## Two voices
1. **The product speaks** (menus, buttons, titles, states, notices, errors, settings, emails, reports, card text, what an agent is doing):
   simple modern standard Arabic, the kind in a good bank or taxi app. Never dialect here.
2. **People speak** (chat messages, comments, notes a person typed, what Karim says to Dina, and what Dina and the agents answer INSIDE a chat or a call):
   natural office Egyptian, clean and professional, as colleagues type on Slack in Cairo. Facts first, no cheering, no emoji added.
   Dina answers the way the person talks to her. English work words Egyptians really use stay: اللينك، الديزاين، الديدلاين، الفيدباك، الميتنج (only in people's messages).

## Rules
- Buttons and menu items: a noun of action, no gender: حفظ، إضافة مهمة، إرسال، متابعة، إلغاء. Not احفظ، not قم بالحفظ.
- Never: قم بـ، تم + مصدر when one verb does it (حُفظ better than تم الحفظ is not needed: use "حُفظت التغييرات" or "تم الحفظ" only as a short toast), يرجى، من فضلك, لقد, سوف, "بنجاح", "الخاص بك / الخاصة بك", "يمكنك أن", "هل ترغب في", "دعنا", "عذرًا", "!".
- Do not write to a man only. Use a noun, a passive, or "لك/عليك/بانتظارك" (same letters for both). Avoid أنت مدعو, تريد. If a named person acts, use their gender: Karim, Yousef, Omar, Rio, Atlas, Daniel, Adam m. Lina, Sara, Maya, Nour, Mona, Salma, Dina, Nova, Sage, Forge, Penn f.
- One idea per line. Put the news first: "تأخر المشروع 11 يومًا", not "المشروع متأخر بمقدار 11 يومًا".
- No possessive piles. "تغيير صورة الفريق", not "تغيير الصورة الخاصة بفريقك".
- Joining short facts: " · " stays as in the English. Comma is ، question is ؟
- Digits 0-9 as in English. Times "2:00 م". Money "$179" stays. Percent "25%".
- Short time: 3h → 3 س, 20m → 20 د when it sits in a table or a small label; in a sentence write ساعات، دقيقة.
- Stay in Latin: The Five, The Five HR, Workplace, Google, Slack, GitHub, Figma, file names, emails, links, codes, PDF, AI only inside names. "AI" in text → الذكاء الاصطناعي or nothing.
- Names in Arabic letters: كريم فوزي، يوسف عادل، لينا يوسف، سارة نبيل، عمر حسن، مايا أحمد، نور سامي، منى صالح، سلمى عزيز، آدم ناصر، دانيال؛ دينا، نوفا، سيج، أطلس، فورج، ريو، بِن. Company and project names that are proper names: write them naturally (Product Website → موقع المنتج, Dubai office opening → افتتاح مكتب دبي).

## Words we always use
Home الرئيسية · Office المكتب · Chat المحادثات · Work العمل · Projects المشاريع · Tasks المهام · Calendar التقويم · Meetings الاجتماعات · Reports التقارير · Time الوقت · Teams الفرق · People الأشخاص · Settings الإعدادات · Inbox الوارد · Notifications الإشعارات · Search بحث · Files الملفات · Library المكتبة
Agents → المساعدون (one: مساعد / مساعدة). Never وكيل، وكلاء. "agent" beside a name: مساعدة التسويق، مساعد الأبحاث. Dina's team → فريق دينا.
Task/job مهمة · Subtask مهمة فرعية · Project مشروع · Milestone مرحلة · Due التسليم (due Friday → التسليم الجمعة) · Overdue/late متأخرة · To do لم تبدأ · In progress قيد التنفيذ · In review قيد المراجعة · Done اكتملت (task) / تم (button) · Blocked, stuck متوقفة · Paused موقوفة مؤقتًا · Scheduled مجدولة · Priority الأولوية: عاجلة، عالية، عادية، منخفضة · Assign إسناد · Assignee المسؤول · Checklist قائمة تحقق → خطوات
Needs you بانتظارك · Waiting for Karim بانتظار كريم · Approve موافقة · Approved تمت الموافقة · Send back إعادة للتعديل · Ready to check جاهزة للمراجعة · Give a task تكليف بمهمة · Hand over تسليم · Give back إرجاع
Room غرفة · Meeting room غرفة الاجتماعات · Desk مكتب (your desk مكتبك) · Focus room غرفة التركيز · Lounge الاستراحة · Reception/lobby الاستقبال · Floor الطابق · Knock استئذان (Lina is knocking → لينا تستأذن بالدخول) · Wave تحية · Walk over ذهاب إليه/إليها → for a meeting: دخول الاجتماع · Go to your desk العودة إلى مكتبك · Call مكالمة · Join انضمام · Leave a call مغادرة · Share screen مشاركة الشاشة · Mute كتم الصوت · Camera الكاميرا · Recording تسجيل · Notes from the meeting ملخص الاجتماع
Available متاح/متاحة · Free (an agent or person) متاح/متاحة · Busy مشغول/مشغولة · In a meeting في اجتماع · In a call في مكالمة · Away غير موجود/ة · Offline غير متصل · Do not disturb عدم الإزعاج · Quiet hours ساعات الهدوء · On leave في إجازة · Remote عن بُعد · At the office من المكتب · Status الحالة
Channel قناة · Thread الردود · Reply رد · Mention إشارة · Pin تثبيت · Reaction تفاعل · Draft مسودة · Unread غير مقروء · Voice note رسالة صوتية · Direct message رسالة خاصة
Owner مالك الشركة · Admin مشرف · Manager مدير · Team lead قائد الفريق · Member عضو · Guest ضيف · Role الدور · Access, permissions الصلاحيات · Invite دعوة · Teammates الزملاء
Plan الباقة · Upgrade ترقية الباقة · Billing الاشتراك والفواتير · Invoice فاتورة · Credits الرصيد (188 credits → 188 نقطة) · Seat, place مقعد · Free (price) مجانًا · Monthly شهريًا · Yearly سنويًا · per person للشخص · Trial فترة تجربة
Check in تسجيل الحضور · Check out تسجيل الانصراف · Time off الإجازات · Leave request طلب إجازة · Payslip قسيمة الراتب · Payroll الرواتب · HR الموارد البشرية · Timesheet سجل الساعات · Timer المؤقت · Break استراحة
Skills المهارات · Toolbox الأدوات · Connected apps التطبيقات المتصلة · Memory الذاكرة · Rules القواعد · Schedule الجدول · Every Monday كل اثنين · Reminder تذكير · Goal الهدف · Overview نظرة عامة · Activity النشاط · Details التفاصيل · Template قالب
Save حفظ · Cancel إلغاء · Close إغلاق · Back رجوع · Next التالي · Continue متابعة · Skip تخطٍ · Not now لاحقًا · Got it حسنًا · Undo تراجع · Edit تعديل · Delete حذف · Remove إزالة · Rename إعادة التسمية · Copy link نسخ الرابط · Share مشاركة · Try again إعادة المحاولة · Learn more التفاصيل · See all عرض الكل · Show more المزيد · Add إضافة · New جديد · Create إنشاء · Choose اختيار · Change تغيير · Send إرسال · Download تنزيل · Upload رفع · Turn on تشغيل · Turn off إيقاف · On مفعّل · Off متوقف · Yes نعم · No لا · Sign in تسجيل الدخول · Sign out تسجيل الخروج · Sign up إنشاء حساب
Day نهاري / Night ليلي (the look)

## Literal → ours
| English | Literal (no) | Ours |
|---|---|---|
| What needs you today | ما يحتاجك اليوم | المطلوب منك اليوم |
| Nothing needs you | لا شيء يحتاجك | لا شيء بانتظارك |
| Pick up where you left off | التقط من حيث توقفت | متابعة ما بدأته |
| You're all caught up | أنت على اطلاع كامل | لا جديد الآن |
| Good morning, Karim | - | صباح الخير يا كريم |
| 3 things need you | 3 أشياء تحتاجك | 3 أمور بانتظارك |
| The team is free | الفريق فاضي | الفريق متاح |
| Walk over to Lina | امشِ إلى لينا | الذهاب إلى لينا |
| Who is around | من حولك | الموجودون الآن |
| Your day at a glance | يومك في لمحة | يومك |
| Something went wrong | حدث خطأ ما | تعذّر التحميل. (say what failed) |
| Are you sure you want to delete this task? | هل أنت متأكد أنك تريد... | حذف المهمة؟ |
| This can't be undone | لا يمكن التراجع عن هذا | الحذف نهائي |
| Get started | ابدأ البدء | البدء |
| Heads up | رؤوس للأعلى | تنبيه |
| 11 days behind | 11 يومًا في الخلف | متأخر 11 يومًا |
| Hours given back | ساعات أعيدت | ساعات وفّرها الفريق |
| In your court | في ملعبك | القرار لك |

People's messages:
| English | Literal (no) | Ours |
|---|---|---|
| Can you take a look when you have a minute? | هل يمكنك إلقاء نظرة عندما... | لو عندك دقيقة بص عليها |
| Sounds good, let's ship it | يبدو جيدًا، لنشحنه | تمام، ننزلها |
| I'm on it | أنا عليه | شغال عليها / شغالة عليها |
| Running 5 minutes late | - | هتأخر 5 دقايق |

## File format
One line per text: `English|Arabic`. `{n}` is a number, `{t}` any words (a name, a title) that get their own Arabic. `{n1} {n2} {t1} {t2}` in the Arabic change the order.
Counts: `one~two~3 to 10~11 to 99~100`, e.g. `{n} tasks|مهمة واحدة~مهمتان~{n} مهام~{n} مهمة~{n} مهمة`.
