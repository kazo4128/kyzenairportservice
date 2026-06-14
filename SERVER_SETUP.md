# Sunucu Kurulumu (Tek Seferlik)

## 1. Sunucuya bağlan
```bash
ssh root@207.154.236.70
```

## 2. Node.js kur (eğer yoksa)
```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
```

## 3. PM2 kur (process manager — app çöksün, otomatik yeniden başlasın)
```bash
npm install -g pm2
pm2 startup   # Gösterdiği komutu çalıştır
```

## 4. Uygulama klasörünü oluştur
```bash
mkdir -p /var/www/kyzen
```

## 5. Caddy konfigürasyonu — /etc/caddy/Caddyfile
```
kyzenairportservice.com {
    reverse_proxy localhost:3000
}
```

```bash
systemctl reload caddy
```

---

## Bundan sonraki her deploy — tek komut (Windows PowerShell):

```powershell
cd "C:\Users\Administrator\Desktop\projedevami\kyzen-airport-service"
.\deploy.ps1
```

Bu komut:
1. `npm run build` çalıştırır
2. Dosyaları sunucuya yükler (SCP)
3. `npm install --production` çalıştırır
4. PM2 ile uygulamayı yeniden başlatır

---

## Manuel komutlar (gerekirse)

Sunucuda uygulamayı başlat:
```bash
cd /var/www/kyzen && pm2 start 'npm start' --name kyzen
```

Logları izle:
```bash
pm2 logs kyzen
```

Yeniden başlat:
```bash
pm2 restart kyzen
```
