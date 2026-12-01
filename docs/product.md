# Ürün

## Amaç (kullanıcının istediği)
Kullanıcının kendi İngilizcesini, yapay zekâ mentörle canlı sohbet ederek geliştirmesi.

- Cambly benzeri bir site ya da platform; şimdilik web sitesi.
- Deneyim telefon konuşması ya da yüz yüze sohbet gibi olmalı. Yazıya çevir → yanıtla → seslendir zinciri bu beklentiyi karşılamıyor.
- Mentör sorular sorabilmeli, ne üzerine konuşulacağını sormalı.
- Kullanıcı tıkandığında yardım etmeli, kendisi de konu açabilmeli.
- Yapılan hataları hatırlamalı, nelerin öğrenildiğini bilmeli.
- Şimdilik tek kullanıcı. Başkalarına açılırsa ödeme yöntemleri vb. o zaman düşünülecek.
- Gemini AI Studio anahtarı ve Live API ile denenecek.

## Sorulan: uygulamada kota gösterimi
Kullanıcı kota bilgisinin alınıp uygulamada gösterilip gösterilemeyeceğini sordu (2026-12-01). Henüz yapılması istenmedi.

- Okunan dokümanlarda (rate-limits, Live API referansı, api-errors, 2026-12-01) AI Studio anahtarıyla limit ya da kalan kota sorgulayan bir API yok; kota AI Studio sayfasında görülüyor: https://aistudio.google.com/rate-limit . Google Cloud kota/izleme API'leri araştırılmadı.
- Limitler anahtar başına değil proje başına. Günlük limit Pasifik saatiyle gece yarısı sıfırlanıyor. Ücretsiz Live limitinin sayısı dokümanda yok.
- Live mesajlarında `usageMetadata` (token sayıları) geliyor; testte görüldü. Uygulama kendi tüketimini ve ders süresini sayabilir. Değerlerin tur başına mı birikimli mi olduğu dokümanda yazmıyor; ölçülmeli.
- Kendi sayacı aynı projedeki başka kullanımı görmez; "kalan kota" diye gösterilmemeli.
- Claude önerisi: ekranda bugünkü ders süresi ve token tüketimi, AI Studio kota sayfasına bağlantı, kota hatasında (429) anlaşılır mesaj. Live bağlantısında kota dolunca ne döndüğü dokümanda bulunamadı.

## Konuşulan, istenmemiş
- Konuşan yüz (avatar): "yüz yüze" görünümü için ayrı bir katman gerekir. Claude'un önerisi önce sesi oturtmak; kullanıcı bu konuda karar vermedi.
- Telaffuz geri bildirimi, ders planı, ilerleme ekranı: istenmedi, tasarlanmadı.
