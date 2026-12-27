# GitHub se live kaise karein — ALL IN ONE Wholesale

## Pehle ek zaroori baat
GitHub sirf **code ka godown** hai. Code wahan rakhne se website apne aap live nahi hoti.
Website chalane ke liye ek **hosting** chahiye jo code ko chala sake.

- **Aapki website abhi live hai:** https://all-in-one-wholesale-3d1635.freebuff.site
  Isme data cloud (Cloudflare) me safe rehta hai. Isko chalne dijiye.
- **GitHub par backup:** `all-in-one-wholesale-github.zip` me poora code hai (koi password/key nahi hai).

## Agar aap GitHub se hi live karna chahte hain
Is code ko sirf **Node.js wali hosting** par chalaiye jisme pakki disk (persistent disk) ho:

- Apna server / VPS (Hostinger, Contabo, DigitalOcean, etc.)
- Render / Railway / Koyeb (paid disk ke saath)

Setup:
1. GitHub par naya repository banaiye aur zip ka code upload kar dijiye.
2. Server par code le kar:
   ```bash
   npm install
   npm run build
   npm start
   ```
3. `.env.example` ko `.env.local` bana kar usme apni keys daaliye (neeche list).
4. Website `http://server-ip:3000` par chal jayegi. Domain jodne par `NEXT_PUBLIC_SITE_URL` badal dijiye.

**Dhyan rakhiye:** Vercel, Netlify ya GitHub Pages par ye website theek se nahi chalegi.
Unmein disk nahi hoti, isliye order/data save nahi hoga. Isi wajah se abhi Cloudflare use kiya gaya hai.

## Payment (Razorpay) chalu karne ke liye
1. https://razorpay.com par account banaiye aur KYC poori kijiye.
2. Dashboard → Account & Settings → Websites & API keys → keys banaiye.
3. Ye 3 values set kijiye:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET` (koi bhi lamba secret shabd)
4. Razorpay Dashboard → Webhooks me URL daaliye:
   `https://aapka-domain/api/payments/razorpay/webhook`
   Events: `payment.captured`, `payment.failed`, `order.paid`
5. Keys lagne ke baad checkout me "Pay online (UPI / Card / Net Banking)" chalu ho jayega.
   Keys na hone tak bhi order COD / bank transfer se chalta hai.

## Email / Gmail chalu karne ke liye (bill customer aur aap dono ko jaye)

Do options hain. Koi bhi **ek** chuniyye:

### Option A — Brevo (aasan, free, Gmail se chalta hai, domain ki zaroorat nahi) — RECOMMENDED
1. https://www.brevo.com par free account banaiye (300 emails/day free).
2. Brevo me **Senders** → apna Gmail add kijiye → Gmail me aaya link click karke verify kijiye.
3. Brevo me **SMTP & API → API Keys** → ek key banaiye aur copy kijiye.
4. Ye values set kijiye:
   - `BREVO_API_KEY` = aapki key
   - `EMAIL_FROM` = `ALL IN ONE <aapkagmail@gmail.com>` (wahi Gmail jo verify kiya hai)
   - `ADMIN_EMAIL` = aapka Gmail (yahan naye order ka alert aayega)

### Option B — Resend
1. https://resend.com par free account banaiye → API Keys → key banaiye.
2. Set kijiye:
   - `RESEND_API_KEY` = aapki key
   - `EMAIL_FROM` = `ALL IN ONE <onboarding@resend.dev>`
   - `ADMIN_EMAIL` = aapka Gmail (jis se Resend account banaya hai)
3. **Dhyan:** domain verify hone tak Resend sirf aapke apne email par bhej sakta hai.
   Customer ko email bhejne ke liye domain verify karna padega. Isliye abhi Brevo behtar hai.

Keys lagne par har order par:
- **Customer** ko: order confirmation + GST invoice ka link + shipping/tracking email
- **Aapko (ADMIN_EMAIL)** : naya order alert + GST invoice ka link

Har email ek hi baar jaata hai, duplicate nahi. Keys na hone tak bhi order normally save hota hai.

## Invoice / GST
- Invoice page: `https://aapka-domain/invoice/<order-number>`
- GSTIN aur HSN ke liye `GSTIN` aur `GST_HSN` set kijiye. Number na hone tak invoice par "GSTIN: Not added" aata hai.

## Website ka URL shop ke naam se
Free hosting par URL host wali company deti hai. Apna pura naam wala URL chahiye to domain khareedna padega, jaise:
- `allinonewholesale.com` (paid, lagbhag ₹800–1500/saal)
- ya `allinonewholesale.in`

Domain milne ke baad hosting me domain jod dijiye aur `NEXT_PUBLIC_SITE_URL` me naya URL daal dijiye.

## Admin login
- URL: `https://all-in-one-wholesale-3d1635.freebuff.site/admin/login`
- Email: `allinonewholesale20@gmail.com`
- Password: `Gautam@9162` — pehli baar login karke My Account → Login & Security se badal dijiye.

## Order aane ke baad kya karein
1. Admin → **Orders** kholiye.
2. Naye order par **Confirm order** button dabaiye (status `confirmed` ho jayega).
3. Jab parcel courier ko dein: Courier chuniyye, Tracking/AWB number daaliye, **Save tracking & mark shipped** dabaiye.
   Order `shipped` ho jayega aur customer ko tracking link email ho jayega.
4. Jab parcel pahunch jaye: **Mark delivered** dabaiye.

Customer apna order number `Track Order` page par daal kar status aur courier tracking dekh sakta hai.
