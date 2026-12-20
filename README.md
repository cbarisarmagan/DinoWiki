# 🦖 DinoWiki – Mezozoik Dinozor Rehberi

**Canlı site:** https://cbarisarmagan.github.io/DinoWiki/
**GitHub deposu:** https://github.com/KULLANICI-ADI/DinoWiki

> CEN303 Web Mobil Programlama – Final Projesi
> Ad Soyad: ____________ · Öğrenci No: ____________

---

## 1. Sitenin amacı

DinoWiki, Mezozoik Çağ'ın üç döneminde (Triyas, Jura, Kretase) yaşamış dinozorları tanıtan, çok sayfalı, duyarlı (responsive) ve etkileşimli bir rehber sitesidir. Ziyaretçi dinozorları adına göre arayabilir; döneme ve beslenme türüne göre süzebilir; beğendiklerini favorilerine ekleyebilir ve rehbere eklenmesini istediği yeni bir türü form aracılığıyla önerebilir.

Site **hiçbir framework veya kütüphane kullanmadan**, yalnızca HTML5, CSS3 ve saf (vanilla) JavaScript ile yazılmıştır. Dışarıdan yalnızca Google Fonts (Fraunces ve Nunito Sans) kullanılmıştır.

## 2. Sayfalar

| Sayfa | Açıklama |
|---|---|
| `index.html` – Ana Sayfa | Giriş bölümü; toplam tür, favori sayısı ve en uzun dinozoru gösteren özet kartı; Triyas/Jura/Kretase dönem kartları (her birinde o dönemdeki tür sayısı ve rehberi o döneme göre süzülmüş açan bağlantı); `data.json`'dan çekilen 3 öne çıkan dinozor. |
| `turler.html` – Dinozor Rehberi | `data.json`'daki 18 dinozorun kart listesi; anlık isim araması; dönem ve beslenme filtreleri; "Sadece Favorilerim" filtresi; sonuç sayısı; boş sonuç ve hata durumları. `turler.html?donem=Jura` gibi adreslerle açıldığında filtre otomatik seçilir. |
| `iletisim.html` – Yeni Tür Öner | Ad Soyad, E-posta, Önerilen Dinozor Adı, Dönem, Açıklama ve onay kutusundan oluşan doğrulamalı form. Hatalar alanın altında gösterilir; yazılanlar taslak olarak otomatik saklanır. |

**Klasör yapısı**

```
DinoWiki/
├── index.html
├── turler.html
├── iletisim.html
├── data.json
├── README.md
├── css/
│   └── style.css
├── js/
│   └── app.js
└── img/          (dinozor görselleri)
```

## 3. Gereksinimlerin karşılandığı yerler

> Satır numaraları teslim edilen sürüme aittir; kod değişirse güncellenmelidir.

### HTML

