/* =========================================================
   DinoWiki – Ortak JavaScript dosyası
   Her sayfa <body data-sayfa="..."> niteliğiyle kendini tanıtır;
   dosyanın sonundaki başlatıcı yalnızca o sayfaya ait kodu çalıştırır.

   Güvenlik notu: Ekrana yazılan tüm metinler (veri ve kullanıcı
   girdisi) textContent ile atanır; innerHTML hiç kullanılmaz.
   ========================================================= */

'use strict';

/* ---------- 1. Sabitler ---------- */
const VERI_DOSYASI = 'data.json';

const DEPOLAMA_ANAHTARLARI = {
  tema: 'dinowiki-tema',
  favoriler: 'dinowiki-favoriler',
  formTaslagi: 'dinowiki-form-taslagi'
};

const TEMALAR = { orman: 'orman', muze: 'muze' };

const ONE_CIKAN_DINOZOR_IDLERI = ['tyrannosaurus', 'triceratops', 'brachiosaurus'];

const GECERLI_DONEMLER = ['Triyas', 'Jura', 'Kretase'];
const GECERLI_BESLENMELER = ['Etçil', 'Otçul', 'Hepçil'];

// Veri bir kez çekildikten sonra tekrar ağa gitmemek için burada saklanır
let dinozorOnbellegi = null;


/* ---------- 2. Genel yardımcı fonksiyonlar ---------- */

/** Etiket, sınıf ve metinle yeni bir DOM öğesi oluşturur (metin her zaman textContent ile atanır). */
function ogeOlustur(etiketAdi, sinifAdi = '', metin = '') {
  const oge = document.createElement(etiketAdi);
  if (sinifAdi) oge.className = sinifAdi;
  if (metin !== '') oge.textContent = metin;
  return oge;
}

/** Türkçe karakterleri sadeleştirip CSS sınıfı olarak kullanılabilir hâle getirir ("Etçil" → "etcil"). */
function sinifAdinaCevir(metin) {
  const harfEslemeleri = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
  return metin
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşü]/g, (harf) => harfEslemeleri[harf]);
}

/** Aramada büyük/küçük harf ve Türkçe karakter farkını ortadan kaldırır. */
function aramaIcinSadelestir(metin) {
  return sinifAdinaCevir(metin.trim()).replace(/\s+/g, ' ');
}

/** Sayıyı Türkçe biçimde yazar (12.3 → "12,3"). */
function sayiyiBicimlendir(sayi) {
  return sayi.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
}

/** localStorage'dan JSON okur; erişim engelliyse veya veri bozuksa varsayılanı döndürür. */
function depodanOku(anahtar, varsayilanDeger) {
  try {
    const hamVeri = localStorage.getItem(anahtar);
    return hamVeri === null ? varsayilanDeger : JSON.parse(hamVeri);
  } catch (hata) {
    return varsayilanDeger;
  }
}

/** localStorage'a JSON yazar; gizli sekme gibi durumlarda sessizce devam eder. */
function depoyaYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch (hata) {
    console.warn('Tarayıcı depolamasına yazılamadı:', hata);
  }
}

/** Ekranın altında birkaç saniyelik kısa bir bildirim gösterir. */
let bildirimZamanlayicisi = null;
function anlikBildirimGoster(mesaj) {
  let bildirim = document.querySelector('.anlik-bildirim');
  if (!bildirim) {
    bildirim = ogeOlustur('div', 'anlik-bildirim');
    bildirim.setAttribute('role', 'status');
    document.body.append(bildirim);
  }
  bildirim.textContent = mesaj;
  bildirim.classList.add('gorunur');

  clearTimeout(bildirimZamanlayicisi);
  bildirimZamanlayicisi = setTimeout(() => bildirim.classList.remove('gorunur'), 2200);
}


/* ---------- 3. Tema (Orman / Müze modu) ---------- */

/** Kayıtlı temayı döndürür; kayıt yoksa işletim sisteminin tercihine bakar. */
function baslangicTemasiniBul() {
  const kayitliTema = depodanOku(DEPOLAMA_ANAHTARLARI.tema, null);
  if (kayitliTema === TEMALAR.orman || kayitliTema === TEMALAR.muze) return kayitliTema;

  const karanlikTercihEdiliyor = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return karanlikTercihEdiliyor ? TEMALAR.muze : TEMALAR.orman;
}

/** Temayı classList ile uygular ve tema düğmesinin metnini günceller. */
function temayiUygula(tema) {
  const muzeModuAcik = tema === TEMALAR.muze;
  document.documentElement.classList.toggle('muze-modu', muzeModuAcik);

  const temaDugmesi = document.querySelector('.tema-dugmesi');
  if (!temaDugmesi) return;

  temaDugmesi.setAttribute('aria-pressed', String(muzeModuAcik));
  temaDugmesi.querySelector('.tema-ikon').textContent = muzeModuAcik ? '🌿' : '🏛️';
  temaDugmesi.querySelector('.tema-yazi').textContent = muzeModuAcik ? 'Orman Modu' : 'Müze Modu';
}

function temaDugmesiniHazirla() {
  const temaDugmesi = document.querySelector('.tema-dugmesi');
  if (!temaDugmesi) return;

  temaDugmesi.addEventListener('click', () => {
    const muzeModuAcik = document.documentElement.classList.contains('muze-modu');
    const yeniTema = muzeModuAcik ? TEMALAR.orman : TEMALAR.muze;
    temayiUygula(yeniTema);
    depoyaYaz(DEPOLAMA_ANAHTARLARI.tema, yeniTema);
  });
}


/* ---------- 4. Mobil menü ---------- */

