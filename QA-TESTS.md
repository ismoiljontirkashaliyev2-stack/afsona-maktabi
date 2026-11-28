# Afsona Maktabi — yakuniy QA qaydi

## Kod va konfiguratsiya
- Node.js server va barcha frontend JavaScript fayllari `node --check` orqali sintaksis tekshiruvidan o‘tdi.
- `render.yaml` YAML sifatida parse qilindi; Frankfurt region, Node runtime, health-check va doimiy disk sozlamalari tekshirildi.
- `npm start` uchun Node.js 20+ ko‘rsatilgan.
- Admin JavaScript inline skriptdan alohida `admin.js` fayliga chiqarildi; Content Security Policy `script-src 'self'` bilan cheklangan.
- `ADMIN_PASSWORD` production muhitida majburiy va kamida 16 belgidan iborat.

## Server/API smoke testlari
- `/` — 200.
- `/admin` — 200.
- `/admin.js` — 200.
- `/api/health` — 200.
- `/api/content` — 200.
- `/admin.html`, `/server.mjs`, `/data/site-content.json` — 404.
- Noto‘g‘ri login — 401.
- To‘g‘ri lokal login — 200 va HttpOnly/SameSite sessiya cookie.
- Sessiyali `/api/admin/content` GET va PUT — 200.
- Begona Origin bilan admin PUT — 403.
- Noto‘g‘ri rasm imzosi — 400.
- Haqiqiy PNG yuklash — 200.
- Production muhitida parol berilmasa server xavfsizlik xabari bilan ishga tushmaydi.

## Dizayn va foydalanish qulayligi
- Bosh sahifadagi original hero kompozitsiyasi saqlandi.
- Bosh sahifadan keyingi bo‘limlar uchun umumiy ko‘k-kosmos fon, mayin yulduz teksturasi, moviy/binafsha aksentlar va shaffof kartalar saqlandi.
- Hero qismidan keyin ko‘rinadigan haqiqiy navigatsiya qo‘shildi; mobil menyu klaviatura va tugma bilan boshqariladi.
- Admin havolasi ommaviy menyu va footerda yo‘q.
- Telefon raqami admin paneldan kiritilmaguncha aloqa bo‘limida ko‘rsatilmaydi.

## Ishga chiqarishdan oldin inson tomonidan tasdiqlanishi kerak
- Haqiqiy maktab telefoni, Telegram/Instagram manzillari.
- Narxlar va sinf ma’lumotlari.
- Ustozlar fotosuratlari va shaxsiy ma’lumotlariga ruxsat.
- Maktab binosi tasviri rasmiy foto bilan almashtirilishi kerakmi.
- Domen DNS va HTTPS holati.

Eslatma: avtomatlashtirilgan browser screenshot testi ushbu muhitdagi localhost browser siyosati sabab yakunlanmadi. HTTP/API smoke testlari muvaffaqiyatli bajarildi. Sayt real domen va hostingda yakuniy tekshiruvdan o‘tishi shart.

## Responsive browser pass (2026-11-27)

Validated the main page in Chromium at 320×740, 360×800, 390×844, 430×932, 768×1024, 820×1180, 1024×900, and 1366×900.

- No document-level horizontal scrolling at the tested widths.
- Mobile header menu opens and closes; global sticky menu appears after scrolling past the hero and opens correctly.
- No JavaScript page errors observed in the tested mobile/tablet/desktop page loads.
- Local bundled images loaded; externally hosted Pexels images could not be fetched in the isolated test environment, so their live-network availability remains unverified.
- Fixed the global CSS rule that hid every scrollbar; scroll indicators are now visible and the horizontal hero-card gallery keeps its own scrollbar styling.
- Decorative off-canvas glow layers in sections are clipped by their section containers and do not create page-level horizontal scroll.


## Qo‘shimcha dizayn yakunlash tekshiruvi
- Ta’lim yo‘nalishlaridagi eski matematik/til piktogrammalari foto-kartalarga almashtirildi.
- Ovqatlanish va yotoqxona kartalari ham namunaviy Pexels fotosuratlariga o‘tkazildi.
- Sertifikatga tayyorgarlik bo‘limidagi abstrakt halqalar foto-panelga almashtirildi.
- Aloqa va maktab afzalliklari belgilarida inline SVG ishlatiladi.
- Yangi rasm kalitlari admin panelga qo‘shildi; HTML dagi barcha `data-admin-image` kalitlari admin.js ro‘yxatida mavjudligi tekshirildi.
- Footerda admin havolasi yo‘qligi, eski preview sahifasining asosiy saytga yo‘naltirilishi tekshirildi.
- HTML parser, JSON parse, Node.js syntax check, mahalliy route va API smoke testlari qayta bajarildi.
- Chromium headless screenshot muhiti ushbu sessiyada ishga tushmadi; real telefon/planshetda vizual tekshiruv foydalanuvchi qurilmasida yakunlanishi kerak.


## Maktab hayoti — 6 suratli galereya
- Maktab hayoti bo‘limida 6 ta alohida foto karta mavjud.
- Har bir karta `data-admin-image="life-gallery-N"` kaliti bilan CMS orqali boshqariladi (N=1..6).
- Admin → Rasmlar bo‘limida 6 ta mustaqil yuklash maydoni ko‘rsatiladi.
- Har bir rasm PNG/JPG/WEBP, 10 MB gacha; yuklashdan keyin umumiy saqlash tugmasi bosiladi.
- Galereya desktopda 3 ustun, telefonda 2 ustun, juda tor ekranda 1 ustunga moslashadi.
- Admin content API orqali oltita yangi image key saqlanishi va qayta o‘qilishi sinovdan o‘tkazildi.


## Release verification pass (2026-11-27)

- Re-ran `node --check` on `server.mjs`, `script.js`, `admin.js`, `cms.js`, `effects.js`, and `ribbon-flow.js`: passed.
- Checked all relative `src`/`href` references in `index.html`: no missing local targets found.
- Production-mode HTTP smoke tests: `/`, `/admin`, `/admin.js`, `/api/content`, and `/api/health` returned 200; private implementation/data paths returned 404.
- Invalid admin login returned 401; valid test login returned 200 with HttpOnly, SameSite=Strict, Secure session cookie.
- Authenticated admin content read/write returned 200; cross-origin write returned 403.
- Invalid image upload returned 400; valid PNG upload returned 200.
- Starting production mode without `ADMIN_PASSWORD` exited with code 1 as intended.
- Removed the fixed local demo password from documentation and changed local startup to generate a fresh temporary admin password per run, printed only in the local server console.

Limitations before public launch: deployment to a real hosting account, live HTTPS/domain/DNS verification, and final confirmation of school contact/pricing/official photos still require the owner's accounts and approval. Headless browser screenshot automation did not complete in this environment; do a final visual check on actual devices after deployment.
