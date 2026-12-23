/* =========================================================
   DinoWiki – Ortak JavaScript dosyası
   Her sayfa <body data-sayfa="..."> niteliğiyle kendini tanıtır;
   dosyanın sonundaki başlatıcı yalnızca o sayfaya ait kodu çalıştırır.

   Güvenlik notu: Ekrana yazılan tüm metinler (veri ve kullanıcı
   girdisi) textContent ile atanır; innerHTML hiç kullanılmaz.
   ========================================================= */

'use strict';

// Giriş animasyonları içeriği yalnızca JavaScript çalışıyorsa gizler (CSS'te ".js .belir")
document.documentElement.classList.add('js');
const hareketAzaltilsin = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Sabitler ---------- */
const VERI_DOSYASI = 'data.json';

const DEPOLAMA_ANAHTARLARI = {
  tema: 'dinowiki-tema',
  favoriler: 'dinowiki-favoriler',
  formTaslagi: 'dinowiki-form-taslagi'
};

const TEMALAR = { gece: 'gece', gunduz: 'gunduz' };

const ONE_CIKAN_DINOZOR_IDLERI = ['tyrannosaurus', 'triceratops', 'brachiosaurus'];
const VITRIN_DINOZOR_IDLERI = ['tyrannosaurus', 'spinosaurus', 'triceratops', 'stegosaurus', 'velociraptor', 'brachiosaurus'];
const VITRIN_SURESI_MS = 4500;

// Mezozoik Çağ'ın sınırları (milyon yıl önce); zaman çizelgesinin ölçeği bunlara göre kurulur
const MEZOZOIK = { baslangic: 252, bitis: 66 };
const DONEM_SINIRLARI = [
  { ad: 'Triyas', baslangic: 252, bitis: 201 },
  { ad: 'Jura', baslangic: 201, bitis: 145 },
  { ad: 'Kretase', baslangic: 145, bitis: 66 }
];
const ZAMAN_ISARETLERI = [250, 225, 200, 175, 150, 125, 100, 75];

// Karşılaştırma sayfasındaki ölçek çiziminde kullanılan tanıdık boyutlar
const INSAN_BOYU_METRE = 1.8;
const OTOBUS_UZUNLUGU_METRE = 12;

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


/* ---------- 3. Tema (Gece müzesi / Gündüz modu) ---------- */

/** Kayıtlı temayı döndürür; kayıt yoksa müzenin varsayılanı olan gece modunu seçer. */
function baslangicTemasiniBul() {
  const kayitliTema = depodanOku(DEPOLAMA_ANAHTARLARI.tema, null);
  return kayitliTema === TEMALAR.gunduz ? TEMALAR.gunduz : TEMALAR.gece;
}

/** Temayı classList ile uygular ve tema düğmesinin metnini günceller. */
function temayiUygula(tema) {
  const isiklarAcik = tema === TEMALAR.gunduz;
  document.documentElement.classList.toggle('gunduz-modu', isiklarAcik);

  const temaDugmesi = document.querySelector('.tema-dugmesi');
  if (!temaDugmesi) return;

  temaDugmesi.setAttribute('aria-pressed', String(isiklarAcik));
  temaDugmesi.querySelector('.tema-ikon').textContent = isiklarAcik ? '🌙' : '☀️';
  temaDugmesi.querySelector('.tema-yazi').textContent = isiklarAcik ? 'Işıkları Kapat' : 'Işıkları Aç';
}