function mobilMenuyuHazirla() {
  const ustBolum = document.querySelector('.site-header');
  const menuDugmesi = document.querySelector('.menu-dugmesi');
  if (!ustBolum || !menuDugmesi) return;

  const menuyuAyarla = (acikMi) => {
    ustBolum.classList.toggle('menu-acik', acikMi);
    menuDugmesi.setAttribute('aria-expanded', String(acikMi));
    menuDugmesi.setAttribute('aria-label', acikMi ? 'Menüyü kapat' : 'Menüyü aç');
  };

  menuDugmesi.addEventListener('click', () => {
    menuyuAyarla(!ustBolum.classList.contains('menu-acik'));
  });

  // Bir bağlantıya tıklanınca menüyü kapat
  ustBolum.querySelectorAll('.nav-baglanti').forEach((baglanti) => {
    baglanti.addEventListener('click', () => menuyuAyarla(false));
  });

  // Escape tuşu menüyü kapatır ve odağı düğmeye geri verir
  document.addEventListener('keydown', (olay) => {
    if (olay.key === 'Escape' && ustBolum.classList.contains('menu-acik')) {
      menuyuAyarla(false);
      menuDugmesi.focus();
    }
  });
}


/* ---------- 5. Favoriler (localStorage) ---------- */

function favorileriGetir() {
  const favoriler = depodanOku(DEPOLAMA_ANAHTARLARI.favoriler, []);
  return Array.isArray(favoriler) ? favoriler : [];
}

function favorideMi(dinozorId) {
  return favorileriGetir().includes(dinozorId);
}

/** Dinozoru favorilere ekler veya çıkarır; yeni durumu (eklendiyse true) döndürür. */
function favoriDurumunuDegistir(dinozorId) {
  const favoriler = favorileriGetir();
  const sira = favoriler.indexOf(dinozorId);

  if (sira === -1) {
    favoriler.push(dinozorId);
  } else {
    favoriler.splice(sira, 1);
  }

  depoyaYaz(DEPOLAMA_ANAHTARLARI.favoriler, favoriler);
  return sira === -1;
}

function favoriDugmesiniGuncelle(dugme, favorideMiDurumu, dinozorAdi) {
  dugme.classList.toggle('favoride', favorideMiDurumu);
  dugme.setAttribute('aria-pressed', String(favorideMiDurumu));
  dugme.textContent = favorideMiDurumu ? '★ Favorilerde' : '☆ Favorilere Ekle';
  dugme.setAttribute(
    'aria-label',
    favorideMiDurumu ? `${dinozorAdi} dinozorunu favorilerden çıkar` : `${dinozorAdi} dinozorunu favorilere ekle`
  );
}

/**
 * Bir kart listesindeki favori düğmelerini tek bir dinleyiciyle yönetir (olay delegasyonu).
 * degisinceCalistir: favori değiştikten sonra sayfanın yapması gerekenler (sayaç, liste yenileme vb.)
 */
function favoriTiklamalariniDinle(kartKapsayici, degisinceCalistir) {
  kartKapsayici.addEventListener('click', (olay) => {
    const dugme = olay.target.closest('.favori-dugmesi');
    if (!dugme) return;

    const { dinozorId, dinozorAdi } = dugme.dataset;
    const eklendi = favoriDurumunuDegistir(dinozorId);
    favoriDugmesiniGuncelle(dugme, eklendi, dinozorAdi);
    anlikBildirimGoster(eklendi ? `${dinozorAdi} favorilere eklendi ★` : `${dinozorAdi} favorilerden çıkarıldı`);

    if (degisinceCalistir) degisinceCalistir();
  });
}


/* ---------- 6. Veri çekme (fetch + async/await) ---------- */

async function dinozorlariGetir() {
  if (dinozorOnbellegi) return dinozorOnbellegi;

  const yanit = await fetch(VERI_DOSYASI);
  if (!yanit.ok) {
    throw new Error(`Veri dosyası okunamadı (HTTP ${yanit.status}).`);
  }

  const veri = await yanit.json();
  if (!Array.isArray(veri)) {
    throw new Error('Veri dosyasının biçimi beklenenden farklı.');
  }

  dinozorOnbellegi = veri;
  return veri;
}

/** Kart alanında "yükleniyor", "hata" veya "boş" durumunu gösterir. */
function durumMesajiGoster(kapsayici, durumTuru, mesaj, eylem = null) {
  const kutu = ogeOlustur('div', `durum-mesaji durum-${durumTuru}`);

  if (durumTuru === 'yukleniyor') {
    const cark = ogeOlustur('span', 'yukleniyor-cark');
    cark.setAttribute('aria-hidden', 'true');
    kutu.append(cark);
  }

  kutu.append(ogeOlustur('p', '', mesaj));

  if (eylem) {
    const eylemDugmesi = ogeOlustur('button', 'buton buton-ikincil', eylem.metin);
    eylemDugmesi.type = 'button';
    eylemDugmesi.addEventListener('click', eylem.calistir);
    kutu.append(eylemDugmesi);
  }

  kapsayici.setAttribute('aria-busy', String(durumTuru === 'yukleniyor'));
  kapsayici.replaceChildren(kutu);
}

/** Hata nesnesinden kullanıcıya gösterilecek anlaşılır bir mesaj üretir. */
function hataMesajiOlustur(hata) {
  const dosyadanAcildi = window.location.protocol === 'file:';
  if (dosyadanAcildi) {
    return 'Dinozor verisi yüklenemedi. Sayfayı doğrudan dosyadan açtığın için tarayıcı data.json dosyasını engelliyor olabilir; VS Code Live Server ile açmayı dene.';
  }
  return `Dinozor verisi yüklenemedi. İnternet bağlantını kontrol edip tekrar dene. (${hata.message})`;
}


