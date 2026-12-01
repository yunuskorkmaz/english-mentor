# english-mentor

Yapay zekâ mentörle canlı sesli İngilizce dersi yapılan web sitesi (Cambly benzeri). Şu an prototip, tek kullanıcı.

Önce `docs/STATUS.md` oku. Ürün istekleri: `docs/product.md`. Teknik yapı: `docs/architecture.md`. Kararlar: `docs/decisions.md`. Yol haritası (öneri): `docs/roadmap.md`.

## Komutlar
- `npm start` → http://localhost:5178
- `npm test`

## Kurallar
- `.env` içindeki `GEMINI_API_KEY` ekrana, sohbete, log'a ya da dosyaya yazılmaz; tarayıcıya yalnız kısa ömürlü token gider.
- `data/` kullanıcının gerçek ders hafızası ve dökümleridir. Silme, elle değiştirme ve test verisi yazma yok; denemeleri projenin geçici bir kopyasında çalıştır.
- Hafıza birleştirmesi kodda yapılır (`memory.js`). Model hafızanın tamamını yeniden yazmaz.
- Ders dökümü özetlemeden önce diske yazılır; bu sıra korunur.
- Sunucuda üyelik ve yetkilendirme yoktur. Bunlar eklenmeden `127.0.0.1` dışına açılmaz.
- Gemini API'leri hızlı değişiyor: model adı ya da Live API davranışı için güncel resmi dokümana bak, ezberden yazma.
