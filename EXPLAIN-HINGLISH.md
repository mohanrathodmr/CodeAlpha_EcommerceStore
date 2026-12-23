# VAULTLINE E-Commerce Store — Simple Hinglish Explanation

Ye file sirf tumhare samajhne ke liye hai (interview/viva preparation). GitHub par daalna hai ya nahi, ye tum decide karna.

## Project kya hai?

Ek online kapdo ki dukaan (demo store) hai. User products dekh sakta hai, search/filter kar sakta hai, cart me daal sakta hai, account bana kar order place kar sakta hai, aur apne purane orders dekh sakta hai. Prices demo hain, real paisa nahi lagta.

## 3 hisse samjho: Frontend, Backend, Database

### 1. Frontend (`public/index.html`)
- Ye wo page hai jo browser me dikhta hai: product cards, search box, cart drawer, login form.
- Sirf ek hi HTML file hai, usi ke andar CSS (design, dark + gold premium theme) aur JavaScript (buttons ka kaam) hai.
- Jab tum "Add to Cart" dabate ho, JavaScript cart ko browser ke `localStorage` me save kar deta hai. Page refresh karne par bhi cart waisa ka waisa rehta hai.
- Frontend khud data nahi rakhta. Products, orders sab backend se `fetch()` call karke mangta hai. Jaise waiter kitchen se khana laata hai.

### 2. Backend (`server.js`, Express.js)
- Ye server hai jo `localhost:3001` par chalta hai.
- Iske paas API routes hain, jaise `GET /api/products` (products do), `POST /api/orders` (order banao).
- Frontend jab kuch mangta hai, backend database se data nikaal kar JSON me bhej deta hai.
- **Important security point:** Order ka total frontend nahi, **backend calculate karta hai**. Agar koi user browser me price change karke sasta order karne ki koshish kare, backend apne database wali asli price se total banayega. Order ke baad stock bhi backend hi kam karta hai.

### 3. Database (`data/db.json`)
- Normal bade projects me MySQL/MongoDB hota hai. Yahan simple JSON file hai jisme products, users, orders aur sessions save hote hain.
- Pehli baar server chalane par ye file khud ban jaati hai aur 8 demo products usme daal diye jaate hain (ise "seeding" kehte hain).
- Jab bhi kuch change hota hai (naya user, naya order), backend poori file dobara likh deta hai.

## Auth (Login/Register) kaise kaam karta hai?

- **Password kabhi plain text me save nahi hota.** Register karte time password ko `crypto.scrypt` se hash kiya jaata hai, saath me ek random "salt" bhi milaya jaata hai. Database me sirf hash + salt save hota hai. Database leak ho jaye tab bhi asli password nahi milta.
- Login par tumhara diya password dobara hash karke saved hash se match kiya jaata hai.
- Login success par server ek lamba random **token** deta hai. Frontend use `localStorage` me rakhta hai aur har request ke saath `Authorization: Bearer <token>` header me bhejta hai. Server token dekh kar pehchanta hai ki tum kaun ho. Bina token ke order place nahi hoga.

## Ek order ka full flow

1. Tum cart me hoodie daalte ho (frontend, localStorage).
2. Checkout dabate ho. Login nahi hai to pehle login/register karna padega.
3. Frontend backend ko sirf product id + quantity bhejta hai.
4. Backend price database se leta hai, stock check karta hai, total banata hai, stock kam karta hai, order save karta hai.
5. Frontend "Order Confirmed" dikhata hai. "My Orders" me wahi order history me dikhta hai.

## 5 Interview Lines (Simple English)

1. "I built a full-stack e-commerce store using Node.js, Express, and vanilla JavaScript."
2. "The frontend and backend communicate through REST APIs that return JSON."
3. "Passwords are hashed with scrypt and a random salt, so they are never stored in plain text."
4. "Order totals are calculated on the server, so users cannot change prices from the browser."
5. "I used a JSON file as the database, and it is seeded automatically on the first run."

## Naye features (23 Dec 2026 review ke baad)
- Product par click karne se size (S/M/L/XL ya juto ke UK size) aur quantity chun sakte ho. Size order me save hota hai.
- Upar category ke button (pills) aur sort hai: sasta pehle, mehenga pehle, naam A-Z.
- Cart me item remove kar sakte ho, aur ₹1,999 ke upar "free demo shipping" wali patti bharti hai.
- Har kaam par chhota message (toast) aata hai, jaise "Added to cart".
- Product ki photo ki jagah haath se banaye SVG kapdo ke design hain, emoji nahi.
- Security: user jo likhta hai wo page par surakshit tareeke se dikhta hai (XSS protection), aur ek hi product do baar cart me ho to bhi stock se zyada order nahi hoga.

## Live Demo link (GitHub Pages)
- Live link: https://mohanrathodmr.github.io/CodeAlpha_EcommerceStore/
- GitHub Pages par server (backend) nahi chalta, isliye wahan app **Live Demo mode** me chalta hai: upar gold "LIVE DEMO" badge dikhta hai, aur data sirf visitor ke browser (localStorage) me save hota hai. Products, search, cart, register/login, order, My Orders — sab wahan bhi kaam karta hai.
- Asli full stack version ke liye `npm start` chalao: app khud backend pehchan leta hai aur real API use karta hai, demo mode nahi aata.
- Root wali `index.html` GitHub Pages ke liye hai, ye `public/index.html` ki copy hai. Dono ko hamesha ek jaisa rakho.
