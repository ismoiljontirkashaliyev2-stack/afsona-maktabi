# Afsona Maktabi — sayt va maxfiy admin panel

Afsona Maktabi sayti yagona Premium Neon Space vizual tizimida ishlaydi: to‘q ko‘k fon, mayin yulduzlar, moviy/binafsha neon aksentlar, bir xil tipografika va shaffof kartalar. Bosh sahifadagi original kosmik kompozitsiya saqlangan. Hero qismidan pastga tushganda real, mobilga mos navigatsiya paydo bo‘ladi.

## Mahalliy ishga tushirish

Talab: Node.js 20 yoki undan yangi versiya.

Windows:
1. ZIP arxivni alohida papkaga to‘liq chiqaring.
2. Saytni ochish uchun `START-PREVIEW.bat` faylini ishga tushiring.
3. Admin panelni to‘g‘ridan-to‘g‘ri ochish uchun `START-ADMIN.bat` faylini ishga tushiring.
4. Sayt: `http://127.0.0.1:4173/`
5. Admin: `http://127.0.0.1:4173/admin`.
6. Server oynasini yopmang; to‘xtatish uchun o‘sha oynada `Ctrl+C` bosing.

Terminal orqali (Node.js 20+ talab qilinadi; qo‘shimcha npm paketlari kerak emas):

```bash
node server.mjs
```

Mahalliy ishga tushganda server oynasida faqat shu seans uchun yaratilgan admin paroli ko‘rsatiladi. Serverni qayta ishga tushirsangiz, yangi parol yaratiladi. Production muhitida esa faqat hosting sozlamalaridagi `ADMIN_PASSWORD` ishlatiladi.

## Dizayn yangilanishi

- Barcha sahifalar yagona to‘q ko‘k, moviy va binafsha Premium Space tizimida.
- Ta’lim yo‘nalishlari piktogramma o‘rniga mavzuga mos namunaviy fotosuratlar bilan berilgan.
- Ovqatlanish, yotoqxona, sport, robototexnika, shaxmat, ijodiy to‘garaklar va sertifikatga tayyorgarlik bo‘limlarida foto-kartalar ishlatilgan.
- Aloqa ikonkalari va maktab haqidagi afzallik belgilarida bir xil SVG chiziqli uslub qo‘llangan.
- Eski alohida preview sahifasi yangilangan saytga yo‘naltiriladi; ommaviy footerda admin havolasi yo‘q.

## Admin imkoniyatlari

- Sayt sarlavhalari, tavsiflari, iqtibos va bo‘lim matnlarini tahrirlash.
- Bosh sahifa va bo‘lim rasmlarini PNG/JPG/WEBP formatida almashtirish.
- Maktab hayoti foto-galereyasidagi 6 ta suratni alohida yuklash va almashtirish.
- Ta’lim yo‘nalishlari va narx yozuvlarini tahrirlash.
- Telegram va Instagram havolalarini yangilash.
- Telefon raqamini kiritish (telefon maydoni bo‘sh bo‘lsa, saytda ko‘rsatilmaydi).
- Kontent `data/site-content.json` faylida, yuklangan rasmlar `uploads/` papkasida saqlanadi.

Admin sahifasi ommaviy menyu va footerda ko‘rsatilmaydi. `admin.html` to‘g‘ridan-to‘g‘ri URL orqali berilmaydi; boshqaruv sahifasi `/admin` manzilida va server sessiyasi bilan himoyalangan.

## Internetga chiqarish — Render

Loyihada `render.yaml` tayyor. Render orqali:
1. ZIP tarkibini GitHub repozitoriyga yuklang.
2. Render hisobida **New + → Blueprint** tanlang va repozitoriyni ulang.
3. `ADMIN_PASSWORD` uchun kamida 16 belgili, noyob va kuchli parol kiriting. Avval ishlatilgan yoki chatda oshkor bo‘lgan parolni qayta ishlatmang.
4. Deploy tugagach `https://<service>.onrender.com` manzilida saytni tekshiring.
5. Render panelida **Custom Domains** orqali o‘z domeningizni ulang va DNS yozuvlarini Render ko‘rsatmasiga muvofiq sozlang.

Render konfiguratsiyasi Free web service ishlatadi. Bepul tarifda doimiy disk mavjud emas: CMS orqali tahrirlangan kontent va yuklangan rasmlar server qayta ishga tushishi yoki deploy bo‘lishida yo‘qolishi mumkin. Boshlang‘ich kontent repodagi `data/site-content.json` dan tiklanadi. Muhim o‘zgarishlarni alohida backup qiling.

Production server standart parol bilan ishga tushmaydi. `ADMIN_PASSWORD` environment variable majburiy va kamida 16 belgidan iborat bo‘lishi kerak. HTTPS hosting/proxy tomonidan ta’minlanadi.

## Internetga chiqarishdan oldingi tekshiruv

- Maktabning haqiqiy telefon raqamini admin paneldan kiriting.
- Telegram va Instagram havolalarini rasmiy akkauntlarga mosligini tasdiqlang.
- Oylik narxlar va sinf oralig‘ini maktab bilan yana bir bor tasdiqlang.
- Ustozlar bo‘limiga faqat maktab ruxsat bergan haqiqiy surat, ism va mutaxassisliklarni qo‘shing. Hozir individual ustozlar haqida tasdiqlanmagan ism/biografiya uydirilmagan.
- Maktab binosi va ayrim tasvirlar konsept/illyustrativ ekanini tekshiring; rasmiy foto bilan almashtirish mumkin.
- Domen, DNS, HTTPS va Render health check (`/api/health`) ishlashini tekshiring.

## Muhim cheklov

Sayt hostingga hali joylashtirilmagan. Domen va hosting hisobiga kirishsiz uni ommaviy internetga chiqarib bo‘lmaydi. Ushbu paket deploy qilish uchun tayyorlangan, ammo domenni ulash va yakuniy real muhit sinovi hosting hisobida bajariladi.

## Foto va vizual kontent

Sport va to‘garak bloklarida haqiqiy faoliyat fotosuratlari ishlatilgan. Hozirgi stock rasmlar “namunaviy foto” sifatida belgilangan; maktabning o‘z fotosuratlari kelgach, admin panel → Rasmlar orqali almashtiring. Manbalar va mualliflar `PHOTO-CREDITS.md` faylida keltirilgan.
