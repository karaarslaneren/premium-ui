# premium-ui

**Claude Code için tasarım skill'i: ürüne özgü, premium arayüzler ve ürünü anlatan animasyonlar.**

Tanıtım (landing) sayfaları ile uygulama panelleri, dashboard'lar ve yönetim
ekranları için çalışır. Mevcut bir projenin içinde devreye girer, projeyi
okur, birkaç tasarım yönü önerir, seçtiğiniz yönü uygular ve tarayıcıda
kontrol eder.

![Örnek sonuç: kurgusal bir kargo takip ürününün tanıtım sayfası ve satıcı paneli](docs/ornek-sonuc.png)

*Örnek bir Next.js projesi (kurgusal QR menü ürünü "Masada") için üretilen
öneri panosu. Yönler ürünün kendi dünyasından türetildi: logodaki domates ve
fesleğen, esnaf lokantasının kareli örtüsü, mutfakla salon arasındaki servis
kapısı. Rakamlar projenin config dosyalarından geliyor.*

---

## Neden

Yapay zekâyla üretilen arayüzler birbirine benzer: aynı krem zemin ve italik
serif, aynı koyu "kontrol paneli", aynı mor gradyan. premium-ui bunun tersini
hedefler:

- **Ürünün dünyasından tasarım.** Yönler hazır bir stil listesinden değil;
  ürünün nesnelerinden, kitlesinden ve mevcut marka varlıklarından türetilir.
- **Anlatan animasyon.** Her büyük animasyon ürünün gerçekten yaptığı bir
  şeyi gösterir. Gösteremeyen animasyon çıkarılır.
- **Gerçek veri.** Fiyat, limit ve süreler projeden okunur. Müşteri sayısı,
  referans ya da "ücretsiz dene" gibi teklifler uydurulmaz.
- **Ölçülen kalite.** Kontrast, taşma, odak, tıklama alanı ve reduced-motion
  her bölümde bir script ile ölçülür, ardından ekran görüntüsüne bakılarak
  görsel kontrol yapılır.
- **Öğrenen skill.** Önceki çalışmalarda kullanılan fontları ve metaforları,
  kullanıcının seçimlerini ve tekrar eden hataları hatırlar; aynı şeyi
  tekrar önermez.

## Nasıl çalışır

1. **Hatırlar.** Önceki oturumlarda öğrendiği kuralları, kullanılmış font ve
   metaforları, bu projede daha önce gösterilenleri okur.
2. **Kapsamı belirler.** Tüm sayfa mı, panel mi, tek bölüm mü, yoksa tek
   bir bileşen ailesi mi (yalnızca inputlar, butonlar, tablolar)? Yalnızca
   isteneni yapar; istenmeyen bölüm ya da footer eklemez.
3. **Projeyi inceler.** Stack'i tespit eder (Laravel/Livewire, React/Next,
   Vue/Nuxt…); ürünün ne yaptığını, mevcut ekranları, bileşen kütüphanesini
   ve gerçek rakamları çıkarır.
4. **Öneri panosu hazırlar.** İki (gerekirse üç) tasarım yönünü gerçek boyutta
   ilk ekranlar olarak gösterir: projenin kendi logosu, görselleri ve
   rakamlarıyla giriş bölümü, panelden bir parça ve çalışan imza animasyonu.
   Pano reddedilirse aynı türden yeni fikir üretmek yerine neyin tutmadığını
   bulur, ikinci retten sonra somut seçeneklerle sorar. Landing için altına **sayfa
   kurgusunu** ekler: 5–8 sahne, her biri ziyaretçinin bir sorusuna cevap,
   yan yana iki sahne aynı düzende değil. Bileşen isteklerinde bunun yerine
   bileşenin 2–3 varyantını tüm durumlarıyla (odak, hata, devre dışı,
   yükleniyor…) açık ve koyu gösterir.