/* ---------- 7. Dinozor kartı oluşturma ---------- */

/**
 * Bir dinozorun kartta gösterilebilecek görsellerini sırayla döndürür.
 * Canlandırma çizimi varsa ilk sırada o, ardından iskelet fotoğrafı gelir.
 */
function gorselGorunumleriniBul(dinozor) {
  const iskelet = {
    dugmeYazisi: '🦴 İskeleti gör',
    dosya: dinozor.gorsel,
    aciklama: dinozor.gorselAciklama || `${dinozor.ad} fosilinin fotoğrafı`,
    kaynak: dinozor.gorselKaynak,
    baglanti: dinozor.gorselBaglanti
  };
  if (!dinozor.canlandirma) return [iskelet];

  const canlandirma = {
    dugmeYazisi: '🦖 Canlandırmayı gör',
    dosya: dinozor.canlandirma,
    aciklama: dinozor.canlandirmaAciklama || `${dinozor.ad} canlandırma çizimi`,
    kaynak: dinozor.canlandirmaKaynak,
    baglanti: dinozor.canlandirmaBaglanti
  };
  return [canlandirma, iskelet];
}

/** Seçilen görünümü (çizim veya iskelet) kartın görsel alanına yerleştirir. */
function gorselGorunumunuUygula(gorselAlani, gorunum) {
  const gorsel = gorselAlani.querySelector('img');
  const kaynakNotu = gorselAlani.querySelector('.gorsel-kaynak');
  const kaynakBaglantisi = kaynakNotu.querySelector('a');

  gorselAlani.classList.remove('gorsel-yok');
  gorsel.alt = gorunum.aciklama;
  gorsel.src = gorunum.dosya;

  kaynakNotu.hidden = !gorunum.kaynak;
  kaynakBaglantisi.textContent = gorunum.kaynak || '';
  if (gorunum.baglanti) kaynakBaglantisi.href = gorunum.baglanti;
}

/**
 * Bir dinozor nesnesinden kart öğesi oluşturur.
 * enUzunMetre: boyut çubuğunun oranını hesaplamak için listedeki en uzun dinozorun boyu.
 */
function dinozorKartiOlustur(dinozor, enUzunMetre, siraNo = 0) {
  const kart = ogeOlustur('article', 'dino-kart');
  kart.style.animationDelay = `${Math.min(siraNo, 12) * 60}ms`;

  // Görsel alanı: görsel yüklenemezse "gorsel-yok" sınıfı yedek görünümü açar
  const gorselAlani = ogeOlustur('figure', 'dino-gorsel');
  gorselAlani.dataset.basHarf = dinozor.ad.charAt(0);

  const gorsel = document.createElement('img');
  gorsel.loading = 'lazy';
  gorsel.width = 800;
  gorsel.height = 500;
  gorsel.addEventListener('error', () => gorselAlani.classList.add('gorsel-yok'));
  gorselAlani.append(gorsel);

  // Görselin sahibi ve lisansı (CC lisanslarının istediği atıf), Wikimedia sayfasına bağlantılı
  const kaynakNotu = ogeOlustur('figcaption', 'gorsel-kaynak');
  const kaynakBaglantisi = ogeOlustur('a');
  kaynakBaglantisi.target = '_blank';
  kaynakBaglantisi.rel = 'noopener noreferrer';
  kaynakNotu.append(kaynakBaglantisi);
  gorselAlani.append(kaynakNotu);

  // Canlandırma çizimi varsa önce o gösterilir; düğme iskelet fotoğrafıyla arasında geçiş yapar
  const gorunumler = gorselGorunumleriniBul(dinozor);
  let etkinGorunumSirasi = 0;
  gorselGorunumunuUygula(gorselAlani, gorunumler[etkinGorunumSirasi]);

  if (gorunumler.length > 1) {
    const gecisDugmesi = ogeOlustur('button', 'gorunum-dugmesi', gorunumler[1].dugmeYazisi);
    gecisDugmesi.type = 'button';
    gecisDugmesi.addEventListener('click', () => {
      // Düğmede her zaman "diğer" görünümün adı yazar
      gecisDugmesi.textContent = gorunumler[etkinGorunumSirasi].dugmeYazisi;
      etkinGorunumSirasi = etkinGorunumSirasi === 0 ? 1 : 0;
      gorselGorunumunuUygula(gorselAlani, gorunumler[etkinGorunumSirasi]);
    });
    gorselAlani.append(gecisDugmesi);
  }

  // Kart gövdesi
  const govde = ogeOlustur('div', 'dino-kart-govde');

  const ustSatir = ogeOlustur('div', 'dino-kart-ust');
  const baslikAlani = ogeOlustur('div');
  baslikAlani.append(
    turBasligiOlustur(dinozor),
    ogeOlustur('p', 'dino-alt-bilgi', `${dinozor.zaman} · ${dinozor.bolge}`)
  );

  const favoriDugmesi = ogeOlustur('button', 'favori-dugmesi');
  favoriDugmesi.type = 'button';
  favoriDugmesi.dataset.dinozorId = dinozor.id;
  favoriDugmesi.dataset.dinozorAdi = dinozor.ad;
  favoriDugmesiniGuncelle(favoriDugmesi, favorideMi(dinozor.id), dinozor.ad);

  ustSatir.append(baslikAlani, favoriDugmesi);

  // Dönem ve beslenme etiketleri
  const etiketler = ogeOlustur('ul', 'etiket-listesi');
  etiketler.setAttribute('aria-label', 'Özellikler');
  [dinozor.donem, dinozor.beslenme].forEach((ozellik) => {
    const etiketOgesi = ogeOlustur('li');
    etiketOgesi.append(ogeOlustur('span', `etiket etiket-${sinifAdinaCevir(ozellik)}`, ozellik));
    etiketler.append(etiketOgesi);
  });

  const ozet = ogeOlustur('p', 'dino-ozet', dinozor.ozet);

  // Boyut karşılaştırması
  const boyutAlani = ogeOlustur('div', 'boyut-alani');
  const boyutSatiri = ogeOlustur('p', 'boyut-satiri');
  boyutSatiri.append(
    ogeOlustur('span', '', 'Uzunluk'),
    ogeOlustur('span', 'boyut-deger', `${sayiyiBicimlendir(dinozor.uzunlukMetre)} m`)
  );

  const boyutCubugu = ogeOlustur('div', 'boyut-cubugu');
  boyutCubugu.setAttribute('role', 'img');
  boyutCubugu.setAttribute('aria-label', `Rehberdeki en uzun dinozora göre boyut: ${dinozor.uzunlukMetre} metre`);
  const boyutDolgusu = ogeOlustur('span', 'boyut-dolgu');
  const oran = Math.max(4, Math.round((dinozor.uzunlukMetre / enUzunMetre) * 100));
  boyutDolgusu.style.width = `${oran}%`;
  boyutCubugu.append(boyutDolgusu);

  boyutAlani.append(
    boyutSatiri,
    boyutCubugu,
    ogeOlustur('p', 'boyut-karsilastirma', `📏 ${dinozor.karsilastirma}`)
  );

  govde.append(ustSatir, etiketler, ozet, boyutAlani);
  kart.append(gorselAlani, govde);
  return kart;
}

