# Afsona Maktabi — bepul Render deploy

## 1. GitHub repo tayyorlash
1. GitHub’da yangi repo yarating: `afsona-maktabi` (Public yoki Private).
2. ZIP’ni ochib ichidagi loyiha fayllarini repoga yuklang (rootda `render.yaml`, `package.json`, `server.mjs` bo‘lishi kerak).
3. Commit qiling.

## 2. Render deploy
1. Render dashboard → New → Blueprint.
2. GitHub repositoryni ulang va Blueprint deployni boshlang.
3. `ADMIN_PASSWORD` so‘ralganda kamida 16 belgili kuchli parol kiriting (chatga yoki repoga yozmang).
4. Deploy yakunlangach public `.onrender.com` URL’ni oching.
5. `https://SIZNING-SAYTINGIZ.onrender.com/api/health` JSON `{"ok":true}` qaytarishi kerak.
6. Admin sahifasi: `/admin`. Login: `admin`, parol: deploy paytida belgilangan parol.

## Bepul tarifning cheklovi
Render Free Web Service 15 daqiqa trafik bo‘lmasa uxlaydi; keyingi kirishda taxminan bir daqiqada uyg‘onishi mumkin. Bepul servisda doimiy disk yo‘q, shuning uchun CMS orqali tahrirlangan kontent/yuklangan rasmlar server uxlaganda, qayta ishga tushganda yoki deploy bo‘lganda yo‘qolishi mumkin. Saytning boshlang‘ich kontenti repo ichidagi `data/site-content.json` dan qayta tiklanadi. CMS’dagi ma’lumotlarni doimiy saqlash kerak bo‘lsa, keyin bepul tashqi DB/object storage ulash yoki pulli disk kerak bo‘ladi.