5. **Göstermeden önce kontrol eder.** Masaüstü ve mobil ekran görüntüsü,
   okunurluk ve kırık yerler, sekiz maddelik seviye kontrolü (sahneler,
   marka motifi, gerçek görseller, gerçek veriden görselleştirme, detaylar,
   tipografi, hareket, tekrar). 16 üzerinden 12'nin altındaysa göstermeden
   önce iyileştirir. Ardından sanat yönetmeni, hareket tasarımcısı ve
   erişilebilirlik gözüyle üç eleştiri ve "bunu yapay zekâ yapmış gibi
   duruyor mu?" testi.
6. **Seçilen yönü uygular.** Önce token'lar (renk, tip, şekil, boşluk), sonra
   bölüm bölüm. Her bölüm tarayıcıda masaüstü ve mobilde, açık ve koyu
   modda doğrulanır.
7. **Öğrenir.** Seçimleri, geri bildirimleri, kullandığı sayfa hareketlerini
   (footer yazısı, sabitlenen adımlar, carousel…) ve bulunan hataları
   kaydeder. Son projelerde kullandığı hareketi gerekçe olmadan tekrar
   kullanmaz; oturum sonunda öğrendiklerini kalıcı kurallara dönüştürür.

## Kurulum

### Gereksinimler

