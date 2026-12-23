# 🦖 DinoWiki – Mezozoik Dinozor Rehberi

**Canlı site:** https://cbarisarmagan.github.io/DinoWiki/
**GitHub deposu:** https://github.com/cbarisarmagan/DinoWiki

> CEN303 Web Mobil Programlama – Final Projesi
> Ad Soyad: Cihangir Barış Armağan · Öğrenci No: 231401022

---

## 1. Sitenin amacı

DinoWiki, Mezozoik Çağ'ın üç döneminde (Triyas, Jura, Kretase) yaşamış dinozorları tanıtan, çok sayfalı, duyarlı (responsive) ve etkileşimli bir rehber sitesidir. Ziyaretçi dinozorları adına göre arayabilir; döneme ve beslenme türüne göre süzüp sıralayabilir; beğendiklerini favorilerine ekleyebilir; dönemleri okuyabilir; türleri bir zaman çizelgesinde görebilir; iki türü yan yana karşılaştırabilir ve rehbere eklenmesini istediği yeni bir türü form aracılığıyla önerebilir.

Site **hiçbir framework veya kütüphane kullanmadan**, yalnızca HTML5, CSS3 ve saf (vanilla) JavaScript ile yazılmıştır. Dışarıdan yalnızca Google Fonts (Cormorant Garamond, Cinzel ve Source Sans 3) kullanılmıştır.

**Tasarım fikri:** Site, kapanış saatinden sonra gezilen bir doğa tarihi müzesi, yani bir **gece müzesi** gibi tasarlanmıştır: koyu salon, spot ışığı altında duran sergi panoları (görseller açık renkli, aydınlatılmış bir pano üzerinde durur), pirinç plakaları andıran altın renkli küçük başlıklar ve her dönem için ayrı bir renk (Triyas kiremit, Jura yeşil, Kretase mavi). Üst menüdeki "Işıkları Aç" düğmesi aynı tasarımın açık renkli gündüz modunu açar.

**Animasyonlar ve geçişler:** Sayfalar arası geçişte eski sayfa solarken yenisi belirir (CSS `@view-transition`); bölümler ve kartlar ekrana girdikçe sırayla belirir (`IntersectionObserver` + CSS animasyonu); ana sayfadaki vitrin birkaç saniyede bir yumuşak geçişle tür değiştirir; spot ışığı fare imlecini izler; istatistikler sıfırdan sayarak yazılır; boyut ve zaman çubukları soldan dolar; sayfanın üstünde kaydırma ilerleme çubuğu vardır. İşletim sisteminde "hareketi azalt" tercihi açıksa bu animasyonların hepsi kapatılır.

## 2. Sayfalar

