# Ops Assistant

İç operasyon ekipleri için geliştirilmiş, yapay zeka destekli mobil asistan prototipi. Politika dokümanları, geçmiş vaka kayıtları ve müşteri segmentleri gibi dağınık bilgi kaynaklarını tek bir arayüzden sorgulanabilir hale getirir.

---

## Özellikler

- Politika ve prosedür dokümanlarından bilgi arama
- Geçmiş vaka kayıtları üzerinde sorgulama
- Müşteri segment ve istisna kurallarını görüntüleme
- Soruya göre otomatik kaynak seçimi (routing)
- Birden fazla kaynaktan bilgi birleştirerek cevap üretme
- Hangi kaynakların kullanıldığını gösterme
- React Native mobil uygulama (iOS & Android)

## Ekran Görüntüleri

<p align="center">
  <img src="assets/screenshots/ops-asistan.jpeg" width="30%" />
  <img src="assets/screenshots/vakalar.jpeg" width="30%" />
  <img src="assets/screenshots/musteriler.jpeg" width="30%" />
</p>

---

## Mimari

```
Telefon (React Native + Expo)
        ↓
FastAPI Backend (Python)
        ↓
Groq API → Llama 3.1 8B
```

### Agent Mantığı

Backend, gelen soruyu analiz ederek hangi veri kaynaklarının kullanılacağına otomatik karar verir:

- **Dokümanlar** — prosedür, politika, kural, onay, SLA gibi anahtar kelimeler
- **Vakalar** — geçmiş, benzer, vaka numarası, sonuç gibi anahtar kelimeler
- **Müşteriler** — müşteri adı, segment, VIP, istisna gibi anahtar kelimeler

Birden fazla kaynak eşleşirse hepsi birleştirilerek bağlam oluşturulur ve Llama 3.1 modeline gönderilir.

---

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Mobil | React Native, Expo |
| Backend | Python, FastAPI |
| AI Model | Llama 3.1 8B (Groq üzerinden) |
| Veri | Markdown dokümanlar, CSV, JSON |
| Container | Docker, Docker Compose |

---

## Kurulum

### Gereksinimler

- Python 3.10+
- Node.js 18+
- Groq API key (ücretsiz → [console.groq.com](https://console.groq.com))
- Expo Go uygulaması (telefonda)

### 1. Repoyu klonla

```bash
git clone <repo-url>
cd ops-hf
```

### 2. Ortam değişkenlerini ayarla

```bash
cp .env.example .env
```

`.env` dosyasını aç ve Groq API key'ini yaz:

```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxx
```

### 3. Backend'i başlat

**Docker ile:**
```bash
docker compose up --build
```

**Docker olmadan:**
```bash
cd backend
pip install -r requirements.txt
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxx uvicorn main:app --host 0.0.0.0 --port 8001
```

Backend çalışıyor mu kontrol et:
```
http://localhost:8001/health
```

### 4. Mobil uygulamayı başlat

```bash
cd mobile-app
npm install
npx expo start
```

Expo Go uygulaması ile QR kodu tara. Telefon ve bilgisayar aynı WiFi ağında olmalı.

### 5. API adresini ayarla

Uygulama içinde **Ayarlar** sekmesine git ve backend adresini gir:

```
http://<bilgisayarının-ip-adresi>:8001
```

IP adresini öğrenmek için:
```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

---

## API Endpoints

| Method | Endpoint | Açıklama |
|---|---|---|
| GET | `/health` | Backend durum kontrolü |
| POST | `/api/v1/query` | Soru sor, AI cevabı al |
| GET | `/api/v1/cases` | Vaka listesi |
| GET | `/api/v1/customers` | Müşteri listesi |
| GET | `/api/v1/docs` | Doküman listesi |

### Örnek İstek

```bash
curl -X POST http://localhost:8001/api/v1/query \
  -H "Content-Type: application/json" \
  -d '{"question": "Ahmet Yılmaz için istisna kuralı var mı?"}'
```

### Örnek Cevap

```json
{
  "answer": "Ahmet Yılmaz için istisna kuralı var. VIP segment müşterileri için iade süresi 30 güne uzatılabilir...",
  "sources_used": ["Politika/Prosedür Dokümanları", "Geçmiş Vaka Kayıtları", "Müşteri Segmentleri"],
  "routing_reason": "prosedür/politika sorusu + geçmiş vaka sorgusu + müşteri bilgisi gerekli"
}
```

---

## Veri Yapısı

```
backend/data/
├── docs/
│   ├── prosedur_01_iade_degisim.md
│   ├── politika_02_musteri_segmentleri.md
│   └── prosedur_03_odeme_kargo.md
└── structured/
    ├── siparis_vakalari.csv
    └── musteri_segmentleri.json
```

---

## Mimari Kararlar

**Neden Groq?**
HuggingFace `hf-inference` provider'ı büyük dil modellerini ücretsiz desteklemiyor. Groq, Llama 3.1 modelini ücretsiz ve düşük gecikmeyle sunuyor.

**Neden keyword tabanlı routing?**
Vektör tabanlı RAG yerine basit keyword eşleştirmesi tercih edildi. Prototip için yeterince doğru sonuç üretiyor, ek altyapı (embedding modeli, vektör DB) gerektirmiyor.

**Neden Expo?**
React Native CLI yerine Expo kullanıldı. Kurulum basitliği ve hem iOS hem Android desteği için ideal.

---

## Eksik / Geliştirilebilecek Noktalar

- Vektör tabanlı RAG (FAISS, ChromaDB) ile daha doğru kaynak eşleştirmesi
- Kullanıcı kimlik doğrulama
- Konuşma geçmişi (multi-turn conversation)
- Docker ile mobile app build pipeline
- Daha kapsamlı veri seti
- Offline mod desteği