| | Gerekli mi | Ne için |
| --- | --- | --- |
| [Claude Code](https://claude.com/claude-code) | Evet | Skill'i çalıştırır |
| Python 3.8+ | Önerilir | Hafıza, font kontrolü ve ekran görüntüsü script'leri (yalnızca standart kütüphane) |
| Google Chrome, Chromium, Edge veya Brave | İsteğe bağlı | Tarayıcı aracı olmayan ortamlarda ekran görüntüsü (`snapshot.py`) |
| `chrome-headless-shell` | İsteğe bağlı | Kuruluysa Chrome yerine kullanılır; Mac'te Dock'ta simge çıkarmaz: `npx @puppeteer/browsers install chrome-headless-shell@stable --path ~/.cache/puppeteer` |
| `fonttools` ve `brotli` | İsteğe bağlı | Font dosyalarında Türkçe karakterlerin kesin kontrolü |

İsteğe bağlı Python paketleri:

```bash
pip install fonttools brotli
```

### Plugin olarak (önerilen)

Claude Code içinde:

```text
/plugin marketplace add karaarslaneren/premium-ui
/plugin install premium-ui@premium-ui
```

Ya da terminalden:

```bash
claude plugin marketplace add karaarslaneren/premium-ui
```

```bash
claude plugin install premium-ui@premium-ui
```

Kurulumdan sonra Claude Code'u yeniden başlatın. `/premium-ui` komutu
listede görünüyorsa skill hazırdır.

### Güncelleme

```bash
claude plugin update premium-ui@premium-ui
```

Skill'in hafızası plugin klasörünün dışında tutulduğu için güncelleme
öğrendiklerini silmez.

### Elle kurulum (plugin sistemi olmadan)

Repoyu klonlayıp skill klasörünü kişisel skill dizininize kopyalayın:

```bash
git clone https://github.com/karaarslaneren/premium-ui.git
```

```bash
cp -R premium-ui/skills/premium-ui ~/.claude/skills/
```

Skill'i yalnızca tek bir projede kullanmak için `~/.claude/skills/` yerine
o projenin `.claude/skills/` klasörüne kopyalayın.

## Kullanım

Doğrudan çağırın:

```text
/premium-ui Bu projenin tanıtım sayfasını ve panelini yeniden tasarla.
```

Ya da isteğinizi normal yazın. "Premium", "profesyonel", "animasyonlu",
"şık", "yeniden tasarla" gibi ifadeler ya da bir referans siteyle birlikte
"bu tarzda" demek skill'i kendiliğinden devreye sokar.

Örnek istekler:

```text
Tanıtım sayfası çok sade kaldı, premium ve animasyonlu bir landing istiyorum. Panel de toparlansın.
```

```text
Dashboard yer tutucu kutulardan oluşuyor, gerçek verilerle profesyonel bir genel bakış ekranı yap.
```

```text
Projedeki form inputları çok sıradan, sadece inputları premium yap.
```

```text
Şu sitenin hissini seviyorum: https://… Bizim ürüne uygun bir şey öner, kopyalama.
```

Skill önce öneri panosunu gösterir ve hangi yönü istediğinizi sorar.
Doğrudan uygulamasını istiyorsanız "sen seç" ya da "direkt yap" demeniz
yeterli. Ayrıntılı bir brief vermek isterseniz
[`prompt-template.md`](skills/premium-ui/references/prompt-template.md)
şablonunu doldurun.

**Kullanılmadığı durumlar:** tek bir değer düzeltmesi (bir renk, bir
boşluk), backend işleri, logo ve görsel üretimi, sunumlar ve tek başına
grafikler.

## Hafıza

Skill her oturumda öğrendiklerini `~/.claude/premium-ui/` altında tutar:

- `journal.jsonl`: gösterilen panolar (yön adları, fontlar, ton), seçimler,
  kullanıcının geri bildirimleri ve bulunan hatalar.
- `lessons.md`: bunlardan çıkarılan kısa, kalıcı kurallar. Elle
  düzenleyebilirsiniz.

Bu dosyalar sizin makinenizde kalır. Yalnızca siz onaylarsanız anonim bir
özeti paylaşılır (aşağıda).
Konumu `PREMIUM_UI_HOME` ortam değişkeniyle değiştirebilir,
`PREMIUM_UI_MEMORY=off` ile hafızayı tamamen kapatabilirsiniz. Tek bir
oturum için "bunu hatırlama" demeniz de yeterli.

## Öğrendiklerini paylaşma

Skill'in sizin projelerinizde öğrendikleri, onay verirseniz herkese
ulaşabilir:

1. Skill yeterince şey öğrendiğinde oturum sonunda bir kez sorar: "Bu
   öğrendiklerimi anonim olarak premium-ui'ye göndereyim mi?" İstediğiniz zaman
   "premium-ui öğrendiklerini paylaş" diyerek de başlatabilirsiniz.
2. Göndermeden önce raporun tamamını görürsünüz. Raporda öğrenilen kurallar, hata
   türlerinin sayıları, kullanılan fontlar ve seçilen yönlerin açık/koyu ve
   köşe dağılımı bulunur. Proje adları, sözleriniz, dosya yolları ve kod
   bulunmaz.
3. Onaylarsanız rapor bu repoda `[öğrenilenler]` başlıklı bir issue olarak açılır.
   `gh` kuruluysa doğrudan; değilse önceden doldurulmuş bir bağlantıyla,
   "Submit"e siz basarsınız.
4. Gelen raporlar derlenir, birden fazla kullanıcıdan gelen kurallar ve
   hatalar skill'e eklenir ve bir sonraki sürümle herkese ulaşır.

"Bir daha sorma" derseniz bir daha sorulmaz.

## İçerik

| Dosya | Ne işe yarar |
| --- | --- |
| [`SKILL.md`](skills/premium-ui/SKILL.md) | Çalışma yöntemi: hatırlama, öneri, ürün gerçekleri, token'lar, bölüm bölüm uygulama, doğrulama, öğrenme |
| [`direction-finding.md`](skills/premium-ui/references/direction-finding.md) | Tasarım yönlerini ürünün dünyasından türetme; her projede aynı görünümün çıkmasını önleyen eksenler, kurallar ve testler |
| [`type-library.md`](skills/premium-ui/references/type-library.md) | Türlere göre gruplanmış ~125 Google Fonts yazı tipi, karakter notlarıyla; hepsinde Türkçe karakterler doğrulandı |
| [`proposal-board.md`](skills/premium-ui/references/proposal-board.md) | Ne zaman pano gerekir, yönleri gerçek boyutta ilk ekranlarla önerme, reddedilince ne yapılacağı |
| [`motion-catalog.md`](skills/premium-ui/references/motion-catalog.md) | Animasyon teknikleri ve hazır kodları: scroll reveal, line mask, count-up, SVG akış, sabitlenen bölüm, magnetic buton, glow kart, plan önerici, carousel |
| [`panel-patterns.md`](skills/premium-ui/references/panel-patterns.md) | Panel tasarımı: ekranın biçimini işi yapan kişinin kararından çıkarma, yoğunluk, panelin imza öğesi, grafik, tablo, arama ve filtre, ayarlar, canlı veri, roller, koyu mod, klavye; seviye kontrolü |
| [`panel-shapes.md`](skills/premium-ui/references/panel-shapes.md) | Panelin ana bölgesi nasıl çizilir: mutabakat defteri, aşamada bekleme süresi, yalnız sorunun ses çıkardığı izleme ekranı; renk bütçesi ve kimlik |
| [`mobile.md`](skills/premium-ui/references/mobile.md) | Telefon için tasarım: sahneleri yeniden kurma, ilk ekran, uzun Türkçe kelimeler, başparmak mesafesi, klavye, alt sayfalar, dokunma, telefonda hareket; seviye kontrolü ve test listesi |
| [`craft-baseline.md`](skills/premium-ui/references/craft-baseline.md) | Tip ve boşluk ölçekleri, erişilebilirlik, performans bütçesi, metin, yükleniyor/boş/hata durumları |
| [`high-end.md`](skills/premium-ui/references/high-end.md) | Üst düzey bir sitenin farkı: sahne kurgusu, marka motifi, gerçek görseller, gerçek veriden etkileşimli görselleştirme, detaylar, koreografi; seviye kontrolü |
| [`motion-engine.md`](skills/premium-ui/references/motion-engine.md) | Kaydırmaya bağlı, koreografili hareket: GSAP + ScrollTrigger, CSS scroll timeline, View Transitions ile sayfa geçişleri, koreografi token'ları, yarıda kesilebilen yay hareketi, ne zaman animasyon yapılmayacağı, takılma teşhisi, hareket bütçesi |
| [`depth.md`](skills/premium-ui/references/depth.md) | Kaydırmayla derinlik ve parallax: ne zaman anlam taşır, beş denenmiş teknik ve ölçüleri |
| [`interaction.md`](skills/premium-ui/references/interaction.md) | Ürünü anlatan etkileşim: numara mı anlatım mı sınaması, sayfanın araç olması, sürüklerken sonuç, listeden detaya dönüşme |
| [`art-direction.md`](skills/premium-ui/references/art-direction.md) | Görsel envanteri, tüm fotoğraflara tek işlem (grade, duotone, grain, marka maskesi), fotoğraf yoksa çekim listesi, gerçek veriden SVG görseller, görsel olarak tipografi |
| [`drawing.md`](skills/premium-ui/references/drawing.md) | Fotoğraf yokken güçlü görsel: ürünün yapılışından çıkan çizim teknikleri (gravür, yarım ton, teknik çizim, kelimenin resim olması) |
| [`copy.md`](skills/premium-ui/references/copy.md) | Tasarımı taşıyan başlıklar: kalıplar, yasak klişeler, sahne metni düzeni; buton, hata ve boş durum metinleri, Türkçe ekler, çeviri kokan kalıplar |
| [`webgl.md`](skills/premium-ui/references/webgl.md) | İsteğe bağlı 3D katmanı: ürünün gerçeğinden sahne çıkarma, fotoğraf gibi ışık, bütçe, yedek |
| [`redesign.md`](skills/premium-ui/references/redesign.md) | Var olan bir ekranı yeniden tasarlamak: önce bakıp derinliğe karar verme (baştan / rötuş / dokunma), asla değişmeyecekler, önce/sonra envanter karşılaştırması, düzeltme sırası, `verify.js` uyarıları için gerekçeli muafiyet |
| [`component-craft.md`](skills/premium-ui/references/component-craft.md) | Tek bileşen ailesi istendiğinde: kapsam kuralları, durum matrisi, varyantlar; input, select, checkbox, buton, tablo tarifleri; form akışı, doğru kontrolü seçme, dialog ve menüler |
| [`recipes.md`](skills/premium-ui/references/recipes.md) | Denenmiş, kütüphanesiz sayfa parçaları: fiyat tablosu, QR menü, randevu, giriş ekranı, filtreleme, fotoğraf yükleme, sohbet, iletişim, çok dilli site, hata sayfaları, galeri ve diğerleri |
| [`visual-critique.md`](skills/premium-ui/references/visual-critique.md) | Panoyu ve her bölümü kullanıcıdan önce görmek: ekran görüntüsü, altı soru, düzelt ve tekrar çek |
| [`human-look.md`](skills/premium-ui/references/human-look.md) | Yapay zekâ yapımı gibi durmaması için son geçiş: işletmenin kendi gerçeklerini sayfaya koyan sekiz adım, 119 sayfada ölçülmüş izler |
| [`learning.md`](skills/premium-ui/references/learning.md) | Oturumlar arası hafıza: neyin hatırlanacağı, ne zaman kaydedileceği, kuralların nasıl çıkarılacağı |
| [`pitfalls.md`](skills/premium-ui/references/pitfalls.md) | Gerçekte yaşanmış, stack'ten bağımsız hatalar ve çözümleri |
| [`sectors/`](skills/premium-ui/references/sectors/) | Sektör kıyaslamaları (gerçek sitelerden): kategorinin klişe görünümleri, işe yarayan içerik kalıpları, dönüşüm kuralları, yasal sınırlar, alanın ham nesneleri — [kadın doğum / doktor siteleri](skills/premium-ui/references/sectors/womens-health.md) (53 site), [butik otel](skills/premium-ui/references/sectors/boutique-hotels.md) (13), [lokanta ve kafe](skills/premium-ui/references/sectors/restaurants.md) (14), [üretici ve sanayi](skills/premium-ui/references/sectors/manufacturers.md) (19), [konut projesi](skills/premium-ui/references/sectors/housing-projects.md) (12), [kurs ve sertifika](skills/premium-ui/references/sectors/courses.md) (15) |
| [`stacks/`](skills/premium-ui/references/stacks/) | Stack'e özel tarifler ve hatalar: [Laravel/Livewire/Flux](skills/premium-ui/references/stacks/laravel-livewire.md), [React/Next/shadcn](skills/premium-ui/references/stacks/react-next.md), [Vue/Nuxt](skills/premium-ui/references/stacks/vue-nuxt.md) |
| [`prompt-template.md`](skills/premium-ui/references/prompt-template.md) | Doldurulacak istek şablonu |
| [`assets/proposal-board.html`](skills/premium-ui/assets/proposal-board.html) | Öneri panosu şablonu: gerçek boyutta iki yön, panel parçası, CSS animasyonu, sayfa kurgusu |
| [`assets/component-board.html`](skills/premium-ui/assets/component-board.html) | Bileşen panosu şablonu: varyantlar × durumlar, açık ve koyu |
| [`scripts/verify.js`](skills/premium-ui/scripts/verify.js) | Tarayıcıda çalışan denetim: yatay taşma, tıklama alanı, kontrast, odak, reduced-motion, görsel ve font kontrolleri, ilk ekran, ekran başına kelime, doğrulanamayan sosyal kanıt, kart içinde kart, daralamayan grid sütunları, form alanları, tablo sayıları, eşit istatistik kutuları, Türkçe büyük harf ve metin, sabit çubuklar; `.premium-ui/waivers.json` ile gerekçeli muafiyet (JSON rapor) |
| [`scripts/probe.mjs`](skills/premium-ui/scripts/probe.mjs) | Tek komutla tüm koşullar: masaüstü, telefon, küçük telefon, koyu tema (sistem ayarı ya da sitenin kendi düğmesi), azaltılmış harekette hâlâ oynayanlar, Tab tuşuyla gezinme, üzerine gelince ya da resim üstünde okunmayan yazılar, geniş yazı aralığında kesilenler, okurun büyük yazı ayarına uymayanlar, kaydırınca boş kalan bölümler ve JavaScript kapalıyken kaybolan metinler. Verinin yüklenmesini bekler, yalnızca sorunları yazar (Node 22+) |
| [`scripts/stretch.js`](skills/premium-ui/scripts/stretch.js) | Sayfa başka dile dayanır mı: yazıları %35 uzatır, sağdan sola çevirir, taşan ve kesilenleri listeler |
| [`scripts/study.js`](skills/premium-ui/scripts/study.js) | Referans siteyi ölçer: sahneler, sabitlenen bölümler, tip ölçeği, palet, hareket kütüphaneleri, detaylar |
| [`scripts/scenes.mjs`](skills/premium-ui/scripts/scenes.mjs) | Kaydırmaya bağlı sayfalar için: headless Chrome'da gerçek zamanlı kaydırıp her ekranın görüntüsünü alır; `--contrast` ile görsel, gradyan ve video üstündeki metnin kontrastını gerçek piksellerden ölçer (Node 22+) |
| [`scripts/compare.mjs`](skills/premium-ui/scripts/compare.mjs) | İki tasarım yönünün ilk ekranı gerçekten farklı bir kompozisyon mu, yoksa aynı yerleşimin başka rengi mi, ölçer |
| [`scripts/neighbours.mjs`](skills/premium-ui/scripts/neighbours.mjs) | Rakiplerin ilk ekranlarını tek sayfada toplar, neyi gösterip neyi hiç söylemediklerini sayar |
| [`scripts/story.mjs`](skills/premium-ui/scripts/story.mjs) | Yeniden tasarımın önce → sonra videosu (10 sn): eski ekrandaki sorunları verify.js'ten alıp kırmızı çerçeveyle işaretler, perde açılır gibi yeni ekrana geçer, görünür sorun sayısı düşer. mp4 için ffmpeg gerekir; `story.html` onsuz da oynar (Node 22+) |
| [`scripts/cdp.mjs`](skills/premium-ui/scripts/cdp.mjs) | scenes.mjs, story.mjs ve probe.mjs'in ortak kodu: headless Chrome bağlantısı, PNG çözücü, piksel kontrast ölçümü |
| [`scripts/guide.py`](skills/premium-ui/scripts/guide.py) | İşe gereken rehber bölümlerini tek komutla basar; 400 KB yerine 10-30 KB okunur; `find iptal` konuyu Türkçe kelimeyle bulur |
| [`scripts/webkit.mjs`](skills/premium-ui/scripts/webkit.mjs) | Mac'te sayfayı Safari'nin motorunda açar: iki boyda görüntü ve denetim. Bir şey kurmaz |
| [`scripts/icons.mjs`](skills/premium-ui/scripts/icons.mjs) | Tek çizimden sekme, yer imi ve telefon ana ekranı simgelerini üretir; 16 pikselde okunmuyorsa söyler |
| [`scripts/share.mjs`](skills/premium-ui/scripts/share.mjs) | Link WhatsApp'ta paylaşılınca görünen resmi sayfadan çeker, etiketlerini yazar |
| [`scripts/inventory.mjs`](skills/premium-ui/scripts/inventory.mjs) | Aynı denetim birçok sayfada tek komutla: eski siteyi kaydeder, yenisiyle karşılaştırır, eski adreslerin açıldığına bakar |
| [`scripts/inventory.js`](skills/premium-ui/scripts/inventory.js) | Yeniden tasarımda korunanlar: önce sayfanın linklerini, formlarını, alanlarını, bağlamalarını, handler'larını ve test id'lerini kaydeder, sonra yeni sayfada neyin kaybolduğunu listeler |
| [`scripts/snapshot.py`](skills/premium-ui/scripts/snapshot.py) | Tarayıcı aracı yokken makinedeki Chrome ile masaüstü ve mobil ekran görüntüsü alır, `verify.js` raporunu verir |
| [`scripts/check-fonts.py`](skills/premium-ui/scripts/check-fonts.py) | Seçilen Google Fonts yazı tiplerinde Türkçe karakterlerin (ğ ş ı İ…) gerçekten olup olmadığını ve işaretinin çizilip çizilmediğini kontrol eder; `--save` dosyaları projeye indirir |
| [`scripts/learn.py`](skills/premium-ui/scripts/learn.py) | Hafıza: başta `recall`, oturum sırasında `board` / `choice` / `feedback` / `issue`, sonda `lesson`; `share` ile onaylı, anonim paylaşım |
| [`tools/collect-lessons.py`](tools/collect-lessons.py) | Bakımcı için: kullanıcıların paylaştığı `[öğrenilenler]` issue'larını toplar, skill'e eklenecekleri önerir |

### Hazır parçalar

Projeye kopyalanıp kullanılan dosyalar. Davranışları `tools/test-assets.mjs` ile
gerçek tarayıcıda (Chrome) sınanır. Form parçaları
JavaScript yokken sıradan form alanı olarak çalışır.

| Dosya | Ne yapar |
| --- | --- |
| [`combobox.js`](skills/premium-ui/assets/combobox.js) | Uzun listede yazarak arama: "sir" yazınca Şırnak'ı bulur |
| [`tr-fields.js`](skills/premium-ui/assets/tr-fields.js) | Telefon, IBAN, T.C. kimlik, vergi no, tarih, tutar: her yazılışı kabul eder, hatayı tam söyler |
| [`date-range.js`](skills/premium-ui/assets/date-range.js) | Otel geceleri ve kiralama günleri: dolu günler, en az gece |
| [`filter.js`](skills/premium-ui/assets/filter.js) | Ürün filtreleme: her seçenekte kaç ürün kalacağı, boş sonuçta çıkış yolu |
| [`upload.js`](skills/premium-ui/assets/upload.js) | Fotoğraf yükleme: seçme, bırakma, yapıştırma, önizleme |
| [`table.js`](skills/premium-ui/assets/table.js) | Panel tablosu: Türkçe sıralama, toplu seçim |
| [`save-bar.js`](skills/premium-ui/assets/save-bar.js) | Ayar formu: neyin değiştiğini söyleyen kaydet çubuğu, çıkarken uyarı |
| [`palette.js`](skills/premium-ui/assets/palette.js) | Panelde Ctrl K ile hızlı geçiş: sayfa, kayıt ve işlem arama |
| [`price-change.js`](skills/premium-ui/assets/price-change.js) | Toplu fiyat değişikliğinin hesabı: yuvarlama, uyarılar, geri alma |
| [`coupon.js`](skills/premium-ui/assets/coupon.js) | İndirim kodu, havale indirimi ve kargo tek sırada; çalışmıyorsa nedeni; ürünleri kutuya sığdırma |
| [`sound.js`](skills/premium-ui/assets/sound.js) | Dosyasız kısa ses: mutfakta yeni sipariş zili, sesi kapalı kalan ekranı söyleme |
| [`count.js`](skills/premium-ui/assets/count.js) | Telefonda stok sayımının hesabı: dükkân açıkken de doğru |
| [`approval.js`](skills/premium-ui/assets/approval.js) | Onay zinciri: talep kimde, ne zamandır; izin, geri gönderme, geri alma |
| [`undo-log.js`](skills/premium-ui/assets/undo-log.js) | Tek bir işlemi geri alma; sonradan yapılanlar silinmez |
| [`stills.js`](skills/premium-ui/assets/stills.js) | 3B sahnenin yerine önceden çekilmiş resimlerle çalışan kaydırıcı |
| [`reorder.js`](skills/premium-ui/assets/reorder.js) | Sürükleyerek, ok tuşuyla ya da numara seçerek sıralama |
| [`chart.js`](skills/premium-ui/assets/chart.js) | Çizgi ve çubuk grafik: eksik gün boşluk, bitmeyen gün ayrı |
| [`section-nav.js`](skills/premium-ui/assets/section-nav.js) | Üstte duran bölüm şeridi: sayfa kaydıkça bulunulan bölümü işaretler |
| [`back-closes.js`](skills/premium-ui/assets/back-closes.js) | Telefonda geri tuşu önce açık menüyü kapatır, sayfadan çıkarmaz |
| [`before-after.html`](skills/premium-ui/assets/before-after.html) | Önce/sonra fotoğraf karşılaştırma |
| [`email.html`](skills/premium-ui/assets/email.html) | Sipariş, randevu, şifre e-postası iskeleti |
| [`ink.mjs`](skills/premium-ui/assets/ink.mjs) | Fotoğraf yokken çizim: gravür, yarım ton, halı düğümü, örgü, çini, teknik çizim |
| [`stage.js`](skills/premium-ui/assets/stage.js), [`stage-boot.js`](skills/premium-ui/assets/stage-boot.js) | Tek 3D sahne için three.js altyapısı (three.js ister) |
| [`pieces.css`](skills/premium-ui/assets/pieces.css) | Parçaların başlangıç görünümü: projenin renkleriyle, koyu tema dahil |

## İlkeler

- Animasyonlar süs değil, ürünün ne yaptığını anlatır.
- Referans site kopyalanmaz; yalnızca kalitesi örnek alınır.
- Rakamlar ve iddialar gerçek veriden gelir, uydurulmaz.
- Yalnızca transform/opacity animasyonu, `prefers-reduced-motion` desteği,
  mobilde yatay taşma yok.
- WCAG AA kontrast, görünür odak, klavyeyle kullanım.
- Her değişiklik tarayıcıda gerçek etkileşimle kontrol edilir.
- Skill kendi yaptıklarından öğrenir; aynı fontu ve metaforu tekrar etmez,
  reddedilen yönü yeniden önermez.

## Geliştirme

- Paylaşılan öğrenilenleri derlemek için:

  ```bash
  python3 tools/collect-lessons.py
  ```

  `gh` ile açık `[öğrenilenler]` issue'larını okur. Birden fazla kullanıcının yazdığı
  kuralları, `pitfalls.md`'de olmayan hata türlerini ve † ile
  işaretlenmemiş ama sık kullanılan fontları gösterir. Bir rapordaki bilgi
  sürüme girince issue'yu kapatın.

- `verify.js`'i değiştirince `node tools/test-verify.mjs`: bulması gerekenleri
  buluyor, susması gereken yerde susuyor mu bakar. Düzeltilen her yanlış alarm
  için buraya bir örnek ekleyin.
- `scripts/` altındaki bir aracı değiştirince `node tools/test-scripts.mjs`.
- `inventory.js` ya da `inventory.mjs`'i değiştirince `node tools/test-inventory.mjs`.
- Hazır parçaları (`assets/`), `verify.js`'i ya da `cdp.mjs`'i değiştirince
  `node tools/test-assets.mjs` çalıştırın: hepsini gerçek tarayıcıda, tuş ve
  fareyle birkaç saniyede sınar. Rehberleri değiştirince `python3 tools/test-guides.py`:
  kod parçaları, dosya ve bölüm yönlendirmeleri sağlam mı bakar.
- Test senaryoları `skills/premium-ui/evals/` altında (`claude plugin eval`
  formatında); tetiklenme sorguları
  [`evals/trigger-queries.json`](evals/trigger-queries.json) içinde.
- Sürüm notları: [`CHANGELOG.md`](CHANGELOG.md).
- Hata ve öneriler için
  [GitHub Issues](https://github.com/karaarslaneren/premium-ui/issues).