| Sayfa | Açıklama |
|---|---|
| `index.html` – Ana Sayfa | Giriş bölümü ve türlerin sırayla göründüğü vitrin; toplam tür, favori sayısı ve en uzun dinozoru gösteren istatistik şeridi; Triyas/Jura/Kretase dönem kartları; `data.json`'dan çekilen 3 öne çıkan dinozor; veriden hesaplanan "Rehberin En'leri" (en uzun, en kısa, en eski, en son yaşayan tür); diğer sayfalara giden "müze planı". |
| `turler.html` – Dinozor Rehberi | `data.json`'daki 60 dinozorun kart listesi; anlık isim araması; dönem ve beslenme filtreleri; sıralama (ada, uzunluğa, yaşadığı zamana göre); "Sadece Favorilerim" filtresi; sonuç sayısı; boş sonuç ve hata durumları. `turler.html?donem=Jura` gibi adreslerle açıldığında filtre otomatik seçilir. |
| `tur.html` – Tür Kaydı | Rehberdeki bir kartın adına tıklanınca açılan ayrıntı sayfası (`tur.html?id=tyrannosaurus`). Seçilen türün canlandırma çizimi ve iskelet fotoğrafı yan yana, kimlik fişi (dönem, zaman, beslenme, uzunluk, ağırlık, fosil bölgesi, grup, adlandırılma, adının anlamı), ayrıntılı "saha notları", favori ve karşılaştır düğmeleri, önceki/sonraki tür bağlantıları ve aynı dönemde yaşamış dört tür. İçerik `data.json`'dan JS ile oluşturulur; geçersiz `id` için "kayıt bulunamadı" mesajı gösterilir. |
| `donemler.html` – Dönemler | Triyas, Jura ve Kretase için ayrı "salonlar": dönemin iklimi, kıtaların durumu, bitki örtüsü ve nasıl sona erdiğini anlatan metin, dönem künyesi ve o döneme ait rehberdeki türlerin (eskiden yeniye sıralı) küçük kartları. Sonunda dinozorların kuşlarla süren soyunu anlatan kısa bir bölüm. |
| `zaman.html` – Zaman Çizelgesi | Rehberdeki her türün yaşadığı zaman aralığını 252–66 milyon yıl ölçeğinde çubuklarla gösteren çizelge. Çubukların konumu `data.json`'daki `zaman` metninden JS ile hesaplanır; beslenme türüne göre süzülebilir. |
| `karsilastir.html` – Karşılaştır | İki dinozor seçilir; yan yana sergi kartları, bir insan ve bir otobüsle aynı ölçekte uzunluk çubukları, satır satır künye tablosu ve veriden üretilen sonuç cümleleri gösterilir. Seçim adres çubuğuna yazılır (`karsilastir.html?a=velociraptor&b=argentinosaurus`). |
| `iletisim.html` – Yeni Tür Öner | Ad Soyad, E-posta, Önerilen Dinozor Adı, Dönem, Açıklama ve onay kutusundan oluşan doğrulamalı form. Hatalar alanın altında gösterilir; yazılanlar taslak olarak otomatik saklanır. |

**Klasör yapısı**

