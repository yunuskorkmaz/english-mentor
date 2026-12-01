# 2026-12-01: fikir ve ilk prototip

## Konuşulanlar
- Başlangıç: Pi'deki <llm-proxy> (`http://<sunucu-ip>:8317/v1`) üzerinden İngilizce mentörü olacak model arandı. Test anında Anthropic dışındaki denenen modeller yanıt vermedi; `claude-haiku-5-5` yanıt verdi.
- Sesli sohbet soruldu. Kullanıcı telefon ya da yüz yüze sohbet gibi bir deneyim beklediğini söyledi.
- Kullanıcı Cambly benzeri, hafızalı bir mentör sitesi tarif etti (`../product.md`) ve AI Studio anahtarıyla Live API denemeyi istedi.

## Alınan kararlar
`../decisions.md`, 2026-12-01 kayıtları.

## Reddedilen / seçilmeyen yollar
- STT → metin modeli → TTS zinciri (<llm-proxy>): akıcı konuşma beklentisine uymuyor (Claude değerlendirmesi, ölçülmedi).
- Hazır uygulamaları (Gemini Live, ChatGPT sesli mod) denemek Claude'un önerisiydi; kullanıcı kendi sitesini yapmayı seçti.

## Yapılanlar (commit yok, git deposu değil)
- Prototip yazıldı (`../architecture.md`).
- İlk anahtar geçersizdi (`API_KEY_INVALID`, eksik/yanlış değer); düzeltilince testler geçti.
- Özette sıradan kelimeler "öğrenildi" sayılıyordu; `server.js` içindeki kural sıkılaştırıldı.
- Kullanıcı tarayıcıda kısa bir sohbet yaptı ve çalıştığını söyledi.

## Açık sorular
`../STATUS.md` → Bekleyen kararlar.
