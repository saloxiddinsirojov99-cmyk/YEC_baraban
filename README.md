# YEC LUCKY DRAW — Premium Digital Raffle Platform

YEC Gilam brendi uchun yaratilgan 100% frontend-only elektron baraban (Lucky Draw / Raffle Wheel) web-ilovasi.

## Xususiyatlar
- **Login va ro‘yxatdan o‘tishsiz:** Sayt ochilishi bilan darhol baraban sahifasi ishga tushadi.
- **Kriptografik xavfsiz random (`crypto.getRandomValues()`):** Rejection sampling orqali `Math.random()` siz, oldindan belgilanmagan haqiqiy tasodifiy tanlov.
- **Mustaqil brauzer sessiyalari (`localStorage`):** Har bir tashrif buyuruvchining sovg‘alari va yutuqlar tarixi faqat o‘z brauzerida saqlanadi va boshqa foydalanuvchilar bilan aralashmaydi.
- **Count va takroriy tanlov nazorati:** Sovg‘a tushganda count kamayadi, `0` bo‘lganda barabandan chiqariladi (yoki "Takroriy tanlov" yoqilganda saqlanadi).

## Local ishga tushirish

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm start
```
