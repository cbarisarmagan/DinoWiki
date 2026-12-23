# 🦖 DinoWiki – Mezozoik Dinozor Rehberi

**Canlı site:** https://cbarisarmagan.github.io/DinoWiki/
**GitHub deposu:** https://github.com/cbarisarmagan/DinoWiki

> CEN303 Web Mobil Programlama – Final Projesi
> Ad Soyad: Cihangir Barış Armağan · Öğrenci No: 231401022

---

## 1. Sitenin amacı

DinoWiki, Mezozoik Çağ'ın üç döneminde (Triyas, Jura, Kretase) yaşamış dinozorları tanıtan, çok sayfalı, duyarlı (responsive) ve etkileşimli bir rehber sitesidir. Ziyaretçi dinozorları adına göre arayabilir; döneme ve beslenme türüne göre süzebilir; beğendiklerini favorilerine ekleyebilir ve rehbere eklenmesini istediği yeni bir türü form aracılığıyla önerebilir.

Site **hiçbir framework veya kütüphane kullanmadan**, yalnızca HTML5, CSS3 ve saf (vanilla) JavaScript ile yazılmıştır. Dışarıdan yalnızca Google Fonts (Caveat, Courier Prime ve Lora) kullanılmıştır.

**Tasarım fikri:** Site, bir paleontoloğun **kazı defteri** gibi tasarlanmıştır: kareli kâğıt zemin, deftere bantla yapıştırılmış fotoğraflar, el yazısı başlıklar, daktilo yazısı etiketler, mühür şeklinde dönem/beslenme damgaları, cetvel görünümlü boyut çubuğu ve işaretleme kutucuğu (☐/☒) biçiminde filtreler.

## 2. Sayfalar

| Sayfa | Açıklama |
|---|---|
| `index.html` – Ana Sayfa | Giriş bölümü; toplam tür, favori sayısı ve en uzun dinozoru gösteren özet kartı; Triyas/Jura/Kretase dönem kartları (her birinde o dönemdeki tür sayısı ve rehberi o döneme göre süzülmüş açan bağlantı); `data.json`'dan çekilen 3 öne çıkan dinozor. |
| `turler.html` – Dinozor Rehberi | `data.json`'daki 60 dinozorun kart listesi; anlık isim araması; dönem ve beslenme filtreleri; "Sadece Favorilerim" filtresi; sonuç sayısı; boş sonuç ve hata durumları. `turler.html?donem=Jura` gibi adreslerle açıldığında filtre otomatik seçilir. |
| `tur.html` – Tür Kaydı | Rehberdeki bir kartın adına tıklanınca açılan ayrıntı sayfası (`tur.html?id=tyrannosaurus`). Seçilen türün canlandırma çizimi ve iskelet fotoğrafı yan yana, kimlik fişi (dönem, zaman, beslenme, uzunluk, ağırlık, fosil bölgesi, grup, adlandırılma, adının anlamı), ayrıntılı "saha notları", favori düğmesi ve önceki/sonraki tür bağlantıları. İçerik `data.json`'dan JS ile oluşturulur; geçersiz `id` için "kayıt bulunamadı" mesajı gösterilir. |
| `iletisim.html` – Yeni Tür Öner | Ad Soyad, E-posta, Önerilen Dinozor Adı, Dönem, Açıklama ve onay kutusundan oluşan doğrulamalı form. Hatalar alanın altında gösterilir; yazılanlar taslak olarak otomatik saklanır. |

**Klasör yapısı**