```
DinoWiki/
├── index.html
├── turler.html
├── tur.html
├── donemler.html
├── zaman.html
├── karsilastir.html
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
| En az 3 ayrı sayfa | 7 sayfa: `index.html`, `turler.html`, `tur.html`, `donemler.html`, `zaman.html`, `karsilastir.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | Yedi HTML dosyasının hepsinde, satır 20–53 (`<header>` + `<nav>`) |
| Anlamsal etiketler (`header`, `nav`, `main`, `section`, `article`, `footer`) | `index.html` 20 (header), 38 (nav), 55 (main), 56/100/136/147/158 (section), 109/117/125 (article), 190 (footer). Dinozor kartları JS'de `<article>` olarak oluşturulur (`js/app.js` 479) |
| Meta viewport etiketi | Yedi HTML dosyasının hepsinde satır 5 |
| Doğrulama nitelikleri olan form | `iletisim.html` 67–132: `required`, `type="email"` (79), `minlength`/`maxlength` (72, 90, 111) |
| Görsellerde anlamlı alt metni | Dinozor görselleri JS ile oluşturulur: `js/app.js` 466 (alt metni `data.json`'daki `gorselAciklama` ve `canlandirmaAciklama` alanlarından gelir, örn. "Carnegie Doğa Tarihi Müzesi'nde sergilenen Tyrannosaurus rex iskeleti"). Adı hemen yanında yazan küçük kart görselleri süs sayıldığı için boş `alt` alır (418). Logodaki dekoratif SVG `aria-hidden="true"` ile gizlenmiştir. |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | Tüm sayfalar yalnızca `css/style.css` dosyasını kullanır (HTML satır 11) |
| CSS değişkenleri (`:root`) | 29 (gece modu, varsayılan), 75 (`:root.gunduz-modu`, gündüz modu) |
| Flexbox | 359 (`.header-ic`), 431 (`.ana-nav`), 1397 (`.filtre-paneli`), 1096 (`.dino-kart`), 1334 (`.mini-kart`) |
| CSS Grid | 673 (`.hero-ic`), 937 (`.donem-grid`), 1091 (`.kart-grid`), 1584 (`.iletisim-duzen`), 1770 (`.tur-fotograflar`), 2074 (`.zaman-satir`), 2187 (`.duello`) |
| En az 2 kırılma noktalı medya sorgusu | 2422 (tablet, 640px), 2474 (iki sütunlu düzenler, 760px), 2524 (masaüstü, 1024px) |
| Mobilde açılıp kapanan menü | 399 (`.menu-dugmesi`), 431 ve 447 (`.ana-nav`, `.menu-acik .ana-nav`); çizgilerin çarpıya dönüşmesi 426 |
| Transition / animasyon | `transition`: 131 ve sonrası birçok yerde; `@keyframes`: 260 (`yukselerek-gel`), 294 (`sayfa-giris`), 302 (`don`, yükleniyor çarkı), 306 (`nabiz`), 311 (`cubuk-dol`), 316 (`isik-titre`), 325 (`toz-suzul`), 330 (`salla`), 335 (`parla`) |
| `:hover` ve `:focus` durumları | 175, 192 (genel odak çerçevesi), 529 (butonlar), 1106 (kart), 1439 (`input:focus`) |
| Ek: Sayfalar arası geçiş animasyonu | 274 (`@view-transition`), 278 (`::view-transition-old/new`) |
| Ek: Ekrana girince beliren öğeler | 251 (`.js .belir`, `.gorundu`); sınıfları JS ekler (`js/app.js` 189) |
| Ek: Vitrin (sırayla değişen sergi) | 713 (`.vitrin`), 751 (`.vitrin-kare`, `.etkin`) |
| Ek: Görsel yüklenemezse yedek görünüm | 1114 (`.dino-gorsel`, sabit `aspect-ratio`), 1144 ve sonrası (`.gorsel-yok`) |
| Ek: Fotoğraf sahibi/lisans notu | 1166 (`.gorsel-kaynak`) |
| Ek: Canlandırma / iskelet geçiş düğmesi | 1189 (`.gorunum-dugmesi`) |
| Ek: Yeni sayfaların stilleri | 1734 (tür kaydı), 1903 (dönemler), 1999 (zaman çizelgesi), 2159 (karşılaştır) |
| Ek: Hareket azaltma tercihi | 2609 (`prefers-reduced-motion`) |

### JavaScript – DOM ve olaylar (`js/app.js`)

| Gereksinim | Satır |
|---|---|
| Harici .js dosyası, satır içi olay yok | Tüm HTML dosyalarında `<script src="js/app.js" defer>`; hiçbir HTML'de `onclick`/`onsubmit` yoktur |
| `addEventListener` ile en az 3 farklı olay | `click` 140, 162, 168, 317, 365, 509, 646, 869, 1387, 1631, 1636 · `input` 863, 1025 · `change` 892, 1034, 1628 · `submit` 1047, 1629 · `focusout` 666, 1039 · `keydown` 172 · `scroll` 231 · `pointermove` 245 · `error` 420, 490, 1109 |
| Diziden `createElement` ile dinamik öğe oluşturma | 54 (`ogeOlustur` yardımcı fonksiyonu), 478 (`dinozorKartiOlustur`), 408 (`miniKartOlustur`), 1341 (`zamanSatiriOlustur`), 1524 (`karsilastirmayiCiz`, tablo ve çubuklar) |
| Arama / filtreleme | 803 (`dinozorlariFiltrele`), 769 (`dinozorlariSirala`), 857 (`rehberOlaylariniBagla`); zaman çizelgesi filtresi 1367 |
| `classList` ile görünüm değiştirme | 126 (tema), 157 (mobil menü), 205 (ekrana girince belirme), 224 (üst bölüm), 303 (favori düğmesi), 636 (vitrin), 779 (aktif filtreler), 972 (hatalı alan) |
| Ek: `IntersectionObserver` ile giriş animasyonu | 189 (`belirmeyeEkle`) |
| Ek: Kaydırma ilerleme çubuğu ve spot ışığı | 215 (`kaydirmaEfektleriniHazirla`), 241 (`heroIsiginiHazirla`), 253 (`sayiyiSaydir`) |
| Ek: Zamanlayıcıyla değişen vitrin | 591 (`vitriniHazirla`, `setInterval`) |

### JavaScript – veri

| Gereksinim | Satır |
|---|---|
| `fetch` + `async/await` ile `data.json` okuma | 333 (`dinozorlariGetir`) |
| Yükleniyor ve hata durumlarının gösterilmesi | 351 (`durumMesajiGoster`), 374 (`hataMesajiOlustur`); sayfa yükleyicileri ve "Tekrar dene" düğmesi: 708, 910, 1236, 1273, 1397, 1598 |
| `localStorage` kullanımı | 80/90 (okuma-yazma yardımcıları); tema 136; favoriler 278–300; form taslağı 989–1013 |
| Ek: Adres parametreleri (`URLSearchParams`) | Rehber filtresi 791; tür kaydı 1236 (`tur.html?id=...`); karşılaştırma 1598 ve 1531 (`?a=...&b=...`) |
| Ek: Veriden hesaplanan içerik | 386 (`zamanAraliginiBul`: metinden zaman aralığı), 671 (`rekorlariCiz`), 1418 (`agirligiKgOlarakBul`), 1487 (`sonucCumleleriniOlustur`) |

### JavaScript – form

| Gereksinim | Satır |
|---|---|
| Gönderimde JS doğrulaması (`preventDefault`) | 1047–1048 |
| Hata mesajının ilgili alanın yanında gösterilmesi | 934 (`alanHatasiniBul`), 969 (`alanHatasiniGoster`, alanın altındaki `<p>` öğesine yazar) |
| Başarılı gönderimde geri bildirim | 1061 (teşekkür mesajı), ardından form sıfırlanır |

### Güvenli kodlama

| Gereksinim | Açıklama |
|---|---|
| Kullanıcı girdisi `textContent` ile yazılır | Projede hiçbir yerde `innerHTML` kullanılmaz. Form teşekkür mesajı (1061), hata mesajları (969) ve tüm kart, tablo ve çizelge metinleri `textContent` ile atanır. Adres çubuğundan gelen `id`, `a`, `b` değerleri yalnızca veri dizisinde aranır; sayfaya yazılmaz. |
| API anahtarı | Dış API kullanılmadı; veri projedeki `data.json` dosyasından okunur, dolayısıyla gizlenecek anahtar yoktur. |

### Kod yönetimi

- Düzenli klasör yapısı: `css/`, `js/`, `img/`
- Değişken ve fonksiyon adları Türkçe ve açıklayıcıdır (`dinozorKartiOlustur`, `favoriDurumunuDegistir`, `alanHatasiniGoster` vb.)
- `js/app.js` 16 bölüme ayrılmıştır: sabitler, yardımcılar, tema, menü, hareket efektleri, favoriler, veri, kartlar, ana sayfa, rehber, form, tür kaydı, dönemler, zaman çizelgesi, karşılaştırma, başlatıcı
- `css/style.css` 18 bölüme ayrılmıştır; dosyanın başında içindekiler listesi vardır

## 4. Veri kaynağı

Tüm dinozor bilgileri projedeki **`data.json`** dosyasındadır (60 tür). Her kayıtta şu alanlar vardır:

`id`, `ad`, `donem`, `zaman`, `beslenme`, `uzunlukMetre`, `karsilastirma`, `bolge`, `gorsel`, `gorselAciklama`, `gorselKaynak`, `gorselBaglanti`, `canlandirma`, `canlandirmaAciklama`, `canlandirmaKaynak`, `canlandirmaBaglanti`, `ozet`, `adAnlami`, `agirlik`, `grup`, `adlandirma`, `detay` (ayrıntı sayfasındaki paragraflar)

Uzunluk ve ağırlıklar yaklaşık değerlerdir ve popüler bilim kaynaklarındaki ortalama tahminlere dayanır.

**Fotoğraflar:** `img/` klasöründeki 60 iskelet fotoğrafı, ilgili Wikipedia maddelerinde kullanılan ana görsellerdir ve **Wikimedia Commons**'tan alınmıştır. Görseller kart oranına (16:10) sığdırılmak için yeniden boyutlandırılmış, boş kalan kenarlar görselin bulanık hâli veya beyazla doldurulmuştur. Her kartın köşesinde fotoğrafın yazarı ve lisansı yazar (lisansların istediği atıf); tam liste aşağıdadır. Görsel yüklenemezse kart, dinozorun baş harfini gösteren yedek bir görünüm kullanır.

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
| Giganotosaurus | Jonathan Chen | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Giganotosaurus_at_Fernbank.jpg) |
| Carnotaurus | Packa | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Carnotaurus,_Chlup%C3%A1%C4%8D_Museum,_Prague-2.jpg) |
| Pachycephalosaurus | IJReid | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pachycephalosaurus_wyomingensis_ROM.jpg) |
| Therizinosaurus | Yuya Tamai | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Therizinosaurus_arms.jpg) |
| Deinonychus | AbstractionBlue | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Deinonychus_cast.jpg) |
| Utahraptor | Jaren Wilkey | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:BYU_Utahraptor_skeletal_mount.jpg) |
| Baryonyx | ★Kumiko★ | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Baryonyx_walkeri_mount_NMNS.jpg) |
| Edmontosaurus | MCDinosaurhunter | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Edmontosaurus_Family_Clean.png) |
| Styracosaurus | LittleLazyLass | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:StyracosaurCMN2.jpg) |
| Protoceratops | Tadek Kurpaski | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Andrewsi.jpg) |
| Argentinosaurus | Sellers ve ark. | CC BY 2.5 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Argentinosaurus_skeleton,_PLoS_ONE.png) |
| Apatosaurus | AbstractionBlue | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Apatosaurus_louisae_-_CM.jpg) |
| Dilophosaurus | Eduard Solà | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:DilophosaurusROM1.JPG) |
| Compsognathus | Zach Tirrell | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Compy.jpg) |
| Kentrosaurus | LoKiLeCh | CC BY 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Berlin_Naturkundemuseum_Dino_Eingangshalle.jpg) |
| Camarasaurus | James St. John | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Camarasaurus_lentus_Carnegie.jpg) |
| Giraffatitan | Shadowgate | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Museum_f%C3%BCr_Naturkunde_(36556352434).jpg) |
| Mamenchisaurus | Zhangzhugang | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Zigong_Dinosaur_Museum_Mamenchisaurus_hochuanensis.jpg) |
| Microraptor | Hone ve ark. | CC BY 2.5 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Microraptor_gui_holotype.png) |
| Liliensternus | Ghedoghedo | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Liliensternus_liliensterni.JPG) |
| Carcharodontosaurus | Matthew Deery | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ultimate_Dinosaurs_Carcharodontosaurus.jpg) |
| Amargasaurus | Jan Helebrant | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Amargasaurus_in_Prague_National_Museum.jpg) |
| Albertosaurus | WehaveaTrex | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Albertosaurus_sarcophagus_cast.jpg) |
| Suchomimus | Zissoudisctrucker | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:CCM_Suchomimus_2018.jpg) |
| Ouranosaurus | Bertozzo ve ark. | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ouranosaurus_MSNVE_3714.png) |
| Cryolophosaurus | Jens Lallensack | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cryolophosaurus_skeletal_mount.jpg) |
| Staurikosaurus | Kabacchi | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Staurikosaurus_pricei.jpg) |
| Tarbosaurus | Lwilcoxson | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tarbosaurus_bataar_mount_-_Dinosaur_Mysteries_exhibit.jpg) |
| Majungasaurus | Skye McDavid | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Majungasaurus_SBU_right.jpg) |
| Deinocheirus | ケラトプスユウタ | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Deinocheirus_mount.jpg) |
| Sinosauropteryx | Sam / Olai Ose / Skjaervoy | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sinosauropteryxfossil.jpg) |
| Gorgosaurus | Sebastian Bergmann | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Drumheller_150.jpg) |
| Yutyrannus | Laika ac | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Laika_ac_Dino_Kingdom_2012_(7882288828).jpg) |
| Maiasaura | Vladimír Socha | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Maiasaura_skeleton.jpg) |
| Brontosaurus | Matthew Bellemare | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brontosaurus_excelsus_remount_in_the_Peabody_Museum.jpg) |
| Torvosaurus | Etemenanki3 | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Torvosaurus_Museum_of_Ancient_Life_2.jpg) |
| Yangchuanosaurus | Laikayiu | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Yangchuanosaurus_shangyouensis.JPG) |
| Ornitholestes | Etemenanki3 | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ornitholestes_Royal_Tyrrell_2.jpg) |
| Heterodontosaurus | Daderot | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Heterodontosaurus_tucki_cast_-_University_of_California_Museum_of_Paleontology_-_Berkeley,_CA_-_DSC04696.JPG) |
| Scelidosaurus | 5of7 | CC BY-SA 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Scelidosaurus_harrisonii_(1).jpg) |
| Buriolestes | ULBRA Canoas | Kamu malı | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Foto_do_bloco_com_o_buriolestes_Foto_Flavio_Lopes_(Ufrgs).jpg) |
| Chindesaurus | Maurissauro | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chindesaurus_skeleton.png) |

