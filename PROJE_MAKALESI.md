# Öğrenci Bütçe ve Harcama Takip Paneli — Proje Makalesi

## 1. Problem Tanımı
Üniversite öğrencileri (özellikle yurt ve kampüs yaşamında) aylık burs, harçlık, yemek, ulaşım ve dijital abonelikleri dağınık notlarda takip ettiği için ay sonunu görmekte zorlanmaktadır. Harici hesap, sunucu veya kurulum istemeyen, tarayıcıda çalışan sade bir panele ihtiyaç vardır.

## 2. Çözüm Mimarisi
Sunucu, veritabanı veya harici API anahtarı gerektirmeyen, HTML5 + CSS3 + Vanilla JS tabanlı tek sayfa web uygulaması. Veriler `localStorage` üzerinde şema doğrulamalı JSON olarak saklanır.

Katmanlar:
- **Arayüz:** `index.html` ve `styles.css` (koyu/açık tema, ızgara, mobil/masaüstü, yazdırma)
- **Durum:** `app.js` olayları bağlar; özet, liste, grafik ve filtreleri günceller
- **Veri:** `js/storage.js` güvenli JSON parse, tip kontrolü ve varsayılan duruma dönüş
- **Görünüm modülleri:** liste, kategori, özet, SVG grafik/trend, filtre, örnek veri, üyelikler, gelir planı, kredi kartı ve ekstre, aktarım, kısayollar

JSON yedekleme, CSV dışa aktarma ve JSON içe aktarma desteklenir. İçe aktarmadan önce kayıt/abonelik/kart özeti gösterilir. Bozuk veri uygulamayı çökertmez.

Üye sistemi `js/users.js` ile yürür. Her üyenin bütçe verisi `data:<userId>` altında tutulur. Eski `ogrenci_butce_v1` kaydı silinmez; ilk açılışta varsayılan üyeye kopyalanır.

## 3. Teknolojiler ve Sürümler
- HTML5, CSS3 (CSS Variables, Grid/Flexbox)
- Vanilla JavaScript (ES2022+)
- Tarayıcı `localStorage`, Blob/File API ve saf SVG
- Dış grafik veya UI kütüphanesi yoktur

## 4. Dört İlke
- **Güvenlik:** Kullanıcı girdileri `textContent` ile yazılır; JSON şema doğrulanır; CSV formül enjeksiyonu tırnak + tek tırnak ile etkisizleştirilir.
- **Performans:** Liste ve etiket güncellemeleri `DocumentFragment` kullanır; arama bellek içi ve kısa gecikmelidir; grafikler saf SVG’dir.
- **UX:** Boş durumda örnek veri yükleme, silmede Undo, %80 uyarı ve %100 aşım rozetleri vardır.
- **Tasarım:** Tema değişkenleri, kontrast, `focus-visible` odak halkası; 375px ve 1280px+ görünümlerde taşmasız düzen.

## 5. Hedef Kitle ve Kazanımlar
- **Hedef Kitle:** Yurt ve kampüste yaşayan ön lisans/lisans öğrencileri.
- **Kazanımlar:** Günlük güvenli harcama limiti ve bugün önerilen harcama hesabı, kategori bazlı görsel dağılım, XSS/CSV güvenlik korumaları ve yedekleme alışkanlığı.
- **Aylık üyelikler:** Abonelikler eklenir, aktif/pasif yapılır; seçili ayda vadesi gelenler çift kayıt olmadan gider yazılır.
- **Gelir planı:** KYK gibi yatırma günü kuralları tanımlanır; ay seçimine göre beklenen/gerçekleşen gelir ve kalan bakiye güncellenir.
- **Kredi Kartı ve Ekstre:** Kart limiti, kesim ve son ödeme günü kaydedilir; nakit yetmediğinde harcama kredi kartına yazılır. Kullanılan limit, kalan limit, %80/%100 doluluk rozeti ve güncel ekstre borcu nakit bakiyeden ayrı izlenir. Ekstre dönemindeki harcamalar düzenlenip Undo ile silinebilir; kısmi veya tam ödeme kart borcunu düşürür ve istenirse ana bütçeye gider yazılır.
- **Kart taksiti:** Kart harcamasına 1, 3, 6, 9 veya 12 taksit seçilir; sonraki dönemlerin ekstre özetinde beklenen taksit tutarı görünür. Eski kayıtlarda taksit yoksa tek çekim kabul edilir.
- **İçe aktarma önizlemesi:** JSON seçilince kayıt, abonelik ve kart sayıları onaydan önce gösterilir. Aynı gün, aynı tutar ve aynı açıklama girilirse tek satırlık çift kayıt uyarısı çıkar.
- **Geldi / Yaklaşıyor:** Aylık üyelik, KYK/burs yatırma günü ve kart kesim/son ödeme için kalan gün hesaplanır; bugün gelenler ve 3 gün içinde yaklaşanlar panelde rozet ve liste olarak görünür.
- **Üye izolasyonu:** Üye oluşturma, giriş, değiştirme ve çıkış vardır. Gelir/gider, bütçe, kategoriler, abonelikler, gelir kuralları, kart kayıtları ve tema aktif üyeye aittir. Yedekleme ve sıfırlama yalnızca o üyeyi etkiler.

## 6. 3 Adımlık Demo
1. `index.html` dosyasını tarayıcıda açın; üye oluşturun veya giriş yapın. Boş listede **Örnek veri yükle** ile yurt/kampüs kayıtlarını getirin.
2. Gelir veya gider ekleyin; arama ve filtrelerle listeyi süzün; silinen kaydı **Geri al** ile kurtarın.
3. Kategori dağılımı, harcama trendi ve bütçe rozetini inceleyin; JSON veya CSV yedek alın.

Ayrıntılı çalıştırma notları `README.md` içindedir.
