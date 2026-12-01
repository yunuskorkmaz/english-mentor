# Durum (2026-12-01)

## Şu an
- Prototip çalışıyor. Kullanıcı kısa bir sesli sohbet yaptı: "süper çalışıyor gibi duruyor". Projeye devam edilecek.
- Git: `main` dalı, GitHub özel deposu `english-mentor`.
- `npm test`: 2/2 geçti.
- Mikrofonsuz testte doğrulanan: token, Live bağlantısı, ses verisi ve dökümü, oturum sürdürme anahtarının gelmesi, ders özeti.
- İlk gerçek ders kaydedildi ve özetlendi (7 tur). Hafızaya 1 ders girdi; hata 0, öğrenilen 0. Dökümde gerçekten hata olup olmadığına bakılmadı.

## Sıradaki iş
1. **Buradan devam et:** kullanıcıdan deneyim geri bildirimi al: gecikme, konuşma hızı, sözünü kesme, düzeltme sıklığı. Davranış ayarı `memory.js` → `buildSystemInstruction`.
2. Prototipten projeye geçişi `superpowers:brainstorming` ile tasarla (kapsam `docs/product.md`). Tasarım dokümanı henüz yok.

## Bekleyen kararlar
- Kullanım göstergesi eklensin mi? (`docs/product.md` → kota gösterimi)
- Prototip kodu üstüne mi devam edilecek, yeniden mi kurulacak?
- Telefondan kullanım istenecek mi? (HTTPS ve erişim koruması gerekir.)

## Bilinen sorunlar / denenmemişler
- Ayrıca doğrulanmadı: sözünü kesme, "Takıldım" ve "Konu öner" düğmeleri.
- Yaklaşık 10 dk sonraki yeniden bağlanma hiç denenmedi (12 dk'dan uzun bir ders gerekir).
- Yeniden bağlanma sırasında söylenen ses gönderilmiyor.
- İlk özet düzeltmesinde: "learned" kuralı sıkılaştırıldı; yalnız "hiçbir şey öğretilmedi" örneğinde denendi (boş liste döndü).
- Yalnız bu Mac'ten açılıyor. Üyelik yok.
- SDK tarayıcıya dış CDN'den yükleniyor.

## Bağlantılar
- `docs/product.md`, `docs/roadmap.md`, `docs/architecture.md`, `docs/decisions.md`
- `docs/sessions/2026-12-01-prototype.md`