**Canlandırma çizimleri:** Kartlar yalnızca iskelet göstermesin diye her türe, canlının yaşarkenki tahmini görünümünü gösteren bir çizim de eklenmiştir (`img/…-canli.jpg`). Kartta önce çizim görünür; görselin sol üstündeki düğme iskelet fotoğrafıyla çizim arasında geçiş yapar. Film kareleri telif hakkıyla korunduğu için kullanılmamış, bunun yerine Wikimedia Commons'taki serbest lisanslı paleosanat çizimleri seçilmiştir. Çizimler de 16:10 oranına getirilmiş, kenarlar beyazla doldurulmuştur. İstisnalar Eoraptor, Liliensternus ve Microraptor görselleridir: bu üç görsel proje sahibi tarafından eklenmiştir ve kaynakları belirtilmemiştir.

| Dinozor | Çizer | Lisans | Kaynak |
|---|---|---|---|
| Tyrannosaurus rex | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_reconstruction_of_Tyrannosaurus_rex_specimen_TMP_1981.006.0001_(%22Black_Beauty%22).png) |
| Triceratops | Connor Ashbridge | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Triceratops_horridus.png) |
| Brachiosaurus | Charles Nye | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brachiosaurus_altithorax_side_profile.png) |
| Stegosaurus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stegosaurus_stenops_Life_Reconstruction.png) |
| Diplodocus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Diplodocus_carnegii.jpg) |
| Allosaurus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Allosaurus_Revised.jpg) |
| Ceratosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_reconstruction_of_Ceratosaurus_nasicornis.png) |
| Velociraptor | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Velociraptor_Restoration.png) |
| Spinosaurus | Connor Ashbridge | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_reconstruction_of_Spinosaurus_aegyptiacus.png) |
| Ankylosaurus | Emily Willoughby | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ankylosaurus_magniventris_reconstruction.png) |
| Parasaurolophus | Connor Ashbridge | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_reconstruction_of_Parasaurolophus_walkeri.png) |
| Iguanodon | Davide Bonadonna | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Iguanodon_bernissartensis_(Davide_Bonadonna,_cropped).png) |
| Gallimimus | PaleoNeolitic | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gallimimus_Restoration.png) |
| Oviraptor | PaleoNeolitic | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Oviraptor_Restoration.png) |
| Coelophysis | Jeff Martz / NPS | Kamu malı | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Coelophysis_Jeff_Martz.jpg) |
| Plateosaurus | DBCLS | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:202010_Plateosaurus_engelhardti.png) |
| Eoraptor | Proje sahibi tarafından eklendi | Kaynak belirtilmedi | – |
| Herrerasaurus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Herrerasaurus_ischigualastensis_Illustration.jpg) |
| Giganotosaurus | Durbed | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Giganotosaurus_carolinii_by_durbed.jpg) |
| Carnotaurus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Carnotaurus_Reconstruction_(2022).png) |
| Pachycephalosaurus | Fred Wierum | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Pachycephalosaurus_Reconstruction.jpg) |
| Therizinosaurus | PaleoNeolitic | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Therizinosaurus_Restoration.png) |
| Deinonychus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Deinonychus_Restoration.png) |
| Utahraptor | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Utahraptor_Restoration.png) |
| Baryonyx | Connor Ashbridge | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_reconstruction_of_Baryonyx_walkeri.png) |
| Edmontosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Edmontosaurus_annectens.png) |
| Styracosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Styracosaurus_albertensis.png) |
| Protoceratops | PaleoNeolitic | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Protoceratops_andrewsi_Restoration.png) |
| Argentinosaurus | Nobu Tamura | CC BY 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Argentinosaurus_BW.jpg) |
| Apatosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Apatosaurus_louisae.png) |
| Dilophosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_reconstruction_of_Dilophosaurus_wetherilli.png) |
| Compsognathus | Nobu Tamura | CC BY 2.5 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Compsognathus_BW.jpg) |
| Kentrosaurus | Connor Ashbridge | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kentrosaurus_aethiopicus.png) |
| Camarasaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Camarasaurus_supremus_life_reconstruction.png) |
| Giraffatitan | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Giraffatitan_brancai.png) |
| Mamenchisaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mamenchisaurus_sanjiangensis.png) |
| Microraptor | Proje sahibi tarafından eklendi (model fotoğrafı) | Kaynak belirtilmedi | – |
| Liliensternus | Proje sahibi tarafından eklendi | Kaynak belirtilmedi | – |
| Carcharodontosaurus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Carcharodontosaurus.png) |
| Amargasaurus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Amargasaurus_Reconstruction_Fred_Wierum.png) |
| Albertosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Albertosaurus_sarcophagus.png) |
| Suchomimus | Connor Ashbridge | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Life_reconstruction_of_Suchomimus_tenerensis.png) |
| Ouranosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ouranosaurus_nigeriensis.png) |
| Cryolophosaurus | Danny Cicchetti | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cryolophosaurus_restoration.jpg) |
| Staurikosaurus | JohnnyMingau | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Staurikosaurus-mingau-colour.png) |
| Tarbosaurus | PaleoNeolitic | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tarbosaurus_Restoration.png) |
| Majungasaurus | Slate Weasel | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Majungasaurus_SW.png) |
| Deinocheirus | PaleoNeolitic | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Deinocheirus_Restoration.png) |
| Sinosauropteryx | Ddinodan | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sinosauropteryx_lingyuanensis.png) |
| Gorgosaurus | Leoomas | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Gorgosaurus_2022_Life_Reconstruction.png) |
| Yutyrannus | Alopesc | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Yutyrannus_huali_reconstruction.jpg) |
| Maiasaura | Connor Ashbridge | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Maiasaura_peeblesorum.png) |
| Brontosaurus | Tom Parker | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Brontosaurus_by_Tom_Parker.png) |
| Torvosaurus | Fred Wierum | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Torvosaurus_tanneri_Reconstruction.png) |
| Yangchuanosaurus | Connor Ashbridge | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Yangchuanosaurus_shangyouensis.png) |
| Ornitholestes | PaleoNeolitic | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ornitholestes_reconstruction.png) |
| Heterodontosaurus | FunkMonk | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Heterodontosaurus_restoration.jpg) |
| Scelidosaurus | Jack Mayer Wood | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Scelidosaurus_harrisonii.png) |
| Buriolestes | Audrey.m.horn | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Buriolestes_schultzi_restoration.png) |
| Chindesaurus | Ornitholestes | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chindesaurus.jpg) |