function temaDugmesiniHazirla() {
  const temaDugmesi = document.querySelector('.tema-dugmesi');
  if (!temaDugmesi) return;

  temaDugmesi.addEventListener('click', () => {
    const isiklarAcik = document.documentElement.classList.contains('gunduz-modu');
    const yeniTema = isiklarAcik ? TEMALAR.gece : TEMALAR.gunduz;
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


/* ---------- 5. Hareket ve geçiş efektleri ---------- */

let belirmeGozlemcisi = null;

/**
 * Verilen öğeleri, ekrana girdiklerinde "gorundu" sınıfı alacak şekilde izlemeye alır.
 * Asıl animasyon CSS'tedir; JavaScript yalnızca sınıfı ve sıralı gecikmeyi ayarlar.
 */
function belirmeyeEkle(ogeler) {
  const liste = Array.from(ogeler);
  liste.forEach((oge) => oge.classList.add('belir'));

  if (hareketAzaltilsin || !('IntersectionObserver' in window)) {
    liste.forEach((oge) => oge.classList.add('gorundu'));
    return;
  }

  if (!belirmeGozlemcisi) {
    belirmeGozlemcisi = new IntersectionObserver((girdiler) => {
      // Aynı anda ekrana giren öğeler sırayla belirsin diye her birine küçük bir gecikme verilir
      girdiler
        .filter((girdi) => girdi.isIntersecting)
        .forEach((girdi, sira) => {
          girdi.target.style.setProperty('--belirme-gecikmesi', `${Math.min(sira, 8) * 70}ms`);
          girdi.target.classList.add('gorundu');
          belirmeGozlemcisi.unobserve(girdi.target);
        });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  }

  liste.forEach((oge) => belirmeGozlemcisi.observe(oge));
}

/** Sayfa kaydırıldıkça üst bölümü küçültür ve en üstteki ilerleme çubuğunu doldurur. */
function kaydirmaEfektleriniHazirla() {
  const ustBolum = document.querySelector('.site-header');
  const ilerlemeCubugu = document.querySelector('.kaydirma-cubugu');
  let kareBekleniyor = false;

  const guncelle = () => {
    kareBekleniyor = false;
    const kaydirilan = window.scrollY;
    const toplam = document.documentElement.scrollHeight - window.innerHeight;
    if (ustBolum) ustBolum.classList.toggle('kaydirildi', kaydirilan > 12);
    if (ilerlemeCubugu) {
      ilerlemeCubugu.style.transform = `scaleX(${toplam > 0 ? Math.min(1, kaydirilan / toplam) : 0})`;
    }
  };

  // scroll olayı çok sık tetiklenir; hesap her kare için en fazla bir kez yapılır
  window.addEventListener('scroll', () => {
    if (kareBekleniyor) return;
    kareBekleniyor = true;
    requestAnimationFrame(guncelle);
  }, { passive: true });

  guncelle();
}

/** Ana sayfadaki spot ışığı, fare imlecini takip eder (konum CSS değişkenlerine yazılır). */
function heroIsiginiHazirla() {
  const hero = document.querySelector('.hero');
  if (!hero || hareketAzaltilsin) return;

  hero.addEventListener('pointermove', (olay) => {
    const kutu = hero.getBoundingClientRect();
    hero.style.setProperty('--isik-x', `${((olay.clientX - kutu.left) / kutu.width) * 100}%`);
    hero.style.setProperty('--isik-y', `${((olay.clientY - kutu.top) / kutu.height) * 100}%`);
  });
}

/** Bir sayıyı sıfırdan hedef değere doğru sayarak yazar (ör. 0 → 60). */
function sayiyiSaydir(oge, hedef, sonEk = '') {
  if (!oge) return;
  if (hareketAzaltilsin) {
    oge.textContent = `${sayiyiBicimlendir(hedef)}${sonEk}`;
    return;
  }

  const SURE_MS = 900;
  const tamSayiMi = Number.isInteger(hedef);
  const baslangicAni = performance.now();

  const kareCiz = (simdi) => {
    const ilerleme = Math.min(1, (simdi - baslangicAni) / SURE_MS);
    const yumusatilmis = 1 - Math.pow(1 - ilerleme, 3);
    const deger = hedef * yumusatilmis;
    oge.textContent = `${sayiyiBicimlendir(tamSayiMi ? Math.round(deger) : deger)}${sonEk}`;
    if (ilerleme < 1) requestAnimationFrame(kareCiz);
  };

  requestAnimationFrame(kareCiz);
}


/* ---------- 6. Favoriler (localStorage) ---------- */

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


/* ---------- 7. Veri çekme (fetch + async/await) ---------- */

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


/* ---------- 8. Dinozor kartı ve ortak parçalar ---------- */

/** "72–68 milyon yıl önce" gibi bir metinden başlangıç ve bitişi (milyon yıl önce) sayı olarak çıkarır. */
function zamanAraliginiBul(dinozor) {
  const sayilar = (dinozor.zaman.match(/\d+(?:[.,]\d+)?/g) || []).map((sayi) => Number(sayi.replace(',', '.')));
  if (sayilar.length === 0) return null;

  const baslangic = Math.max(...sayilar);
  const bitis = Math.min(...sayilar);
  return { baslangic, bitis, orta: (baslangic + bitis) / 2 };
}

/** Dönem ve beslenme etiketlerini (renkli plakalar) liste olarak oluşturur. */
function etiketListesiOlustur(dinozor) {
  const etiketler = ogeOlustur('ul', 'etiket-listesi');
  etiketler.setAttribute('aria-label', 'Özellikler');
  [dinozor.donem, dinozor.beslenme].forEach((ozellik) => {
    const etiketOgesi = ogeOlustur('li');
    etiketOgesi.append(ogeOlustur('span', `etiket etiket-${sinifAdinaCevir(ozellik)}`, ozellik));
    etiketler.append(etiketOgesi);
  });
  return etiketler;
}

/** Küçük sergi kartı: görsel, ad ve tek satırlık bilgi. Tıklanınca türün kaydına gider. */
function miniKartOlustur(dinozor, altBilgi = '') {
  const kart = ogeOlustur('a', 'mini-kart');
  kart.href = turAdresiOlustur(dinozor.id);

  const gorselAlani = ogeOlustur('span', 'mini-gorsel');
  gorselAlani.dataset.basHarf = dinozor.ad.charAt(0);
  const gorsel = document.createElement('img');
  gorsel.loading = 'lazy';
  gorsel.width = 800;
  gorsel.height = 500;
  gorsel.alt = ''; // ad hemen yanında yazdığı için görsel süs sayılır
  gorsel.src = dinozor.canlandirma || dinozor.gorsel;
  gorsel.addEventListener('error', () => gorselAlani.classList.add('gorsel-yok'));
  gorselAlani.append(gorsel);

  const metin = ogeOlustur('span', 'mini-metin');
  metin.append(
    ogeOlustur('span', 'mini-ad', dinozor.ad),
    ogeOlustur('span', 'mini-bilgi', altBilgi || `${dinozor.donem} · ${sayiyiBicimlendir(dinozor.uzunlukMetre)} m`)
  );

  kart.append(gorselAlani, metin);
  belirmeyeEkle([kart]);
  return kart;
}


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
function dinozorKartiOlustur(dinozor, enUzunMetre) {
  const kart = ogeOlustur('article', 'dino-kart');
  belirmeyeEkle([kart]);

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

  const etiketler = etiketListesiOlustur(dinozor);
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


/* ---------- 9. Ana sayfa ---------- */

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

/**
 * Giriş bölümündeki vitrin: seçilmiş türlerin çizimleri birkaç saniyede bir yumuşak geçişle değişir.
 * Üzerine gelindiğinde ya da klavyeyle odaklanıldığında bekler.
 */
function vitriniHazirla(dinozorlar) {
  const vitrin = document.getElementById('vitrin');
  if (!vitrin) return;

  const sergilenenler = VITRIN_DINOZOR_IDLERI
    .map((id) => dinozorlar.find((dinozor) => dinozor.id === id))
    .filter(Boolean);
  if (sergilenenler.length === 0) return;

  const kareler = sergilenenler.map((dinozor) => {
    const kare = ogeOlustur('figure', 'vitrin-kare');

    const gorsel = document.createElement('img');
    gorsel.width = 800;
    gorsel.height = 500;
    gorsel.alt = dinozor.canlandirmaAciklama || `${dinozor.ad} canlandırma çizimi`;
    gorsel.src = dinozor.canlandirma || dinozor.gorsel;

    const plaka = ogeOlustur('figcaption', 'vitrin-plaka');
    const adBaglantisi = ogeOlustur('a', 'vitrin-ad', dinozor.ad);
    adBaglantisi.href = turAdresiOlustur(dinozor.id);
    plaka.append(
      adBaglantisi,
      ogeOlustur('span', 'vitrin-bilgi', `${dinozor.donem} · ${dinozor.beslenme} · ${sayiyiBicimlendir(dinozor.uzunlukMetre)} m`)
    );
    if (dinozor.canlandirmaKaynak) plaka.append(ogeOlustur('span', 'vitrin-kaynak', dinozor.canlandirmaKaynak));

    kare.append(gorsel, plaka);
    return kare;
  });

  const noktalar = ogeOlustur('div', 'vitrin-noktalar');
  const noktaDugmeleri = sergilenenler.map((dinozor) => {
    const dugme = ogeOlustur('button', 'vitrin-nokta');
    dugme.type = 'button';
    dugme.setAttribute('aria-label', `${dinozor.ad} sergisini göster`);
    noktalar.append(dugme);
    return dugme;
  });

  let etkinSira = 0;
  const kareyiGoster = (sira) => {
    etkinSira = sira;
    kareler.forEach((kare, kareSirasi) => {
      const etkinMi = kareSirasi === sira;
      kare.classList.toggle('etkin', etkinMi);
      kare.setAttribute('aria-hidden', String(!etkinMi));
      kare.querySelector('a').tabIndex = etkinMi ? 0 : -1; // gizli karelerin bağlantısına Tab ile gidilmesin
    });
    noktaDugmeleri.forEach((dugme, dugmeSirasi) => {
      dugme.classList.toggle('etkin', dugmeSirasi === sira);
      dugme.setAttribute('aria-pressed', String(dugmeSirasi === sira));
    });
  };

  noktalar.addEventListener('click', (olay) => {
    const sira = noktaDugmeleri.indexOf(olay.target.closest('.vitrin-nokta'));
    if (sira !== -1) kareyiGoster(sira);
  });

  vitrin.replaceChildren(...kareler, noktalar);
  kareyiGoster(0);

  if (hareketAzaltilsin) return;

  let zamanlayici = null;
  const baslat = () => {
    clearInterval(zamanlayici);
    zamanlayici = setInterval(() => kareyiGoster((etkinSira + 1) % kareler.length), VITRIN_SURESI_MS);
  };
  const durdur = () => clearInterval(zamanlayici);

  vitrin.addEventListener('pointerenter', durdur);
  vitrin.addEventListener('pointerleave', baslat);
  vitrin.addEventListener('focusin', durdur);
  vitrin.addEventListener('focusout', baslat);
  baslat();
}

/** "Rehberin En'leri": en uzun, en kısa, en eski ve en son yaşayan türü veriden hesaplar. */
function rekorlariCiz(dinozorlar) {
  const liste = document.getElementById('rekor-listesi');
  if (!liste) return;

  const zamanliKayitlar = dinozorlar
    .map((dinozor) => ({ dinozor, zaman: zamanAraliginiBul(dinozor) }))
    .filter((kayit) => kayit.zaman);

  const enUzun = enUzunDinozoruBul(dinozorlar);
  const enKisa = dinozorlar.reduce((kisa, aday) => (aday.uzunlukMetre < kisa.uzunlukMetre ? aday : kisa));
  const enEski = zamanliKayitlar.reduce((eski, aday) => (aday.zaman.baslangic > eski.zaman.baslangic ? aday : eski));
  const enSon = zamanliKayitlar.reduce((son, aday) => (aday.zaman.bitis < son.zaman.bitis ? aday : son));

  const rekorlar = [
    { unvan: 'En uzun', dinozor: enUzun, deger: `${sayiyiBicimlendir(enUzun.uzunlukMetre)} metre` },
    { unvan: 'En kısa', dinozor: enKisa, deger: `${sayiyiBicimlendir(enKisa.uzunlukMetre)} metre` },
    { unvan: 'En eski', dinozor: enEski.dinozor, deger: `${sayiyiBicimlendir(enEski.zaman.baslangic)} milyon yıl önce` },
    { unvan: 'En son yaşayan', dinozor: enSon.dinozor, deger: `${sayiyiBicimlendir(enSon.zaman.bitis)} milyon yıl önce` }
  ];

  const kartlar = rekorlar.map((rekor) => {
    const kutu = ogeOlustur('div', 'rekor-kart');
    kutu.append(ogeOlustur('p', 'rekor-unvan', rekor.unvan), miniKartOlustur(rekor.dinozor, rekor.deger));
    return kutu;
  });
  liste.replaceChildren(...kartlar);
}

function anaSayfayiHazirla() {
  const oneCikanListe = document.getElementById('one-cikan-liste');
  favoriSayaciniGuncelle();
  favoriTiklamalariniDinle(oneCikanListe, favoriSayaciniGuncelle);
  heroIsiginiHazirla();
  anaSayfaVerisiniYukle();
}

/** Veriyi çekip istatistikleri, vitrini, rekorları ve öne çıkan kartları doldurur. "Tekrar dene" de bunu çağırır. */
async function anaSayfaVerisiniYukle() {
  const oneCikanListe = document.getElementById('one-cikan-liste');
  durumMesajiGoster(oneCikanListe, 'yukleniyor', 'Yükleniyor... Sergi salonunun ışıkları açılıyor.');

  try {
    const dinozorlar = await dinozorlariGetir();
    const enUzun = enUzunDinozoruBul(dinozorlar);

    // Özet istatistikler (sıfırdan sayarak yazılır)
    sayiyiSaydir(document.getElementById('toplam-tur'), dinozorlar.length);
    sayiyiSaydir(document.getElementById('en-uzun-tur'), enUzun.uzunlukMetre, ' m');
    document.getElementById('en-uzun-etiket').textContent = `En uzunu: ${enUzun.ad}`;

    // Dönem kartlarındaki tür sayıları
    document.querySelectorAll('[data-donem-sayi]').forEach((oge) => {
      const adet = dinozorlar.filter((dinozor) => dinozor.donem === oge.dataset.donemSayi).length;
      oge.textContent = `Rehberde ${adet} tür`;
    });

    vitriniHazirla(dinozorlar);
    rekorlariCiz(dinozorlar);

    // Öne çıkan dinozor kartları
    const oneCikanlar = ONE_CIKAN_DINOZOR_IDLERI
      .map((id) => dinozorlar.find((dinozor) => dinozor.id === id))
      .filter(Boolean);

    const kartlar = oneCikanlar.map((dinozor) => dinozorKartiOlustur(dinozor, enUzun.uzunlukMetre));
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


/* ---------- 10. Dinozor Rehberi sayfası (arama + filtreleme + sıralama) ---------- */

const filtreDurumu = {
  aramaMetni: '',
  donem: 'hepsi',
  beslenme: 'hepsi',
  sadeceFavoriler: false,
  siralama: 'varsayilan'
};

// Sıralama seçeneklerinin karşılaştırma fonksiyonları ("varsayilan" veri dosyasındaki sırayı korur)
const SIRALAMA_KARSILASTIRICILARI = {
  ad: (a, b) => a.ad.localeCompare(b.ad, 'tr'),
  uzun: (a, b) => b.uzunlukMetre - a.uzunlukMetre,
  kisa: (a, b) => a.uzunlukMetre - b.uzunlukMetre,
  eski: (a, b) => (zamanAraliginiBul(b)?.baslangic ?? 0) - (zamanAraliginiBul(a)?.baslangic ?? 0)
};

/** Listeyi seçili ölçüte göre sıralar; özgün diziyi değiştirmez. */
function dinozorlariSirala(dinozorlar) {
  const karsilastirici = SIRALAMA_KARSILASTIRICILARI[filtreDurumu.siralama];
  return karsilastirici ? [...dinozorlar].sort(karsilastirici) : dinozorlar;
}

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
  filtreDurumu.siralama = 'varsayilan';

  document.getElementById('arama-girdisi').value = '';
  document.getElementById('siralama-secimi').value = 'varsayilan';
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
  const sonuclar = dinozorlariSirala(dinozorlariFiltrele(tumDinozorlar));

  sonucOzeti.textContent = `${tumDinozorlar.length} türden ${sonuclar.length} tanesi gösteriliyor.`;

  if (sonuclar.length === 0) {
    const favoriYok = filtreDurumu.sadeceFavoriler && favorileriGetir().length === 0;
    const mesaj = favoriYok
      ? 'Henüz favori dinozorun yok. Kartlardaki "☆ Favorilere Ekle" düğmesiyle ekleyebilirsin.'
      : 'Seçtiğin filtrelere uyan dinozor bulunamadı. Aramayı değiştirmeyi ya da filtreleri temizlemeyi dene.';
    durumMesajiGoster(liste, 'bos', mesaj, { metin: 'Filtreleri temizle', calistir: filtreleriSifirla });
    return;
  }

  const kartlar = sonuclar.map((dinozor) => dinozorKartiOlustur(dinozor, enUzunMetre));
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

  // 3) change: sıralama seçimi
  document.getElementById('siralama-secimi').addEventListener('change', (olay) => {
    filtreDurumu.siralama = olay.target.value;
    rehberListesiniCiz();
  });

  // 4) click: kartlardaki favori düğmeleri. "Sadece Favorilerim" açıkken çıkarılan kart listeden düşer.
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


/* ---------- 11. İletişim formu (doğrulama + taslak) ---------- */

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


/* ---------- 12. Tür ayrıntı sayfası (tur.html?id=...) ---------- */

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

/** Vitrin içindeki tek bir görsel: resim ve sahibini/lisansını gösteren kaynak notu. */
function sergiGorseliOlustur(dinozor, gorunum) {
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
  return gorselAlani;
}

/** Ayrıntı sayfasındaki çerçeveli görsel: sergi görseli ve altındaki plaka yazısı. */
function turFotografiOlustur(dinozor, gorunum, baslik) {
  const cerceve = ogeOlustur('div', 'tur-foto');
  cerceve.append(sergiGorseliOlustur(dinozor, gorunum), ogeOlustur('p', 'tur-foto-baslik', baslik));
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

  baslikAlani.append(etiketListesiOlustur(dinozor));

  const favoriDugmesi = ogeOlustur('button', 'favori-dugmesi');
  favoriDugmesi.type = 'button';
  favoriDugmesi.dataset.dinozorId = dinozor.id;
  favoriDugmesi.dataset.dinozorAdi = dinozor.ad;
  favoriDugmesiniGuncelle(favoriDugmesi, favorideMi(dinozor.id), dinozor.ad);

  const karsilastirBaglantisi = ogeOlustur('a', 'buton buton-ikincil buton-kucuk', '⚖️ Karşılaştır');
  karsilastirBaglantisi.href = `karsilastir.html?a=${encodeURIComponent(dinozor.id)}`;

  const eylemler = ogeOlustur('div', 'tur-eylemler');
  eylemler.append(favoriDugmesi, karsilastirBaglantisi);
  ust.append(baslikAlani, eylemler);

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
  belirmeyeEkle([ust, fotograflar, notlar, kimlik]);
}

/** Aynı dönemde, zaman olarak en yakın yaşamış dört türü sayfanın altında listeler. */
function benzerTurleriCiz(dinozorlar, dinozor) {
  const bolum = document.getElementById('benzer-bolumu');
  const liste = document.getElementById('benzer-liste');
  if (!bolum || !liste) return;

  const zamani = zamanAraliginiBul(dinozor);
  const zamanFarki = (aday) => {
    const adayZamani = zamanAraliginiBul(aday);
    return zamani && adayZamani ? Math.abs(adayZamani.orta - zamani.orta) : Infinity;
  };

  const benzerler = dinozorlar
    .filter((aday) => aday.donem === dinozor.donem && aday.id !== dinozor.id)
    .sort((a, b) => zamanFarki(a) - zamanFarki(b))
    .slice(0, 4);

  bolum.hidden = benzerler.length === 0;
  liste.replaceChildren(...benzerler.map((benzer) => miniKartOlustur(benzer, `${benzer.beslenme} · ${benzer.zaman}`)));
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
    benzerTurleriCiz(dinozorlar, dinozor);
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


/* ---------- 13. Dönemler sayfası ---------- */

/** Her dönem salonunun altına o döneme ait türleri (eskiden yeniye) küçük kartlarla dizer. */
async function donemlerSayfasiniHazirla() {
  const alanlar = Array.from(document.querySelectorAll('[data-donem-turleri]'));
  alanlar.forEach((alan) => durumMesajiGoster(alan, 'yukleniyor', 'Yükleniyor... Salon hazırlanıyor.'));

  try {
    const dinozorlar = await dinozorlariGetir();

    alanlar.forEach((alan) => {
      const donemTurleri = dinozorlar
        .filter((dinozor) => dinozor.donem === alan.dataset.donemTurleri)
        .sort(SIRALAMA_KARSILASTIRICILARI.eski);

      const kartlar = donemTurleri.map((dinozor) =>
        miniKartOlustur(dinozor, `${dinozor.beslenme} · ${sayiyiBicimlendir(dinozor.uzunlukMetre)} m`)
      );
      alan.replaceChildren(...kartlar);
      alan.setAttribute('aria-busy', 'false');
    });

    document.querySelectorAll('[data-donem-sayi]').forEach((oge) => {
      const adet = dinozorlar.filter((dinozor) => dinozor.donem === oge.dataset.donemSayi).length;
      oge.textContent = `(${adet} tür)`;
    });
  } catch (hata) {
    console.error(hata);
    alanlar.forEach((alan) => {
      durumMesajiGoster(alan, 'hata', hataMesajiOlustur(hata), {
        metin: 'Tekrar dene',
        calistir: donemlerSayfasiniHazirla
      });
    });
  }
}


/* ---------- 14. Zaman çizelgesi sayfası ---------- */

let zamanBeslenmeFiltresi = 'hepsi';

/** "Milyon yıl önce" değerini çizelgedeki yatay konuma (yüzde) çevirir: 252 → %0, 66 → %100. */
function zamanYuzdesiniBul(milyonYilOnce) {
  const toplamSure = MEZOZOIK.baslangic - MEZOZOIK.bitis;
  return ((MEZOZOIK.baslangic - milyonYilOnce) / toplamSure) * 100;
}

/** Çizelgenin üstündeki eksen: üç dönemin bantları ve 25 milyon yılda bir işaretler. */
function zamanEkseniniOlustur() {
  const eksen = ogeOlustur('div', 'zaman-eksen');
  eksen.setAttribute('aria-hidden', 'true');

  const ray = ogeOlustur('div', 'zaman-eksen-ray');
  DONEM_SINIRLARI.forEach((donem) => {
    const bant = ogeOlustur('span', `zaman-bant renk-${sinifAdinaCevir(donem.ad)}`, donem.ad);
    bant.style.left = `${zamanYuzdesiniBul(donem.baslangic)}%`;
    bant.style.width = `${zamanYuzdesiniBul(donem.bitis) - zamanYuzdesiniBul(donem.baslangic)}%`;
    ray.append(bant);
  });
  ZAMAN_ISARETLERI.forEach((yil) => {
    const isaret = ogeOlustur('span', 'zaman-isaret', String(yil));
    isaret.style.left = `${zamanYuzdesiniBul(yil)}%`;
    ray.append(isaret);
  });

  eksen.append(ogeOlustur('span', 'zaman-eksen-etiket', 'milyon yıl önce'), ray);
  return eksen;
}

/** Tek bir türün satırı: adı (kaydına bağlantı), yaşadığı zaman ve ölçekli çubuğu. */
function zamanSatiriOlustur(dinozor, aralik) {
  const satir = ogeOlustur('li', 'zaman-satir');

  const kunye = ogeOlustur('div', 'zaman-kunye');
  const ad = ogeOlustur('a', 'zaman-ad', dinozor.ad);
  ad.href = turAdresiOlustur(dinozor.id);
  kunye.append(ad, ogeOlustur('span', 'zaman-bilgi', `${dinozor.zaman} · ${dinozor.beslenme}`));

  // Tek bir tarih bilinen türler, görünür olsun diye o tarihin çevresinde kısa bir çubukla çizilir
  const tekTarih = aralik.baslangic === aralik.bitis;
  const baslangic = Math.min(MEZOZOIK.baslangic, aralik.baslangic + (tekTarih ? 1.5 : 0));
  const bitis = Math.max(MEZOZOIK.bitis, aralik.bitis - (tekTarih ? 1.5 : 0));

  const ray = ogeOlustur('div', 'zaman-ray');
  ray.setAttribute('role', 'img');
  ray.setAttribute('aria-label', `${dinozor.ad}: ${dinozor.zaman}`);
  const cubuk = ogeOlustur('span', `zaman-cubuk renk-${sinifAdinaCevir(dinozor.donem)}`);
  cubuk.style.left = `${zamanYuzdesiniBul(baslangic)}%`;
  cubuk.style.width = `${Math.max(1.2, zamanYuzdesiniBul(bitis) - zamanYuzdesiniBul(baslangic))}%`;
  ray.append(cubuk);

  satir.append(kunye, ray);
  belirmeyeEkle([satir]);
  return satir;
}

function zamanCizelgesiniCiz() {
  const cizelge = document.getElementById('zaman-cizelgesi');
  const ozet = document.getElementById('zaman-ozeti');
  if (!dinozorOnbellegi) return;

  const kayitlar = dinozorOnbellegi
    .filter((dinozor) => zamanBeslenmeFiltresi === 'hepsi' || dinozor.beslenme === zamanBeslenmeFiltresi)
    .map((dinozor) => ({ dinozor, aralik: zamanAraliginiBul(dinozor) }))
    .filter((kayit) => kayit.aralik)
    .sort((a, b) => b.aralik.baslangic - a.aralik.baslangic);

  ozet.textContent = `${kayitlar.length} tür, en eskiden en yeniye sıralı.`;

  const liste = ogeOlustur('ol', 'zaman-liste');
  liste.append(...kayitlar.map((kayit) => zamanSatiriOlustur(kayit.dinozor, kayit.aralik)));
  cizelge.setAttribute('aria-busy', 'false');
  cizelge.replaceChildren(zamanEkseniniOlustur(), liste);
}

function zamanSayfasiniHazirla() {
  document.getElementById('zaman-filtreleri').addEventListener('click', (olay) => {
    const filtreDugmesi = olay.target.closest('.filtre-buton');
    if (!filtreDugmesi) return;
    zamanBeslenmeFiltresi = filtreDugmesi.dataset.deger;
    filtreDugmeleriniGuncelle('zaman-beslenme', zamanBeslenmeFiltresi);
    zamanCizelgesiniCiz();
  });
  zamanVerisiniYukle();
}

async function zamanVerisiniYukle() {
  const cizelge = document.getElementById('zaman-cizelgesi');
  durumMesajiGoster(cizelge, 'yukleniyor', 'Yükleniyor... Zaman şeridi açılıyor.');

  try {
    await dinozorlariGetir();
    zamanCizelgesiniCiz();
  } catch (hata) {
    console.error(hata);
    document.getElementById('zaman-ozeti').textContent = '';
    durumMesajiGoster(cizelge, 'hata', hataMesajiOlustur(hata), {
      metin: 'Tekrar dene',
      calistir: zamanVerisiniYukle
    });
  }
}


/* ---------- 15. Karşılaştırma sayfası ---------- */

/** "Yaklaşık 600 kg – 4 ton" gibi bir metinden ortalama ağırlığı kilogram olarak tahmin eder. */
function agirligiKgOlarakBul(metin) {
  if (!metin) return null;

  // "1.000" → "1000" (binlik ayırıcı), "2,5" → "2.5" (ondalık)
  const sade = metin.replace(/(\d)\.(\d{3})/g, '$1$2').replace(/,/g, '.');
  const desen = /(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*(kg|ton)/g;

  const degerler = [];
  let eslesme = desen.exec(sade);
  while (eslesme !== null) {
    const altSinir = Number(eslesme[1]);
    const ustSinir = eslesme[2] ? Number(eslesme[2]) : altSinir;
    degerler.push(((altSinir + ustSinir) / 2) * (eslesme[3] === 'ton' ? 1000 : 1));
    eslesme = desen.exec(sade);
  }

  if (degerler.length === 0) return null;
  return degerler.reduce((toplam, deger) => toplam + deger, 0) / degerler.length;
}

/** İki değerin oranını "3,2 kat" gibi okunur bir metne çevirir. */
function katMetniOlustur(buyuk, kucuk) {
  const oran = buyuk / kucuk;
  return `${sayiyiBicimlendir(oran >= 10 ? Math.round(oran) : oran)} kat`;
}

/** Karşılaştırmanın iki yanındaki sergi kartı. */
function karsilastirmaKartiOlustur(dinozor) {
  const kart = ogeOlustur('article', 'duello-kart');
  const baslik = ogeOlustur('h3', 'duello-ad');
  const baglanti = ogeOlustur('a', '', dinozor.ad);
  baglanti.href = turAdresiOlustur(dinozor.id);
  baslik.append(baglanti);

  kart.append(
    sergiGorseliOlustur(dinozor, gorselGorunumleriniBul(dinozor)[0]),
    baslik,
    ogeOlustur('p', 'tur-anlam', dinozor.adAnlami ? `“${dinozor.adAnlami}”` : ''),
    etiketListesiOlustur(dinozor)
  );
  return kart;
}

/** Ölçek çizimindeki tek satır: ad, en büyüğe oranlı çubuk ve metre değeri. */
function olcekSatiriOlustur(ad, metre, enBuyukMetre, renkSinifi) {
  const satir = ogeOlustur('div', 'olcek-satir');
  const ray = ogeOlustur('div', 'olcek-ray');
  const cubuk = ogeOlustur('span', `olcek-cubuk ${renkSinifi}`);
  cubuk.style.width = `${Math.max(1.5, (metre / enBuyukMetre) * 100)}%`;
  ray.append(cubuk);

  satir.append(ogeOlustur('span', 'olcek-ad', ad), ray, ogeOlustur('span', 'olcek-deger', `${sayiyiBicimlendir(metre)} m`));
  return satir;
}

/** Künye tablosunun bir satırı; ustunSira verilirse (0 ya da 1) o sütun vurgulanır. */
function karsilastirmaSatiriOlustur(baslik, degerler, ustunSira = -1) {
  const satir = document.createElement('tr');
  const baslikHucresi = ogeOlustur('th', '', baslik);
  baslikHucresi.scope = 'row';
  satir.append(baslikHucresi);

  degerler.forEach((deger, sira) => {
    satir.append(ogeOlustur('td', sira === ustunSira ? 'ustun' : '', deger || '–'));
  });
  return satir;
}

/** İki tür hakkında veriden hesaplanan kısa sonuç cümleleri üretir. */
function sonucCumleleriniOlustur(a, b) {
  const cumleler = [];

  if (a.uzunlukMetre !== b.uzunlukMetre) {
    const [uzun, kisa] = a.uzunlukMetre > b.uzunlukMetre ? [a, b] : [b, a];
    cumleler.push(`${uzun.ad}, ${kisa.ad} ile karşılaştırıldığında ${katMetniOlustur(uzun.uzunlukMetre, kisa.uzunlukMetre)} daha uzun.`);
  } else {
    cumleler.push('İkisi de aynı uzunlukta.');
  }

  const agirlikA = agirligiKgOlarakBul(a.agirlik);
  const agirlikB = agirligiKgOlarakBul(b.agirlik);
  if (agirlikA && agirlikB && agirlikA !== agirlikB) {
    const [agir, hafif, agirKg, hafifKg] = agirlikA > agirlikB ? [a, b, agirlikA, agirlikB] : [b, a, agirlikB, agirlikA];
    cumleler.push(`Tahmini ağırlıklara göre ${agir.ad}, ${hafif.ad} ile karşılaştırıldığında yaklaşık ${katMetniOlustur(agirKg, hafifKg)} daha ağır.`);
  }

  const zamanA = zamanAraliginiBul(a);
  const zamanB = zamanAraliginiBul(b);
  if (zamanA && zamanB) {
    const cakisiyor = zamanA.baslangic >= zamanB.bitis && zamanB.baslangic >= zamanA.bitis;
    if (cakisiyor) {
      cumleler.push('Yaşadıkları zaman aralıkları çakışıyor; aynı çağın canlılarıydılar.');
    } else {
      const [eski, yeni, eskiZaman, yeniZaman] = zamanA.baslangic > zamanB.baslangic ? [a, b, zamanA, zamanB] : [b, a, zamanB, zamanA];
      const fark = sayiyiBicimlendir(eskiZaman.bitis - yeniZaman.baslangic);
      cumleler.push(`Hiç karşılaşmadılar: ${eski.ad} ortadan kalktıktan yaklaşık ${fark} milyon yıl sonra ${yeni.ad} ortaya çıktı.`);
    }
  }

  const beslenmeA = a.beslenme.toLocaleLowerCase('tr-TR');
  const beslenmeB = b.beslenme.toLocaleLowerCase('tr-TR');
  cumleler.push(beslenmeA === beslenmeB ? `İkisi de ${beslenmeA}.` : `${a.ad} ${beslenmeA}, ${b.ad} ise ${beslenmeB}.`);

  return cumleler;
}

function karsilastirmayiCiz(dinozorlar) {
  const sonucAlani = document.getElementById('karsilastir-sonuc');
  const a = dinozorlar.find((dinozor) => dinozor.id === document.getElementById('secim-a').value);
  const b = dinozorlar.find((dinozor) => dinozor.id === document.getElementById('secim-b').value);
  if (!a || !b) return;

  // Seçim adres çubuğuna yazılır; böylece bağlantı paylaşılabilir ve sayfa yenilenince korunur
  history.replaceState(null, '', `?a=${encodeURIComponent(a.id)}&b=${encodeURIComponent(b.id)}`);

  if (a.id === b.id) {
    durumMesajiGoster(sonucAlani, 'bos', 'Aynı dinozoru iki kez seçtin. Karşılaştırmak için farklı bir tür seç.');
    return;
  }

  // 1) Yan yana sergi kartları
  const duello = ogeOlustur('div', 'duello');
  const ayirac = ogeOlustur('span', 'duello-ayirac', 'VS');
  ayirac.setAttribute('aria-hidden', 'true');
  duello.append(karsilastirmaKartiOlustur(a), ayirac, karsilastirmaKartiOlustur(b));

  // 2) Aynı ölçekte uzunluklar (insan ve otobüs, boyutu gözde canlandırmak için)
  const olcek = ogeOlustur('section', 'olcek');
  olcek.append(ogeOlustur('h3', '', 'Aynı ölçekte'));
  const enBuyukMetre = Math.max(a.uzunlukMetre, b.uzunlukMetre, OTOBUS_UZUNLUGU_METRE);
  olcek.append(
    olcekSatiriOlustur(a.ad, a.uzunlukMetre, enBuyukMetre, `renk-${sinifAdinaCevir(a.donem)}`),
    olcekSatiriOlustur(b.ad, b.uzunlukMetre, enBuyukMetre, `renk-${sinifAdinaCevir(b.donem)}`),
    olcekSatiriOlustur('Belediye otobüsü', OTOBUS_UZUNLUGU_METRE, enBuyukMetre, 'renk-notr'),
    olcekSatiriOlustur('Yetişkin insan', INSAN_BOYU_METRE, enBuyukMetre, 'renk-notr')
  );

  // 3) Künye tablosu
  const agirlikA = agirligiKgOlarakBul(a.agirlik);
  const agirlikB = agirligiKgOlarakBul(b.agirlik);
  const buyukOlan = (ilk, ikinci) => (ilk === ikinci || !ilk || !ikinci ? -1 : ilk > ikinci ? 0 : 1);

  const tablo = ogeOlustur('table', 'karsilastir-tablo');
  tablo.append(ogeOlustur('caption', 'gorsel-gizli', `${a.ad} ve ${b.ad} künye karşılaştırması`));
  const tabloBasi = document.createElement('thead');
  const baslikSatiri = document.createElement('tr');
  ['Özellik', a.ad, b.ad].forEach((metin) => {
    const hucre = ogeOlustur('th', '', metin);
    hucre.scope = 'col';
    baslikSatiri.append(hucre);
  });
  tabloBasi.append(baslikSatiri);

  const tabloGovdesi = document.createElement('tbody');
  tabloGovdesi.append(
    karsilastirmaSatiriOlustur('Dönem', [a.donem, b.donem]),
    karsilastirmaSatiriOlustur('Yaşadığı zaman', [a.zaman, b.zaman]),
    karsilastirmaSatiriOlustur('Beslenme', [a.beslenme, b.beslenme]),
    karsilastirmaSatiriOlustur('Uzunluk', [`${sayiyiBicimlendir(a.uzunlukMetre)} m`, `${sayiyiBicimlendir(b.uzunlukMetre)} m`], buyukOlan(a.uzunlukMetre, b.uzunlukMetre)),
    karsilastirmaSatiriOlustur('Ağırlık', [a.agirlik, b.agirlik], buyukOlan(agirlikA, agirlikB)),
    karsilastirmaSatiriOlustur('Fosil bölgesi', [a.bolge, b.bolge]),
    karsilastirmaSatiriOlustur('Grup', [a.grup, b.grup]),
    karsilastirmaSatiriOlustur('Adlandırılma', [a.adlandirma, b.adlandirma])
  );
  tablo.append(tabloBasi, tabloGovdesi);
  const tabloKapsayici = ogeOlustur('div', 'tablo-kapsayici');
  tabloKapsayici.append(tablo);

  // 4) Sonuç cümleleri
  const sonuc = ogeOlustur('section', 'karsilastir-ozet');
  sonuc.append(ogeOlustur('h3', '', 'Kısaca'));
  const cumleListesi = ogeOlustur('ul', 'ipucu-listesi');
  sonucCumleleriniOlustur(a, b).forEach((cumle) => cumleListesi.append(ogeOlustur('li', '', cumle)));
  sonuc.append(cumleListesi);

  sonucAlani.setAttribute('aria-busy', 'false');
  sonucAlani.replaceChildren(duello, olcek, tabloKapsayici, sonuc);
}

/** Seçim kutularını doldurur, adresteki ?a=&b= değerlerini uygular ve olayları bağlar. */
async function karsilastirSayfasiniHazirla() {
  const sonucAlani = document.getElementById('karsilastir-sonuc');
  const secimA = document.getElementById('secim-a');
  const secimB = document.getElementById('secim-b');
  durumMesajiGoster(sonucAlani, 'yukleniyor', 'Yükleniyor... İki vitrin yan yana getiriliyor.');

  try {
    const dinozorlar = await dinozorlariGetir();
    const adaGoreSirali = [...dinozorlar].sort(SIRALAMA_KARSILASTIRICILARI.ad);

    [secimA, secimB].forEach((secim) => {
      const secenekler = adaGoreSirali.map((dinozor) => {
        const secenek = ogeOlustur('option', '', dinozor.ad);
        secenek.value = dinozor.id;
        return secenek;
      });
      secim.replaceChildren(...secenekler);
    });

    const parametreler = new URLSearchParams(window.location.search);
    const gecerliId = (id, yedek) => (dinozorlar.some((dinozor) => dinozor.id === id) ? id : yedek);
    secimA.value = gecerliId(parametreler.get('a'), 'tyrannosaurus');
    secimB.value = gecerliId(parametreler.get('b'), secimA.value === 'triceratops' ? 'tyrannosaurus' : 'triceratops');

    const ciz = () => karsilastirmayiCiz(dinozorlar);

    // Olaylar yalnızca ilk başarılı yüklemede bağlanır ("Tekrar dene" ikinci kez bağlamasın diye)
    const form = document.getElementById('karsilastir-formu');
    if (!form.dataset.hazir) {
      form.dataset.hazir = 'evet';
      form.addEventListener('change', ciz);
      form.addEventListener('submit', (olay) => olay.preventDefault());

      document.getElementById('yer-degistir').addEventListener('click', () => {
        [secimA.value, secimB.value] = [secimB.value, secimA.value];
        ciz();
      });

      document.getElementById('rastgele-sec').addEventListener('click', () => {
        const ilk = dinozorlar[Math.floor(Math.random() * dinozorlar.length)];
        const digerleri = dinozorlar.filter((dinozor) => dinozor.id !== ilk.id);
        const ikinci = digerleri[Math.floor(Math.random() * digerleri.length)];
        secimA.value = ilk.id;
        secimB.value = ikinci.id;
        ciz();
      });
    }

    ciz();
  } catch (hata) {
    console.error(hata);
    durumMesajiGoster(sonucAlani, 'hata', hataMesajiOlustur(hata), {
      metin: 'Tekrar dene',
      calistir: karsilastirSayfasiniHazirla
    });
  }
}


/* ---------- 16. Başlatıcı ---------- */

// Tema, sayfa yüklenir yüklenmez uygulanır (script "defer" ile yüklendiği için DOM hazırdır)
temayiUygula(baslangicTemasiniBul());

function uygulamayiBaslat() {
  temaDugmesiniHazirla();
  mobilMenuyuHazirla();
  kaydirmaEfektleriniHazirla();
  belirmeyeEkle(document.querySelectorAll('[data-belir]'));

  const sayfa = document.body.dataset.sayfa;
  if (sayfa === 'ana-sayfa') anaSayfayiHazirla();
  if (sayfa === 'turler') rehberSayfasiniHazirla();
  if (sayfa === 'iletisim') iletisimSayfasiniHazirla();
  if (sayfa === 'tur') turSayfasiniHazirla();
  if (sayfa === 'donemler') donemlerSayfasiniHazirla();
  if (sayfa === 'zaman') zamanSayfasiniHazirla();
  if (sayfa === 'karsilastir') karsilastirSayfasiniHazirla();
}

uygulamayiBaslat();