function enUzunDinozoruBul(dinozorlar) {
  return dinozorlar.reduce((enUzun, dinozor) =>
    dinozor.uzunlukMetre > enUzun.uzunlukMetre ? dinozor : enUzun
  );
}


/* ---------- 8. Ana sayfa ---------- */

function sayiyiGuncelle(oge, yeniMetin) {
  if (!oge) return;
  oge.textContent = yeniMetin;
  oge.classList.remove('sayi-guncellendi');
  void oge.offsetWidth; // animasyonu yeniden başlatmak için tarayıcıyı yeniden hesaplamaya zorlar
  oge.classList.add('sayi-guncellendi');
}

function favoriSayaciniGuncelle() {
  sayiyiGuncelle(document.getElementById('favori-sayisi'), String(favorileriGetir().length));
}

function anaSayfayiHazirla() {
  const oneCikanListe = document.getElementById('one-cikan-liste');
  favoriSayaciniGuncelle();
  favoriTiklamalariniDinle(oneCikanListe, favoriSayaciniGuncelle);
  anaSayfaVerisiniYukle();
}

/** Veriyi çekip istatistikleri ve öne çıkan kartları doldurur. "Tekrar dene" de bu fonksiyonu çağırır. */
async function anaSayfaVerisiniYukle() {
  const oneCikanListe = document.getElementById('one-cikan-liste');
  durumMesajiGoster(oneCikanListe, 'yukleniyor', 'Yükleniyor... Dinozorlar fosil yatağından çıkarılıyor.');

  try {
    const dinozorlar = await dinozorlariGetir();
    const enUzun = enUzunDinozoruBul(dinozorlar);

    // Özet istatistikler
    sayiyiGuncelle(document.getElementById('toplam-tur'), String(dinozorlar.length));
    sayiyiGuncelle(document.getElementById('en-uzun-tur'), `${sayiyiBicimlendir(enUzun.uzunlukMetre)} m`);
    document.getElementById('en-uzun-etiket').textContent = `En uzunu: ${enUzun.ad}`;

    // Dönem kartlarındaki tür sayıları
    document.querySelectorAll('[data-donem-sayi]').forEach((oge) => {
      const adet = dinozorlar.filter((dinozor) => dinozor.donem === oge.dataset.donemSayi).length;
      oge.textContent = `Rehberde ${adet} tür`;
    });

    // Öne çıkan dinozor kartları
    const oneCikanlar = ONE_CIKAN_DINOZOR_IDLERI
      .map((id) => dinozorlar.find((dinozor) => dinozor.id === id))
      .filter(Boolean);

    const kartlar = oneCikanlar.map((dinozor, sira) => dinozorKartiOlustur(dinozor, enUzun.uzunlukMetre, sira));
    oneCikanListe.replaceChildren(...kartlar);
    oneCikanListe.setAttribute('aria-busy', 'false');
  } catch (hata) {
    console.error(hata);
    durumMesajiGoster(oneCikanListe, 'hata', hataMesajiOlustur(hata), {
      metin: 'Tekrar dene',
      calistir: anaSayfaVerisiniYukle
    });
    document.getElementById('toplam-tur').textContent = '–';
    document.getElementById('en-uzun-tur').textContent = '–';
  }
}


/* ---------- 9. Dinozor Rehberi sayfası (arama + filtreleme) ---------- */

const filtreDurumu = {
  aramaMetni: '',
  donem: 'hepsi',
  beslenme: 'hepsi',
  sadeceFavoriler: false
};

/** Filtre grubundaki düğmelerin görünümünü (aktif/pasif) seçili değere göre ayarlar. */
function filtreDugmeleriniGuncelle(grupAdi, seciliDeger) {
  const grup = document.querySelector(`[data-filtre-grubu="${grupAdi}"]`);
  grup.querySelectorAll('.filtre-buton').forEach((dugme) => {
    const seciliMi = dugme.dataset.deger === seciliDeger;
    dugme.classList.toggle('aktif', seciliMi);
    dugme.setAttribute('aria-pressed', String(seciliMi));
  });
}

