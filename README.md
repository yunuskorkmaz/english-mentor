# İngilizce Mentörü (prototip, atılabilir)

Gemini Live API ile sesli İngilizce dersi. Yalnız bu makineden erişilir.

1. `.env` dosyasına AI Studio anahtarını yaz: `GEMINI_API_KEY=...`
2. `npm start`
3. http://localhost:5178 (kulaklıkla)

- Test: `npm test`
- Hafıza `data/memory.json`, ders dökümleri `data/lessons/` (git'e girmez).
- Ücretsiz katmanda gönderilen veriler Google ürünlerini geliştirmek için kullanılır (fiyat sayfası, 2026-12-01).
- Modeller `LIVE_MODEL`, `SUMMARY_MODEL`; token API sürümü `TOKEN_API_VERSION` ile değiştirilir.