| Gereksinim | Dosya ve satır |
|---|---|
| En az 3 ayrı sayfa | `index.html`, `turler.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | Her üç HTML dosyasında, satır 17–47 (`<header>` + `<nav>`) |
| Anlamsal etiketler (`header`, `nav`, `main`, `section`, `article`, `footer`) | `index.html` 17 (header), 35 (nav), 49 (main), 50/85/120 (section), 93/101/109 (article), 131 (footer). Dinozor kartları JS'de `<article>` olarak oluşturulur (`js/app.js` 279) |
| Meta viewport etiketi | Her üç HTML dosyasında satır 5 |
| Doğrulama nitelikleri olan form | `iletisim.html` 61–126: `required`, `type="email"` (73), `minlength`/`maxlength` (66, 84, 105) |
| Görsellerde anlamlı alt metni | Dinozor görselleri JS ile oluşturulur: `js/app.js` 287 (her fotoğrafın `data.json`'daki `gorselAciklama` alanından gelir, örn. "Carnegie Doğa Tarihi Müzesi'nde sergilenen Tyrannosaurus rex iskeleti"). Logodaki dekoratif SVG `aria-hidden="true"` ile gizlenmiştir. |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | Tüm sayfalar yalnızca `css/style.css` dosyasını kullanır (HTML satır 11) |
| CSS değişkenleri (`:root`) | 18 (Orman/aydınlık tema), 54 (`:root.muze-modu`, karanlık tema) |
| Flexbox | 284 (`.header-ic`), 358 (`.ana-nav`), 809 (`.filtre-paneli`), 581 (`.dino-kart`) |
| CSS Grid | 444 (`.hero-ic`), 506 (`.donem-grid`), 575 (`.kart-grid`), 955 (`.iletisim-duzen`) |
| En az 2 kırılma noktalı medya sorgusu | 1167 (tablet, 640px), 1197 (menü genişliği, 860px), 1227 (masaüstü, 1024px) |
| Mobilde açılıp kapanan menü | 321 (`.menu-dugmesi`), 358 ve 376 (`.ana-nav`, `.menu-acik .ana-nav`) |
| Transition / animasyon | `transition`: 98 ve sonrası birçok yerde; `@keyframes`: 1120 (`yukselerek-gel`), 1131 (`cubuk-dol`), 1140 (`don`, yükleniyor çarkı), 1146 (`nabiz`) |
| `:hover` ve `:focus` durumları | 136, 146 (genel odak çerçevesi), 215 (butonlar), 593 (kart), 854 (`input:focus`) |
| Ek: Görsel yüklenemezse yedek görünüm | 600 (`.dino-gorsel`, sabit `aspect-ratio`), 623 ve sonrası (`.gorsel-yok`) |
| Ek: Fotoğraf sahibi/lisans notu | 624 (`.gorsel-kaynak`) |
| Ek: Hareket azaltma tercihi | 1153 (`prefers-reduced-motion`) |

### JavaScript – DOM ve olaylar (`js/app.js`)

| Gereksinim | Satır |
|---|---|
| Harici .js dosyası, satır içi olay yok | Tüm HTML dosyalarında `<script src="js/app.js" defer>`; hiçbir HTML'de `onclick`/`onsubmit` yoktur |
| `addEventListener` ile en az 3 farklı olay | `click` 124, 146, 152, 206, 254, 532 · `input` 526, 682 · `submit` 704 · `change` 691 · `focusout` 696 · `keydown` 156 · `error` 291 |
| Diziden `createElement` ile dinamik öğe oluşturma | 35 (`ogeOlustur` yardımcı fonksiyonu), 278 (`dinozorKartiOlustur`) |
| Arama / filtreleme | 468 (`dinozorlariFiltrele`), 520 (`rehberOlaylariniBagla`) |
| `classList` ile görünüm değiştirme | 110, 141, 192, 444, 451, 629 (tema, mobil menü, favori düğmesi, aktif filtreler, hatalı alan) |

### JavaScript – veri

| Gereksinim | Satır |
|---|---|
| `fetch` + `async/await` ile `data.json` okuma | 222 (`dinozorlariGetir`) |
| Yükleniyor ve hata durumlarının gösterilmesi | 240 (`durumMesajiGoster`), 263 (`hataMesajiOlustur`), 391 ve 567 (sayfa yükleyicileri, "Tekrar dene" düğmesi) |
| `localStorage` kullanımı | 61/71 (okuma-yazma yardımcıları); tema 120; favoriler 167–190; form taslağı 646–671 |

### JavaScript – form

| Gereksinim | Satır |
|---|---|
| Gönderimde JS doğrulaması (`preventDefault`) | 704–705 |
| Hata mesajının ilgili alanın yanında gösterilmesi | 591 (`alanHatasiniBul`), 626 (`alanHatasiniGoster`, alanın altındaki `<p>` öğesine yazar) |
| Başarılı gönderimde geri bildirim | 718 (teşekkür mesajı), ardından form sıfırlanır |

### Güvenli kodlama

| Gereksinim | Açıklama |
|---|---|
| Kullanıcı girdisi `textContent` ile yazılır | Projede hiçbir yerde `innerHTML` kullanılmaz. Form teşekkür mesajı (718), hata mesajları (626) ve tüm kart metinleri `textContent` ile atanır. |
| API anahtarı | Dış API kullanılmadı; veri projedeki `data.json` dosyasından okunur, dolayısıyla gizlenecek anahtar yoktur. |

### Kod yönetimi

- Düzenli klasör yapısı: `css/`, `js/`, `img/`
- Değişken ve fonksiyon adları Türkçe ve açıklayıcıdır (`dinozorKartiOlustur`, `favoriDurumunuDegistir`, `alanHatasiniGoster` vb.)
- `js/app.js` bölümlere ayrılmıştır: sabitler, yardımcılar, tema, menü, favoriler, veri, kartlar, ana sayfa, rehber, form, başlatıcı

## 4. Veri kaynağı

Tüm dinozor bilgileri projedeki **`data.json`** dosyasındadır (18 tür). Her kayıtta şu alanlar vardır:

`id`, `ad`, `donem`, `zaman`, `beslenme`, `uzunlukMetre`, `karsilastirma`, `bolge`, `gorsel`, `gorselAciklama`, `gorselKaynak`, `gorselBaglanti`, `ozet`

Uzunluklar yaklaşık değerlerdir ve popüler bilim kaynaklarındaki ortalama tahminlere dayanır.

**Görseller:** `img/` klasöründeki 18 fotoğraf, ilgili Wikipedia maddelerinde kullanılan ana görsellerdir ve **Wikimedia Commons**'tan alınmıştır. Görseller kart oranına (16:10) sığdırılmak için yeniden boyutlandırılmış, boş kalan kenarlar görselin bulanık hâli veya beyazla doldurulmuştur. Her kartın köşesinde fotoğrafın yazarı ve lisansı yazar (lisansların istediği atıf); tam liste aşağıdadır. Görsel yüklenemezse kart, dinozorun baş harfini gösteren yedek bir görünüm kullanır.

| Dinozor | Fotoğraf sahibi | Lisans | Kaynak |
|---|---|---|---|
| Tyrannosaurus rex | ScottRobertAnselmo | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tyrannosaurus_Rex_Holotype.jpg) |
| Triceratops | IJReid | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Triceratops_herd_AM.jpg) |
| Brachiosaurus | Matt Wedel | CC BY 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brachiosaurus_mount.jpg) |
| Stegosaurus | Maidment ve ark. / NHM London | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Journal.pone.0138352.g001A.jpg) |
| Diplodocus | ScottRobertAnselmo | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:CM_Diplodocus.jpg) |
| Allosaurus | The Wookies | CC BY 2.5 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:WLA_hmns_Allosaurus_White_Background.jpg) |
| Ceratosaurus | Jens Lallensack | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ceratosaurus_mount_utah_museum_1.jpg) |
| Velociraptor | Eduard Solà Vázquez | CC BY 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Velociraptor_skeleton_white_background.jpg) |
| Spinosaurus | 3blindMies | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FSAC-KK-11888.jpg) |
| Ankylosaurus | Tim Evanson | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ankylosaur_head_-_cast_-_Custer_County_Montana_-_Museum_of_the_Rockies_-_2013-07-08.jpg) |
| Parasaurolophus | Zissoudisctrucker | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FMNH_Parasaurolophus_fossil.jpg) |
| Iguanodon | Ben2 | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Iguanodon_de_Bernissart_IRSNB_01.JPG) |
| Gallimimus | Fernando Losada Rodríguez | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gallimimus_bullatus.001_-_Natural_History_Museum_of_London.JPG) |
| Oviraptor | Internet Archive Book Images | Kamu malı | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Oviraptor_holotype.jpg) |
| Coelophysis | James St. John | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Coelophysis_bauri_mount.jpg) |
| Plateosaurus | FunkMonk | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Plateosaurus_Skelett_2.jpg) |
| Eoraptor | Rjcastillo | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Eoraptor_Lunensis_20250105.jpg) |
| Herrerasaurus | ★Kumiko★ | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Herrerasaurus_skeleton.jpg) |

## 5. Yerelde çalıştırma

`fetch` ile `data.json` okunduğu için `index.html` dosyaya çift tıklanarak açıldığında tarayıcı veriyi engelleyebilir. Yerelde **VS Code Live Server** eklentisiyle açın. Bu durumda site, kullanıcıya bunu anlatan bir hata mesajı gösterir.

## 6. Ekran görüntüleri

| Görünüm | Masaüstü | Telefon |
|---|---|---|
| Ana Sayfa | ![Ana sayfa masaüstü](img/ekran/ana-sayfa-masaustu.png) | ![Ana sayfa telefon](img/ekran/ana-sayfa-telefon.png) |
| Dinozor Rehberi | ![Rehber masaüstü](img/ekran/rehber-masaustu.png) | ![Rehber telefon](img/ekran/rehber-telefon.png) |
| Tür Öner | ![Form masaüstü](img/ekran/form-masaustu.png) | ![Form telefon](img/ekran/form-telefon.png) |
| Müze (karanlık) modu | ![Karanlık mod](img/ekran/muze-modu.png) | |

## 7. Yapay zekâ kullanım beyanı

> *Taslak – kendi kullanımına göre düzenle.*

Bu projede **Claude (Anthropic)** yapay zekâ aracından yararlanılmıştır:

- **Fikir aşaması:** Proje konusu seçilirken farklı konu önerileri alındı; DinoWiki konusu tarafımdan seçildi.
- **Kod:** Sayfa yapısı, `css/style.css` ve `js/app.js` dosyalarının ilk sürümü, tarafımdan hazırlanan ayrıntılı bir istem (gereksinim listesi) doğrultusunda yapay zekâ ile oluşturuldu.
- **Görseller:** Uygun lisanslı fotoğrafların Wikimedia Commons'ta bulunması, indirilmesi ve kart oranına getirilmesi yapay zekâ yardımıyla yapıldı.
- **Veri:** `data.json` içindeki dinozor bilgilerinin ilk metinleri yapay zekâ ile yazıldı; ____________ (kontrol ettiğin kaynak) ile karşılaştırıldı.
- **Benim katkım:** ____________ (ör. görsellerin seçilmesi, renk ve metin düzenlemeleri, eklediğin/değiştirdiğin özellikler, test, GitHub ve yayına alma).

Kodun tamamını okudum, her bölümün ne yaptığını anlıyorum ve gerekirse açıklayabilirim.
