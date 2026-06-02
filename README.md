# 🎡 Spinner Wheel — Telegram Mini App

Telegram Mini App sifatida ishlaydigan randomizer wheel o'yini. Uchta rejim, animatsiyali g'ildirak va o'yin tarixi.

## Rejimlar

| Rejim | Tavsif |
|-------|--------|
| **Elim** | G'olib keyingi raundda qatnashmaydi, g'ildirakdan chiqib ketadi |
| **Bomb** | G'olibning o'rnida 💣 belgisi qoladi, joyida turadi |
| **Inf** | Hech narsa o'zgarmaydi, doimiy aylanaveraди |

## Texnologiyalar

- **Frontend**: React + Vite + Tailwind CSS + Canvas API + Framer Motion
- **Backend**: Node.js + Express + Telegraf + better-sqlite3
- **Deploy**: Docker + Docker Compose + Nginx

---

## Lokal ishga tushirish

### Talablar
- Node.js 20+
- npm

### 1. Frontend

```bash
cd frontend
npm install
npm run dev
# http://localhost:3000 da ochiladi
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# .env faylini to'ldiring (BOT_TOKEN va boshqalar)
npm install
npm run dev
# http://localhost:4000 da ishlaydi
```

### O'zgaruvchilar (backend/.env)

| O'zgaruvchi | Tavsif | Majburiy |
|-------------|--------|----------|
| `BOT_TOKEN` | @BotFather dan olingan token | ✅ |
| `WEBAPP_URL` | Mini App joylashgan HTTPS URL | ✅ |
| `ADMIN_KEY` | Admin API uchun maxfiy kalit | ✅ |
| `WEBHOOK_DOMAIN` | Webhook uchun HTTPS domain | ❌ (bo'sh = polling) |
| `PORT` | Server porti (default: 4000) | ❌ |
| `DB_PATH` | SQLite fayli manzili | ❌ |

---

## Docker bilan deploy

### 1. Server tayyorlash (Ubuntu/Debian)

```bash
# Docker o'rnatish
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# Qayta kirish kerak

# Docker Compose o'rnatish
sudo apt install docker-compose-plugin -y
```

### 2. Loyihani serverga ko'chirish

```bash
git clone https://github.com/yourusername/spinner-wheel.git
cd spinner-wheel
```

### 3. .env fayl yaratish

```bash
cp .env.example .env
nano .env
```

```env
BOT_TOKEN=1234567890:ABCdef...
WEBAPP_URL=https://yourdomain.com
ADMIN_KEY=o'zingiz_o'ylab_toping
WEBHOOK_DOMAIN=https://yourdomain.com
```

### 4. Ishga tushirish

```bash
docker compose up -d --build
```

Tekshirish:
```bash
docker compose ps
docker compose logs -f
```

### 5. Bot webhook sozlash

`WEBHOOK_DOMAIN` to'ldirilgan bo'lsa, server o'zi sozlaydi.  
Polling rejimi uchun `WEBHOOK_DOMAIN` bo'sh qoldiring.

---

## HTTPS sozlash (Nginx + Certbot)

Telegram Mini App **HTTPS talab qiladi**.

### Nginx o'rnatish (tashqi)

```bash
sudo apt install nginx certbot python3-certbot-nginx -y
```

### Nginx konfiguratsiya

```nginx
# /etc/nginx/sites-available/spinner
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/spinner /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d yourdomain.com
```

---

## Bot o'rnatish (@BotFather)

1. Telegram'da @BotFather ga `/newbot` yuboring
2. Nom va username kiriting
3. Token oling → `.env` ga yozing
4. `/newapp` → botni tanlang → Web App URL kiriting (`WEBAPP_URL`)
5. Yoki `/mybots` → botni tanlang → **Bot Settings** → **Menu Button** → URL kiriting

---

## Admin API

Barcha admin so'rovlar `x-admin-key` header talab qiladi.

### Statistika

```bash
curl https://yourdomain.com/api/stats \
  -H "x-admin-key: YOUR_ADMIN_KEY"
# {"ok":true,"users":42}
```

### Broadcast xabar yuborish

```bash
curl -X POST https://yourdomain.com/api/broadcast \
  -H "x-admin-key: YOUR_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{"message": "Yangi o'\''yin boshlandi! 🎡"}'
# {"ok":true,"total":42,"sent":40,"failed":2}
```

---

## Loyiha tuzilmasi

```
spinner-wheel/
├── frontend/              # React ilovasi
│   ├── src/
│   │   ├── components/
│   │   │   ├── Wheel.jsx        # Canvas spinner
│   │   │   ├── ModeSelector.jsx # Rejim tanlash
│   │   │   └── ResultModal.jsx  # G'olib oynasi
│   │   ├── hooks/
│   │   │   └── useGameState.js  # O'yin logikasi
│   │   └── App.jsx
│   ├── nginx.conf
│   └── Dockerfile
├── backend/               # Node.js server
│   ├── src/
│   │   ├── server.js      # Express + webhook
│   │   ├── bot.js         # Telegraf bot
│   │   └── db.js          # SQLite
│   └── Dockerfile
├── data/                  # SQLite DB (gitignore)
├── docker-compose.yml
└── .env.example
```

---

## Litsenziya

MIT