## 5. Yerelde çalıştırma

`fetch` ile `data.json` okunduğu için `index.html` dosyaya çift tıklanarak açıldığında tarayıcı veriyi engelleyebilir. Yerelde **VS Code Live Server** eklentisiyle açın. Bu durumda site, kullanıcıya bunu anlatan bir hata mesajı gösterir.

## 6. Ekran görüntüleri

| Görünüm | Masaüstü | Telefon |
|---|---|---|
| Ana Sayfa | ![Ana sayfa masaüstü](img/ekran/ana-sayfa-masaustu.png) | ![Ana sayfa telefon](img/ekran/ana-sayfa-telefon.png) |
| Dinozor Rehberi | ![Rehber masaüstü](img/ekran/rehber-masaustu.png) | ![Rehber telefon](img/ekran/rehber-telefon.png) |
| Tür Kaydı | ![Tür kaydı masaüstü](img/ekran/tur-kaydi-masaustu.png) | ![Tür kaydı telefon](img/ekran/tur-kaydi-telefon.png) |
| Dönemler | ![Dönemler masaüstü](img/ekran/donemler-masaustu.png) | ![Dönemler telefon](img/ekran/donemler-telefon.png) |
| Zaman Çizelgesi | ![Zaman çizelgesi masaüstü](img/ekran/zaman-masaustu.png) | ![Zaman çizelgesi telefon](img/ekran/zaman-telefon.png) |
| Karşılaştır | ![Karşılaştır masaüstü](img/ekran/karsilastir-masaustu.png) | ![Karşılaştır telefon](img/ekran/karsilastir-telefon.png) |
| Tür Öner | ![Form masaüstü](img/ekran/form-masaustu.png) | ![Form telefon](img/ekran/form-telefon.png) |
| Gündüz modu (ışıklar açık) | ![Gündüz modu](img/ekran/gunduz-modu.png) | |

