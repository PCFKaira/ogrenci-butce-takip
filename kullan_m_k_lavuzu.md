# Öğrenci Bütçe & Harcama Takibi — Kullanım Kılavuzu

Bu kılavuz, **Öğrenci Bütçe & Harcama Takibi** web uygulamasının kurulumunu, temel kullanım akışını ve tüm modüllerini adım adım açıklar.

- **GitHub Deposu:** https://github.com/PCFKaira/ogrenci-butce-takip
- **Canlı Demo (GitHub Pages):** https://pcfkaira.github.io/ogrenci-butce-takip/

---

## 1. Hızlı Başlangıç

### Yöntem A: Canlı Site (Kurulumsuz)
Tarayıcı üzerinden doğrudan şu adrese gidin:
`https://pcfkaira.github.io/ogrenci-butce-takip/`

### Yöntem B: Yerel Sunucuda Çalıştırma
Depoyu bilgisayarınıza indirdikten sonra proje klasöründe terminal açıp şu komutu çalıştırın:

```bash
python -m http.server 8766 --bind 127.0.0.1
```

Ardından tarayıcıda şu adresi açın:
`http://127.0.0.1:8766/index.html`

> **Not:** Uygulama saf HTML5, CSS3 ve Vanilla JavaScript ile geliştirilmiştir. Tüm veriler tarayıcının `localStorage` alanında saklanır; harici bir sunucu veya veritabanı kurulumu gerekmez.

---

## 2. Üyelik ve Veri İzolasyonu

Uygulamada birden fazla kullanıcı kendi bütçesini birbirinden tamamen bağımsız şekilde yönetebilir:

1. **Üye Oluşturma:** Kullanıcı oluşturma ekranından yeni bir profil oluşturun.
2. **Giriş / Üye Değiştirme:** İstediğiniz profile geçiş yapabilir veya çıkış yapabilirsiniz.
3. **Veri İzolasyonu:** Her üyenin gelir/gider kayıtları, aylık bütçesi, abonelikleri, gelir planı, kredi kartı/ekstre bilgileri ve tema tercihi `localStorage` içinde ayrı anahtarlar (`namespace`) altında tutulur. Bir üyenin verisi diğer üyede görünmez.

---

## 3. Temel Modüller ve Kullanım

### A) Gelir ve Gider Ekleme
- Ana formdan **Gelir** veya **Gider** türünü seçin.
- Kategori, açıklama, tutar ve tarih bilgilerini girin.
- Harcamayı **Nakit/Banka** veya **Kredi Kartı** olarak işaretleyebilirsiniz.
- Aynı gün, aynı tutar ve aynı açıklama ile mükerrer giriş yapıldığında uygulama **çift kayıt uyarısı** verir.

### B) Günlük Güvenli Harcama Limiti
- Özet panelinde seçili ayın kalan gün sayısına ve mevcut bütçeye göre **Bugün önerilen harcama** tutarı otomatik hesaplanır.
- Nakit bakiye sıfır veya altına indiğinde sistem kullanıcıyı **Kredi Kartı / Ekstre** bölümüne yönlendirir.

### C) Gelir Planı (Yatırma Gününe Göre)
- **KYK Bursu (ayın 9'u)** veya **ay sonu bursu** gibi düzenli gelirler için gün bazlı kurallar tanımlayabilirsiniz.
- Belirlenen gün geldiğinde gelir kalemi takip edilir ve uyarı listesinde gösterilir.

### D) Aylık Üyelikler / Abonelikler
- Düzenli ödemeleri (ör. Cursor, müzik/yayın abonelikleri) tutar, kategori ve yenilenme günüyle ekleyin.
- **Ödeme Yöntemi Bağlantısı:** Abonelik için **Kredi Kartı** seçildiğinde, vadesi gelip işlendiğinde tutar ana nakit bakiyeden düşmez; doğrudan kredi kartı ekstresine ve kullanılan limite yansıtılır.

### E) Kredi Kartı, Ekstre ve Taksit Yönetimi
- **Kart Ayarları:** Kart adı (ör. Bankkart Genç), toplam limit, hesap kesim günü (1–31) ve son ödeme günü (1–31) girilir.
- **Limit Takibi:** Kullanılan limit, kalan kullanılabilir limit, doluluk çubuğu ve güncel ekstre borcu nakit bakiyeden **ayrı** hesaplanır.
- **Taksit Desteği:** Kart harcamalarında `1, 3, 6, 9, 12` taksit seçilebilir; sonraki dönem ekstre özetlerinde beklenen taksit tutarı görüntülenir.
- **Borç Ödeme:** Ekstre bölümünden kısmi veya tam ödeme yapılabilir; ödeme sonrasında güncel borç düşer.

### F) "Geldi / Yaklaşıyor" Uyarı Sistemi
- Yaklaşan (≤ 3 gün) veya günü gelen abonelikler, gelir yatış günleri ve kredi kartı kesim/son ödeme tarihleri panelde rozet ve liste olarak gösterilir.

---

## 4. Veri Yedekleme ve İçe / Dışa Aktarma

- **JSON Dışa Aktarma:** Aktif üyenin tüm verilerini tek dosya halinde yedekler.
- **JSON İçe Aktarma:** Dosya seçildiğinde onaydan önce içerik özeti (kayıt, abonelik ve kart sayıları) **önizleme** olarak gösterilir.
- **CSV Dışa Aktarma:** İşlem listesini tablo programlarında açılacak şekilde dışa aktarır (formül enjeksiyonuna karşı korumalıdır).
- **Güvenli Sıfırlama:** Yalnızca aktif üyenin verilerini sıfırlar; diğer üyelerin verileri etkilenmez.

---

## 5. Arayüz, Tema ve Kısayollar

- **Açık / Koyu Tema:** Üst bardaki tema butonu ile geçiş yapılabilir.
- **Duyarlı Tasarım:** `375px` mobil ve `1280px+` masaüstü ekranlarda taşmasız çalışır.
- **Yazdırma:** Üst bardaki **Yazdır** butonu ile rapor görünümü alınabilir.
- **Kısayollar:** **Kısayollar** butonu üzerinden desteklenen klavye kısayolları görüntülenebilir.