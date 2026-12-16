# İngilizce Mentörü

Gemini Live API ile, hatalarını hatırlayan sesli İngilizce dersi.

## Özellikler

- Tarayıcıda sesli arama; "Takıldım", "Konu öner" ve "Dersi bitir" düğmeleri
- Ders sonunda hataların, öğrenilenlerin ve seviyenin özetlenmesi
- Sonraki derste mentör geçmiş hataları ve konuları bilir
- Özetlenemeyen ders dökümü saklanır ve sonra yeniden denenir
- Tarayıcıya API anahtarı değil, tek kullanımlık token verilir

## Teknolojiler

Node.js (yerleşik HTTP sunucusu), `@google/genai`, Gemini Live API, AudioWorklet.

## Kurulum ve çalıştırma

Node.js ve AI Studio anahtarı gerekir.

```sh
npm install
cp .env.example .env   # GEMINI_API_KEY=<anahtar>
npm start
```

http://localhost:5178 adresini açın (kulaklıkla). Sunucu yalnız `127.0.0.1` üzerinde dinler; üyelik ve yetkilendirme yoktur.

| Değişken | İşlev |
|---|---|
| `GEMINI_API_KEY` | zorunlu |
| `PORT` | varsayılan 5178 |
| `LIVE_MODEL`, `SUMMARY_MODEL` | model seçimi |
| `TOKEN_API_VERSION` | token API sürümü |

## Test

```sh
npm test
```

## Veri

Hafıza `data/memory.json`, ders dökümleri `data/lessons/` altında durur (git'e girmez). Ücretsiz katmanda gönderilen veriler Google ürünlerini geliştirmek için kullanılır (fiyat sayfası, 2026-12-01).

## Ekran görüntüsü

<!-- ![Ekran görüntüsü](docs/screenshot.png) -->
_Eklenecek._

## Durum ve lisans

Prototip, atılabilir. Lisans dosyası yok.
