# Internetga chiqarish bo‘yicha qisqa yo‘riqnoma

## Render orqali

1. Loyihani GitHub repositoryga yuklang (ZIPni ochib, barcha fayllarni repoga joylang).
2. Render → **New +** → **Blueprint**.
3. GitHub repositoryni tanlang. Render `render.yaml` ni o‘qib servis va doimiy disk yaratadi.
4. Environment variables so‘ralganda `ADMIN_PASSWORD` uchun 16+ belgili kuchli parol kiriting.
5. Deploy yakunlangach `/api/health` manzili `{"ok":true,...}` qaytarishini tekshiring.
6. Saytni `.onrender.com` manzilida tekshiring.
7. Domen bo‘lsa, Render → **Settings → Custom Domains** orqali ulang va DNS yozuvlarini Render bergan qiymatlar bilan yangilang.

## Muhim

- `ADMIN_PASSWORD` ni chatga yoki GitHub repositoryga yozmang.
- `NODE_ENV=production` bo‘lishi shart.
- Persistent disk (`/var/data`) kerak: CMS kontenti va yuklangan rasmlar shu diskda saqlanadi.
- Domen ulanganidan keyin HTTPS sertifikati faol bo‘lganini tekshiring.
- Admin: `https://SIZNING-DOMENINGIZ/admin`. Sayt navigatsiyasida admin havolasi yo‘q.
- Lokal test uchun ZIPdagi `START-PREVIEW.bat` dan foydalaning.

## Domen hali bo‘lmasa

Render vaqtinchalik `onrender.com` subdomenini beradi. Saytni shu manzilda tekshirib, keyin o‘z domeningizni xarid qilib ulashingiz mumkin.
