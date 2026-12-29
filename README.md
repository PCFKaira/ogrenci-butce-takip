# Öğrenci Bütçe & Harcama Takip Paneli

- **Öğrenci:** Mehmet Kayra Erdoğan (GitHub: PCFKaira)
- **Kurum:** Bartın Üniversitesi — Bartın Meslek Yüksekokulu, Elektronik ve Otomasyon Bölümü
- **Teknoloji:** HTML5, CSS3 (Custom Properties, Grid/Flexbox), Vanilla JS (ES2022+), `localStorage` (0 dış bağımlılık)
- **Demo açılışı:** `index.html` dosyasını tarayıcıda açın. Kurulum, sunucu veya API anahtarı gerekmez.

Yurt ve kampüs yaşamındaki burs, harçlık, yemek, ulaşım ve abonelik harcamalarını tarayıcıda yerel olarak takip eden tek sayfalık paneldir. Veriler `localStorage` üzerinde şema doğrulamalı JSON olarak saklanır.

## Özellikler

- Gelir/gider ekleme, düzenleme, silme ve kısa süreli geri alma (Undo)
- Varsayılan ve özel kategori etiketleri
- Aylık bütçe, kalan bakiye ve günlük güvenli limit
- Bugün önerilen harcama: seçili ayın kalan günü ve gelir/bütçe durumuna göre; nakit 0 veya altındaysa kredi kartı/ekstre yönlendirmesi
- Aylık üyelikler: ekleme, düzenleme, silme, aktif/pasif; ödeme yöntemi Nakit/Banka veya Kredi Kartı; vadesi gelen nakit üyelikler gider, kart üyelikleri ekstre ve kullanılan limite işlenir
- Yatırma gününe göre gelir planı: beklenen/gerçekleşen gelir ve seçili aya göre kalan bakiye
- Kredi Kartı ve Ekstre: kart adı, limit, kesim/son ödeme günü; kullanılan/kalan limit, %80/%100 doluluk rozeti; nakit bakiyeden ayrı kart harcaması; dönem ekstresi, Undo ile silme; kısmi/tam borç ödeme
- Kart taksiti: 1, 3, 6, 9 veya 12 taksit; sonraki dönem ekstre özetinde beklenen taksit tutarı
- Bütçe eşik rozetleri: normal, %80 uyarı, %100 aşım
- Saf SVG kategori dağılımı ve günlük/aylık harcama trendi
- Bellek içi arama; tür, kategori ve tarih aralığı filtresi
- Tek tıkla yurt/kampüs örnek verisi yükleme ve temizleme
- JSON yedekleme, CSV dışa aktarma, JSON içe aktarma ve güvenli sıfırlama
- JSON içe aktarma önizlemesi (kayıt/abonelik/kart sayısı) ve aynı gün + tutar + açıklama için çift kayıt uyarısı
- Koyu/açık tema, klavye kısayolları, yazdırma özeti
- 375px mobil ve 1280px+ masaüstü düzen
- Geldi / Yaklaşıyor uyarıları: üyelik, gelir yatırma ve kart kesim/son ödeme için kalan gün; bugün gelenler ve 3 gün içinde yaklaşanlar rozet/liste olarak gösterilir
- Üye bazlı izole veri: üye oluşturma, giriş, üye değiştirme ve çıkış; her üyenin kayıtları `data:<userId>` altında ayrı tutulur
- Eski tek kullanıcı `localStorage` verisi silinmez; ilk açılışta varsayılan üyeye taşınır
- JSON/CSV aktarım ve sıfırlama yalnızca aktif üyenin verisini etkiler

## 3 adımlık demo rehberi

1. **Paneli açın.** `index.html` dosyasını tarayıcıda açın. Üye oluşturun veya giriş yapın. Liste boşsa “Örnek veri yükle” ile yurt/kampüs kayıtlarını tek tıkla getirin. Aylık bütçe, kalan bakiye, günlük limit, Geldi/Yaklaşıyor uyarıları ve durum rozeti üstte görünür.
2. **Kayıt ekleyin veya süzün.** Tutar girip gider/gelir kaydedin. `/` ile arama kutusuna geçin; tür, kategori veya tarih aralığıyla listeyi süzün. Yanlış silmede 8 saniye içinde **Geri al** (`u`) kullanın.
3. **Özeti inceleyip yedek alın.** Kategori dağılımı ve harcama trendini kontrol edin. `t` ile temayı değiştirin. **JSON dışa aktar** veya **CSV dışa aktar** ile yedek alın; gerekirse JSON yedekten geri yükleyin.

Kısayol listesi için `?` tuşuna veya **Kısayollar** düğmesine basın.

## Dosya yapısı

| Dosya | Görev |
| :--- | :--- |
| `index.html` | Panel yapısı ve erişilebilir formlar |
| `styles.css` | Koyu/açık tema, ızgara, mobil/masaüstü ve yazdırma |
| `app.js` | Olay bağlama, durum ve ekran güncellemesi |
| `js/storage.js` | Üye bazlı `localStorage` okuma/yazma, eski veri taşıma ve şema doğrulama |
| `js/users.js` | Üye oluşturma, giriş, oturum, üye değiştirme ve çıkış |
| `js/alerts.js` | Geldi / Yaklaşıyor kalan gün hesabı ve panel listesi |
| `js/list.js` | İşlem listesi (`DocumentFragment`, `textContent`) |
| `js/categories.js` | Kategori seçimi ve etiketler |
| `js/summary.js` | KPI, günlük limit ve eşik rozetleri |
| `js/chart.js` | Saf SVG kategori dağılımı |
| `js/trend.js` | Saf SVG günlük/aylık trend |
| `js/filters.js` | Bellek içi arama ve filtre |
| `js/sample.js` | Yurt/kampüs örnek verisi |
| `js/subscriptions.js` | Aylık üyelikler ve vade işleme |
| `js/income-plan.js` | Yatırma gününe göre gelir planı |
| `js/credit-card.js` | Kredi kartı limiti, taksit, ekstre dönemi ve borç özeti |
| `js/transfer.js` | JSON/CSV aktarım, içe aktarma önizlemesi ve CSV formül koruması |
| `js/shortcuts.js` | Klavye kısayolları ve odak yönetimi |
| `PROJE_MAKALESI.md` | Problem, mimari ve kazanımlar |

## Güvenlik notları

- Kullanıcı metinleri DOM’a `textContent` ile yazılır.
- Bozuk `localStorage` veya JSON içe aktarma uygulamayı çökertmez; geçersiz kayıtlar ayıklanır.
- Üye verileri `data:<userId>` anahtarında ayrıdır; bir üyenin kaydı diğerine yazılmaz.
- CSV dışa aktarmada `=`, `+`, `-`, `@` ile başlayan hücreler tırnaklanır ve önüne tek tırnak eklenir.
- Repoda API anahtarı, token veya `secrets` dosyası yoktur.

## Smoke test

1. `index.html` dosyasını tarayıcıda açın; üye oluşturun veya giriş yapın.
2. Geliştirici konsolunda hata olmadığını doğrulayın.
3. İki farklı üye ile farklı maaş/harcama/kart/abonelik girin; çıkış, giriş ve F5 sonrası her üyenin yalnızca kendi verisini gördüğünü kontrol edin.
4. Üyelik, gelir yatırma veya kart tarihi 3 gün içindeyse Geldi / Yaklaşıyor listesini kontrol edin.
