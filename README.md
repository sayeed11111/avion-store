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
| `/admin` | Studio Overview: buyurtmalar, statuslar, katalog, yangi mahsulot qo'shish |

## Nimalar ishlaydi

- Savat `localStorage` da saqlanadi, sahifani yangilasangiz ham yo'qolmaydi.
- Checkout buyurtma yaratadi va u admin paneldagi ro'yxatda chiqadi.
- Admin panelda qo'shilgan mahsulot do'konda darhol ko'rinadi.
- Qidiruv: lupa tugmasi yoki `Ctrl + K`.
- Filtrlar: kategoriya, mahsulot turi, narx oralig'i, dizayner va "In stock" — hammasi checkbox, bir nechtasini birga tanlash mumkin. Tanlangan filtrlar manzilda (URL) saqlanadi.
- Mahsulot sahifasida: to'liq ma'lumot, parvarish va yetkazib berish bo'limlari.
- Swiper: strelkalar, nuqtalar, sichqoncha bilan sudrash, telefonda barmoq bilan surish.
- Animatsiyalar: scroll paytida chiqib kelish, hover, sahifa almashishi, toast xabarlar.

## Admin panel paroli

`/admin` parol bilan yopilgan. Parolni team leaddan so'rang.
Parolni almashtirish yo'li `src/admin/auth.js` faylining boshida yozilgan.
Eslatma: saytda server yo'q, shuning uchun bu qulf oddiy tashrif buyuruvchilarni to'xtatadi; admin panelda qilingan o'zgarishlar baribir faqat o'sha brauzerda saqlanadi.

## Tuzilishi

```
src/
  components/   umumiy qismlar (Header, Footer, Carousel, ProductCard, Modal ...)
  pages/        har bir sahifa alohida fayl
  data/         mahsulotlar va buyurtmalar
  store/        savat, buyurtma va katalog holati (React Context)
  styles/       CSS: base, layout, shop, pages, admin
  assets/       rasmlar
```

## Vercel

`vercel.json` bor: sahifani yangilaganda ham marshrutlar ishlaydi.
