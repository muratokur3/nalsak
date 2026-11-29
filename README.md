# NALSAK - Mobil Odaklı Online Alışveriş & İş Listesi

**Nalsak**, özellikle telefon ekranında tek elle hızlı kullanım için tasarlanmış, birden fazla cihazda anlık senkronize çalışan sade bir alışveriş ve yapılacaklar listesi uygulamasıdır. Sunucu gerektirmez; **React + Vite**, **Firebase (Auth + Firestore)** ve **GitHub Pages** üzerinde tamamen ücretsiz çalışır.

## Özellikler

- **Başparmak odaklı mobil arayüz:** Ekranın altında sabit hızlı ekleme çubuğu ve 3 sekmeli alt menü (*Liste*, *Sık Alınanlar*, *Geçmiş*), açık/koyu tema ve PWA ("Ana Ekrana Ekle") desteği.
- **Sürüklenebilir miktar seçici:** Birim karmaşası olmadan ürün yanındaki sayı butonuna basılı tutup yukarı/aşağı sürükleyerek (`0,5` – `20`) hızlı miktar seçimi.
- **Market reyon sırası + Yapılacaklar:** Otomatik kategori algılama (*Manav → Mandıra → Kuru Gıda → Hijyen → Diğer* ve fatura/kargo gibi işler için *Yapılacaklar*), sürükleyerek ürün ve reyon sıralama.
- **Akıllı sıklık puanlaması ve öneri:** Her ürünün alınma sayısı, son tarihi ve ortalama aralığı takip edilir; yazarken anlık öneri sunar ve *Sık Alınanlar* ekranında öne çıkar.
- **Zaman kırılımlı geçmiş:** Tamamlanan alımlar *Bugün, Dün, Evvelki Gün, Bu Hafta, Geçen Hafta, Bu Ay, Geçen Ay, Son 3 Ay, Son 6 Ay, Bu Yıl, Geçen Yıl* gruplarıyla saklanır.

## Proje Yapısı

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages otomatik deploy
├── firestore.rules                # Firestore kullanıcı bazlı güvenlik kuralları
└── client/                        # React + Vite PWA uygulaması
```

## Kurulum

### 1. Firebase Projesi Oluşturun
1. [Firebase Console](https://console.firebase.google.com/) üzerinden ücretsiz (Spark) bir proje açın.
2. **Authentication → Sign-in method** bölümünden **Email/Password** seçeneğini aktif edin.
3. **Firestore Database → Create database** ile veritabanını oluşturun.
4. **Firestore → Rules** sekmesine bu repodaki [`firestore.rules`](./firestore.rules) içeriğini yapıştırıp **Publish** edin.
5. **Project Settings → Your apps → Web (`</>`)** üzerinden web uygulaması ekleyip `firebaseConfig` değerlerini alın.

### 2. Yerel Çalıştırma
```bash
cd client
cp .env.example .env
# .env dosyasına Firebase değerlerini girin
npm install
npm run dev
```

### 3. GitHub Pages Yayını
1. GitHub repo ayarlarında **Settings → Pages → Source** seçeneğini **GitHub Actions** yapın.
2. **Settings → Secrets and variables → Actions → Repository secrets** altına aşağıdaki 6 değişkeni ekleyin:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
3. `main` branch'ine push yaptığınızda uygulama otomatik olarak yayınlanır.