function favoriFiltresiniGuncelle() {
  const dugme = document.getElementById('sadece-favoriler');
  dugme.classList.toggle('aktif', filtreDurumu.sadeceFavoriler);
  dugme.setAttribute('aria-pressed', String(filtreDurumu.sadeceFavoriler));
}

/** Ana sayfadaki dönem bağlantılarından gelen ?donem=Jura gibi parametreleri okur. */
function adresParametreleriniUygula() {
  const parametreler = new URLSearchParams(window.location.search);
  const donem = parametreler.get('donem');
  const beslenme = parametreler.get('beslenme');

  if (GECERLI_DONEMLER.includes(donem)) filtreDurumu.donem = donem;
  if (GECERLI_BESLENMELER.includes(beslenme)) filtreDurumu.beslenme = beslenme;

  filtreDugmeleriniGuncelle('donem', filtreDurumu.donem);
  filtreDugmeleriniGuncelle('beslenme', filtreDurumu.beslenme);
}

function dinozorlariFiltrele(dinozorlar) {
  const arananMetin = aramaIcinSadelestir(filtreDurumu.aramaMetni);
  const favoriler = favorileriGetir();

  return dinozorlar.filter((dinozor) => {
    const adUyuyor = aramaIcinSadelestir(dinozor.ad).includes(arananMetin);
    const donemUyuyor = filtreDurumu.donem === 'hepsi' || dinozor.donem === filtreDurumu.donem;
    const beslenmeUyuyor = filtreDurumu.beslenme === 'hepsi' || dinozor.beslenme === filtreDurumu.beslenme;
    const favoriUyuyor = !filtreDurumu.sadeceFavoriler || favoriler.includes(dinozor.id);
    return adUyuyor && donemUyuyor && beslenmeUyuyor && favoriUyuyor;
  });
}

function filtreleriSifirla() {
  filtreDurumu.aramaMetni = '';
  filtreDurumu.donem = 'hepsi';
  filtreDurumu.beslenme = 'hepsi';
  filtreDurumu.sadeceFavoriler = false;

  document.getElementById('arama-girdisi').value = '';
  filtreDugmeleriniGuncelle('donem', 'hepsi');
  filtreDugmeleriniGuncelle('beslenme', 'hepsi');
  favoriFiltresiniGuncelle();
  history.replaceState(null, '', window.location.pathname);
  rehberListesiniCiz();
}

function rehberListesiniCiz() {
  const liste = document.getElementById('dinozor-listesi');
  const sonucOzeti = document.getElementById('sonuc-ozeti');
  if (!dinozorOnbellegi) return;

  const tumDinozorlar = dinozorOnbellegi;
  const enUzunMetre = enUzunDinozoruBul(tumDinozorlar).uzunlukMetre;
  const sonuclar = dinozorlariFiltrele(tumDinozorlar);

  sonucOzeti.textContent = `${tumDinozorlar.length} türden ${sonuclar.length} tanesi gösteriliyor.`;

  if (sonuclar.length === 0) {
    const favoriYok = filtreDurumu.sadeceFavoriler && favorileriGetir().length === 0;
    const mesaj = favoriYok
      ? 'Henüz favori dinozorun yok. Kartlardaki "☆ Favorilere Ekle" düğmesiyle ekleyebilirsin.'
      : 'Seçtiğin filtrelere uyan dinozor bulunamadı. Aramayı değiştirmeyi ya da filtreleri temizlemeyi dene.';
    durumMesajiGoster(liste, 'bos', mesaj, { metin: 'Filtreleri temizle', calistir: filtreleriSifirla });
    return;
  }

  const kartlar = sonuclar.map((dinozor, sira) => dinozorKartiOlustur(dinozor, enUzunMetre, sira));
  liste.replaceChildren(...kartlar);
  liste.setAttribute('aria-busy', 'false');
}

function rehberOlaylariniBagla() {
  const aramaGirdisi = document.getElementById('arama-girdisi');
  const filtrePaneli = document.getElementById('filtre-paneli');
  const liste = document.getElementById('dinozor-listesi');

  // 1) input: her tuş vuruşunda anlık arama
  aramaGirdisi.addEventListener('input', (olay) => {
    filtreDurumu.aramaMetni = olay.target.value;
    rehberListesiniCiz();
  });

  // 2) click: dönem / beslenme / favori filtreleri (tek dinleyiciyle olay delegasyonu)
  filtrePaneli.addEventListener('click', (olay) => {
    const filtreDugmesi = olay.target.closest('.filtre-buton');
    if (filtreDugmesi) {
      const grupAdi = filtreDugmesi.parentElement.dataset.filtreGrubu;
      filtreDurumu[grupAdi] = filtreDugmesi.dataset.deger;
      filtreDugmeleriniGuncelle(grupAdi, filtreDugmesi.dataset.deger);
      rehberListesiniCiz();
      return;
    }

    if (olay.target.closest('#sadece-favoriler')) {
      filtreDurumu.sadeceFavoriler = !filtreDurumu.sadeceFavoriler;
      favoriFiltresiniGuncelle();
      rehberListesiniCiz();
      return;
    }

    if (olay.target.closest('#filtreleri-temizle')) {
      filtreleriSifirla();
    }
  });

  // 3) click: kartlardaki favori düğmeleri. "Sadece Favorilerim" açıkken çıkarılan kart listeden düşer.
  favoriTiklamalariniDinle(liste, () => {
    if (filtreDurumu.sadeceFavoriler) rehberListesiniCiz();
  });
}

function rehberSayfasiniHazirla() {
  adresParametreleriniUygula();
  rehberOlaylariniBagla();
  rehberVerisiniYukle();
}

