# Teknik yapı (prototip)

Node (bağımlılık yalnız `@google/genai` 3.6.1), düz HTML/JS. Node 24 ile çalıştırıldı.

| Dosya | Görev |
|---|---|
| `server.js` | Yerel HTTP sunucu, token üretimi, ders özeti, Host/Origin denetimi |
| `memory.js` | Hafıza birleştirme ve mentör sistem talimatı (mentörün davranışı burada ayarlanır) |
| `store.js` | `data/memory.json` ve `data/lessons/*.json`; atomik yazım, `.bak`, bekleyen özet |
| `public/app.js` | Live API bağlantısı, ses çalma, döküm, yeniden bağlanma; SDK jsdelivr CDN'den |
| `public/mic-worklet.js` | Mikrofon → 16 kHz 16 bit PCM, 100 ms parçalar |
| `test/memory.test.js` | Hafıza ve bekleyen özet testleri |

## Akış
1. `POST /api/summarize`: önceki derslerden özetlenmemiş olan varsa işlenir.
2. `POST /api/session`: kısa ömürlü token + hafızadan kurulan sistem talimatı.
3. Tarayıcı doğrudan Live API'ye bağlanır. "Takıldım" ve "Konu öner" metin mesajı gönderir.
4. Her tur sonunda `POST /api/transcript`; ders bitince `POST /api/summarize`.

## Ayarlar
`PORT` (5178), `LIVE_MODEL` (`gemini-3.8-live`), `SUMMARY_MODEL` (`gemini-3.5-flash-lite`), `TOKEN_API_VERSION` (`v1beta`).

## Live API bilgisi (2026-12-01 dokümanları)
- Giriş sesi 16 kHz, çıkış 24 kHz PCM.
- Bağlantı ömrü yaklaşık 10 dk. `sessionResumption` anahtarı 2 saat geçerli. `contextWindowCompression` sesli oturumun 15 dk sınırını kaldırır.
- Token varsayılanları: yeni oturum için 1 dk, mesajlaşma için 30 dk. Kod her bağlantıda yeni token alır.
- Doküman token için `v1beta` diyor. SDK 3.6.1 "yalnız v1alpha" uyarısı veriyor; `v1beta` testte çalıştı.
- Ücretsiz katmanda veriler Google ürünlerini geliştirmek için kullanılıyor.
- Ücretli fiyat (`gemini-3.8-live`): ses girişi 0,005 $/dk, ses çıkışı 0,018 $/dk.
- Ücretsiz katmanın Live kullanım limiti dokümanda bulunamadı.
- Kaynaklar: https://ai.google.dev/gemini-api/docs/live-api/ephemeral-tokens , https://ai.google.dev/gemini-api/docs/live-api/session-management , https://ai.google.dev/gemini-api/docs/pricing