```
DinoWiki/
├── index.html
├── turler.html
├── tur.html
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
| En az 3 ayrı sayfa | `index.html`, `turler.html`, `iletisim.html` ve ek olarak `tur.html` (tür ayrıntı sayfası) |
| Tüm sayfalarda ortak gezinme menüsü | Dört HTML dosyasının hepsinde, satır 18–48 (`<header>` + `<nav>`) |
| Anlamsal etiketler (`header`, `nav`, `main`, `section`, `article`, `footer`) | `index.html` 18 (header), 36 (nav), 50 (main), 51/86/121 (section), 94/102/110 (article), 132 (footer). Dinozor kartları JS'de `<article>` olarak oluşturulur (`js/app.js` 318) |
| Meta viewport etiketi | Dört HTML dosyasının hepsinde satır 5 |
| Doğrulama nitelikleri olan form | `iletisim.html` 62–127: `required`, `type="email"` (74), `minlength`/`maxlength` (67, 85, 106) |
| Görsellerde anlamlı alt metni | Dinozor görselleri JS ile oluşturulur: `js/app.js` 305 (alt metni `data.json`'daki `gorselAciklama` ve `canlandirmaAciklama` alanlarından gelir, örn. "Carnegie Doğa Tarihi Müzesi'nde sergilenen Tyrannosaurus rex iskeleti"). Logodaki dekoratif SVG `aria-hidden="true"` ile gizlenmiştir. |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | Tüm sayfalar yalnızca `css/style.css` dosyasını kullanır (HTML satır 11) |
| CSS değişkenleri (`:root`) | 23 (Orman/gündüz teması), 67 (`:root.muze-modu`, gece teması) |
| Flexbox | 327 (`.header-ic`), 403 (`.ana-nav`), 986 (`.filtre-paneli`), 660 (`.dino-kart`) |
| CSS Grid | 489 (`.hero-ic`), 572 (`.donem-grid`), 651 (`.kart-grid`), 1172 (`.iletisim-duzen`), 1595 (`.tur-fotograflar`) |
| En az 2 kırılma noktalı medya sorgusu | 1430 (tablet, 640px), 1461 (menü genişliği, 860px), 1491 (masaüstü, 1024px), 1715 (tür sayfası, 760px) |
| Mobilde açılıp kapanan menü | 367 (`.menu-dugmesi`), 403 ve 420 (`.ana-nav`, `.menu-acik .ana-nav`) |
| Transition / animasyon | `transition`: 122 ve sonrası birçok yerde; `@keyframes`: 1383 (`yukselerek-gel`), 1394 (`cubuk-dol`), 1403 (`don`, yükleniyor çarkı), 1409 (`nabiz`) |
| `:hover` ve `:focus` durumları | 161, 171 (genel odak çerçevesi), 248 (butonlar), 682 (kart), 1051 (`input:focus`) |
| Ek: Görsel yüklenemezse yedek görünüm | 707 (`.dino-gorsel`, sabit `aspect-ratio`), 734 ve sonrası (`.gorsel-yok`) |
| Ek: Fotoğraf sahibi/lisans notu | 740 (`.gorsel-kaynak`) |
| Ek: Hareket azaltma tercihi | 1416 (`prefers-reduced-motion`) |
| Ek: Canlandırma / iskelet geçiş düğmesi | 769 (`.gorunum-dugmesi`) |
| Ek: CSS sayacıyla kart numarası (`KAYIT No. 01`) | 655 (`counter-reset`), 821 (`counter()`) |
| Ek: Tür ayrıntı sayfası stilleri | 1563 (`.tur-detay`), 1651 (`.kimlik-fisi`) |

### JavaScript – DOM ve olaylar (`js/app.js`)

| Gereksinim | Satır |
|---|---|
| Harici .js dosyası, satır içi olay yok | Tüm HTML dosyalarında `<script src="js/app.js" defer>`; hiçbir HTML'de `onclick`/`onsubmit` yoktur |
| `addEventListener` ile en az 3 farklı olay | `click` 124, 146, 152, 206, 254, 348, 583 · `input` 577, 733 · `submit` 755 · `change` 742 · `focusout` 747 · `keydown` 156 · `error` 329 |
| Diziden `createElement` ile dinamik öğe oluşturma | 35 (`ogeOlustur` yardımcı fonksiyonu), 317 (`dinozorKartiOlustur`) |
| Arama / filtreleme | 519 (`dinozorlariFiltrele`), 571 (`rehberOlaylariniBagla`) |
| `classList` ile görünüm değiştirme | 110, 141, 192, 495, 502, 680 (tema, mobil menü, favori düğmesi, aktif filtreler, hatalı alan) |

### JavaScript – veri

| Gereksinim | Satır |
|---|---|
| `fetch` + `async/await` ile `data.json` okuma | 222 (`dinozorlariGetir`) |
| Ek: Adres parametresiyle (`tur.html?id=...`) ayrıntı sayfası | 842 (`turDetayiniCiz`), 918 (`turVerisiniYukle`, `URLSearchParams`); kart başlığındaki bağlantı 792 (`turBasligiOlustur`) |
| Yükleniyor ve hata durumlarının gösterilmesi | 240 (`durumMesajiGoster`), 263 (`hataMesajiOlustur`), 442 ve 618 (sayfa yükleyicileri, "Tekrar dene" düğmesi) |
| `localStorage` kullanımı | 61/71 (okuma-yazma yardımcıları); tema 120; favoriler 167–190; form taslağı 697–722 |

### JavaScript – form

| Gereksinim | Satır |
|---|---|
| Gönderimde JS doğrulaması (`preventDefault`) | 755–756 |
| Hata mesajının ilgili alanın yanında gösterilmesi | 642 (`alanHatasiniBul`), 677 (`alanHatasiniGoster`, alanın altındaki `<p>` öğesine yazar) |
| Başarılı gönderimde geri bildirim | 769 (teşekkür mesajı), ardından form sıfırlanır |

### Güvenli kodlama

| Gereksinim | Açıklama |
|---|---|
| Kullanıcı girdisi `textContent` ile yazılır | Projede hiçbir yerde `innerHTML` kullanılmaz. Form teşekkür mesajı (769), hata mesajları (677) ve tüm kart metinleri `textContent` ile atanır. |
| API anahtarı | Dış API kullanılmadı; veri projedeki `data.json` dosyasından okunur, dolayısıyla gizlenecek anahtar yoktur. |

### Kod yönetimi

- Düzenli klasör yapısı: `css/`, `js/`, `img/`
- Değişken ve fonksiyon adları Türkçe ve açıklayıcıdır (`dinozorKartiOlustur`, `favoriDurumunuDegistir`, `alanHatasiniGoster` vb.)
- `js/app.js` bölümlere ayrılmıştır: sabitler, yardımcılar, tema, menü, favoriler, veri, kartlar, ana sayfa, rehber, form, başlatıcı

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
| Tür Öner | ![Form masaüstü](img/ekran/form-masaustu.png) | ![Form telefon](img/ekran/form-telefon.png) |
| Müze (karanlık) modu | ![Karanlık mod](img/ekran/muze-modu.png) | |

## 7. Yapay zekâ kullanım beyanı

Bu projede **Claude (Anthropic)** yapay zekâ aracından yararlanılmıştır:

- **Fikir aşaması:** Proje konusu seçilirken farklı konu önerileri alındı; DinoWiki konusu tarafımdan seçildi.
- **Kod:** Sayfa yapısı, `css/style.css` ve `js/app.js` dosyalarının ilk sürümü, tarafımdan hazırlanan ayrıntılı bir istem (gereksinim listesi) doğrultusunda yapay zekâ ile oluşturuldu.
- **Görseller:** Uygun lisanslı iskelet fotoğraflarının Wikimedia Commons'ta bulunması, indirilmesi ve kart oranına getirilmesi yapay zekâ yardımıyla yapıldı.
- **Canlandırma çizimleri ve geçiş düğmesi:** Kartlara canlandırma çizimi eklenmesi ve iskelet/çizim geçiş düğmesi fikri ile çizimlerin seçimi bana aittir; düğmenin kodu ve çizimlerin hazırlanması yapay zekâ yardımıyla yapıldı.
- **Veri:** `data.json` içindeki dinozor bilgilerinin ilk metinleri yapay zekâ ile yazıldı; [Wikipedia – Dinosaur](https://en.wikipedia.org/wiki/Dinosaur) ile karşılaştırıldı.
- **Benim katkım:**site fikrinin bulunması ,görsellerin seçilmesi, renk ve metin düzenlemeleri, eklediğin/değiştirdiğin özellikler, test, GitHub ve yayına alma.

Kodun tamamını okudum, her bölümün ne yaptığını anlıyorum ve gerekirse açıklayabilirim.