/** Veriyi çekip listeyi çizer. "Tekrar dene" düğmesi, olayları ikinci kez bağlamamak için yalnızca bunu çağırır. */
async function rehberVerisiniYukle() {
  const liste = document.getElementById('dinozor-listesi');
  durumMesajiGoster(liste, 'yukleniyor', 'Yükleniyor... Dinozor rehberi hazırlanıyor.');

  try {
    await dinozorlariGetir();
    rehberListesiniCiz();
  } catch (hata) {
    console.error(hata);
    document.getElementById('sonuc-ozeti').textContent = '';
    durumMesajiGoster(liste, 'hata', hataMesajiOlustur(hata), {
      metin: 'Tekrar dene',
      calistir: rehberVerisiniYukle
    });
  }
}


/* ---------- 10. İletişim formu (doğrulama + taslak) ---------- */

const AD_SOYAD_DESENI = /^[A-Za-zÇĞİÖŞÜçğıöşü\s'.-]+$/;
const E_POSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Bir form alanını kontrol eder; hata varsa mesajını, yoksa boş metin döndürür. */
function alanHatasiniBul(alan) {
  const etiket = alan.dataset.etiket || 'Bu alan';

  if (alan.type === 'checkbox') {
    return alan.checked ? '' : 'Göndermek için bu kutuyu işaretlemelisin.';
  }

  const deger = alan.value.trim();

  if (alan.required && deger === '') {
    return alan.tagName === 'SELECT' ? 'Lütfen bir dönem seç.' : `${etiket} boş bırakılamaz.`;
  }

  const enAzUzunluk = Number(alan.getAttribute('minlength')) || 0;
  if (deger.length < enAzUzunluk) {
    return `${etiket} en az ${enAzUzunluk} karakter olmalı (şu an ${deger.length}).`;
  }

  const enFazlaUzunluk = Number(alan.getAttribute('maxlength')) || Infinity;
  if (deger.length > enFazlaUzunluk) {
    return `${etiket} en fazla ${enFazlaUzunluk} karakter olabilir.`;
  }

  if (alan.name === 'adSoyad' && !AD_SOYAD_DESENI.test(deger)) {
    return 'Ad Soyad yalnızca harflerden oluşmalı.';
  }

  if (alan.type === 'email' && (alan.validity.typeMismatch || !E_POSTA_DESENI.test(deger))) {
    return 'Geçerli bir e-posta adresi gir (örn. ad@ornek.com).';
  }

  return '';
}

/** Hata mesajını alanın hemen altındaki <p> öğesine textContent ile yazar. */
function alanHatasiniGoster(alan, hataMesaji) {
  const hataOgesi = document.getElementById(`${alan.id}-hata`);
  if (hataOgesi) hataOgesi.textContent = hataMesaji;
  alan.classList.toggle('gecersiz', hataMesaji !== '');
  alan.setAttribute('aria-invalid', String(hataMesaji !== ''));
}

function alaniDogrula(alan) {
  const hataMesaji = alanHatasiniBul(alan);
  alanHatasiniGoster(alan, hataMesaji);
  return hataMesaji === '';
}

function karakterSayaciniGuncelle(aciklamaAlani) {
  const sayac = document.getElementById('aciklama-sayac');
  const enFazla = aciklamaAlani.getAttribute('maxlength');
  sayac.textContent = `${aciklamaAlani.value.length} / ${enFazla}`;
}

/** Onay kutusu dışındaki alanları taslak olarak localStorage'a kaydeder. */
function formTaslaginiKaydet(form) {
  const taslak = {};
  form.querySelectorAll('input:not([type="checkbox"]), select, textarea').forEach((alan) => {
    taslak[alan.name] = alan.value;
  });
  depoyaYaz(DEPOLAMA_ANAHTARLARI.formTaslagi, taslak);
}

function formTaslaginiYukle(form) {
  const taslak = depodanOku(DEPOLAMA_ANAHTARLARI.formTaslagi, null);
  if (!taslak || typeof taslak !== 'object') return;

  let doluAlanVar = false;
  Object.entries(taslak).forEach(([alanAdi, deger]) => {
    const alan = form.elements.namedItem(alanAdi);
    if (alan && typeof deger === 'string' && deger !== '') {
      alan.value = deger;
      doluAlanVar = true;
    }
  });

  if (doluAlanVar) {
    document.getElementById('taslak-notu').textContent = 'Önceki taslağın geri yüklendi.';
  }
}

function iletisimSayfasiniHazirla() {
  const form = document.getElementById('oneri-formu');
  const bildirimAlani = document.getElementById('form-bildirim');
  const aciklamaAlani = document.getElementById('aciklama');
  const alanlar = Array.from(form.querySelectorAll('input, select, textarea'));

  formTaslaginiYukle(form);
  karakterSayaciniGuncelle(aciklamaAlani);

  // input: yazarken sayaç, taslak kaydı ve (daha önce hata gösterilmişse) canlı yeniden doğrulama
  form.addEventListener('input', (olay) => {
    const alan = olay.target;
    if (alan === aciklamaAlani) karakterSayaciniGuncelle(aciklamaAlani);
    if (alan.classList.contains('gecersiz')) alaniDogrula(alan);
    bildirimAlani.hidden = true;
    formTaslaginiKaydet(form);
  });

  // change: seçim kutusu ve onay kutusu değişince hatayı hemen güncelle
  form.addEventListener('change', (olay) => {
    if (olay.target.matches('select, input[type="checkbox"]')) alaniDogrula(olay.target);
  });

  // focusout: kullanıcı bir alandan çıkınca o alanı kontrol et (boş bırakıp geçtiyse uyar)
  form.addEventListener('focusout', (olay) => {
    const alan = olay.target;
    if (alanlar.includes(alan) && alan.type !== 'checkbox' && alan.value.trim() !== '') {
      alaniDogrula(alan);
    }
  });

  // submit: tarayıcının varsayılan gönderimini durdurup tüm alanları JS ile doğrula
  form.addEventListener('submit', (olay) => {
    olay.preventDefault();

    const gecersizAlanlar = alanlar.filter((alan) => !alaniDogrula(alan));
    if (gecersizAlanlar.length > 0) {
      gecersizAlanlar[0].focus();
      bildirimAlani.hidden = true;
      return;
    }

    const adSoyad = form.elements.namedItem('adSoyad').value.trim();
    const dinozorAdi = form.elements.namedItem('dinozorAdi').value.trim();

    // Kullanıcı girdisi içeren mesaj textContent ile yazılır (HTML olarak yorumlanmaz)
    bildirimAlani.textContent =
      `Teşekkürler ${adSoyad}! "${dinozorAdi}" önerin bize ulaştı. İnceledikten sonra rehbere ekleyeceğiz. 🦕`;
    bildirimAlani.hidden = false;

    form.reset();
    alanlar.forEach((alan) => alanHatasiniGoster(alan, ''));
    karakterSayaciniGuncelle(aciklamaAlani);
    depoyaYaz(DEPOLAMA_ANAHTARLARI.formTaslagi, null);
    document.getElementById('taslak-notu').textContent = '';
    bildirimAlani.focus();
  });

  bildirimAlani.setAttribute('tabindex', '-1');
}


/* ---------- 11. Tür ayrıntı sayfası (tur.html?id=...) ---------- */

function turAdresiOlustur(dinozorId) {
  return `tur.html?id=${encodeURIComponent(dinozorId)}`;
}

/** Kart başlığı: türün adı, ayrıntı sayfasına giden bir bağlantıdır. */
function turBasligiOlustur(dinozor) {
  const baslik = ogeOlustur('h3', 'dino-ad');
  const baglanti = ogeOlustur('a', 'dino-ad-baglanti', dinozor.ad);
  baglanti.href = turAdresiOlustur(dinozor.id);
  baglanti.title = `${dinozor.ad} kayıt fişini aç`;
  baslik.append(baglanti);
  return baslik;
}

/** Kimlik fişine "başlık – değer" satırı ekler; değer yoksa satırı atlar. */
function kimlikSatiriEkle(liste, baslik, deger) {
  if (!deger) return;
  const satir = ogeOlustur('div', 'kimlik-satiri');
  satir.append(ogeOlustur('dt', '', baslik), ogeOlustur('dd', '', deger));
  liste.append(satir);
}

/** Ayrıntı sayfasındaki bantlı fotoğraf: görsel, başlığı ve kaynak notu. */
function turFotografiOlustur(dinozor, gorunum, baslik) {
  const cerceve = ogeOlustur('div', 'tur-foto');
  const gorselAlani = ogeOlustur('figure', 'dino-gorsel');
  gorselAlani.dataset.basHarf = dinozor.ad.charAt(0);

  const gorsel = document.createElement('img');
  gorsel.width = 800;
  gorsel.height = 500;
  gorsel.addEventListener('error', () => gorselAlani.classList.add('gorsel-yok'));

  const kaynakNotu = ogeOlustur('figcaption', 'gorsel-kaynak');
  const kaynakBaglantisi = ogeOlustur('a');
  kaynakBaglantisi.target = '_blank';
  kaynakBaglantisi.rel = 'noopener noreferrer';
  kaynakNotu.append(kaynakBaglantisi);

  gorselAlani.append(gorsel, kaynakNotu);
  gorselGorunumunuUygula(gorselAlani, gorunum);
  cerceve.append(gorselAlani, ogeOlustur('p', 'tur-foto-baslik', baslik));
  return cerceve;
}

/** Önceki / sonraki türe giden bağlantıyı oluşturur. */
function turGezinmeBaglantisiOlustur(dinozor, yon) {
  const metin = yon === 'onceki' ? `← ${dinozor.ad}` : `${dinozor.ad} →`;
  const baglanti = ogeOlustur('a', `tur-gezinme-baglanti tur-gezinme-${yon}`, metin);
  baglanti.href = turAdresiOlustur(dinozor.id);
  baglanti.setAttribute('aria-label', `${yon === 'onceki' ? 'Önceki' : 'Sonraki'} tür: ${dinozor.ad}`);
  return baglanti;
}

/** Seçilen türün kayıt fişini (başlık, fotoğraflar, kimlik bilgileri, notlar) çizer. */
function turDetayiniCiz(kapsayici, dinozorlar, dinozor) {
  const sira = dinozorlar.indexOf(dinozor);
  document.title = `${dinozor.ad} | DinoWiki`;

  // Başlık alanı
  const ust = ogeOlustur('header', 'tur-ust');
  const baslikAlani = ogeOlustur('div');
  const kayitNo = String(sira + 1).padStart(2, '0');
  baslikAlani.append(
    ogeOlustur('p', 'ust-baslik', `Kayıt No. ${kayitNo} · ${dinozor.donem} dönemi`),
    ogeOlustur('h1', 'tur-ad', dinozor.ad)
  );
  if (dinozor.adAnlami) {
    baslikAlani.append(ogeOlustur('p', 'tur-anlam', `Adının anlamı: “${dinozor.adAnlami}”`));
  }

  const etiketler = ogeOlustur('ul', 'etiket-listesi');
  etiketler.setAttribute('aria-label', 'Özellikler');
  [dinozor.donem, dinozor.beslenme].forEach((ozellik) => {
    const etiketOgesi = ogeOlustur('li');
    etiketOgesi.append(ogeOlustur('span', `etiket etiket-${sinifAdinaCevir(ozellik)}`, ozellik));
    etiketler.append(etiketOgesi);
  });
  baslikAlani.append(etiketler);

  const favoriDugmesi = ogeOlustur('button', 'favori-dugmesi');
  favoriDugmesi.type = 'button';
  favoriDugmesi.dataset.dinozorId = dinozor.id;
  favoriDugmesi.dataset.dinozorAdi = dinozor.ad;
  favoriDugmesiniGuncelle(favoriDugmesi, favorideMi(dinozor.id), dinozor.ad);
  ust.append(baslikAlani, favoriDugmesi);

  // Fotoğraflar: canlandırma çizimi ve iskelet yan yana
  const gorunumler = gorselGorunumleriniBul(dinozor);
  const fotoBasliklari = gorunumler.length > 1 ? ['Canlandırma çizimi', 'İskelet fotoğrafı'] : ['İskelet fotoğrafı'];
  const fotograflar = ogeOlustur('div', 'tur-fotograflar');
  gorunumler.forEach((gorunum, gorunumSirasi) => {
    fotograflar.append(turFotografiOlustur(dinozor, gorunum, fotoBasliklari[gorunumSirasi]));
  });

  // Kimlik fişi
  const kimlik = ogeOlustur('section', 'kimlik-fisi');
  kimlik.append(ogeOlustur('h2', '', 'Kimlik fişi'));
  const kimlikListesi = ogeOlustur('dl', 'kimlik-listesi');
  kimlikSatiriEkle(kimlikListesi, 'Dönem', dinozor.donem);
  kimlikSatiriEkle(kimlikListesi, 'Yaşadığı zaman', dinozor.zaman);
  kimlikSatiriEkle(kimlikListesi, 'Beslenme', dinozor.beslenme);
  kimlikSatiriEkle(kimlikListesi, 'Uzunluk', `${sayiyiBicimlendir(dinozor.uzunlukMetre)} m (${dinozor.karsilastirma})`);
  kimlikSatiriEkle(kimlikListesi, 'Ağırlık', dinozor.agirlik);
  kimlikSatiriEkle(kimlikListesi, 'Fosil bölgesi', dinozor.bolge);
  kimlikSatiriEkle(kimlikListesi, 'Grup', dinozor.grup);
  kimlikSatiriEkle(kimlikListesi, 'Adlandırılma', dinozor.adlandirma);
  kimlik.append(kimlikListesi);

  // Saha notları: kısa özet ve ayrıntı paragrafları
  const notlar = ogeOlustur('section', 'tur-notlar');
  notlar.append(ogeOlustur('h2', '', 'Saha notları'), ogeOlustur('p', 'tur-ozet', dinozor.ozet));
  (Array.isArray(dinozor.detay) ? dinozor.detay : []).forEach((paragraf) => {
    notlar.append(ogeOlustur('p', '', paragraf));
  });

  const govde = ogeOlustur('div', 'tur-govde');
  govde.append(notlar, kimlik);

  // Önceki / sonraki tür (liste başa ve sona sarar)
  const gezinme = ogeOlustur('nav', 'tur-gezinme');
  gezinme.setAttribute('aria-label', 'Diğer türler');
  const onceki = dinozorlar[(sira - 1 + dinozorlar.length) % dinozorlar.length];
  const sonraki = dinozorlar[(sira + 1) % dinozorlar.length];
  gezinme.append(turGezinmeBaglantisiOlustur(onceki, 'onceki'), turGezinmeBaglantisiOlustur(sonraki, 'sonraki'));

  kapsayici.setAttribute('aria-busy', 'false');
  kapsayici.replaceChildren(ust, fotograflar, govde, gezinme);
}

/** Adresteki ?id= değerine göre türü bulup çizer. "Tekrar dene" de bu fonksiyonu çağırır. */
async function turVerisiniYukle() {
  const kapsayici = document.getElementById('tur-detay');
  durumMesajiGoster(kapsayici, 'yukleniyor', 'Yükleniyor... Kayıt fişi arşivden getiriliyor.');

  try {
    const dinozorlar = await dinozorlariGetir();
    const arananId = new URLSearchParams(window.location.search).get('id');
    const dinozor = dinozorlar.find((aday) => aday.id === arananId);

    if (!dinozor) {
      durumMesajiGoster(kapsayici, 'bos', 'Bu kayıt arşivde bulunamadı. Rehberden bir tür seçebilirsin.', {
        metin: 'Rehbere dön',
        calistir: () => { window.location.href = 'turler.html'; }
      });
      return;
    }

    turDetayiniCiz(kapsayici, dinozorlar, dinozor);
  } catch (hata) {
    console.error(hata);
    durumMesajiGoster(kapsayici, 'hata', hataMesajiOlustur(hata), {
      metin: 'Tekrar dene',
      calistir: turVerisiniYukle
    });
  }
}

function turSayfasiniHazirla() {
  favoriTiklamalariniDinle(document.getElementById('tur-detay'));
  turVerisiniYukle();
}


/* ---------- 12. Başlatıcı ---------- */

// Tema, sayfa yüklenir yüklenmez uygulanır (script "defer" ile yüklendiği için DOM hazırdır)
temayiUygula(baslangicTemasiniBul());

function uygulamayiBaslat() {
  temaDugmesiniHazirla();
  mobilMenuyuHazirla();

  const sayfa = document.body.dataset.sayfa;
  if (sayfa === 'ana-sayfa') anaSayfayiHazirla();
  if (sayfa === 'turler') rehberSayfasiniHazirla();
  if (sayfa === 'iletisim') iletisimSayfasiniHazirla();
  if (sayfa === 'tur') turSayfasiniHazirla();
}

uygulamayiBaslat();
