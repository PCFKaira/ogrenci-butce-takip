# Öğrenci Bütçe ve Harcama Takip Paneli — Proje Makalesi

## 1. Problem Tanımı
Üniversite öğrencileri (özellikle yurt ve kampüs yaşamında) aylık burs, harçlık, yemek, ulaşım ve dijital abonelikleri dağınık notlarda takip ettiği için ay sonunu görmekte zorlanmaktadır.

## 2. Çözüm Mimarisi
Sunucu, veritabanı veya harici API anahtarı gerektirmeyen, HTML5 + CSS3 + Vanilla JS tabanlı tek sayfa web uygulaması. Veriler `localStorage` üzerinde şema doğrulamalı JSON olarak saklanır; JSON/CSV dışa aktarma ve içe aktarma desteklenir.

## 3. Teknolojiler ve Sürümler
- HTML5, CSS3 (CSS Variables, Grid/Flexbox)
- Vanilla JavaScript (ES2022+)
- Tarayıcı `localStorage` ve Blob/File API

## 4. Hedef Kitle ve Kazanımlar
- **Hedef Kitle:** Yurt ve kampüste yaşayan ön lisans/lisans öğrencileri.
- **Kazanımlar:** Günlük güvenli harcama limiti hesabı, kategori bazlı görsel dağılım, XSS/CSV güvenlik korumaları ve yedekleme alışkanlığı.
