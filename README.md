# Avion — mebel va keramika do'koni

Figma dizayni asosida qilingan React + Vite sayt. Hamma tugmalar, filtrlar, savat, swiper va admin panel ishlaydi.

## Ishga tushirish

```
npm install
npm run dev
```

Brauzerda `http://localhost:5173` ni oching.

## Sahifalar

| Manzil | Sahifa |
|---|---|
| `/` | Bosh sahifa |
| `/shop` | All products: banner, filtrlar (dropdown), saralash, "Load more" |
| `/catalog` | All pieces: kategoriya tugmalari (pill) va saralash |
| `/studio` | All studio pieces: chap tomonda checkbox/radio filtrlar |
| `/editions` | Furniture & kiln editions: katta kartalar va swiper |
| `/product/:id` | Mahsulot sahifasi: miqdor, "Add to bag", "You might also like" swiper |
| `/cart` | Savat: miqdorni o'zgartirish, o'chirish, checkout |
| `/kiln-collection` | Kolleksiya landing sahifasi (o'z menyusi bilan) |
| `/about` | Biz haqimizda |
| `/our-story` | Bizning tariximiz (sanaydigan raqamlar bilan) |
| `/admin` | Admin panel (login va parol bilan): statistika va grafiklar, buyurtmalar, mijozlar, xabarlar, katalog, promo-kodlar |

## Nimalar ishlaydi

- Mahsulotlar, buyurtmalar, xatlar, obunachilar va promo-kodlar **serverda (baza)** saqlanadi — hamma bir xil ma'lumotni ko'radi.
- Savat har kimning o'z brauzerida (`localStorage`) saqlanadi.
- Checkout buyurtmani serverga yuboradi: server narx, qoldiq va promo-kodni o'zi qayta tekshiradi.
- Savatda promo-kod kiritish mumkin (masalan `AVION10`).
- Qidiruv: lupa tugmasi yoki `Ctrl + K`.
- Filtrlar: kategoriya, mahsulot turi, narx oralig'i, dizayner va "In stock" — hammasi checkbox, bir nechtasini birga tanlash mumkin. Tanlangan filtrlar manzilda (URL) saqlanadi.
- Mahsulot sahifasida: to'liq ma'lumot, parvarish va yetkazib berish bo'limlari.
- Swiper: strelkalar, nuqtalar, sichqoncha bilan sudrash, telefonda barmoq bilan surish.
- Animatsiyalar: scroll paytida chiqib kelish, hover, sahifa almashishi, toast xabarlar.

## Admin panel

`/admin` login va parol bilan yopilgan (ularni team leaddan so'rang). Login va parol **serverda** tekshiriladi, admin ma'lumotlari faqat imzolangan token bilan ochiladi.

Bo'limlar:
- **Overview** — 30 kunlik tushum, ochiq buyurtmalar, o'rtacha chek, kam qolgan mahsulotlar; kunlik tushum grafigi (7/30 kun, jadval ko'rinishi) va eng ko'p sotilganlar.
- **Orders** — status bo'yicha filtr, buyurtma tafsilotlari (mijoz, manzil, mahsulotlar, chegirma, status tarixi), statusni o'zgartirish, chek chop etish, CSV eksport.
- **Customers** — kim necha marta buyurtma bergani va qancha sarflagani, CSV eksport.
- **Messages** — "Get in touch" va showroom so'rovlari (o'qilgan/o'qilmagan, emailga javob, o'chirish) va newsletter obunachilari (CSV).
- **Catalog** — mahsulot qo'shish, tahrirlash (nom, narx, rasm, tavsif, o'lcham...), qoldiq, o'chirish.
- **Promo codes** — kod yaratish, yoqish/to'xtatish, nechta ishlatilgani.

## Server va baza

- `api/router.js` — Vercel funksiyasi, barcha `/api/*` so'rovlar shu yerga keladi (`vercel.json` rewrites).
- `server/` — API logikasi, baza drayveri va boshlang'ich ma'lumotlar.
- Vercel'da baza: **Upstash Redis** (kalitlar `avion:` bilan boshlanadi).
- Kompyuterda (`npm run dev`) API o'sha kod bilan ishlaydi, lekin baza o'rniga `.data/dev-db.json` faylini ishlatadi — internet shart emas.

Vercel'dagi kerakli o'zgaruvchilar: `KV_REST_API_URL`, `KV_REST_API_TOKEN` (Upstash ulanganda o'zi qo'shiladi), `ADMIN_PASSWORD`, `ADMIN_SECRET`, loginni almashtirish kerak bo'lsa `ADMIN_LOGIN` (ixtiyoriy). Preview deploy'lar uchun `AVION_DB_PREFIX=avion-preview:` — sinov ma'lumotlari asosiylariga aralashmaydi.

## Tuzilishi

```
src/
  components/   umumiy qismlar (Header, Footer, Carousel, ProductCard, Modal ...)
  pages/        har bir sahifa alohida fayl
  data/         mahsulotlar va buyurtmalar
  store/        savat va katalog holati (React Context)
  admin/        admin panel bo'limlari, grafiklar, CSV
api/            Vercel funksiyasi
server/         API, baza, boshlang'ich ma'lumotlar
shared/         mahsulotlar ro'yxati (sayt va server birga ishlatadi)
  styles/       CSS: base, layout, shop, pages, admin
  assets/       rasmlar
```

## Vercel

`vercel.json` bor: sahifani yangilaganda ham marshrutlar ishlaydi.