## 7. Yapay zekâ kullanım beyanı

Bu projede **Claude (Anthropic)** yapay zekâ aracından yararlanılmıştır:

- **Fikir aşaması:** Proje konusu seçilirken farklı konu önerileri alındı; DinoWiki konusu tarafımdan seçildi.
- **Kod:** Sayfa yapısı, `css/style.css` ve `js/app.js` dosyalarının ilk sürümü, tarafımdan hazırlanan ayrıntılı bir istem (gereksinim listesi) doğrultusunda yapay zekâ ile oluşturuldu.
- **Görseller:** Uygun lisanslı iskelet fotoğraflarının Wikimedia Commons'ta bulunması, indirilmesi ve kart oranına getirilmesi yapay zekâ yardımıyla yapıldı.
- **Canlandırma çizimleri ve geçiş düğmesi:** Kartlara canlandırma çizimi eklenmesi ve iskelet/çizim geçiş düğmesi fikri ile çizimlerin seçimi bana aittir; düğmenin kodu ve çizimlerin hazırlanması yapay zekâ yardımıyla yapıldı.
- **Veri:** `data.json` içindeki dinozor bilgilerinin ilk metinleri yapay zekâ ile yazıldı; [Wikipedia – Dinosaur](https://en.wikipedia.org/wiki/Dinosaur) ile karşılaştırıldı.
- **Benim katkım:**site fikrinin bulunması ,görsellerin seçilmesi, renk ve metin düzenlemeleri, eklediğin/değiştirdiğin özellikler, test, GitHub ve yayına alma.

Kodun tamamını okudum, her bölümün ne yaptığını anlıyorum ve gerekirse açıklayabilirim.
