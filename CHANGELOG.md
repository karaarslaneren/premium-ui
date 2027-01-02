# Değişiklik günlüğü

## Yayımlanmamış

- **Tutmayan indirim yakalanıyor (`verify.js` `wrongDiscount`).** Üstü çizili fiyat yenisinden düşükse ("~~450 TL~~ 600 TL") ya da "%40"
  yazıp iki fiyat %25 ediyorsa söylüyor. Taksit, kupon ve sepette indirimin hesabı ayrı; onlara karışmıyor.
- **Paylaşım kartında yarım kalan yazı (`share.mjs`).** Kartın kenarında ya da kutusunun içinde kesilen büyük yazıyı artık adıyla
  söylüyor; 65 karakterden uzun başlığı da. Eskiden sağdan taşan başlığa hiçbir şey demiyordu. Çerez şeridi de karttan gizleniyor.
- **`probe.mjs --size` artık birden çok ekran boyu alıyor** (`--size 1366x768,1024x768`). Eskiden ikincisini sessizce atlıyordu; okuyamadığı
  boyu da artık söylüyor.
- **"Hangisi sizsiniz?" (`interaction.md` §9).** Müşterinin geldiği üç cümle ilk ekranın kendisi oluyor; seçilen durum düğmeye ve
  forma taşınıyor. Betiksiz de açılıp kapanıyor.
- **`verify.js` `textOverText`: yazının üstüne binen yazı.** Üç ajan aynı kusuru gözle bulmuştu: tablette saatlerin üstüne taşan telefon
  numarası, üst üste iki düğme. `probe.mjs` ara genişliklerde de (1280, 1024, 768) bakıyor.
- **Reklam yasağı olan meslekler: avukat ve mali müşavir (`sectors/professions.md`).** İki yönetmeliğin sitede izin verdiği kapalı liste,
  yasaklar ve metinde adı geçmeyenler ayrı ayrı. Müşteri yorumu, "referanslar", arama için kelime burada yok.
- **Taze ajan sınaması: gelinlik kiralama paneli (`panel-patterns.md` §8v).** Tek olan parçanın iki düğüne verilmemesi, en yakın boş iki gün,
  sahibin "7 gün" kuralının kendi temizlik ve prova takvimine sığmadığını söyleyen uyarı.
- **`probe.mjs` daha çabuk.** İlk açılış sayfanın ne zaman durulduğunu izliyor, öbür 29 iş o kadar bekliyor. Üç sayfada bulgular
  birebir aynı, süre beşte bir kısa. `--wait` verilirse o süre geçerli.
- **`verify.js` `wrongDate`: gününü tutmayan tarih.** "12 Ocak 2027 Pazartesi" (o gün salı) ve "31 Nisan" artık yakalanıyor. "20%", "6:00 PM",
  "ve ve" ile sekmede kalan "Vite App" başlığı da.
- **`verify.js`: iki yanlış alarm daha düzeldi.** Kayan şeridin sıradaki resimlerine ve kapalı menüdekilere "ilk ekranda tembel yükleniyor"
  demiyor; "içeriğe geç" bağlantısının kayarak gelmesini de kusur saymıyor.
- **"100 tanesi kaça?" (`recipes.md` "How many pieces").** Adet kademesi, bir kerelik kalıp, en az adet; 90 adet 100 adetten pahalı
  çıkıyorsa sayfa bunu kendisi söylüyor.
- **Telefonun "düzelttiği" kodlar.** Kupon, plaka, takip numarası ve kullanıcı adı alanında `autocorrect="off"` (eylülden beri her tarayıcıda):
  kural `component-craft.md`'de, denetimi `verify.js` `autocorrected`, skill'in arama kutularına da eklendi.
- **"Evdekine sorun" düğmesi (`recipes.md` "Ask at home").** Seçilen ölçü, fiyat ve soru tek cümleyle sohbete gidiyor; bağlantı aynı seçimle
  açılıyor. Reklam izi bağlantıdan siliniyor; paylaşım penceresi olmayan tarayıcıda kopyalıyor.
- **`verify.js` `linesTouch`: büyük başlıkta alt satıra değen harf.** "ç"nin kuyruğu alttaki "Ü"nün noktasına değince söylüyor; satır
  kutusuna değil, boyanan piksele bakıyor. Gereken satır aralığı 24 yazı tipinde ölçüldü (`craft-baseline.md` §1).
- **Taze ajan sınaması: matbaa sitesi ve veteriner paneli.** İçerideki kişiyi iki dokunuşla kaydeden ekran (`panel-patterns.md` §8u),
  aynı adlı on bir kayıt, müşterinin onayıyla başlayan süre, "Kaydet"in üstüne gelmeyen "Geri al".
- **Aynı panel iki sekmede (`panel-patterns.md` §12).** Birinde kaydedilen, ötekinde kendiliğinden yenileniyor; yazılmakta olan
  metne dokunulmuyor, yalnızca haber veriliyor. Bir sekmede çıkış yapılınca öbürleri de kapanıyor.
- **`verify.js`: kayan şeritte bekleyen resimli kartlarda iki yanlış alarm düzeldi.** Resmin üstündeki beyaz yazıya "beyaz üstünde
  beyaz" demiyor; resmi henüz gelmemiş kartı da "2 px dokunma alanı" saymıyor.
- **Tek bir çılgın gün grafiği ezmiyor (`assets/chart.js`).** Kural yazılıydı ama hazır grafik uygulamıyordu: 28 günün 26'sı düz
  çizgiye dönüyordu. Eksen artık olağan günlerin üstünde bitiyor, taşan gün kırık çiziliyor ve değeri üstünde yazıyor
  (`cap: false` kapatır). Çubuk grafikte son tarihin sağdan kesilmesi de düzeldi.
- **Resim boyutu uyarısı yanlış alarm vermiyor (`verify.js` `imageSize`).** Eni ve boyu CSS'te sabit olan ya da akışın dışında duran
  resim sayfayı kaydırmaz. Canlı bir panelde 12 uyarı 2'ye indi, kalan ikisi gerçek.
- **Paneller için ikinci renk merdiveni (`craft-baseline.md` §1).** Üç panelin ikisi örnek bloğu olduğu gibi bırakıp aynı
  beyazda kalmıştı. Zemini işin malzemesinden alan yol da artık hazır; kontrastı 72 tonda ölçüldü.
- **Öğle arası ve cuma arası (`recipes.md` "Contact").** "Şu an açık" hesabı günde birden çok aralık biliyor:
  "Şu an ara, 13:30 açılış". Kapısı kapalı dükkânı açık göstermiyor.
- **Yeni sipariş zili (`assets/sound.js`).** Kimse almadıkça 25 saniyede bir çalıyor. Gece yenilenen ekran dokunulana dek
  sessizdir; bunu artık ekran söylüyor, siparişler sessizce birikmiyor.
- **Taze ajan sınaması: piyano akortçusu ve ayakkabı tamircisi.** İkisi de eski alışkanlıkları kırdı, ama aynı köşeye
  kaçtı: beyaz zemin, tırnaklı yazı. Rehberden örnek kaçış yolları çıkarıldı. "Dursun" artık "sen" sayılmıyor.
- **Dört sitede aynı cümle (`recipes.md`).** Ajanlar WhatsApp düğmesinin altındaki örnek cümleyi olduğu gibi almıştı; örnek
  çıkarıldı, yerine ne söyleneceği yazıldı. Renklerde ve öteki metinlerde kopya bulunmadı.
- **Menülere artık gerçekten basılıyor (`probe.mjs` `menus`).** Denetim menüyü hiç açmıyordu. Fareyle açılıp tıklayınca
  kapanan menü, ölü düğme, küçük telefonda altı kesilen liste, Esc ile kapanmayan ve "kapalı" diyen açık menü yakalanıyor.
- **Skill'in kendi el yazısı (`direction-finding.md` §4).** Altı ajanın altı sitesi yan yana ölçüldü: fikirler ayrı,
  düz renkli zemin, 800 kalınlıkta başlık ve sağdaki araç ortak, tırnaklı yazı hiç yok. Her işte en az ikisi bozulur.
- **Aynı yazı tipi herkese (`guide.py type-library`, `type-library.md`).** Üç ayrı ajanın yaptığı üç site de listenin ilk
  satırını, Alegreya Sans'ı seçmişti. Liste artık her proje klasöründe başka satırdan başlıyor.
- **Kod, havale indirimi ve bedava kargo tek hesapta (`coupon.js` `total`).** Sıra, işletme sahibinin üç cevabı.
  Aynı sepet 499,31 ya da 496,64 TL edebiliyor. `boxes` ürünleri kutuya sığdırıyor, kalan yeri söylüyor.
- **Rehber araması yirmiden fazla mesleği daha tanıyor (`guide.py find`).** Matbaa, balıkçı, kırtasiye, optik, tiyatro, apartman
  yönetimi. "Halı saha" halı dokumaya, "oto kuaför" saç çizimine gitmiyor.
- **Taze ajan sınaması: turşucu mağazası.** Denetim dolu sepeti görebiliyor (`probe.mjs --storage`), yana kaydıran
  öğeyi adıyla söylüyor; kargo saati bilinmiyorsa bugün sözü verilmiyor; `icons.mjs` boş kalan yolu yazıyor.
- **Raporu yazıp kapanmayan denetim (`cdp.mjs`).** Bağlantısı kopan tarayıcı arkada açık kalınca komut asılı
  kalıyordu; artık biten iş beklemiyor, geride tarayıcı da kalmıyor.
- **Telefonda bozularak bulunan üç kaçak (`verify.js`).** Üç dar sütuna sıkışan yazı (`thinColumns`), alt alta dip
  dibe bağlantılar (`crowdedLinks`), 100vh ile kesilip altına inilemeyen sayfa (`cutPage`).
- **Masa planı (`panel-patterns.md` 8t).** Masa, stant ya da yatak yerleştirme: sürüklenen parça komşusuyla
  hizalanıyor, dar geçişi söylüyor: "Masa 4 ile arası 40 cm". Ok tuşlarıyla ve telefonda düğmelerle de oluyor.
- **Verilmemiş izin yakalanıyor (`verify.js` `takenConsent`).** Önceden işaretli kampanya kutusu, sözleşmeyle aynı
  kutuya konan izin, üyeliğin şartı yapılan izin ve sepete işaretli gelen ücretli ek.
- **Bülten ve kampanya izni (`recipes.md` "A letter now and then").** Ticari ileti yönetmeliği okundu: izin kutusu
  işaretli gelemez, satışa şart koşulamaz, üç iş günü içinde İYS'ye girmezse verilmemiş sayılır.
- **Kapalı menüye giren klavye odağı yakalanıyor (`probe.mjs`).** Kapsayıcısı saydam ya da ekranın soluna çekilmiş
  menüyü klavye turu görmüyordu. `cures` satırları on örnek sayfada uygulanıp sınandı.
  `snapshot.py` çok yüklü bilgisayarda çökmüyor, bir kez daha deniyor.
- **Tarih alanı olan sayfada denetim yarıda kalmıyor (`probe.mjs`).** Gün, ay ve yıl ayrı Tab durağı; gezinti bunu
  "takıldı" sanıp duruyor, alttaki düğmenin örtüldüğünü görmüyordu. Oynatıcı ve gömülü harita için de düzeldi.
- **Formda üç kaçak daha (`verify.js` `formFields`).** Üstteki alanı gösteren etiket, son günü geçmiş randevu
  takvimi, ayrı adlar yüzünden hepsi birden seçilebilen seçenekler.
- **Manav kasası çizimi (`ink.mjs` `crate()`, `drawing.md` 3n).** Portakal, limon, elma, domates, incir: kasadaki
  sayı gerçek stok. Beş tane kalınca kasa küçülmüyor, boşalıyor.
- **Tam denetim artık çareyi de yazıyor (`probe.mjs` `cures`).** Çıkan her uyarı türü için bir satır: ne yapılacağı.
  "Focus is stuck here" ya da "selected looks like the others" yalnızca kusuru söylüyordu.
- **Kimse görmezken çalışan hareket yakalanıyor (`probe.mjs` `busyAtRest`, `motion-engine.md` §7).** Yukarıda kalan
  çizim ya da kayan şerit, ekran dururken de pil harcıyor. Ölçülen yedi canlı sayfanın dördünde vardı.
- **Yüksek kontrastta okunmayan çizim yazısı: uyarı artık çareyi de söylüyor (`probe.mjs` `forcedColors`).**
  Bir ajan eski uyarıyı yanlış anlayıp kusuru büyütmüştü.
- **Haftalık kurs (`recipes.md` "A course or a tour").** Kurs başlayınca sayfa kendini düzeltiyor: "Başladı, 2. derse
  yetişirsiniz: 19 Ocak Salı", bitince yenisinin günü. Tatil bir dersi yutmuyor, sonu kaydırıyor.
- **Cümle ya da program olan ilk ekran artık kurala aykırı sayılmıyor (`visual-critique.md`, `verify.js`).**
  Kurs satırları bölüm, fiyat sırası boş kart, alt alta ders günleri miktar sanılmıyor.
- **Taze ajan sınaması: akşam okulu.** Fiyatta dalgalanan eski biçim rakamlar yakalanıyor (`oldFigures`);
  `icons.mjs` yolları sayfanın yerine göre yazıyor; kapalı kutudaki yazı kelime sayısına girmiyor.
- **Bozulmuş panelde bulunan kaçaklar (`verify.js`).** Satırları tutmayan toplam (`tableSum`), boş seçim listesi
  (`emptySelect`), karışık yazılan tarih ve telefonlar, ekranda kalan kod adı ("ORDER_PENDING_APPROVAL").
- **Duvardaki çizelge (`panel-patterns.md` 8s).** Dolap derecesi, temizlik, yangın tüpü: tekrar eden işler
  tek dokunuşla imzalanıyor. Dünkü eksik bir kez söyleniyor, sonradan doldurulamıyor.
- **Bitmiş sayfa bozularak bulunan altı kaçak (`verify.js`).** Ezilmiş fotoğraf (`squeezed`), "₺250" ile "350 TL",
  "sen" ile "siz" (`oneVoice`), iki yana yaslı dar metin (`justified`), virgülden önce boşluk, "tıklayınız" bağlantısı.
- **Yazan numarayla aranan numara farklıysa yakalanıyor (`verify.js` `wrongNumber`).** Düğmede yeni numara yazıyor,
  bağlantı eskisini arıyordu; e-posta ve WhatsApp için de bakıyor, başında 0 olan `wa.me` adresini de söylüyor.
  `sampleData` artık "NaN" yazısını ve Instagram'ın kendi ana sayfasına giden hazır simgeleri de görüyor.
- **Yüklenmesi bitmeyen ilk ekran ve ölü geri sayım yakalanıyor (`verify.js` `stillLoading`, `deadCountdown`).**
  Ölçülen 15 kurs sitesinin beşinde ilk ekran 5 saniye sonra eksikti, iki geri sayımın ikisi de sıfır ya da boştu.
- **Donan denetim (`cdp.mjs`).** Tarayıcı bağlantıyı kabul etmezse betikler sonsuza dek bekliyordu; artık üç kez
  deneyip nedenini söyleyerek duruyor.
- **Yeni sektör rehberi: kurs ve sertifika programları (`sectors/courses.md`).** 15 ana sayfa ölçüldü:
  hiçbirinin ilk ekranında fiyat ya da başlama günü yok, beşi 5 saniye sonra hâlâ boş.
- **Başlangıç setleri bütün bölümleri anıyor (`guide.py panel`, `landing`, `shop`).** Panel setinde on iki,
  site setinde iki bölümün adı geçmiyordu, oradan başlayan onları bilmiyordu. Unutulursa test kalıyor.
- **Hangi araç götürür (`panel-patterns.md` 8r).** Sipariş mahallesine göre kuryeye düşüyor; araç yoldaysa ve
  yedeği varsa o tura, yoksa sonrakine. Araç üstten, gerçek göz sayısıyla çiziliyor.
- **Tarayıcı desteği yeniden denetlendi (MDN verisi, Aralık 2026).** Klavyenin üstünde duran mesaj kutusu artık
  Safari 27.3'te de tek satır ayarla oluyor (`mobile.md` §5). İki tuzak yazıldı: Safari `sizes="auto"` verilen SVG'yi
  basık çiziyor (denendi); dışına dokununca kapanan pencere bazı telefonlarda alttaki düğmeye de basıyor.
- **Bizim ama onda duran kaplar (`panel-patterns.md` 8q).** Damacana, tüp, kasa: kimde kaç tane var, en
  eskisi hangi günden, akşam sayım tutmazsa hangi kapılara sorulacağı. Depozito satışa karışmıyor.
- **Telefonla sipariş (`panel-patterns.md` 8p).** Arayan bulunuyor, "her zamanki" sipariş dolu geliyor:
  iki Enter. Alışkanlık yoksa "Geçen sefer" yazıyor, tahmin kesinmiş gibi durmuyor.
- **Taze ajan sınaması: su bayisi paneli.** Denetim artık işin gerçek ekranını da ölçüyor (`probe.mjs --size
  1366x768`); yanıp sönen imleç ve ayrı dosyadaki ekran geçişleri yanlış uyarı almıyor; bildirim telefonda üstte.
- **Favori listesi (`recipes.md` "Put aside").** Üyelik istemiyor; liste bir bağlantı, WhatsApp'tan
  gönderiliyor. Sayfada önce değişen şey yazıyor: "₺400 idi, ₺350 oldu".
- **Skill kendi denetiminden geçirildi.** Bütün hazır parçalar tarandı: grafiğin "Tablo olarak göster"i 18
  pikseldi, "Nasıl oldu?" alanı ekrandan taşıyordu; numaralı liste ve kapalı tablo yanlış uyarı alıyordu.
- **Tablette bakınca çıkan iki kusur.** "Kargo 120" satır sonunda, "TL" altta: `verify.js` `tornUnit`.
  Dik tablette ekranı yutan çizim kendi düğmelerini aşağı itiyor (`mobile.md` §10).
- **Yalnızca renkle konuşan nokta yakalanıyor (`verify.js` `colourOnly`).** Listede yeşil ve kırmızı
  noktalar var, yanında "Ödedi" yazmıyorsa; gösterge açıklaması ve biçimi de değişen işaret sayılmıyor.
- **Tıklanamayan düğme yakalanıyor (`probe.mjs`).** Kartın üstüne serilen süs katmanı ya da bütün kartı kaplayan
  bağlantı, altındaki düğmeye tıklamayı yutuyordu; klavyeyle çalıştığı için denetim susuyordu. Artık örten katmanı söylüyor.
- **Sorularda bir cevap öne çıkıyor (`recipes.md` "Accordion").** Eş boyda dört cevap alt alta gelince
  yeni bir kalıp oluyordu; en çok sorulan iki kat büyük, yanında kanıtı: halıya dikilen numara.
- **Araç hangi gün gelir (`recipes.md` "Which day does the van come?").** Belli günlerde gidilen yer
  için alma ve dönüş günü: "5 Ocak Salı alırız, 12 Ocak Salı getiririz".
- **Halı ve kilim çizimi (`ink.mjs` `rug()`, `drawing.md` 3m).** Beş renk ve ilmek sayısından halı:
  yollukta göbek uzamıyor, tekrar ediyor; saçak kısa uçlarda. Uydurma desene yöre adı yazılmıyor.
- **Taze ajan sınaması: halı yıkama.** Kenarından çekilen tutamak ve adet sayacı artık yanlış uyarı
  almıyor; alt kenardan çekme ve en az iş tutarı `interaction.md` §2'de.
- **Yanlış yazılan e-posta soruluyor (`assets/tr-fields.js` `data-tr="email"`).** "gmial.com", "gmail,com",
  "aydın@": "Şunu mu demek istediniz: ayse@gmail.com". Kendisi değiştirmiyor, ymail.com gerçek.
- **Damga kartı (`recipes.md` "The tenth coffee is free").** "1.240 puanınız var" yerine çizilmiş kart:
  "3 kahve daha, sonraki bizden". Artan damga sonraki karta geçiyor.
- **Yana kaydığı belli olmayan tablo yakalanıyor (`verify.js` `quietScroll`).** Telefonda kaydırma çubuğu
  görünmez; sütunlar tam kenarda bitince tablo bitmiş sanılıyor.
- **Durmadan yeniden boyanan zemin yakalanıyor (`verify.js` `endlessPaint`, `motion-engine.md` §7).** Başlığın
  arkasında hiç durmadan akan renk geçişi, aynı görüntünün kaydırılan hâlinden dört kat çok işlemci harcıyor
  (ölçüldü). Özel CSS değişkeniyle genişlik değiştiren hareket de artık gözden kaçmıyor.
- **İndirim kodu (`recipes.md` "A discount code", `assets/coupon.js`).** "Geçersiz kod" yerine nedeni:
  "₺200 daha eklerseniz bu kod geçerli olur". İndirim ürünlere kuruşu kuruşuna bölünüyor, iadede gerekiyor.
- **Rehber araması 25 kelimeyi daha tanıyor (`guide.py find`).** "Rezervasyon", "istatistik", "yükleniyor",
  "buton", "kısayol", "mutfak ekranı" gibi kelimeler var olan bölümü bulamıyor ya da yanlışına gidiyordu.
- **Çizgisiz listede alta kayan satır içeriden başlıyor (`recipes.md` menü ve fiyat listesi).** Yoksa
  uzun bir yemek adı iki ayrı yemek gibi okunuyor.
- **Sayfa altı için iki sahici seçenek (`high-end.md` "The footer is not a signature").** Koyu zemin,
  slogan ve iki küçük sütun yerine: sahibinin kapıda söyleyeceği cümle ya da oraya giden yolun çizimi.
- **Canlı sayfalarda üç yanlış alarm düzeldi (`verify.js`).** Barkod telefon sayılmıyor; dokununca da
  açılan kart ve başka nedenle gizli duran düğme "yalnızca fareyle görünür" sayılmıyor.
- **Cümle içindeki ikinci yazı tipi küçük kalmıyor (`type-library.md`, `verify.js` `fontMatch`).** Aynı
  boyda yazılan ince tırnaklı bir kelime cümlenin içinde yüzde 22 küçük görünüyordu; tek satır CSS eşitliyor,
  denetim gereken sayıyı söylüyor. Safari'de işe yaramayan kısa yolu da yazıldı; iki motorda denendi.
- **Nedenini söylemeyen kilitli düğme yakalanıyor (`verify.js` `lockedButton`).** Boş formun basılamayan
  "Gönder"i ve beden seçilmeden kilitli "Sepete ekle"; yanında nedeni yazıyorsa uyarı yok.
- **Hafızadaki iki ders rehbere geçti (`pitfalls.md`).** "Bugün, yarın, öbür gün" takvim gününden ve
  İstanbul saatiyle hesaplanıyor; dikey çekilen videonun kutusu videoya uyuyor, video kutuya değil.
- **Ara genişliklere de bakılıyor (`probe.mjs` `between`).** 1440 ve telefonda düzgün görünen panelde
  1280'de düğmeler kartından taşıyordu; tam denetim artık 1280, 1024 ve 768'i de geziyor.
- **Sık sorulan sorularda büyük olan cevap (`recipes.md` "Accordion").** Sekiz soruya kadar açılır
  kapanır liste yok: soru küçük, "Hayır, 1 yaşına kadar verilmez" büyük; uyarı ürünün yanında da durur.
- **İlk ekran denetiminde üç yanlış alarm düzeldi (`verify.js`).** Geniş sipariş düğmesini görüyor,
  sipariş kutusunun içindeki yazıları kalabalık saymıyor, iç sayfadan ana düğme istemiyor.
- **Yeniden tasarım sınaması: arıcı.** Beş eski sayfadaki bilgilerin hepsi yeni sitede. Düzelen: uzun
  cümle ve "bir sınırını yaz" kuralları uydurmaya itiyordu (`human-look.md`); birleşen iki bağlantı ve "2001'de"
  kayıp sayılmıyor (`inventory.js`); ziyaretçi sayacı gibi bilgi olmayanlar için kural (`redesign.md`).
- **Klavye tuzağı yakalanıyor (`probe.mjs`).** Tab tuşu iki düğme arasında dönüp sayfadan çıkamıyorsa
  adlarıyla söylüyor; eskiden yalnızca "60 durak" yazıp geçiyordu. Açık pencerede dönmek serbest.
- **Hep aynı şeyi yazan sütun yakalanıyor (`verify.js` `sameColumn`, `cardRows`).** Ölçülen bir iş listesinde
  ekrandaki 17 satırın üç sütunu birebir aynıydı; telefonda her satır etiketli karta dönünce 500 iş
  167 ekran tutuyordu. İkisi de artık uyarıyor; kural `panel-patterns.md` §8'de.
- **Mor geçişli zemin yakalanıyor (`verify.js` `aiPurple`).** Lacivertten mora, pembeye akan
  hazır kart ve başlık zemini; mürdüm kumaş, gün batımı ya da düz lavanta rengine dokunmuyor.
- **Üç sessiz hata yakalanıyor (`verify.js`).** Türkçe sayfada `lang="en"`, başlık sırasında
  atlanan basamak, "IMG_2034.jpg" gibi resim açıklaması; bilerek bozulan bir sayfada kaçmışlardı.
- **Gizli başlıklara yanlış alarm yok (`verify.js` `phoneBasics`).** Ekran okuyucu için konan 1
  piksellik başlıklara "kelime sığmıyor" diyordu; 14 gerçek sayfanın 4'ünde görüldü.
- **Birbirini tutan rakamlar denklem gibi yazılıyor (`panel-patterns.md` §3b).** Açılış + giren − çıkan =
  kasada; telefonda kâğıttaki toplama gibi alt alta. Ayrı ayrı yuvarlanan üç rakam üçte bir ihtimalle
  toplamını tutmuyordu, `footed()` tutturuyor. Eksiye düşebilen kalem dilim olarak çizilmiyor.
- **Bildirim formun üstünde kalmıyor (`recipes.md` "Toast with undo").** Form açılınca eskiler
  kendiliğinden gidiyor; başka yoldan geri alınınca boşa düşen "Geri al" `toast.clear()` ile kalkıyor.
- **Müzik okulu paneli sınaması.** Gün bir enstrüman sapı oldu: dersler basılan tuş, gelmeyen
  boş kalan yer. Düzelen: geri alınan ödeme silinmiyor, iptal satırı yazılıyor (`undo-log.js`);
  birebir derste yoklama; adresi `#` ile değişen sayfalarda `jumpLinks` yanlış alarmı.
- **Yalnız fareyle görünen bilgi ve kendiliğinden çalan ses (`verify.js` `hoverOnly`, `autoSound`).**
  Telefonda hiç okunamayan fiyat ya da açıklama; klavyeyle de açılanlara dokunmuyor.
- **Dokunulamayan telefon numarası ve yanlış telefon alanı yakalanıyor (`verify.js`).** Düz yazı
  kalan numara (faks ve paneldeki müşteri listesi hariç); rakam klavyesi açmayan telefon alanı.
- **Boş tablo ve iki kez kullanılan kimlik yakalanıyor (`verify.js` `emptyTable`, `sameId`).**
  Yalnızca başlıkları duran tablo; ikinci satırın etiketi birinci alana giden formlar.
- **Kart resmi gereğinden büyük inmesin (`craft-baseline.md`, "Images").** `sizes="auto"` artık üç
  tarayıcıda da var: ölçülen kartta 1600 yerine 800 piksellik dosya indi. Genişlik ve yükseklik
  yazılmazsa resim basık çıkıyor; bu tuzak da yazıldı, iki motorda denendi.
- **Türkçe sayfada yabancı biçimler yakalanıyor (`verify.js` `turkishCopy`).** "₺1,250.00",
  "12/30/2026" ve hazır bileşenlerden kalan "No data available", "Close" gibi sözler.
- **Bölümün kestiği yazı yakalanıyor (`probe.mjs` `textCut`).** Taşanı kesen bir bölümde satırın
  sonu kayboluyor, sayfa da kaymadığı için kimse söylemiyordu; kayan şeritler etkilenmiyor.
- **İletişim bölümü şablon gibi durmasın (`recipes.md` "Contact").** İki sınamada da göze batan üç
  sütun yerine cevap: "Açığız, 18:30'a kadar", kapıyı tarif eden cümle, büyük telefon.
- **Süreleri tarayıcı yazsın (`copy.md` §7).** "2 saat 15 dakika" hazır geliyor; en kısa biçimi
  Türkçede kullanılmamalı, çünkü orada "2h" iki hafta demek.
- **Panelde Ctrl Z ve ⌘ Z (`undo-log.js`).** Son işlemi geri alıyor; yazı alanında ve açık pencerede
  karışmıyor. Kural: geri alınan satır ekrana getirilip kısa süre işaretlenir.
- **Form açılır açılmaz kızarmasın (`verify.js` `formFields`, `component-craft.md`).** `:invalid`
  boş zorunlu alanı daha kimse yazmadan kırmızı gösteriyor; denetim artık yakalıyor. Rehber
  `:user-invalid` öneriyor: iki motorda denendi, alandan çıkınca uyarıyor, yazarken bekliyor.
- **"Kâğıtta açık yazı" yanlış alarmı düzeldi (`probe.mjs`).** Zemini `print-color-adjust: exact`
  ile basılan yazıyı artık kayıp saymıyor; uyarı ne yapılacağını da söylüyor.
- **Yorgancı sınaması: "başka hiçbir siteye benzemesin".** Yeni ajan kendi sayılarından imza
  buldu: açıldığı yıldan beri her yıla bir dikiş sırası. Bulduğu eksikler: önündeki sırayla
  bitiş günü (`recipes.md`), cümle seçeneklerinde 20 harf (ölçüldü), "onarım" araması.
- **Denetim çıktıları skill klasörüne dökülmüyor (`cdp.mjs`).** Oradan çalıştırılınca bir projenin
  kapattığı uyarılar öbüründe de susabiliyordu; betikler artık proje klasörünü istiyor.
- **Yorgan ve zanaat adları (`drawing.md` §3e, `guide.py find`).** Kumaş çizimi dikiş yollarıyla
  yorgana dönüşüyor; "yorgancı", "bakırcı", "kunduracı", "saatçi" aramada artık yer buluyor.
- **Engel sayfası artık asıl sayfa sanılmıyor (`cdp.mjs`, `scenes.mjs`, `neighbours.mjs`).** Site
  ziyareti reddedince ya da adres açılmayınca görüntü araçları hata sayfasını uyarmadan çekiyordu;
  şimdi söylüyor, komşu taraması da onu saymıyor.
- **Paketle satılan ürün (`high-end.md`, sepet tarifi).** Ölçülen bir dükkânda ikili satılan
  ürünün tek fiyatı büyük yazıyordu; büyük fiyat ödenecek olan olmalı, sepet paketi tamamlıyor.
- **Üç yanlış alarm düzeldi (`verify.js`).** Sefer cetveline "sayıları sağa yasla", bölümsüz
  sayfadaki listeye "giriş kalabalık", 1 piksellik yuvarlamaya "yana kayıyor" demiyor.
- **Uzun Türkçe kelimeler telefonda taşmasın (`mobile.md` §3b).** Chrome ve Safari Türkçeyi
  hecelemiyor (denendi); elle işaret koymak yerine birkaç satırlık `hecele()` doğru yerden bölüyor.
- **İç içe düğme ve bağlantı artık yakalanıyor (`verify.js` `keyboardReach`).** Klavye aynı yerde iki
  kez duruyor, düğmenin içindeki bağlantıda Enter iki işi birden yapıyordu. "Etiket yok" uyarısı da
  nedenini söylüyor: aynı `id` iki alanda ya da etiket olmayan bir alanı gösteriyor.
- **Yeni tarif: bana en yakın şube (`recipes.md`).** Harita yerine liste; en yakını kapalıysa
  açık olan en yakını söylüyor, arada körfez varsa karşı yakayı öne koymuyor.
- **Yeni tarif: "Hakkımızda" (`recipes.md`).** Slogan yerine gerçek yıllar, ölçeğinde: her
  kuşağın tezgâh başında geçen ömrü bir çubuk, yanında yalnızca o ailenin söyleyebileceği cümleler.
- **Sipariş hesabı yoğun günleri biliyor (`panel-patterns.md` §8n).** "8 Şubat'tan 9 Mart'a kadar
  yüzde 60 fazla" ya da "kapalıyız"; her satır bu yüzden kaç koli eklendiğini söylüyor.
- **Kesit alınmış 3B cisim sınandı (`webgl.md` §1b).** İnce ve kalın duvarlı iki tencere
  örneği eklendi: dışı aynı, dilim alınınca "neden daha pahalı?" sorusu yazısız cevaplanıyor.
- **Yüksek karşıtlıkta kaybolan seçim artık yakalanıyor (`probe.mjs` `forcedColors`).** Seçim yalnızca
  zemin rengiyle gösterilince denetim sekiz örneğin yedisini kaçırıyordu; çoklu seçim kutusu, adım
  listesi ve tablo satırı da eklendi. Kenarlık, alt çizgi ya da kalın yazıyla belli olan seçimde susuyor.
- **Yeni yön: sayfa tek bir cümle (`interaction.md` §8).** "Salonumu ocakta boyatmak istiyorum":
  altı çizili sözler değişiyor, cevap hemen altında; Türkçe ekler her seçimde tutuyor.
- **Randevuda seçilen saat yüksek karşıtlıkta da belli (`recipes.md`).** Seçim yalnızca zemin
  rengiyle gösteriliyordu; randevu ve "Nasıl oldu?" düzeltildi, kural `pitfalls.md`'ye yazıldı.
- **Zaman ekseni kâğıtta ve yüksek karşıtlıkta da görünüyor (`panel-patterns.md` §7c).** Günü
  geçmiş çubuklar ve "bugün" çizgisi kayboluyordu; aynı tuzak `pitfalls.md`'ye de yazıldı.
- **Yeni çizim: kenarı kendini anlatan kutular (`drawing.md` §3l).** Yazar kasa fişi, pul, bilet,
  dükkân tentesi ve fiyat etiketi; resimsiz, birkaç satır CSS ile, Safari'de de tam. Kâğıtta
  ve yüksek karşıtlıkta kenarlar bozuluyordu, orada düz çerçeveye dönüyor.
- **Yeni araç: site simgesi (`icons.mjs`).** Tek çizimden sekme, yer imi ve telefon ana ekranı
  dosyalarını ve etiketlerini üretiyor; 16 pikselde çamura dönen işareti söylüyor. PNG ve JPEG logo da veriliyor; küçükse uyarıyor.
- **İşi kendisi kanıt olan firmalar: mimar, iç mimar, fotoğrafçı (`recipes.md`, "Jobs done").** İki güçlü site
  ölçüldü: iş listesi ve iş sayfası nasıl kurulur, sonunda kim aranır, telefonda kaç iş gösterilir.
  `guide.py find` artık "portfolyo" kelimesini de tanıyor.
- **Yeni çizim: işletmenin kendi sayılarından işaret ve kenar süsü (`drawing.md` §3k).** Haftalık
  saatler halkaya, fiyat listesi süse dönüşüyor; logosu olmayan her dükkânınki başka çıkıyor.
- **Tarife kılık giydirmek: her site benzersiz olsun (`recipes.md`, "One list, three directions").** Aynı liste
  tabela, fiş ve çekmece kılığında; `guide.py` her tarifte "davranış hazır, görünüş değil" diyor.
- **Yeni panel kalıbı: yoklama (`panel-patterns.md` §8o).** Herkes "burada" başlıyor, yalnızca
  gelmeyene dokunuluyor; "alınmadı" ile "hepsi burada" birbirine karışmıyor.
- **Birlikte yapılamayan işlemler (`recipes.md`, "How long, how much").** "Dip boya zaten Bütün
  boya içinde" gibi durumları son seçime göre çözüyor ve neyi çıkardığını söylüyor.
- **"Sayfa yana kayıyor" uyarısı artık suçluyu gösteriyor (`verify.js` `horizontalOverflow`).**
  Kaydırılan şeritten kaçan gizli etiket, uzun kelime ve `::before`/`::after` süsü bulunuyordu
  ama adı yazmıyordu; artık yazıyor, etikette çaresini de söylüyor. Sekiz durumda, iki motorda sınandı.
- **Fiyat tablosu olan site artık panel sanılmıyor (`verify.js`).** Uçtan uca sınama buldu:
  altı satırlık bir tablo, yapay görünüm denetimini sessizce kapatıyordu. Panel sayılınca da söylüyor.
- **Yeni tarif: "Nasıl oldu?" (`recipes.md`).** Anket yerine işten sonra tek dokunuşluk soru;
  "Hayır" diyeni işletme ilk sırada görüyor. Yorum ya herkesten istenir ya kimseden.
- **Yeni çizim: saç tutamı, renk kartelası (`drawing.md` §3j).** Fotoğrafsız kuaför için
  düz, dalgalı ya da dipten uca renk değiştiren tutamlar; hepsini 3 KB kod çiziyor.
- **Yeni tarif: bu belge gerçek mi? (`recipes.md`).** Kod ya da karekodla sertifika sorgulama;
  yazım hatasını "belge yok"tan ayırıyor, sayı artırarak başkalarının belgesi görülemiyor.
- **Yeni panel kalıbı: bugün ne, kaç koli sipariş etmeli? (`panel-patterns.md` §8n).** Satış
  hızına, teslim gününe ve raf ömrüne göre hazır sipariş; rafın boş kaldığı haftayı satışsız saymıyor.
- **Kaydırınca bir kez oynayan giriş artık betiksiz de yazılabiliyor (`motion-engine.md` §5).**
  Chrome'un yeni `animation-trigger` özelliği denendi; Safari ve Firefox sayfayı bitmiş hâliyle
  gösterir. Aralığın sonu yazılmazsa ilk ekran görünmez kalıyor; bu ve iki tuzak daha yazıldı.
- **"JavaScript olmadan görünmüyor" uyarısı düzeldi (`probe.mjs` `noJs`).** Yalnızca CSS ile,
  kaydırınca beliren yazıyı da eksik sayıyordu; betiksiz sayfa artık sonuna kadar kaydırılıyor.
- **Yeni tarif: ne kadar sürer, ne tutar, o saate sığar mı? (`recipes.md`).** Kuaför, güzellik,
  oto servis: saç boyu ve işlemler seçilince süre, tutar ve gerçekten sığan saatler değişiyor.
- **Arama meslek adlarını tanıyor (`guide.py find`).** "Lokanta", "otel", "kuaför", "tesisatçı"
  artık ilgili rehbere ve tariflere götürüyor; rehberi olmayan meslekte bunu söylüyor.
- **Yeni tarif: kiralama (`recipes.md`).** İki tarih, tek tutar: gün, hafta ve ayın en ucuz
  karışımı kendiliğinden; o günlerde boşta yoksa en yakın tarih ve ona ayırma düğmesi.
- **Yeni panel kalıbı: bütün satırlar tek zaman ekseninde (`panel-patterns.md` §7c).** Borç,
  sözleşme, bakım günü: "bugün" çizgisi bütün satırlardan geçiyor, kim ne kadar gecikmiş görünüyor.
- **Yeni tarif: yanlışlıkla kapanan form (`recipes.md`).** Geri, Esc ya da dışarı dokunma
  sormadan kapatıyor ama yazılan duruyor; "Forma dön" kalınan alana götürüyor.
- **Arama sonucunda eşleşen harfler işaretleniyor (`recipes.md` "Search on the site").** "isik"
  yazınca "Işık" boyanır, sayfanın kodu değişmez. Safari seçilemeyen satırı boyamıyor, bazen
  komşusunu baştan sona boyuyordu; çaresi yazıldı.
- **Başlangıç okuması artık kesilmiyor (`guide.py`).** Panel ve dükkân setleri aracın
  gösterebildiğinden uzundu, sonu görünmüyordu; kısaldılar ve "sonra oku" listesi başa geçti.
- **"Kimi aramalı?" hesabı düzeltildi (`panel-patterns.md` §8m).** Uçtan uca sınama buldu:
  sözünü dün tutmayan ve telefonu açmayan bir hafta susturuluyor, günü konuşulmamış borç hiç
  çıkmıyordu. İtiraz edilen ve yanlış yazılan satırlar da hesaba girdi.
- **Boşaltılan alan eski tutarı saklıyordu (`tr-fields.js`),** düzeltildi. `webkit.mjs` artık
  `--panel` alıyor ve bilerek bırakılan uyarıları tekrar etmiyor.
- **Yeni tarif: sefer saatleri (`recipes.md`).** Sıradaki sefer ekranın en büyük yazısı,
  günün kalanı durak levhası gibi saat ve dakika; tatili ve gece yarısını biliyor.
- **Yeni tarif: taksit seçimi (`recipes.md`).** Her satırda aylık tutar, toplam ve
  "₺1.476 fazla" ya da "fark yok"; en uzun taksit değil, tek çekim seçili geliyor.
- **İşin başında daha az okuma (`learn.py`).** İşle ilgili dersler tam, kalanlar ilk
  sözleriyle geliyor; tamamı `learn.py find <kelime>` ile açılıyor.
- **İlk ekran denetimi dükkân rafını tanıyor (`verify.js`).** Fiyatlı ve bağlantılı en az üç
  ürün varsa "çok yazı" ve "ana düğme yok" demiyor; raf ekranın altında başlıyorsa söylüyor.
- **Toplam arttı diyor, sıradan gün düşmüş (`panel-patterns.md` §7).** Ölçülen bir panelde
  toplam %8 artmıştı, oysa 28 günün 26'sı öncekinden düşüktü. Bunu yakalayan kısa kod eklendi;
  telefonda süzgeç dönem düğmesini ekrandan itmesin, listedeki satır farkı sayıyla yazsın.
- **Yeni tarif: etkinlik sayfasının ömrü (`recipes.md`).** Dolunca, kayıt kapanınca,
  iptal olunca ve gün geçince sayfanın ne diyeceği; iptal olan listeden silinmiyor.
- **Safari'nin motorunda artık fare de var (`webkit.mjs`).** Üzerine gelme, tıklama ve
  sürükleme orada da sınanıyor; yarıda kalan test 18'den 9'a indi.
- **Düzeltme: pencere içindeki ipucu (`component-craft.md`).** Eski sürümlerde Esc
  ipucuyla birlikte pencereyi de kapatıyordu; artık önce ipucu kapanıyor.
- **Yeni tarif: abonelik (`recipes.md`).** Her hafta gelen koli: tarih tarih "Atla",
  ara verme ve öbürleriyle aynı boyda "Aboneliği bitir".
- **Sayfayla kayan sabit çubuk denetimi düzeldi (`verify.js` `fixedInTransform`).** Kapalı
  açılır pencerelere boşuna uyarıyor, `content-visibility: auto` içinde kalan çubuğu ise
  kaçırıyordu. Hangi özelliğin çubuğu hapsettiği Chrome'da ve Safari'nin motorunda ölçüldü.
- **Safari'nin motorunda artık gerçek tuşlara basılıyor (`webkit.mjs`).** Klavye isteyen
  adımda yarıda kalan 36 testten 18'i sonuna kadar çalışıyor; fare isteyenler hâlâ Chrome'da.
- **Düzeltme: Safari'de menüdeki bağlantıdan sonra Geri (`back-closes.js`).** Menü yeniden
  açılınca Geri menüyü kapatmakla kalmıyor, bir önceki yere de dönüyordu.
- **Yeni tarif: formdan gelen çöp mesaj (`recipes.md`).** "Robot değilim" sormadan ayırır;
  hiçbir mesajı silmez, şüphelileri nedeniyle birlikte ayrı kutuya koyar.
- **Yeni panel kalıbı: bugün kimi aramalı? (`panel-patterns.md` §8m).** Alacak listesi
  yerine üç telefon; söz veren ve yeni aranan "şimdilik aramayın" altında durur.
- **Tekdüze cümle uyarısı yerini söylüyor (`human-look.md`, `verify.js`).** İki sınamada da
  atlanmıştı; artık hangi paragrafın birleştirileceğini yazar. Oranı yeniden ölçüldü.
- **Fotoğrafsız seramikçi sınaması.** Yeni bir ajan çizimleri ilk adımda bulup kendine
  özgü bir site yaptı. Düzelen: raf JavaScript olmadan da duruyor, çömlek kendi
  ölçüsünü veriyor, kulp çiziliyor, parlaklık ve çark izi her parçada başka.
- **Yeni panel kalıbı: izin isteği (`panel-patterns.md` §8l).** Renkli takvim yerine
  asıl soru: o gün kasada kaç kişi kalıyor? Kısmen "evet" demeyi de önerir.
- **Durdurulan video durmuş kalır (`art-direction.md` §5).** Ziyaretçinin durdurduğu klip, sayfa
  kaydırılınca yeniden başlıyordu; bir kez oynayan film de ekrana girmeden bitebiliyordu. Durdur /
  oynat / baştan oynat düğmesinin kodu eklendi; az hareket isteyen de artık isterse oynatabilir.
- **Yeni tarif: cihazın karnesi (`recipes.md`).** Kombinin üstündeki koddan açılan sayfa:
  ne yapıldı, bakıma kaç gün var, garanti ne zaman bitiyor. Kişi bilgisi göstermez.
- **Karanlık ya da bulanık fotoğraf gönderilmeden fark edilir (`recipes.md` "Photo
  upload").** Sınırı 16 gerçek fotoğrafta ölçüldü; uyarır ama engellemez.
- **Çizimler koyu temada denendi.** Mevsim şeridi ve fiyat kesitinin yazıları koyu
  sayfada siyah kalıyordu; artık sayfanın yazı rengini alıyor.
- **Yeni panel kalıbı: kasa kapanışı (`panel-patterns.md` §8k).** Önce sayılır, olması
  gereken sonra çıkar; farkın nereden gelebileceğini kimseyi suçlamadan gösterir.
- **Yeni panel kalıbı: cihaz açıp kapatma (`panel-shapes.md` §4b).** Oda, sera, pompa: yerler
  satır, cihazlar sütun. Ekran isteneni değil cihazın son bildirdiğini gösterir; ses çıkmazsa "Yanıt yok" der.
- **Listede etiket sınırı (`panel-patterns.md` §8).** Satırda en çok iki etiket; ölçülen bir iş
  listesinde satır başına 7 etiket satırları 62'den 86 piksele çıkarıyordu.
- **Yeni çizim: ekmek (`drawing.md` §3i).** Fotoğraf gelene kadar fırının ilk ekranı:
  kenara doğru koyulaşan kabuk, un ve fırında açılan kesik.
- **İnternetten satışın kuralları (`recipes.md`).** 1 Ocak 2026'da değişen yönetmelik
  okundu: iade kargosu satıcıdan, siparişin kargo ücreti de geri ödenir; teslim en çok
  30 gün; ödeme düğmesi ödeme yükümlülüğünü söyler.
- **Yeni tarif: ne zaman sakin? (`recipes.md`).** Berber, kafe, yıkama: kasanın son sekiz
  haftasından bugünün en sakin saati. "Şu an" demez, bilmediği saati boş bırakır.
- **Yeni panel kalıbı: toplu mesaj (`panel-patterns.md` §12c).** Kaç kişiye, kişi başı
  kaç SMS ve kimlere gitmediği baştan görünür; "istemiyorum" diyen numaraya gitmez.
- **Yeni çizim: stoğun kendisi olan raf (`drawing.md` §3h).** Eşit kareler yerine her
  parça gerçek ölçekte rafta durur; satılanın yeri boş kalır.
- **Yeni denetim: `tableCut`.** Telefonda tablonun fiyat sütunu, taşanı gizleyen kutunun
  arkasında kalıyor ve sayfa düzgün görünüyordu; artık hangi hücrenin kaybolduğunu yazar.
- **Yeni denetim: `tradeRules`.** Doktor sitesinde fiyat, kampanya, hasta övgüsü ya da
  eksik güncelleme tarihi; lokantada servis ücreti varsa yayından önce uyarır.
  51 gerçek ana sayfada boşuna uyarı çıkmadı.
  Mağazada "iade kargosu alıcıya ait" ve 14 günden kısa iade süresi de yakalanır.
- **Doktor sitelerinin kuralları yenilendi (`sectors/womens-health.md` §4).** 12 Kasım
  2025'te baştan yazılan yönetmelik okundu: hasta yorumu, puan ve fiyat yok; son
  güncelleme tarihi ve editör zorunlu; hasta görselinin şartları tek tek yazılı.
- **QR menü kuralı düzeldi (`recipes.md`).** 30 Ocak 2026'dan beri servis ve kuver ücreti
  yazılamıyor; karekod yalnızca masada, kapıda basılı liste gerekiyor.
- **Yeni panel kalıbı: raf etiketi (`panel-patterns.md` §15d).** Yarım kalmış etiket
  kâğıdından devam eder, birim fiyatı hesaplar, önce düz kâğıtta denetir.
- **Kesik köşe ve kaybolan odak halkası (`craft-baseline.md` §2, `verify.js` `focusStyles`).**
  `clip-path` ile kesilen düğmede klavye halkası, gölge ve köşenin çizgisi siliniyordu; yerine
  `corner-shape`. Denetim, çizildiği hâlde kırpılıp görünmeyen halkayı da artık yakalar.
- **Yeni çizim: çömlek ve seramik (`drawing.md` §3g).** Ustanın ölçtüğü beş noktadan
  fincan, kâse, vazo; çark izi, çıplak ayak ve akan sır her parçada başka.
- **Kumaş ve ahşap çizimlerinin yükü ölçüldü (`drawing.md` §4).** On iki küçük çizim
  akıcı kaydı; büyükler ve hareket edenler için resme çeviren kod var.
- **Yeni çizim: ahşap (`drawing.md` §3f).** Kapak, masa, parke: damar her parçanın
  boyunca gider, parçalar gerçekte birleştiği gibi birleşir, her tahta farklıdır.
- **Yeni çizim: dikilmiş kumaş (`drawing.md` §3e).** Düz dolgulu gömlek yerine kıvrımı,
  ipliği ve dikişi olan keten; rengi tek değerle değişir, fotoğraf ve kütüphane istemez.
- **Yeni tarif: hangi gün gelir? (`recipes.md`).** "2-4 iş günü" yerine gün adı: hafta
  sonu, tatil, kapanış saati ve yapım süresi hesaba katılır.
- **Mağaza parçaları bir arada sınandı.** Yeni bir ajan üç sayfalık dükkân yaptı,
  tutarlar her sayfada aynı çıktı. Düzelen: siparişe göre yapılan ürün sepette
  "tükendi" sayılıyordu; bedenler karışık sıralanabiliyordu; hediye alan değişim yapamıyordu.
- **Yeni panel kalıbı: yoldaki ustanın günü (`panel-patterns.md` §8j).** Sıradaki iş
  büyük; geç kalınacak müşteriyi saatler önceden hesaplar, tek dokunuşla haber verdirir.
- **Düzeltildi (`reorder.js`):** satır sürüklenirken parmak ya da fare listenin yanına
  kayınca bırakış duyulmuyor, satır elde asılı kalıyor ve yeni sürükleme başlamıyordu.
  Artık tutulan satır yerinde durur, komşuları onun çevresinden geçer. Testi ve kuralı
  (`interaction.md` §3) eklendi.
- **Yeni tarif: hediye olarak gönder (`recipes.md`).** Not, yazarken kartın üstünde
  görünür ve sığıp sığmadığı ölçülür; fiyat pakete konmaz, kurye önce göndereni arar.
- **Yeni çizim: mevsim şeridi (`drawing.md` §3d).** Manav, çiftlik, tekne turu: şimdi ne
  var, sırada ne var. Takvim ocakta değil bugünden bir ay önce başlar.
- **Yeni panel kalıbı: vardiya devri (`panel-patterns.md` §10b).** Otel, klinik, fabrika:
  ne sizde, neye dikkat, siz yokken ne bitti. "Yarın" yazan nota tarihi kendisi ekler.
- **Testler hızlandı, hiçbiri eksilmedi.** Parçalar 32'den 20, kayıp karşılaştırması
  32'den 9 saniyeye indi: yalnızca hesap yapan testler tek tarayıcıyı paylaşıyor.
- **Yeni tarif: bu fiyatın içinde ne var? (`recipes.md`).** El işi pahalıysa nedenini
  gerçek ölçekte bir kesit anlatır; satırlar fiyata lirası lirasına eşittir.
- **Yeni tarif: arıza bildirme (`recipes.md`).** Müşterinin kelimesiyle başlar, tehlikede
  dükkânı değil acil hattı aratır, ustaya hangi parçayı alacağını yazar.
- **Bugünün kodları da bozularak sınandı.** 82 bozmanın 55'i yakalandı; sekiz testte
  boşluk kapandı, rafın satılan parça için yer ayırması düzeldi.
- **Grafik ve hızlı geçişin testleri güçlendi.** Çakışan çizgi adları, sığmayan
  tarihler, bitmemiş gün, yanlış kısayol: bozulunca artık fark ediliyor.
- **Başka dile dayanıklılık denetimi düzeldi (`scripts/stretch.js`).** Düğmesinden
  taşan, kartında altta kesilen yazıyı ve kutuya sığmayan ipucu metnini kaçırıyordu;
  kaydırılan şeridi ve gizli metni ise boşuna sayıyordu. Artık yalnızca uzayan yazının ya da sağdan
  sola dönüşün bozduğunu yazar. Testi de var.
- Çok dilli site tarifi: `left: -9999px` ile saklanan "İçeriğe geç" bağlantısı,
  sağdan sola dönen sayfayı yana kaydırır; yerine ne yazılacağı eklendi.

## 1.4.0

### Kısaca

- **Her işe kendi tasarımı.** Yön renkten değil, ekranı neyin taşıdığından
  başlar. Parallax, 3D, fotoğrafsız çizim ve dokununca ürünü anlatan etkileşim
  için ayrı rehberler var.
- **Yapay zekâ yapmış gibi durmayan sayfalar.** 119 sayfada ölçülmüş izler ve
  her bitmiş sayfaya uygulanan sekiz adımlık son geçiş (`human-look.md`).
- **Paneller baştan yazıldı.** Ekranın biçimi işi yapanın kararından çıkar:
  mutabakat defteri, iş hattı, izleme, verilen sözler, telefonda cevap, toplu
  fiyat değişikliği, stok sayımı, kısa randevular, onay zinciri, harita ve liste,
  duvardaki ekran, kendi kendine çalışan işler, yetki verme, panelin ilk günü,
  iş sahibinin ay özeti, iki kez kayıtlı müşteri.
- **Fotoğrafsız anlatım.** Ekranda gerçek boyuyla duran ürün, kaydırınca
  katmanlarına ayrılan kesit, dükkâna giden yolun krokisi. Kütüphane istemezler.
- **Hazır parçalar (`assets/`).** Yazarak aranan liste, Türkçe form alanları,
  tarih aralığı, filtre, fotoğraf yükleme, tablo, sıralama, grafik, önce/sonra,
  kaydet çubuğu, hızlı geçiş, geri alma, e-posta, geri tuşu ve 3D sahne. Kütüphane istemez (3D hariç), koyu temaya uyar.
- **Tarifler (`recipes.md`).** Fiyat, randevu, kurs kaydı, giriş, QR menü, site
  içi arama, "makineme uyar mı?", renk ve boy, beden, "ne kadar lazım?", ürün
  karşılaştırma, sepet, teklif, bekleme listesi, randevu iptali, iade, müşteri
  yorumları, "siparişim nerede?", WhatsApp'a geçiş, iş ilanı ve diğerleri.
- **Türkiye'nin kuralları.** 1 Ağustos 2026'da değişen reklam yönetmeliği: yorum,
  üstü çizili fiyat, yapay zekâ görseli. Hukuki görüş değildir.
- **Doğru Türkçe ek.** "₺48.600'ya", "15 Ocak'a", "Çınar Caddesi'nde": hesaplayan
  yardımcı ve yanlışı bulan denetim.
- **Yayına hazır.** Link paylaşılınca görünen kart (`share.mjs`), aramada bulunma,
  sayfada unutulan örnek veriyi bulan denetim ve yedi adımlık yayın günü listesi.
- **Daha az okur, daha çabuk başlar.** `guide.py` 400 KB'yi aşan rehberlerden işe
  başlarken gereken 10-34 KB'yi verir, gerisini Türkçe kelimeyle bulur (`find iptal`).
- **Site yenilerken kayıp yok.** `inventory.mjs` eski siteyi kaydeder, yenisiyle
  karşılaştırır: kaybolan bağlantı, form ve bilgi, sayfa başlıkları, açılmayan
  eski adresler, süresi geçmiş belgeler.
- **Beş sektör rehberi.** Doktor, butik otel, lokanta, üretici ve konut projesi;
  her biri gerçek siteler ölçülerek yazıldı.
- **Denetim çok daha fazlasını görür.** Resim üstündeki yazı, üzerine gelince
  kaybolan yazı, klavye yolu, kâğıt, yüksek karşıtlık, boş kalan bölüm, bulanık
  resim, yanlış Türkçe ek ve yanlış ₺. Yapım sırasında `--quick` ile saniyeler sürer.
- **Uçtan uca denendi.** Yeni ajanlar yalnızca bu dosyalarla siteler, paneller
  ve bir mağaza yaptı, bir paneli ve eski bir siteyi yeniledi; takıldıkları
  yerler düzeltildi. Hazır parçaların klavye ve fare istemeyen denetimleri
  Safari'nin motorunda da geçti; gerçek telefon ve Firefox sırada.
- **Geliştirenler için:** `tools/` altında beş test (parçalar, denetim, araçlar,
  kayıp karşılaştırması, rehberler).

### Ayrıntılar

- **Boşalan gösterim denetimi uzun döngüleri de görür (`probe.mjs` `emptyFrames`).** Bitmiş
  sahnesini uzun tutup sonra silen bir gösterim gözden kaçıyordu; denetim artık döngünün süresini
  okuyup bir turu (en fazla 24 saniye) izler. Betikteki zamanlayıcıyla dönenlerde süre okunamaz.
- **Site yasal olarak erişilebilir olmak zorunda mı? (`recipes.md`).** 2025/10 sayılı genelge
  Resmî Gazete'den okundu: kim, ne zamana kadar, neye göre. İnternetten satış için son ay Haziran 2027.
- **Yeni denetim: altyazısız film (`videoCaptions`).** Sesli ve oynat düğmeli filmde altyazı
  yoksa uyarır; sessiz kısa görüntülerde susar. Gömülü YouTube'u göremez.
- **Testler sınandı.** Bugünkü kodlar 91 yerinden bilerek bozuldu, testler 75'ini
  yakaladı; önemli boşluklar kapatıldı ve metre çevirmede bir yuvarlama hatası bulundu.
  Hazır parçalarda oran daha düşüktü (101'de 58); yedisinin testi güçlendi.
- **Yeni tarif: renk ve boy seçimi (`recipes.md`).** Yapılmayan seçenek saklanmaz;
  basılınca en yakın yapılana geçer ve bunu söyler. Resim seçilene göre değişir.
- **Kanıt ve yargı ayrıldı (`recipes.md`).** Kaynağı olmayan "en sık", "çoğu kişi"
  gibi cümleler yumuşatıldı; dosyanın başı hangisinin sınandığını söylüyor.
- **Yeni tarif: hangi beden? (`recipes.md`).** İki ölçüden bedeni ve nedenini söyler;
  iki yer farklı çıkarsa geniş olana göre, hiçbiri uymuyorsa ödemeden önce.
- **Yeniden çizilen listede klavye yerini kaybetmez (`component-craft.md`).** Artıya
  basınca odak sayfa başına dönüyordu; `redraw` onu ve yazı imlecini yerinde tutar.
- **Tariflerden çizilen on iki sayfa denetlendi.** Hata çıkmadı; ikisinde telefonda
  büyüyen form alanı vardı (etiketten devralınan 15 px), nedeni `mobile.md`de yazıyor.
- **Yeni panel kalıbı: aynı müşteri iki kez (`panel-patterns.md` §8i).** Ad, telefon ve
  vergi numarasından tanır, nedenini söyler, birleştirme geri alınabilir.
- **Duvardaki ekran uyumaz, gece hata sayfasında kalmaz (`panel-patterns.md` §15c).** Ekranı
  açık tutan ve gece yalnızca sunucu cevap verince yenilenen kod. Safari her
  yenilemeden sonra dokunuş ister; iPad'de uyku cihaz ayarından da kapatılır.
  Chrome'da ve Safari'nin motorunda sınandı, gerçek tablette denenmedi.
- **Yeni tarif: ne kadar lazım? (`recipes.md`).** Boya, fayans, parke: oda ölçüsünden
  raftaki kutu sayısına ve fiyata; en ucuz karışımı bulur, artanı söyler.
- **Denetim para, ölçü, tarih ve sokak eklerini de okur.** "₺48.600'e", "120 m²'den",
  "15 Ocak'da" uyarılır; doğru olan "₺48.600'ya" artık yanlış sayılmıyor.
- **Ek yardımcısı daha çok şey çeker (`copy.md` §7).** Para, ölçü, gün, ay, sokak ve
  semt: "₺48.600'ya", "45 cm'ye", "15 Ocak'a", "Çınar Caddesi'nde".
- **Yeni tarif: bekleme listesi (`recipes.md`).** Dolu ders ya da masa için sıra: önce
  boş gün önerilir, açılan yer saatiyle ayrılır, gece süre işlemez.
- **Yeni denetim: sayfa içi bağlantılar (`jumpLinks`).** Menüden basınca hiçbir yere
  gitmeyen bağlantıyı (`iletişim` / `iletisim` farkını da söyler) ve başlığı sabit üst
  çubuğun altında kalan bölümü bulur.
- **Yeni çizim: yol krokisi (`drawing.md` §3c).** Gömülü harita yerine metro, fırın ve
  kapı; sağ, sol ve dakika çizilen yoldan hesaplanır. Çerez ve harita servisi istemez.
- **Yeni panel kalıbı: iş sahibinin ay özeti (`panel-patterns.md` §7b).** Telefonda tek
  sayfa: ay nasıl geçti, neden, yarın ne yapmalı. Yarım ay, aynı günlerle kıyaslanır.
- **Yeni derinlik kalıbı: katmanlarına ayrılan çizim (`depth.md` §8).** Zemin, yatak
  ya da yalıtım kaydırınca açılır; kütüphane istemez, kalınlıklar tek ölçekte.
- **Tarif listesi sadeleşti.** Ana dosyada 41 tarif müşterinin sırasına göre altı
  gruba ayrıldı; tarif dosyasının başındaki ikinci liste kalktı.
- **Yeni tarif: ürün karşılaştırma (`recipes.md`).** Kırk satırlık tablo yerine önce
  "hangisi kime uygun" cümlesi, sonra yalnızca farklar; bilinmeyen yazılır.
- **Yeni etkileşim: ürün gerçek boyunda (`interaction.md` §7).** Küpe, fincan ya da
  karo önce madeni paranın yanında; ekrana tutulan kartla milimetresi milimetresine.
- **Yeni panel kalıbı: ilk gün (`panel-patterns.md` §15a).** On ekran sıfır ya da
  tanıtım balonu yerine ilk gerçek işe giden kısa yol; adımlar veriden işaretlenir.
- **Panelde kaydın kendi sayfası (`panel-patterns.md` §10).** Durum, kimin sırası ve sıradaki iş
  başlığın altında durur, kaydırınca da görünür; boş alanlar satır kaplamaz, tek satırda sayılır;
  geçmişte yazılan söz ile değişen alan ayrı görünür. Üç gerçek kayıt sayfası ölçüldü, kurgusal
  bir tamir kaydında çizilip denendi.
- **`scenes.mjs` içi kayan panelleri de çeker.** Pencere yerine içindeki kutu kayıyorsa her
  resimde aynı ekran çıkıyordu; artık o kutuyu bulup kaydırır, testi de var.
- **Yeni denetim: ekranın kenarına yapışan yazı (`verify.js` `textAtEdge`).** Bir bölümün
  `padding: 48px 0` satırı, aynı kutudaki yan boşluğu da siler; geniş ekranda belli olmaz,
  telefonda yazı kenara değer. Denetim hangi bölüm olduğunu söyler; kayan şeritte ve bilerek
  taşan dev yazıda susar. Nedeni ve çözümü `pitfalls.md`'de.
- **Yeni tarif: iade ve değişim (`recipes.md`).** Üç soruluk ekran; indirimli
  siparişte geri verilecek para, kaç parçada dönerse dönsün ödenene eşit çıkar.
- **Rehberlerde arama: `guide.py find iptal`.** Müşterinin Türkçe kelimesiyle doğru
  bölümü bulur; önceden yalnızca İngilizce başlıkla bulunuyordu.
- **Yeni tarif: iş ilanı (`recipes.md`).** Saat, ücret, yol ve zor yanı ilk ekranda;
  bir dakikalık başvuru, CV istemez; süresi dolunca arama motorundan da çekilir.
- **Yeni tarif: alt menülü site menüsü (`recipes.md`, `assets/site-menu.js`).** Üzerine gelince açılan
  menüler çoğu kez ardından tıklanınca kapanır; bu açık kalır. Çubuktan geçerken açılmaz, çapraz giden
  fare paneli kaybetmez, Tab çıkınca kapanır. Chrome'da sınandı; Safari'nin motorunda yalnızca
  sayfa açıldı, fare ve klavye denenmedi.
- **Baştan sona sınama: marangoz sitesi.** Yeni bir ajan yalnızca bu dosyalarla üç
  sayfa yaptı. Düzeltilenler: ev müşterisinin teklifinde toplam artık satırları
  kuruşuna tutuyor; `probe.mjs` CSS'i gelmeyen sayfayı bir kez daha açıyor, yine
  gelmezse söylüyor; muafiyet dosyasını kendisi buluyor.
- **Yeni panel kalıbı: yetki verilen ekran (`panel-patterns.md` §13b).** Altmış
  kutucuk yerine kişi başına bir cümle; değişen ayrıca söylenir, son yöneticinin
  yetkisi alınamaz.
- **Yeni tarif: müşteri yorumları ve üstü çizili fiyat (`recipes.md`).** Uydurma
  övgü yok, en iyiler seçilmez; 1 Ağustos 2026'da değişen reklam kuralları
  Resmî Gazete'den okundu: yorum, indirimde eski fiyat, yapay zekâ görseli.
- **Yeni tarif: randevuyu değiştirme ve iptal (`recipes.md`).** Onay mesajındaki
  bağlantının açtığı sayfa. Bağlantıyı açmak iptal etmez, son an saatiyle yazılır.
- **Fotoğraf telefondan çıkmadan küçülür (`recipes.md` "Photo upload").** 2000
  piksele iner, yönü düzelir, çekildiği yerin bilgisi silinir.
- **Yeni tarif: sahibi telefondan ekler (`recipes.md`).** İki dakikalık giriş formu;
  araya telefon girse de yazılan taslakta durur, kaldığı yerden sürer.
- **Tarayıcının doldurduğu alanlar (`component-craft.md`).** Chrome kendi doldurduğu kutuyu açık
  maviye boyuyor, koyu formda göze batıyordu; rehberde artık bunu örten ve odak halkasını koruyan
  kod var. Chrome'da gerçek doldurmayla denendi, Safari ve Firefox'ta denenmedi.
- **Yeni tarif: yapılan işler (`recipes.md`).** Altyazısız galeri yerine beş satırlık
  iş hikâyesi; ziyaretçiye en yenisini değil kendi işine en benzeyeni gösterir.
- **Yeni tarif: kendini kaldıran duyuru (`recipes.md`).** Bayram ya da kesinti
  duyurusunun ilk ve son günü baştan yazılır; günü geçince görünmez.
- **İpucu balonu (`component-craft.md`).** Yalnızca simgesi olan düğmenin adı fareyle de klavyeyle de
  görünür; açık menüyü kapatmaz, Esc önce onu kapatır. Yeni `popover="hint"` ile, testi de var.
- **Dock'ta Chrome simgesi belirmiyor (`cdp.mjs`, `snapshot.py`).** Normal Chrome görünmez açılsa
  da macOS Dock'unda simge gösteriyor. Kuruluysa önce `chrome-headless-shell` kullanılır, yoksa
  eskisi gibi Chrome; `CHROME=/yol` ikisinden de önce gelir.
- **Yeni tarif: fiyat teklifi (`recipes.md`).** PDF yerine telefonda okunan, seçenek
  işaretlenebilen, kabul edilebilen, tek A4'e basılan sayfa.
- **Yeni tarif: "Siparişim nerede?" (`recipes.md`).** Sipariş, tamir ya da provanın
  durumunu tek cümleyle söyleyen sayfa; gecikince bunu saklamaz.
- **Tarayıcı sayfayı çevirince (`recipes.md`, `react-next.md`, `verify.js` `optionValues`).** Çeviri
  taklit edilip denendi: `value` yazılmamış seçenek sunucuya çevrilmiş gidiyor ve kaydet çubuğu
  boşuna uyarıyor; React'te sayı eski kalıyor ya da bileşen kayboluyordu. Denetim bu seçenekleri
  söyler. Chrome'un kendi çevirisiyle denenmedi.
- **Yeni tarif: site içi arama (`recipes.md`).** Türkçe harfsiz, yarım, bir harfi
  yanlış ya da ekli yazılan sözü bulur; parçanın adı yerine arızayı yazan da bulur.
- **Yeni tarif: sepet (`recipes.md`).** Sepette beklerken fiyatı değişen, azalan ya
  da tükenen ürünü ödemeden önce cümleyle söyler; kargo dahil toplam baştan görünür.
- **%400 yakınlaştırılmış pencere (`probe.mjs` `zoom400`, `mobile.md` §10).** Yakınlaştırınca
  1280×1024 pencere 320×256 olur, sabit çubuklar okunacak yeri kapatır. Denetim ekranın yarısını
  aşan çubukları, sabit kutuda ulaşılamayan düğmeleri ve yana kaymayı söyler. Açılan on gerçek
  sayfanın üçünde ekranın %69-100'ü kapanıyordu, normal başlıklarda uyarmadı (Chrome).
- **Hazır parçalar `wire:navigate` ile de çalışır.** Filtre, fotoğraf yükleme ve
  bölüm menüsü sayfa yerinde değişince ölü kalıyordu; dokuz parça bu durumda ve
  iki kez başlatılınca sınandı. Bileşen güncellenince tablo sıralamasını, kaydet
  çubuğu "Geri getir" düğmesini kendisi yerine koyar.
- **Yayın günü (`recipes.md`, `verify.js` `sampleData`).** Sayfada kalan örnek
  telefon, doldurulmamış değer ve geliştiriciye giden bağlantıyı adıyla söyler;
  tarif yayından önceki yedi işi sırayla yazar.
- **Kâğıtta kaybolan çubuklar ve noktalar (`probe.mjs` `print`, `panel-patterns.md` §15b).**
  Yalnızca zemin rengiyle çizilen grafik çubuğu ve durum noktası yazdırınca yok oluyordu.
  Denetim artık bunları sayar, rehberde çözümü var. Chrome'un PDF çıktısında önce/sonra
  görüldü; açılan altı gerçek sayfada yanlış alarm vermedi. Gerçek yazıcıda denenmedi.
- **Yeni tarif: aramada bulunan site (`recipes.md`).** İşletme bilgisi, sayfadaki
  çalışma saatleriyle aynı kaynaktan üretilir; başlık ve yayın adımları.
- **Link paylaşılınca görünen kart (`share.mjs`, `recipes.md`).** Skill'le yapılan
  beş sayfanın beşinde de yoktu. Komut resmi sayfadan çeker, etiketleri yazar;
  `verify.js` `shareCard` eksikse uyarır.
- **`SKILL.md` adım 6** kısaldı ve sıraya girdi: her bölümden sonra yapılacaklar ile
  göstermeden önce yapılacak yedi iş ayrı ayrı yazıyor. Küçük bir modelle
  okuma sınaması yapıldı, takıldığı dört yer netleştirildi.
- **Yeni panel kalıbı: kendi kendine çalışan işler (`panel-patterns.md` §8h).** Senkron,
  aktarma, fatura, yedek: her iş tek satır, sorunlu olan üstte. Hiç başlamayan, bitmeyen
  ve boş gelen iş de sayılır; bunlar hata vermediği için gözden kaçar. Üç gerçek çalışma
  listesi ölçülerek yazıldı, altı işlik kurgusal bir panelde denendi.
- **İşin başında fotoğraf istenir (`SKILL.md` adım 1).** Dört site sınamasının
  dördünde en zayıf yan fotoğrafsızlıktı. Skill ilk mesajda telefonla çekilebilecek
  üç fotoğraf ve iki soru istiyor, cevabı beklemeden işe başlıyor. Yeri baştan
  ayrılır: dosya gelene kadar çizim durur, gelince fotoğraf (`art-direction.md` §3).
- **Boş tarih alanı (`component-craft.md`):** Safari boş alanda bugünü gri yazıyor,
  seçilmiş sanılıyor. Artık "Gün seçin" yazdıran kod var. Ay alanı (`month`)
  Safari'de düz yazı kutusu; yerine iki seçim kutusu öneriliyor.
- **Yeni denetim: `verify.js` `tabOrder`.** Kutuların yeri yalnızca CSS ile değişince
  (`order`, `row-reverse`, ızgara yerleşimi) Tab tuşu geriye ya da yukarı atlıyordu;
  denetim artık nereden nereye atladığını yazar. Chrome'da ve Safari'nin motorunda
  sınandı; açılan 10 gerçek siteden üçünde uyardı; nedenine bakılan ikisinde sıra
  gerçekten CSS ile değiştirilmişti. Kural `mobile.md` §1'de.
- **Panelde ayrıntı alanı (`panel-patterns.md` §10):** boş kalan yana, kararın neye
  bakılarak verileceği konur (son alımlar, önceki fiyat).
- **Yeni panel kalıbı: onay zinciri (`panel-patterns.md` §8g, `approval.js`).** Talep
  kimde, ne zamandır; izindekinin vekili, geri gönderme, limit bölme uyarısı, toplu
  onay. Kimse kendi talebini onaylayamaz; en üsttekininki işaretlenir.
- **Panelin başlangıç okuması sınandı ve düzeltildi (`guide.py panel`).** `probe.mjs`
  sayfanın kendi betik hatalarını ve açılmayan dosyaları da söylüyor.
- **Yeni panel kalıbı: harita ve liste (`panel-patterns.md` §8f).** İğneler birbirini
  örtmez, birleşen iğne içindeki en acil işi gösterir, seçim "geç" rengini silmez,
  harita dışında kalan iş sayıyla yazılır. 24 işlik kurgusal bir panelde denendi;
  gerçek harita kütüphanesiyle ve gerçek telefonda henüz denenmedi.
- **Kaydırdıkça ilerleyen anlatım (`motion-catalog.md`)** artık taslak değil,
  çalışan kod; sahnenin sonunda boş ekran çıkmıyor. Chrome'da ve Safari'nin
  motorunda sınandı.
- **Araçların çıktısı artık `.premium-ui/` altında** ve git'e girmiyor. Önceden
  `probe/` gibi klasörler projenin köküne açılıyordu.
- **Safari'nin motorunda deneme: `scripts/webkit.mjs`.** Mac'te hiçbir şey kurmadan
  sayfayı WebKit'te açar, açık ve koyu temada görüntüsünü alır, denetler, gelmeyen
  yazı tipini adıyla söyler. `ENGINE=webkit` ile parça
  testleri de orada çalışır; ilk koşuda 203 kontrol geçti. Sayfa denetiminin 76
  durumundan 74'ü de orada aynı sonucu verdi.
- **Tam ekran telefon menüsü (`mobile.md` §6) düzeltildi:** telefon yan çevrilince
  ilk bağlantılara ulaşılamıyordu. Sayan rakam, yol boyunca giden nokta, imleçten
  kaçan kutular ve menünün açılış yönü de artık sınanıyor.
- **Telefonda kendiliğinden büyüyen yazı (`mobile.md` §10):** telefon yan çevrilince
  bazı tarayıcılar paragrafları büyütür; bunu kapatan satır eklendi. Desteği MDN
  verisiyle doğrulandı, gerçek iPhone'da henüz denenmedi.
- **Form doğrulama (`component-craft.md`):** her kural için Türkçe hata cümlesi
  hazır ("ad@ornek.com gibi yazın"). Form ve parmakla kapanan alt pencere artık
  gerçek tıklama ve sürüklemeyle sınanıyor.
- **Türkçe ek işlevi (`copy.md` §7) düzeltildi ve testi yazıldı:** "1,5'te" ve
  "%20'yi" doğru; sayı olmayan değere uydurma ek getirmiyor.
- **Yeni tarif: WhatsApp'a geçiş (`recipes.md`).** Cevaplar mesaja yazılı açılır;
  numara her yazılışta doğru çevrilir, gönderilmemiş mesaja "alındı" denmez.
- **Yeni yapay zekâ izi (`aiWhole`):** art arda üç bölüm aynı açılıyor, solda
  çıplak başlık, altında yalnızca yazı. 28 üretilmiş sayfanın 15'inde, 19 gerçek
  sitenin birinde var.
- **Az okumayla baştan sona denendi:** yeni bir ajan bir site yaptı. Eksik çıkan iki
  bölüm başlangıç okumasına eklendi; telefonda taşan randevu günleri, "No: 14" ile
  alttaki "Saatler" başlığını birleştiren Türkçe denetimi ve değişen yazıları tek
  tek sayan JavaScript'siz görünüm denetimi düzeltildi.
- **Kısaltınca aynı görünen adlar (`verify.js` `cutAlike`).** "… cıvata M8 x 40" ile
  "… M8 x 50" üç noktayla kesilince ekranda aynı satır oluyordu; denetim artık bunları
  listeler. "Adları sondan kes" kuralı değişti: iki satır, ayrı sütun ya da kısalmayan
  son parça (`panel-patterns.md` §8, kodu orada).
- **İki satırda kesilen metin (`verify.js` `clampBroken`).** Kart satır boyunca
  uzayınca ya da alt boşluk alınca yazı "…"dan sonra devam ediyordu; kesilen yerdeki
  bağlantıya Tab ile gelince de metnin başı kayboluyordu. Denetim ikisini de bulur;
  doğru kurulum `craft-baseline.md` §2'de. Gerçek sayfalardaki 160 kısaltılmış metinde
  yanlış alarm vermedi (Chrome).
- **Daha az okuma: `scripts/guide.py`.** `landing`, `panel`, `shop` ya da
  `redesign` yazınca işe başlamadan gereken bölümleri tek seferde basar (10-31
  KB); kalanların hangi adımda açılacağını söyler.
- **Duvardaki ekran (`panel-patterns.md` §15c):** mutfak, atölye, bekleme odası.
  Yazı boyu bakanın uzaklığından hesaplanır; bağlantı kopunca ekran bunu söyler.
- **Yenilemede Google'daki yer korunuyor (`redesign.md` §3b).** Adres, sayfa başlığı,
  açıklama, yapısal veri ve eski harf kodlaması için kurallar; `inventory.js` bunları
  önce/sonra karşılaştırır, eski adreslere tek tek bakar, süresi geçmiş belge ve
  tarihleri "sahibine sorun" diye listeler. Testi: `tools/test-inventory.mjs`.
  `inventory.mjs` bunu bütün sayfalarda iki komutla yapar.
- **Fotoğrafsız katalog (`drawing.md` §3b):** her tür için bir çizim işlevi; ürün
  kendi ölçüsünden çizilir, 35 mm ile 50 mm gerçekten farklı görünür.
- **Form kodu ilk tıklamayı yutuyordu (`component-craft.md`, "Form flow").** Hatalı
  alandan çıkınca beliren mesaj alttaki düğmeyi ya da onay kutusunu aşağı itiyor,
  tıklama boşa gidiyordu. Mesaj artık parmak kalkınca çıkar; farede ve dokunmada
  sınandı (Chrome), testi `tools/asset-cases.mjs` içinde.
- **Yeni tarif: "Bunu kim değiştirdi?" (`recipes.md`).** Kaydın geçmişini cümleyle
  anlatır ("Fiyat: ₺400 → ₺450"), arka arkaya düzeltmeleri tek satırda toplar.
- **Panelde dolu düğme sayısı (`panel-patterns.md` §3):** ekranda bir, en çok iki;
  satırlarda tekrar eden işlem çerçeveli kalır. Vurgu rengi en çok üç işe yarar.
- **Yeni denetim: `verify.js` `stickyStuck`.** Kaydırınca yerinde kalması gereken
  ama kalmayan başlık, yan sütun ve tablo başlığını bulur, nedenini söyler: üst
  kutu taşanı kesiyor, sütun satır boyunca uzamış ya da `top` yazılmamış. 12
  gerçek sayfada, iki ekran boyunda yanlış alarm vermedi.
- **Kaydırma (`depth.md` §6, §7):** süreyi ya da derinliği sayfa boyuyla gösteren
  cetvel ve her adımda şeklin kendi parçasını oynatan anlatım, ikisi de betiksiz.
- **3B (`webgl.md` §1b):** three.js çoğu zaman fotoğraf makinesi olarak yeter;
  sahneden çekilen resimler `stills.js` ile canlı 3B'den hafif. Kesit alma kodu da var.
- **Panel:** kısa randevularda zaman ekseni, tek işlemi geri alma (`undo-log.js`).
- **Yapay zekâ görünümü denetimi güçlendi (`aiWhole`).** 42 üretilmiş ve 18
  gerçek sayfada sayılan üç yeni işaret: yalnızca yazıdan oluşan kart sırası,
  ilk ekranda dolu + çerçeveli düğme çifti, resim yerine renk geçişli kutu.
  Resim oranı uyarısı artık çizimlerin sayılmadığını söylüyor.
  `aiNav` iyi sitelerde boşuna uyarmıyor artık.
- **Yeni tarifler (`recipes.md`):** "Benim makineme uyar mı?" (yedek parça, toner,
  lastik) ve kurs ya da tur için tarih, kişi ve boş yer seçimi. `combobox.js`
  model numarasını boşluksuz ve O/0 karışık yazınca da bulur.
- **`probe.mjs` bittikten sonra saatlerce açık kalabiliyordu;** düzeltildi.
- **`check-fonts.py --save`:** değişken yazı tipinde her kalınlık için ayrı kural
  yerine tek kural yazar; aynı ailenin iki farklı dosyası birbirini ezmez.
- **Hazır kodlarda 26 hata düzeltildi,** her biri testle birlikte
  (`tools/asset-cases.mjs`). En önemlileri: aramalı listede aynı adlı iki
  müşteriden yanlışı kaydediliyordu; gece yarısından sonra kapanan yer bütün
  akşam "kapalı" görünüyordu; "tümünü seç" gizli satırları da seçiyordu;
  boş tarih alanı formu sessizce durduruyordu; "Geri al" sonradan açılan
  pencerenin arkasında kalıyordu; kaydırınca beliren yazılar kâğıda boş
  basılıyordu; WebGL olmayan tarayıcı three.js'i yine de indiriyordu.
- **İki yeni panel kalıbı (`panel-patterns.md` §8d, §8e):** toplu fiyat değişikliği
  ve telefonda stok sayımı; hesapları `price-change.js` ve `count.js` içinde.
  İndirim, bedava ürün, okunamayan fiyat ve kiloyla sayım da sınandı.
- **`verify.js` `imageQuality`:** dosyasından büyük gösterildiği için bulanık çıkan
  ve en-boy oranı bozulmuş resimleri bulur, CSS arka planları dahil. `art-direction.md` §2b: müşteriden
  gelen küçük, karanlık fotoğraflarla ne yapılır.
- **Yeni tarif: gönderdikten sonraki sayfa (`recipes.md`).** "Teşekkürler" yerine
  gün, tutar, adres, düzeltme ve iptal; telefonun takvimine ekleyen dosya da var.
- **Yeni tarif: Excel'den liste aktarma (`recipes.md`).** Yapıştırılan hücreleri,
  Türkçe tutarı ("1.250,50") ve tarihi okur; emin olamadığını tahmin etmez, sorar.
  Listenin üstündeki başlık satırı sütunları bozmaz.
- **Yeni tarif: kayıt gitmediğinde (`recipes.md`).** Bağlantı koptu, yanıt gelmedi,
  oturum kapandı, kaydı başkası değiştirdi, sunucu hatası: her birinin ayrı
  cümlesi ve ayrı yolu var, yazılan hiçbirinde kaybolmuyor.
- **Rengi kullanıcının seçtiği etiketler (`craft-baseline.md` §1).** Müşteri
  markası, takvim ya da etiket rengi doğrudan yazıya verilince beyaz zeminde üç
  renkten ikisi okunmuyordu. Yeni tarif rengin tonunu korur, açıklığını sınırlar;
  216 renkte, açık ve koyu temada ölçüldü, en kötüsü 4,6:1. Yeni
  `contrast-color()` üç tarayıcıda da var, desteği MDN verisiyle doğrulandı.
- **`probe.mjs --quick`:** yapım sırasında denetimi iki boyda ve koyu temada
  saniyeler içinde çalıştırır. Skill artık her bölümde 100 KB'lik `verify.js`
  dosyasını okuyup sayfaya yapıştırmıyor. Rehberlerin tek bölümünü getiren
  komut da ana dosyada: 27 KB yerine 2 KB okunur.
- **Yeni denetim: `verify.js` `outOfReach`.** Ortalanmış bir sekme şeridi telefona
  sığmayınca ilk sekmeler, kısa ekranda da pencerenin üst kısmı kaydırarak bile
  ulaşılamayan yerde kalıyordu ve denetim "geçti" diyordu. Artık hata olarak
  yazılır; çözümü `pitfalls.md`'de (`safe center`). 12 gerçek sitede, iki ekran
  boyunda yanlış alarm vermedi.
- **`verify.js` `aiCopyMoulds` genişledi:** gerçek sitelerde görülen kalıp
  başlıkları da tanır ("buluşma noktası", "en unutulmaz", "çözüm ortağınız").
- **`probe.mjs` `largerText`: okurun büyük yazı ayarı.** Tarayıcının yazı boyunu
  büyütüp piksel ile yazıldığı için küçük kalan ve kutusunda kesilen yazıları
  listeler. `pieces.css` ve tariflerdeki piksel yazı boyları da `rem` oldu;
  kural `craft-baseline.md` §2'de.
- **₺ işareti denetleniyor.** PT Sans ve PT Serif ₺ yerine ruble (₽), Schibsted
  Grotesk ₤ basıyor; `check-fonts.py` ve `verify.js` artık söylüyor. Listedeki
  126 yazı tipinin 60'ında işaret hiç yok. `check-fonts.py --lira` yalnızca doğru
  çizilmiş ₺'yi başka bir yazı tipinden alır (1 KB'den küçük).
- **Yeni `scripts/neighbours.mjs`.** Rakip sitelerin ilk ekranlarını tek görüntüde
  toplar; fiyat, saat, telefon, sayaç, açılır pencere gibi şeylerin kaçında
  olduğunu sayar; boş gelen ekranı bekler, açılmazsa ayrı yazar. Sektör rehberi olmayan işlerde kalabalıktan ayrılmak için.
- **Yeni sektör rehberi: inşaat ve konut projesi (`sectors/housing-projects.md`).**
  12 firmanın ana sayfası ölçüldü: ilk ekranında daire tipi ya da kat planı
  gösteren yok, üçü iki denemede de birkaç saniye sonra hâlâ boş ya da gri.
- **Yeni sektör rehberi: üretici ve sanayi (`sectors/manufacturers.md`).** 19
  üreticinin ana sayfası ölçüldü: 15'i yıl ve ülke sayacı gösteriyor, ilk
  ekranında ürünün bir ölçüsünü veren yalnızca biri var.
- **Panelde satır ve kartlar kendi alanına uyar (`panel-patterns.md` §2).** Yan
  bölme açılınca ekran genişliği değişmediği için satırın düğmesi bölmenin altında
  kalıyordu ve denetim bunu görmüyordu. Örnek panelde ölçüldü; çözümü ve sık
  düşülen tuzakları yazıldı.
- **Yeni sektör rehberi: lokanta, kafe ve fırın (`sectors/restaurants.md`).**
  14 lokantanın ana sayfası ölçüldü: hiçbirinin ilk ekranında çalışma saati ya
  da bir yemeğin adı, ana sayfasında da fiyat yok.
- **Yeni sektör rehberi: butik otel ve pansiyon (`sectors/boutique-hotels.md`).**
  13 otelin ana sayfası ölçüldü: 12'si tam ekran manzarayla açılıyor, hiçbirinde
  fiyat yok. Ziyaretçinin soruları ve kalabalıktan ayrılma yolları.
- **`verify.js` `turkishCopy` genişledi:** "Lütfen … giriniz", "tarafımızca",
  "Emin misiniz?", "Daha fazla öğren" ve sayıdan sonra çoğul ("3 fotoğraflar").
- **Yeni denetim: `verify.js` `turkishEndings`.** "10:40'da", "3'de", "40'dan" gibi
  yanlış ekleri bulur ve doğrusunu yazar.
- **Sayıya göre doğru Türkçe ek (`copy.md` §7):** `ek('10:40', 'de')` → "10:40'ta",
  `ek(1250, 'e')` → "1250'ye".
- **Çok seçenekli ve ölçüye göre yapılan ürünler (`high-end.md`).** Her özellik
  ayrı soru olur, yapılmayan seçenek nedeniyle birlikte görünür kalır, telefonda
  seçerken küçük resim ve fiyat ekranda durur. Ölçüye göre işte de fiyat aralığı
  tabloyla yazılır; form önce ölçüyü ve fotoğrafı ister. Örnek sayfada denendi.
- **Yeni tasarım yönü: bugünü bilen sayfa (`interaction.md` §6).** İlk ekran o
  günün cevabı olur: kalan ekmek, ilk boş gün, mevsimdeki ürün. Ruh hâlini
  değil cevabı değiştirir; saati değiştirerek sınama kodu da var.
- **Yeni hazır parça: hızlı geçiş (`assets/palette.js`).** Panelde Ctrl K ile
  sayfa, kayıt ya da işlem bulma; Türkçe harfsiz yazım, sözcük sırası serbest,
  son açılanlar üstte.
- **Yeni tarif: QR menü ve fiyat listesi (`recipes.md`, `assets/section-nav.js`).**
  Restoran, kuaför, atölye için PDF'siz liste; üstteki bölüm şeridi sayfa
  kaydıkça yerini gösterir, biten ürün listede "Bugün bitti" diye kalır.
- **Yeni hazır parça: `assets/save-bar.js`.** Ayar formlarında ilk değişiklikte
  çıkan kaydet çubuğu: neyin değiştiğini adıyla söyler, eski değere dönülünce
  kaybolur, "Vazgeç" geri alınabilir. Kaydedilmemiş değişiklik varken sayfadan
  çıkarken sorar; kayıt sürerken yazılan da kaybolmaz.
- **`tools/test-assets.mjs`:** sıralama testi ara sıra boş yere hata veriyordu; düzeldi.
- **Yeni hazır parça: `assets/back-closes.js`.** Telefonda geri tuşu önce açık
  menüyü ya da alt sayfayı kapatır; geçmişte fazladan kayıt bırakmaz.
- **`probe.mjs` `forcedColors`:** Windows yüksek karşıtlık modunda zemine karışan
  grafik ve çizim yazılarını da bulur.
- **Kayıp denetimi düzeltildi (`inventory.js`):** aynı adrese giden bağlantılar,
  düğmeler, sayılar ve tablo hücreleri artık tek tek sayılıyor. Eskiden menü,
  düğme ve tablo silinse de "geçti" diyordu.
- **Yeniden tasarım yolu sınandı:** yeni bir ajan bir paneli yalnızca bu
  dosyalarla toparladı; çıkan eksikler `redesign.md`, `chart.js`, `table.js`,
  `pieces.css`, `story.mjs` ve `verify.js` (`chartNames`) içinde kapatıldı.
- **Uzun listeler (`craft-baseline.md` §3).** Tarayıcı ekranda olmayan satırları
  atlar. 1.500 satırlık, işlemcisi yavaşlatılmış örnekte ilk yerleşim yaklaşık
  500 ms'den 100 ms'nin altına indi. Tablo satırında işe yaramadığı, satırdan taşan
  menüyü ve odak halkasını kestiği de sınandı; çözümleri yazıldı.
- **`assets/pieces.css`:** hazır parçaların başlangıç görünümü, projenin kendi
  renkleriyle; koyu tema ve Windows yüksek karşıtlık dahil.
  Filtre kutuları parmakla tutulacak boyda, fotoğraf bırakma alanı belli.
- **`verify.js` `aiDashSeparators`:** "6 Oca – 9 Oca" gibi aralıklar süs tiresi
  sayılmıyor.
- **"Kontrastı artır" ayarı (`craft-baseline.md` §2).** Mac ve iPhone'da bu ayarı
  açan ziyaretçi için soluk yazı, çizgi ve alan kenarları belirginleşir; tek kural
  açık ve koyu temada çalışır. Örnek sayfada ölçüldü: yazı 4,7'den 10'a, çizgi
  1,2'den 4,5'e çıktı.
- **Yeni hazır parça: tarih aralığı (`assets/date-range.js`).** Otel geceleri ve
  kiralama günleri için tek takvim; dolu günler, en az gece sayısı, dolu
  gecenin sabahı çıkış, ok tuşları. JavaScript yoksa iki tarih alanı kalır.
- **`SKILL.md` dörtte bir kısaldı:** dosya listesi konuya göre gruplandı, her satır
  yalnızca o dosyanın ne zaman açılacağını söylüyor. Kapsam tablosuna "yapay
  zekâ yapmış gibi" ve tek sayfa parçası istekleri eklendi.
- **Düzeltildi (`reorder.js`):** çok hızlı sürüklenip bırakılan satır yerinde
  kalıyordu; artık bırakılan yere gider.
- **Yeni hazır parça: Türkçe form alanları (`assets/tr-fields.js`).** Telefon,
  IBAN, T.C. kimlik no, vergi no, tarih ve tutar her yazılışıyla kabul edilir,
  alandan çıkınca düzeltilir, hata tam olarak söylenir ("Şubat 2026 28 gün.").
- **Yeni hazır parça: tablo (`assets/table.js`).** Türkçe sıralama, boş hücreler
  her zaman sonda, Shift ile aralık seçme, "süzgece uyan 1.240 kaydın tümünü
  seç" ve toplu işlem çubuğu.
- **`probe.mjs` `emptyFrames`:** kendi kendine oynayan örnek ekran, başa
  dönmeden önce boşalıyorsa söyler; o anda bakan boş bir çerçeve görür. Hafızada
  üç kez tekrarlanmıştı. Çözümü `pitfalls.md`'de: sahneyi silme, soluklaştır.
- **Yazı tipi listesi yeniden sınandı:** 125 yazı tipinin hepsi Türkçe harfleri
  doğru çiziyor. Az görenler için tasarlanan Atkinson Hyperlegible Next eklendi.
- **`probe.mjs`: Shift+Tab ile geri dönüş de deneniyor.** Yukarı çıkarken
  odaklanan bağlantı yapışkan üst çubuğun altında kalabiliyordu ve yalnızca
  ileri gidildiği için görülmüyordu. `craft-baseline.md` §2: sabit alt çubuk
  varsa sayfa sonuna onun boyu kadar boşluk.
- **`reorder.js`, `combobox.js`:** sıra ya da değer dışarıdan değişince numaralar ve
  arama kutusu da güncellenir; Vue 3.5 ile denendi.
- **Hazır parçalar React, Vue ve Livewire'da:** çerçeve rehberlerine nasıl
  kullanılacağı yazıldı. React'in geliştirme sürümünde iki kez kurulan arama
  kutusu ve iki basamak atlayan sıralama düzeldi.
- **Skill açıklaması 1.024 karakterin altına indi** ve yeni konuları anıyor: giriş
  ekranı, randevu, filtre, e-posta, 3D, "yapay zekâ yapmış gibi duruyor".
- **`tools/test-assets.mjs`:** bütün hazır parçaları ve `recipes.md`'deki
  tariflerin kodunu (rehberden okuyarak) gerçek tarayıcıda sınar;
  3D altyapısını da `webgl.md`'deki örnekle dener (internet yoksa atlar).
- **`tools/test-verify.mjs`:** `verify.js`'in bulması ve susması gereken durumları
  sınar.
- **`tools/test-guides.py`:** rehberlerdeki kodları ve yönlendirmeleri sınar.
- **Yeni hazır parça: grafik (`assets/chart.js`).** Kütüphanesiz çizgi ve çubuk
  grafik: yuvarlak eksen, eksik günde boşluk, bitmeyen gün ayrı, geçen dönemle
  karşılaştırma, tablo görünümü, ok tuşlarıyla okuma.
- **Yeni hazır parça: sıralama (`assets/reorder.js`).** Satırlar sürükleyerek,
  ok tuşlarıyla ya da sıra numarası seçerek taşınır; sonuç daha bırakmadan
  hesaplanabilir, `Esc` eski sırayı geri getirir.
- **Yeni hazır parça: yazarak aranan liste (`assets/combobox.js`).** Sıradan
  `<select>`'in üstüne kurulur; "sir" yazınca Şırnak'ı bulur, ok tuşları,
  Enter ve Esc çalışır, JavaScript yoksa normal liste kalır.
- **Geri tuşuyla dönüş (`component-craft.md`, `motion-engine.md` §6).** Tarayıcı
  sayfayı bırakıldığı anda donmuş olarak geri getirir: düğme "Gönderiliyor…"da
  takılı kalır, çıkış animasyonlu sayfa boş görünür, sepet sayısı eskidir.
  Üçü de gerçek tıklama ve Geri ile Chrome'da üretildi, kısa çözümü sınandı.
- **Yeni tarif: bulunamayan sayfa ve hata sayfaları (`recipes.md`).** Dev bir
  "404" yerine adrese bakıp en yakın gerçek sayfaları önerir; taşınan, biten
  ürün, bakım ve sunucu hatası için ayrı davranış.
- **`story.mjs`:** önce/sonra videosu, sayfanın bütünündeki yapay zekâ izlerini
  (`aiWhole`) de sayıyor ve başlıkta işaretliyor.
- **Yeni tarif: çok dilli site (`recipes.md`, `scripts/stretch.js`).** Bayraksız
  dil seçimi, aynı sayfaya geçiş, uzun kelimeler ve sağdan sola yazım. Script
  çeviri gelmeden yazıları uzatıp sayfayı çevirir, bozulanları listeler.
- **Tekrarlar tek yerde (`visual-critique.md` §2b):** ilk ekran, yazı ve düğme
  sınırları tek tabloda; hangi denetimin ölçtüğü yanında yazıyor.
- **`learn.py recall --for`:** yapılan işe uymayan dersleri (başka altyapı, başka
  sayfa türü) dışarıda bırakır, konuyla ilgili olanları başa alır.
- **Skill panelle de sınandı:** yalnızca bu dosyaları okuyan yeni bir ajan bir
  kiralama paneli yaptı. Çıkan kurallar: satır kaynak değil bozulabilecek
  şeydir (verilen sözler), gece katlanır, "perşembeden pazara var mı?" sorusu
  telefonda cevaplanır (`panel-patterns.md` §8b, §8c); işin numara plakası
  panelin yüzü olabilir (`panel-shapes.md` §1); işteki sayılar önce çarpılır.
- **`probe.mjs`:** birden çok adres alır, `--panel` tanıtım sayfası kurallarını
  kapatır; uzun parçalar öne alındı, yaklaşık dörtte bir daha hızlı.
- **Düzeltildi (`cdp.mjs`):** script bitince ya da kesilince geçici tarayıcı
  klasörü de siliniyor; eskiden her çalıştırma yaklaşık 10 MB bırakıyordu.
- **`verify.js` odak denetimi:** `:has(input:focus-visible)` ile çizilen halkayı tanır.
- **Yeni tarif: önce ve sonra (`recipes.md`, `assets/before-after.html`).**
  Tamir, temizlik, tadilat için çizgisi çekilen iki fotoğraf; fare, dokunma ve
  ok tuşlarıyla çalışır, JavaScript yoksa ikisi alt alta görünür.
- **`ink.mjs` `weave`:** halı düğümü, örgü ilmeği ve çini çizen fonksiyon;
  boş bırakılan hücre delik ya da henüz yapılmamış sıradır.
- **Skill baştan sona sınandı:** yalnızca bu dosyaları okuyan yeni bir ajan bir
  site yaptı, takıldığı yerler düzeltildi. Tanıtım sayfası için hangi
  rehberlerin okunacağı yazıldı; "yazılı vazgeçiş" ile seviye kontrolü, ilk
  akla gelen benzetme ve cevap verecek kimse yokken öneri adımı netleşti.
- **`check-fonts.py --save`:** yazı tipi dosyalarını projeye indirir, hazır
  `@font-face` kurallarını yazar. `--fallback` artık birden çok kalınlık alır.
- **`probe.mjs`:** ilerlemeyi gösterir ve `aiWhole` sonucunu başta verir.
- **`learn.py recall`:** uzun ders listesi en sona alındı.
- **Panelde bildirimler (`panel-patterns.md` §12b).** Hangi olay kullanıcıyı
  böler, hangisi listede bekler, hangisi yalnızca kayda geçer; sayaç haberi
  değil yapılacak işi sayar, tekrar eden olaylar tek satırda birleşir.
- **Yeni tarif: sitenin gönderdiği e-postalar (`recipes.md`,
  `assets/email.html`).** Sipariş, randevu, şifre e-postaları için sade iskelet,
  açık ve koyu; konu satırı, resimsiz okunma ve yanıtlanabilir adres kuralları.
- **Yeni tarif: fotoğraf yükleme (`recipes.md`, `assets/upload.js`).** Seçme,
  sürükleyip bırakma, yapıştırma, önizleme, kaldırma; form normal gönderilir.
  Reddedilen dosya nedeniyle birlikte söylenir.
- **Yeni rehber: `human-look.md`.** Sayfa yapay zekâ yapımı gibi durmasın diye
  her bitmiş sayfaya uygulanan sekiz adımlık son geçiş. 81 üretilmiş ve 38
  köklü sayfanın ölçümüne dayanıyor; yaygın ama yanlış "izleri" de söylüyor.
- **Yeni denetim: `verify.js` `aiWhole`.** Tek iz uyarı vermez, üçü bir arada
  verir. Üretilmiş 83 sayfanın 62'sinde uyardı.
  3D sahneyi resim sayar; sayıyla başlayan tam cümleyi iz saymaz.
- **Skill'in kendi aynılık kuralları değişti:** başlangıç zemini artık hafif
  renkli değil beyaz; başlık örneklerine etiket, soru ve beklenmedik gerçek
  eklendi; küçük büyük harfli üst başlık önerisi kalktı; ince çizgi yerine
  önce boşluk.
- **Yeni tarif: filtrelenen liste (`recipes.md`, `assets/filter.js`).** Dükkân
  ve katalog için: her seçeneğin yanında kaç ürün kalacağı, bağlantıda saklanan
  seçimler, boş sonuçta hangi seçimin kaldırılacağını söyleyen düğme.
- **Yeni tarif: giriş ekranı (`recipes.md`).** Şifre yöneticisiyle çalışan tek
  sütun form, şifreyi göster/gizle, yanlış şifre ve kilitlenme, oturum bitince
  aynı sayfaya dönüş, tek alanlı doğrulama kodu.
- **Düzeltildi (odak halkası):** `verify.js`, `outline: 0` ile silinmiş halkayı
  görmüyordu. `probe.mjs`, `::after`'da ya da içteki öğede çizilen halkaya
  "yok" diyordu. İkisi de düzeldi.
- **`splitText`:** 1, 2, 3 gibi seçenekleri olan açılır liste, harflere bölünmüş
  yazı sanılmıyor.
- **Düzeltildi (`verify.js`, `probe.mjs`):** tıklamayı geçiren
  (`pointer-events: none`) sahne, fotoğraf ve renk katmanları görülmüyor,
  üstlerindeki yazı sayfa rengine göre yargılanıyordu. Okunan yazı hata,
  okunmayan yazı geçer sayılabiliyordu.
- **3D rehberi yeniden yazıldı (`webgl.md`).** Sahne artık ürünün ölçülebilir
  bir gerçeğinden çıkıyor (kuyudan gelen kayanın kırıkları, kapıyı tutan
  parçalar, odaya giren güneş); parçacık bulutu ve parlak damla gerekçe
  sayılmıyor. Fotoğraf gibi ışık, sayfanın üstünde duran nesne, sık hatalar.
- **Yeni hazır dosyalar: `assets/stage.js`, `assets/stage-boot.js`.** Yumuşak
  gölgeli tek sahneyi kurar, durunca çizmeyi bırakır, yavaş cihazda yükü
  azaltır, yedek fotoğrafı sahnenin kendisinden çeker.

- **Yeni rehber: `interaction.md`.** Dokununca ürünün kuralını anlatan
  etkileşim ile yalnızca numara olanı ayıran sınama; sayfanın kendisinin küçük
  bir araç olması, sonucun sürüklerken görünmesi, üç yolla sıralama,
  tıklanan satırın sonraki sayfaya dönüşmesi.
- **Düzeltildi (`motion-engine.md` §6):** sayfa geçişi sürerken yapılan hızlı
  ikinci tıklama kayboluyordu; iki satırlık çözümü eklendi ve sınandı.

- **Yeni rehber: `panel-shapes.md`.** Panel kimliğini kabuğundan değil, o işin
  kendi kaydından alır: karşılıklı iki defter, her işin üstünde diş şeması,
  kafeslerin denizdeki planı. Üç çalışan panelden çıkan ölçülü tarifler:
  mutabakat defteri, aşamada bekleme süresi, yalnız sorunun ses çıkardığı
  izleme ekranı. Renk bütçesi ve "sessiz ekran" sınaması.
- **`verify.js` `tableNumbers`:** gün ve fiş no sütunları miktar sayılmıyor.

- **Fotoğrafsız güçlü görseller (`drawing.md` ve `assets/ink.mjs`).** Çizim
  tekniği ürünün nasıl yapıldığından çıkar: dövme bakır gravürle, meyve
  sargısı iki renk yarım tonla, torna parçası ölçülü teknik çizimle, bağıra
  çağıra söylenen kelime kendisiyle çizilir. Fonksiyonlar hazır ve denenmiş.

- **Tasarım yönü önce kompozisyondan çıkar (`direction-finding.md` §2a).** Yedi
  eksen: ekranı ne taşıyor, göz nasıl ilerliyor, yazı ile resim nasıl duruyor…
  Taşıyıcıyı ürünün gerçekleri seçer; her yön neyi bilerek dışarıda
  bıraktığını yazar. Aynı işletmeye birbirine benzemeyen üç ekranla denendi.
- **Yeni `scripts/compare.mjs`.** İki yön gerçekten farklı mı, yoksa aynı
  yerleşimin iki rengi mi, ölçer.
- **`cdp.mjs`:** script yarıda kalınca arkada açık Chrome kalmıyor.

- **Yeni rehber: `depth.md` (kaydırmayla derinlik, parallax).** Parallax ancak
  hız farkı bir şey anlatıyorsa yapılır. Beş denenmiş teknik: uzaklığa göre
  hız, duran sahneye açılan pencere, ayrıntıdan bütüne açılma, üst üste
  dizilen katmanlar, uzun bir yerin içinden geçme. Eski tek satırlık parallax
  örneği kaldırıldı.

- **Fotoğraf galerisi tarifi (`recipes.md`).** Ok tuşları, parmakla kaydırma
  ve `Esc` çalışır; önce küçük dosya görünür, büyüğü arkadan gelir. JavaScript
  yoksa bağlantı büyük fotoğrafı açar.

- **İletişim bölümü tarifi (`recipes.md`).** "Şu an açık" bilgisi iş yerinin
  saatine göre hesaplanır; kapanış dakikası, tatil ve gece yarısı sonrası üç
  saat diliminde denendi. Harita ancak dokununca yüklenir.

- **Sekme tarifi (`recipes.md`).** Kapalı sekmedeki yazı Ctrl+F ile ve bir
  cümleye verilen bağlantıyla bulunur, sekme kendiliğinden açılır. Ok tuşları
  çalışır, JavaScript yoksa bütün içerik görünür.

- **Okuma sayfası tarifi (`recipes.md`).** Yazı dar kalır; başlık, görsel ve
  tablo genişler, yan notlar kenara geçer. Telefonda notlar kendi paragrafının
  altında akar.

- **`probe.mjs` `textCut`: kutusunda sessizce kesilen yazılar.** Araç bunları
  görüyor ama rapora yazmıyordu. Üç noktayla bilerek kısaltılan yazılar ve
  kaydırmalı kartlar sorun sayılmaz.

- **`verify.js` web bileşenlerinin içini de denetliyor.** Gölge DOM'daki
  yazı kontrastı, tıklama alanı, odak, resimler, düğme adları ve form
  alanları hiç görülmüyordu, rapor da
  bunu söylemiyordu. Kapalı (`closed`) gölge kökler hâlâ okunamaz.

- **`probe.mjs`: Windows yüksek karşıtlık modu (`forcedColors`).** Bu modda
  kaybolan ikon, anahtar ve doluluk çubuklarını, ötekilerden ayırt edilmeyen
  seçili sekmeyi, okunmayan yazıyı ve görünmeyen odak halkasını öneri olarak
  bildirir. `craft-baseline.md` §2'deki eski öneri bütün sekmeleri seçili gibi
  gösteriyor, `Highlight` ise yazıyı kapatıyordu; ikisi de düzeltildi. Bileşen
  panosunda alan kenarı ve odağı artık bu modda da görünüyor.

- **Sohbet penceresi tarifi (`recipes.md`).** Cevap yazılırken sonu izler;
  okuyan yukarı çıkınca yerinde kalır ve "Yeni mesaj" düğmesi çıkar. Klavye
  açılması, büyüyen yazı alanı ve Enter / Shift+Enter denendi.

- **Bileşen panosu şablonu: hatalı ve salt okunur alanda odak görünüyor.**
  Hata çizgisi klavye odağını örtüyordu. `component-craft.md`: durumlar üst
  üste gelebilir, hata kenarda, odak dışarıda durur.
- **`verify.js` `colorScheme`:** `<meta name="color-scheme">` da kabul ediliyor.

- **Yazı tipi gelince sayfa kaymasın (`check-fonts.py --fallback`).** Arial ya
  da Times New Roman'ı seçilen yazı tipinin genişliğine ve satır yüksekliğine
  ayarlayan `@font-face` kodunu yazar. Dört yazı tipinde toplam kayma 1.342
  pikselden 225'e indi. Ağırlık, Türkçe metinle ölçülür.

- **`probe.mjs`: kaydırınca boş kalan bölümler (`staysBlank`).** Giriş
  animasyonu hiç çalışmayan ya da gizleyen kuralı baskın çıkan bölümler
  sayfada boşluk bırakıyordu ve gözle aranıyordu. Artık masaüstü ve telefonda
  sayfa baştan sona kaydırılır, görünmeyen blokların başında beklenir, yine
  görünmezse hata yazılır. Açılır kutu, ipucu ve adım adım oynayan sahneler
  sayılmaz.

- **İnce çerez çubuğu tarifi (`recipes.md`).** "Reddet" ile "Kabul et" aynı
  görünür, kabul edilmeden takip kodu yüklenmez, karar alt bilgiden
  değiştirilebilir. Telefonda ekranın %16'sını kaplar.

- **Kurum siteleri için dersler (`high-end.md`).** Ciddiyet kutu ve gölgeden
  değil, tek renk, iri yazı ve gerçek işlerin fotoğraflarından gelir; mühür
  küçük damga olur; hızlı erişim altı çizili sade bir listedir.
- **`verify.js`:** çerez kutusunun düğmesi sayfanın ana düğmesi sanılmıyor.

- **Geri alınabilir bildirim tarifi (`recipes.md`).** Açık bir pencerenin
  arkasında bildirim görünüyor ama "Geri al" basılmıyordu; kutu pencerenin
  içine taşınır, pencere kapanınca geri döner. Üzerindeyken süre durur.

- **Yeni `references/recipes.md`.** Fiyat tablosu, randevu seçimi ve açılır
  kutu tarifleri `component-craft.md`'den buraya taşındı; `SKILL.md` dizininde
  yer alır, diğer denenmiş kodların yerini de gösterir.

- **Randevu seçimi tarifi (`recipes.md`, "Booking").** Gün ve saat iki
  ayrı seçenek grubu; klavye ve ekran okuyucu kendiliğinden çalışır, dolu
  günler görünür kalır, düğme seçilen saati tekrar eder.

- **Yazdırma kuralları (`panel-patterns.md` §15b) ve `probe.mjs` `print`.**
  Kurgusal bir panelde günlük liste yazdırılınca 60 satırın yalnızca 14'ü,
  soluk gri ve üstünde kaydet çubuğuyla çıkıyordu; önerilen stille dört
  sayfada tamamı okunuyor. Denetim kesilen listeyi, boş çıkan yazıyı, her
  sayfada tekrarlanan çubuğu ve koyu temayı öneri olarak bildirir.

- **`verify.js` Türkçe sitelerde sınandı, iki yanlış alarm giderildi.**
  Kapalı açılır menünün içindeki bağlantılar "küçük düğme", takvimdeki günler
  "sağa yaslanmamış sayı" sayılmıyor.

- **Telefonda tam ekran menü tarifi (`mobile.md` §6).** Yerleşik `<dialog>`
  ile; klavye, `Esc`, sayfa içi bağlantı ve ekran genişleyince kapanma
  denendi, eski tarayıcı yedeği var.

- **Fiyat sayfası kuralları (`recipes.md`, "Pricing").** Kart +
  tablo tekrarı yerine tek karşılaştırma tablosu; telefonda üç paket yan yana
  okunur (denemede sayfa 1.890 pikselden 963'e indi). KDV, dönem ve sınır
  dolunca ne olacağı fiyatın yanında yazar.
- **`verify.js` `splitText`:** kısa değerli tablo satırları harflerine
  bölünmüş başlık sanılmıyor.

- **`story.mjs`: önce/sonra videosu yeni bulguları da işaretliyor.** Zeminine
  karışan yazılar ve kalıp sözler kırmızı çizgiyle gösterilir; yakalamadan
  önce sayfanın yüklenmesi beklenir.

- **Satır menüsü ekran kenarında sıkışmıyor (`component-craft.md`).** Örnek
  kod sağ kenarda menüyü daraltıp yazıları kırıyordu; artık öbür yana
  açılıyor, köşede düğmenin üstüne binmiyor. Telefon rehberindeki satın alma çubuğu, form kontrolü ve paneldeki
  yapışkan tablo kodları da denendi, sorun çıkmadı.

- **Vurgu renginde beyaz yazı sınırı düzeltildi.** İki dosya farklı değer
  veriyordu; canlı turkuaz tonlarda önerilen açıklık 4,5:1'in altında
  kalıyordu. Sınır 360 derece ölçülerek renk ailesine göre yazıldı. Renk
  merdivenindeki diğer iddialar ölçümle doğrulandı.

- **Satır maskesi Türkçe harfleri kesmiyor (`motion-catalog.md`).** Başlık
  açılış animasyonunun örnek kodu `Ğ`, `İ`, `ş`, `ç` uçlarını kalıcı olarak
  kesiyordu; yedi yazı tipinde ölçülerek düzeltildi. Aynı dosyadaki sayaç,
  menü, alt sayfa ve işaretçi alanı kodları gerçek dokunuşla sınandı.

- **Resim ve geçişli zemin üstündeki yazılar (`probe.mjs` `overPictures`).**
  Piksel ölçümü artık tek komutun içinde. Zeminine çok yakın renkteki yazı
  "ayırt edilemedi" diye geçiliyordu; şimdi yazı bir an gizlenip gerçek
  zemin okunuyor ve hata olarak yazılıyor.
- **`verify.js` `tinyText`:** çizim (SVG) içindeki yazılar ekrandaki gerçek
  boyutuyla ölçülüyor. `mobile.md` §9: etiketler telefonda çizimle küçülmesin.

- **`probe.mjs`: üzerine gelince okunmaz olan yazılar (`hoverContrast`).**
  Bütün düğme, bağlantı ve satırlar açık ve koyu temada üzerine gelinmiş
  hâliyle yeniden ölçülür.
- **`verify.js`:** tablo satırına (`tr`) verilen zemin rengi artık görülüyor;
  zebra ve seçili satırlarda kontrast doğru ölçülüyor.

- **Açılır liste (`<select>`) tarifi (`component-craft.md`).** Açık listesi de
  tasarıma uyan yerleşik öğe; klavye ve harfle arama aynen çalışır,
  desteklemeyen tarayıcı kendi listesini gösterir. Uzun seçenek telefonda
  listeyi ekrandan taşırmaz.

- **`probe.mjs`: kendi düğmesi olan koyu temaları da denetler.** Sistem
  ayarını dinlemeyen sayfalarda (`.dark` sınıfı, `data-theme` gibi) koyu
  tema denetimi atlanıyordu; artık CSS'teki anahtarı bulup kendisi açıyor ve
  raporda yazıyor (`switchedWith`).

- **Tanıtım sayfası dersleri (`high-end.md`).** Logodan kesilen küçük bir
  şekil kadrosu hazır çizimin yerini alır ve telefonda yeniden dizilir; her
  özelliğin tek rengi olur; cihaz görüntüleri kanıtın olduğu yerden kesilir.
- **`verify.js`:** `outline` ve köşe animasyonları yerleşim animasyonu sayılmıyor;
  küçük resimli iki satırlı düğmeler "kaymış yazı" sayılmıyor.

- **Ödeme formu (`component-craft.md`).** Kurgusal bir ödeme sayfasında
  denendi: telefonda sipariş özeti tek satıra katlanır, dörtten fazla hata
  bölüm bölüm özetlenir; ilk alan ilk ekranda kalır.
- **`verify.js`:** form sayfaları (ödeme, üyelik) artık tanıtım sayfası
  ölçütleriyle değerlendirilmiyor (`aiHero`, `aiFold`).

- **`probe.mjs`: geniş yazı aralığı denetimi (`textSpacing`).** Okuma
  güçlüğü için satır ve harf aralığını açan ziyaretçide kesilen ya da
  kutusundan taşan yazıları bulur (WCAG 1.4.12). `craft-baseline.md` §2:
  yazı taşıyan kutuya `height` değil `min-height`.

- **Sonraki sayfayı önceden yükleme (`craft-baseline.md` §3).** Bağlantının
  üzerine gelince sayfa hazırlanır; 400 ms'lik sunucuda tıklama sonrası
  bekleme 5 ms ölçüldü. Çıkış, sepete ekle gibi iş yapan bağlantılar hariç
  tutulur, çünkü üzerine gelmek bile sunucuya istek gönderir.

- **Keşif ekranları için dersler (`panel-patterns.md` §7).** Başlık
  rakamları grafiğin düğmesi olur, sıralamalarda çubuk satırın arkasına
  çizilir, tek bir uç değer grafiği ezmez, harita yerine sıralı liste.
- **`probe.mjs` ve `scenes.mjs` artık verinin gelmesini bekler.** Ağır
  panellerde yarı yüklü sayfa denetlenip "temiz" deniyordu; istekler bitene
  ve içerik durulana kadar bekleniyor, yetişmezse raporda yazıyor
  (`stillLoading`).
  - Geç gelen veri `movesReduced` sayılmıyor.
  - Chrome bağlantısı koparsa ya da yanıt gelmezse script donmuyor.

- **`verify.js`: ekran okuyucu ve klavye için iki yeni denetim.**
  - `controlNames`: adı olmayan düğme, bağlantı ve onay kutuları (yalnızca
    ikon, "×", `alt`'ı boş görsel) hata sayılır.
  - `keyboardReach`: yalnızca fareyle basılabilen `div`'ler, `aria-hidden`
    içinde kalıp Tab ile ulaşılan öğeler, sıfırdan büyük `tabindex`, olmayan
    öğeyi gösteren `aria-*` bağları ve görünen yazıyı içermeyen `aria-label`.
  - Sayfa daha yüklenmemişse script çökmek yerine bunu söylüyor.
  - `craft-baseline.md` §2: tümü tıklanan kartta `aria-hidden` başlığı da
    kapsarsa bağlantı adsız kalır.

- **`verify.js`: metindeki yapay zekâ kalıpları da denetleniyor.**
  - Yeni `aiCopyMoulds`: başlıktaki basmakalıp sözler, üç kelimelik diziler
    ve sayfada birden fazla geçen "X değil, Y" cümlesi.
  - `aiNumberedEyebrows`: CSS ile basılan ya da ayrı duran 01/02 süs
    numaralarını da bulur; gerçek sıra (`<ol>`) sorun sayılmaz.
  - `copy.md` §3: "X değil, Y" sayfada en fazla bir kez.

- **Zaman çizelgesi tarifi (`panel-patterns.md` §8b).** Kurgusal bir panelde
  denendi: saat çizgileri blokların altından geçer, geçmiş / süren / gelecek /
  geciken iş ayrı görünür, etiketler çakışmaz, telefonda çizelge yerine makine
  başına tek satır gösterilir. Tablolarda sağa dayalı sütundan sonra boşluk.
- **`verify.js`:** adı ve ayrıntısı alt alta yazılan bloklar artık "satırı
  kaymış düğme" sayılmıyor.

- **Yeni web özellikleri (destekleri MDN verisiyle doğrulandı).**
  - `recipes.md`: JavaScript gerektirmeyen açılır kutu (`<details
    name>`) tarifi, ne zaman kullanılmayacağı ve yüksekliği oynatmadan
    hareketi.
  - `commandfor` ile script'siz açılan dialog; `motion-engine.md`'de
    `sibling-index()` ile sıralı giriş.

- **Mağaza sayfaları için dersler (`high-end.md`, "Shops").** Tek zemin tonu,
  ürüne göre karo genişliği, fiyat satırının stok durumunu da göstermesi,
  telefonda fiyat ile düğmenin aynı satırda durması, aksesuarın sayfadan
  çıkmadan eklenmesi.
- **`verify.js`: canlı sitede çıkan iki yanlış alarm giderildi.**
  - `::before` / `::after` ile büyütülen tıklama alanı artık hesaba katılıyor.
  - Yalnızca ekran okuyucu için yazılan gizli metin kontrast ve boyut
    denetimine girmiyor.
  - Aynı bulgu tekrar ederse tek satırda "×12" diye yazılıyor.

- **`probe.mjs`: azaltılmış harekette süren her hareketi bulur.**
  - Eskiden yalnızca CSS ve SVG animasyonları görülüyordu; canvas ve
    JavaScript ile süren hareket denetimden geçiyordu. Artık ekran
    görüntüleri karşılaştırılıyor (`movesReduced`, ilk 8 ekran).
  - Saat gibi metni değişen canlı veriler ve bir kez oynayan girişler sorun
    sayılmıyor.
  - `SKILL.md` §5: CSS kuralı canvas'a ve videoya işlemez, kontrol script'te
    yapılır.

- **`verify.js`: gözden kaçan hatalar ve yanlış alarmlar giderildi.**
  - Alanların içindeki yazı ve `placeholder` kontrastı artık ölçülüyor.
  - Odak halkasını yalnızca silen kural (`:focus { outline: none }`) artık
    odak stili sayılmıyor.
  - Genişlik, yükseklik gibi yerleşim animasyonları o an oynamasa da
    bulunuyor.
  - Pasif düğmelere kontrast hatası verilmiyor; `:where(a, button)` ve iç
    içe yazılmış odak kuralları doğru okunuyor.
  - `component-craft.md`: `placeholder` yazısı da 4,5:1 ister.

- **İncelenen sitelerin adları kaldırıldı.** Rehberlerde yalnızca öğrenilen
  yöntemler kaldı; `high-end.md`'deki site site notlar konuya göre
  düzenlendi, sektör dosyasındaki kişi ve kurum adları silindi.

- **Referans incelemesi: küçük işletmeler için bir mesaj asistanı.**
  - `high-end.md` §2: yüzü olan ya da nesne olan logo başrolü oynayabilir;
    her sahnede ürünün başka bir işini yapar.
  - §1: ürünün bir saati varsa sahneler ona göre sıralanır (gece → sabah) ve
    son başlık ilkine cevap verir.
  - "Lessons from measured pages": başlık kalıbı, gerçek müşteri sorularının dekor
    olması, bire bir çizilen veri, kaydırmayla değil saatle oynayan sahneler,
    telefonda sahnenin yazıdan kalan alana oturması ve zayıf noktalar.

- **Panel tasarımı baştan yazıldı (`panel-patterns.md`).**
  - Eski tarif (selamlama, ikonlu dört kutu, 28 px köşeli tabaka, koyu log)
    her panele aynı görünümü veriyordu; artık kaçınılacak örnek.
  - Yeni yöntem: ekranı kim kullanıyor, hangi kararı veriyor? Genel bakışın
    biçimi buradan çıkar (iş kuyruğu, izleme, defter, takvim, harita, akış,
    tek ölçü, kurulum yolu).
  - Eklenen konular: yoğunluk ölçüleri, panelin imza öğesi, grafik seçimi,
    tablolar, arama ve filtre, listeden detaya geçiş, ayarlar, canlı veri ve
    geri alma, roller, koyu mod, klavye, seviye kontrolü.

- **Telefon için ayrı rehber (`references/mobile.md`).**
  - Sahneyi alt alta dizmek yerine telefona göre yeniden kurma, `svh`/`dvh`,
    alt çubuklar, klavye, alt sayfalar, dokunma, telefonda hareket, seviye
    kontrolü ve test listesi.
  - Chrome'da Türkçe heceleme sözlüğü yok: uzun başlık kelimelerine `&shy;`.

- **Hafızadaki gerçek dersler kurallara işlendi.**
  - Öneri panosu artık üç dar sütun değil, gerçek boyutta iki ilk ekran.
    Şablon (`assets/proposal-board.html`) yenilendi.
  - Panonun gerekmediği durumlar ve ret sonrası izlenecek üç adım yazıldı.
  - `direction-finding.md` §1b: "kurumsal", "premium", "sade" gibi sözlerin
    ne anlama gelebileceği ve nasıl sorulacağı.
  - `pitfalls.md` ve Laravel dosyasına yaşanmış hatalar eklendi.

- **Hareket (`motion-engine.md`, `motion-catalog.md`).**
  - Yarıda kesilebilen hareket, nesneye göre yay ayarı ve `spring()`
    yardımcısı (§10).
  - İşaretçiye tepki veren alan, fırlatılabilen alt sayfa, popover.
  - Ne zaman animasyon yapılmayacağı; sabitlenen sahnede kaydırma durunca da
    süren hafif hareket; takılmanın nedenini bulma tablosu.
  - Düzeltildi: `cover 30%` ile sayfa sonundaki blok yarı saydam kalıyordu;
    mıknatıslı buton kendi kaymış konumunu ölçüyordu.

- **Detay işçiliği (`craft-baseline.md`, `component-craft.md`, `copy.md`).**
  - OKLCH ile ölçülmüş açık/koyu renk merdiveni, ayırıcı ve alan kenarı için
    iki ayrı çizgi rengi, optik düzeltmeler, yükleme eşikleri, yıkıcı
    eylemler, form akışı, doğru kontrolü seçme, yerleşik dialog ve menüler.
  - Türkçe: sayı ve değişken sonrası ekler, sen/siz tutarlılığı, çeviri
    kokan kalıplar, büyük harf ve satır aralığı.
  - Düzeltildi: `100dvh` yerine `100svh`; odak halkası yalnız gölgeyle
    çizilmez; en küçük tıklama alanı 22 değil 24 px.

- **Yeni `scripts/probe.mjs`.** Tek komutla masaüstü, telefon, küçük telefon,
  koyu tema, azaltılmış hareket, Tab tuşuyla gezinme ve JavaScript kapalı
  hâli denetler; yalnızca sorunları yazar.

- **`verify.js`.**
  - Yeni uyarılar: `formFields`, `inputZoom`, `fieldBorder`, `tableNumbers`,
    `aiStatTiles`, `chartNames`, `tinyText`, `turkishCaps`, `turkishCopy`,
    `fixedInTransform`, `phoneChrome`, `phoneBasics`, `colorScheme`.
  - Azaltılmış harekette durmayan SMIL animasyonları da bulunur.
  - Yanlış alarmlar giderildi: `::before` ile çizilen zemin, kenar menüsünün
    üst menü sanılması, panellerde kelime sınırı.
  - Muafiyetlere `page` alanı eklendi.

- **`check-fonts.py` artık harfin çizimine de bakar.** Golos Text `ğ` harfini
  içeriyor ama işaretsiz çiziyor ("dağıtım" → "dagıtım"). Bu yazı tipi
  listeden çıkarıldı, kalanların hepsi yeniden tarandı. Denetim daha hızlı.

- **Eski ve yeni skill aynı işte denendi** (kurgusal kargo takip ürünü, tek
  deneme). Panel beş eşit kutu + kart + tablodan, geciken gönderileri süreye
  göre sıralayan bir iş kuyruğuna döndü. Denemede çıkan eksikler giderildi:
  grafiği veriyle karşılaştırma kuralı, `[hidden]` hatası, fontları gömme,
  `scenes.mjs`'in font yüklenmeden görüntü alması. README görseli yenilendi.

- **`snapshot.py`:** `--dark`, `--reduced`; telefon genişliği 375.

- **Önce → sonra hikâye videosu (Unslop'tan damıtıldı).**
  - Yeni `scripts/story.mjs`, üç adım:
    1. `capture --name before`: ilk düzenlemeden önce çalıştırılır.
    2. `capture --name after`: aynı sayfa, aynı boyut ve aynı kaydırma
       konumu.
    3. `render`: 10 saniyelik video üretir; 1080×1080 ya da 1920×1080, Türkçe
       ya da İngilizce etiket.
  - Kırmızı çerçeveler elle çizilmez, `verify.js` bulgularından gelir:
    - Yalnız ekranda görülebilen sorunlar işaretlenir. En fazla 12 tane;
      önce her türden bir tane.
    - Metin, görsel ya da gradyan üstündeyse kontrastı piksellerden ölçülür.
    - Çerçeveler bloğa değil metne oturur, etiketler çakışmaz.
  - Akış: işaretler tek tek belirir, perde açılır gibi yeni ekran gelir,
    görünür sorun sayısı düşer.
  - Çıktı `.premium-ui/story/` klasöründe: `story.html` tarayıcıda kendi
    kendine oynar; `story.mp4` ffmpeg ile üretilir.
  - `redesign.md`'ye §6 eklendi. Sayı bir puan değil, bulunan sorun
    sayısıdır; kalan sorun kırpılarak gizlenmez.
- **`verify.js`'e iki yeni kontrol.**
  - `aiEmoji`: başlık, buton, menü ve etiketlerde ikon yerine kullanılan
    emoji.
  - `aiGradientText`: gradyan dolgulu başlık metni.
  - İsteğe bağlı `window.__PUI_MARKS`: uyarı ya da hata veren öğeleri
    `data-pui-mark` ile işaretler.
- **`scripts/cdp.mjs` eklendi.**
  - Chrome bağlantısı, PNG çözücü ve piksel kontrast ölçümü artık
    `scenes.mjs` ile `story.mjs` arasında ortak.
  - `scenes.mjs`'in davranışı değişmedi.

- **Bileşen özelleştirme sırası (Astryx'ten damıtıldı).**
  - `component-craft.md`'ye "Where a change lives: the override ladder"
    bölümü eklendi. Altı basamak var:
    1. tema ayarları;
    2. ham token'lar;
    3. bileşen varyantı;
    4. tek kullanım;
    5. proje sarmalayıcısı (`AppButton`);
    6. kaynağı projeye kopyalama (eject).
  - Her basamak için Flux, shadcn, Nuxt UI, PrimeVue ve Vuetify örnekleri
    var.
  - Kurallar:
    - Bir değişiklik, onu ifade edebilen ilk basamakta yapılır.
    - Aynı tek kullanımlık düzeltme üç yerde tekrarlanıyorsa eksik bir
      varyant vardır; 3. basamağa taşınır.
    - Eject için kullanıcının onayı ve gerekçe gerekir.
    - `!important` ve üretilmiş sınıf adlarına seçici yazılmaz.
    - Raporda her değişikliğin hangi basamakta yapıldığı yazılır.
  - Ek kurallar:
    - Yoğun veri kartlarda değil satırlarda gösterilir.
    - Durum dekoratif rozetle değil, nokta ya da sade metinle gösterilir.
  - `panel-patterns.md` §1 bu merdivene bağlandı.

- **Yeniden tasarım (Hallmark ve Unslop'tan damıtıldı).**
  - Yeni `references/redesign.md`:
    - Önce bakıp derinliğe karar verme: baştan kur, rötuş ya da dokunma.
      "Sağlam" sonucu da geçerli bir sonuç.
    - Asla değişmeyecekler: gerçekler, linkler, alanlar, bağlamalar,
      handler'lar, test id'leri, yasal metin, marka.
    - Önce/sonra envanter karşılaştırması.
    - Düzeltme sırası: boşluk → renk → ikon → metin → tip → düzen →
      detay → görsel → hareket. Metin tipten önce gelir, çünkü başlığın
      uzunluğu boyutunu belirler.
    - `verify.js` uyarıları için gerekçeli muafiyet.
  - Yeni `scripts/inventory.js`:
    - Önce sayfanın linklerini, formlarını, alanlarını, `wire:model` /
      `v-model` bağlamalarını, handler'larını (`wire:click`, `@click`,
      `hx-*`; React/Vue için sayım), test id'lerini ve başka öğelerin
      işaret ettiği id'leri kaydeder.
    - Sonra yeni sayfada kaybolanları `fail` / `warn` olarak listeler.
    - Test sayfasında beklenen dört kaybın dördünü buldu. Aynı sayfaya
      giden `#çapa` linkleri rota adı değişse de eşleşir.
  - `SKILL.md`: kapsam tablosuna "var olan ekran" satırı eklendi. Adım 6'ya
    envanter karşılaştırması ve piksel kontrastı eklendi.

- **`verify.js` yeni kontroller (uyarı düzeyi).**
  - `aiFold`: başlık, bir cümle ve ana eylem kaydırmadan görünüyor mu.
  - `aiWordBudget`: tanıtım sayfasında ekran başına ~80 kelime (ekran
    yüksekliğine göre ölçeklenir).
  - `aiProof`: "10.000+ mutlu müşteri", "Trusted by", yıldız satırı, puan.
    "3 kullanıcı" gibi plan limitlerine uyarı vermez.
  - `cardInCard`: çerçeveli kart içinde çerçeveli kart. Uygulama kabuğu
    (geniş ve yüksek tabaka) muaftır.
  - `gridTracks`: medya ya da kod içeren çok sütunlu gridde `minmax(0, 1fr)`
    eksikliği.
  - `overflowClip`: html/body'de `overflow-x: hidden` (sticky'yi bozar) ve
    akış içindeki `width: 100vw`.
  - `visual-critique.md` §2b bu maddelerle ve dashboard kurallarıyla
    güncellendi: her stat kartına sparkline yok, ana grafik en büyük,
    değişim neye göre olduğunu söyler.

- **Gerekçeli muafiyet (`.premium-ui/waivers.json`).**
  - `{ check, match?, reason }`.
  - Şunlar reddedilir: `fail` düzeyindeki kontroller, 24 karakterden kısa
    gerekçeler, kalıp gerekçeler ("kasıtlı", "tasarım gereği", "by
    design"…) ve aynı gerekçenin tekrarı.
  - Üçten fazla muafiyet varsa "bu artık ev tarzı, yönün kurallarına yaz"
    notu çıkar. Artık gerekmeyen muafiyetler `unused` olarak listelenir.
  - `snapshot.py` dosyayı kendisi bulup uygular.

- **Piksel kontrastı: `scenes.mjs --contrast`.**
  - `verify.js`'in ölçemediği metni (görsel, gradyan ya da video üstünde)
    alır, öğeye kaydırır ve ekran görüntüsünde harflerin arkasındaki
    piksellerden medyanı ve en kötü çeyreği ölçer.
  - Bağımlılık yok: PNG, Node'un zlib modülüyle çözülüyor.
  - Öğeyi kapatan katmanı raporlar (preloader, modal). Yatay izdeki
    öğeleri "gözle bak" olarak ayırır. Uzun intro'lar için `--wait`
    seçeneği var.
  - Bir elektrolit içeceği sitesinde 45 metni ölçtü ve CSS kontrolünün atladığı 4 gerçek
    kontrast hatasını buldu. Bunlardan biri tarayıcıda doğrulandı
    (#00aeef / #eef4f8 ≈ 2.3:1).

- **Yön → token kuralları (tema kataloglarından öğrenilen ilkeler).**
  - `direction-finding.md` §2b. Hallmark'ın tema dosyaları ve Unslop'un
    paletleri incelendi.
  - Katalog, palet ve font listesi eklenmedi. Yalnızca yöntem eklendi:
    - malzeme cümlesi;
    - renk duruşu (ölçülü / kararlı / tam palet / boyanmış) ve ekrandaki
      payı;
    - kâğıt açıklık bantları ve kroma;
    - yüzey adımları;
    - mürekkep ve üç metin rolü;
    - aksanın açıklığı ve ton stratejisi (kâğıdın tonunu yükselt ya da
      90–130° uzaklaş);
    - taklit edilen nesneden yazı yüzü seçimi;
    - role göre eşleştirme;
    - sınıfa göre izleme ve satır aralığı;
    - tek fotoğraf işlemi;
    - fotoğrafsız kompozisyonlar;
    - malzemeye uyan hareket;
    - kısa yapma listesi.

- **Referans incelemesi: bir elektrolit içeceği sitesi.**
  - `high-end.md` "Lessons from measured pages":
    - Tek kaydırma değerinin her katmanı sürmesi: renk bandı, 3D ürün,
      başlık, garnitür, ürün kartı ve nav logosunun rengi.
    - Hero'da parçacık olarak ürün gerçekleri.
    - Klasör sekmesi gibi yığılan içerik kartı ve sayan rakam.
    - "Gün boyu" yatay zaman çizelgesi.
    - Mağazanın sahnenin renk sistemini sürdürmesi.
    - Atlanabilir intro.
  - Zayıf noktaları yeni kontrollerle ölçüldü: reduced-motion kuralı yok,
    `overflow-x: hidden`, 100vw, düşük kontrastlı etiketler, dev footer
    yazısı.

- **Kaynaklar** (yalnızca teknikler, kendi cümlelerimizle):
  - Nutlope/hallmark (MIT);
  - heydamir/unslop (CC BY 4.0, Damir Sokolovsky);
  - meta/astryx (MIT).

- **Font uyumsuzlukları.**
  - `type-library.md`'ye yeni bir "Wiring the faces" bölümü eklendi. Yedi
    kaynağı tek tek ele alıyor:
    - yüklenmeyen ağırlık (sahte kalın);
    - `latin-ext` alt kümesi yüklenmediği için ğ, ş, ı ve İ'nin yedek
      fonta düşmesi;
    - `font` özelliğini miras almayan form alanları;
    - token dışında font adı kullanan bileşenler;
    - yedek font yığını;
    - aile sayısı;
    - tanımlı olup yüklenmeyen aile.
  - `verify.js`'e yeni bir `fontMatch` kontrolü eklendi. CSS'in istediği
    fontla tarayıcının gerçekte çizdiği fontu karşılaştırıyor. Eksik
    harfleri canvas ölçümüyle buluyor, font dosyası okumuyor.
    - Font hatalı test sayfasında beş sorunun beşini de buldu; doğru
      sayfada, eski test sayfalarında ve büyük bir ürün sitesinde uyarı vermedi.
  - Stack notları güncellendi:
    - Next.js: `subsets: ['latin', 'latin-ext']` ve kullanılan her
      ağırlık.
    - Vuetify/PrimeVue: fontun token'a bağlanması ve Nuxt Fonts için alt
      kümeler.
    - Flux: tema notu.
  - `SKILL.md`: token tanımına fontların bağlanması eklendi.

- **Referans incelemesi: bir donanım ürünü sayfası.**
  - `high-end.md`:
    - §6'ya "bölüm merdiveni" eklendi. Her bölüm 28 px'lik, cümle
      düzeninde yazılmış bir h2 etiketi, 96 px'lik espirili bir h3, 24 px
      soluk bir giriş ve 17 px özellik başlıklarından oluşuyor.
    - §5'e eyebrow'un sessiz biçimi eklendi: bölüm adı gerçek bir h2.
    - §5'e ürün sayfası için yapışkan alt menü eklendi (≤ 52 px, tek Buy
      eylemiyle).
    - Yeni dersler: hero'da ad, iddia, dipnotlu kanıt ve fiyat;
      zayıf nokta olarak hero'nun üstüne yığılan dört katman.
  - `art-direction.md` §5:
    - Ürün filmleri bir kez oynayıp son karede duruyor; yalnızca ortam
      dokuları döngüde.
    - Hareket eden her klibin, neyin hareket ettiğini söyleyen bir durdur
      düğmesi var (WCAG 2.2.2).
  - `verify.js`:
    - `aiDashSeparators` artık yalnızca kısa metne bakıyor (≤ 90 karakter:
      başlık, etiket, liste öğesi). Düzyazıdaki ara söz tiresi uyarı
      vermiyor.
    - Nav, üstte bir dil, çerez ya da kampanya şeridi olsa da bulunuyor
      (üst sınır 40 px yerine 160 px ya da ekranın %20'si).
    - Test sayfalarının sonuçları değişmedi.

- **Referans incelemesi: bir WebGL stüdyosu.**
  - `motion-engine.md`:
    - Yeni §9 "WebGL scenes":
      - Tek sabit canvas, birden çok sahne.
      - İçerik katmanı DOM'da kalıyor (doku olarak kullanılan görsellerin
        DOM'da `<img alt>` karşılığı var).
      - DPR üst sınırı 1,5.
      - İhtiyaç olduğunda render, sekme gizliyken duruyor.
      - Poster ve azaltılmış hareket yedekleri.
      - Gerçek ilerleme gösteren preloader.
    - §4: sanal kaydırma (transform ile taşınan sayfa) yasak.
    - Harflere bölünmüş başlıklar artık gizli tam metin + `aria-hidden`
      harflerle yazılıyor.
  - `craft-baseline.md`:
    - Kaydırma yerel kalır (Space/PgDn çalışmalı).
    - Kapalı menü `inert` olur, `aria-expanded` taşır.
  - `high-end.md`:
    - Preloader ilerlemesi gerçek olmalı, başlık altında hazır durmalı.
    - Yeni dersler:
      - Sakin 36 px h1, 144 px statement ile 4× sıçrama.
      - Çerçeveli (inset) hero paneli.
      - Dokunulabilir imza anı.
      - Zayıf noktalar.
  - `verify.js`:
    - Yeni `nativeScroll` kontrolü: ele geçirilmiş kaydırmayı buluyor.
    - Yeni `splitText` kontrolü: gizli metni olmayan harf harf bölünmüş
      ifadeleri buluyor.
    - Nav yüksekliği artık kapalı menü paneli yerine görünen çubuktan
      ölçülüyor.
    - Sanal kaydırmalı sayfalarda sahne sayısı uzun kapsayıcıdan
      hesaplanıyor.
    - Test sayfalarının sonuçları değişmedi (bad 8/7, good 0, board 0).
  - `SKILL.md`: motion-engine açıklamasına WebGL eklendi.

- **Referans incelemesi: bir ödeme altyapısı sitesi.**
  - `high-end.md`:
    - "Statement" paragrafı başlık sistemi olarak kullanılıyor (eyebrow + h2
      + lead yerine).
    - Tek bileşenin ürün yelpazesinde dönmesi (aynı ödeme ekranı üç para
      birimi ve dilde).
    - Gerçek veriden gelen, hassas ve canlı rakam.
  - `craft-baseline.md`:
    - Negatif yayılımlı gölge.
    - Diyagram ve canlı demolar için metin açıklaması.
  - `copy.md` §3b: düzenlemeye tabi iddialarda başlık temiz kalıyor, dipnot
    üst simgeyle veriliyor.

  `verify.js`'te iki yanlış pozitif giderildi. Kart büyüklüğündeki
  tıklanabilir bento kartları artık CTA sayılmıyor. Yazısız logolar hero
  metni sayılmıyor.
- **Referans incelemesi: bir iş takip uygulaması sitesi.** `high-end.md`'ye eklenenler:
  - Seri istisnası: 3–5 bölümlük etiketli bir seri aynı kompozisyonu
    paylaşabilir.
  - Başlık satırları her kırılım için elle kırılıyor.
  - Değişken fontta ara ağırlıklar (510/590) ve boyuta göre daralan
    harf aralığı.
  - "Statement" paragrafı: ilk cümle tam renkte, kalanı soluk.
  - Teknik ses için mono font.
  - Ekran görüntüsü yerine canlı DOM ile ürün arayüzü.

  `verify.js`: büyük/küçük harf dönüşümü artık sayfanın diliyle yapılıyor.
  Önceden `tr` sabit olduğu için İngilizce "I", "ı" oluyordu. Bu sitede
  `ai*` kontrolleri yalnız ürün demosundaki bir tireyi işaretledi; eşikler
  iyi bir sitede makul çıktı.
- **Referans incelemesi: bir şablon kütüphanesi.** `study.js` ve ekran görüntüleriyle
  ölçüldü. Yalnız yöntemi alındı, görünümü değil:
  - `high-end.md` "Lessons from measured pages" bölümü;
  - ürün görselleri gösteriyorsa sakin başlık istisnası;
  - ⌘K arama ve gruplanmış nav;
  - ilk ekranda en fazla bir yüzen katman;
  - `art-direction.md` §5: çok videolu galeri tarifi (`preload="none"`, src
    görünce, aynı anda ≈ 4 oynatma, poster, reduced motion);
  - `component-craft.md`: koyu temada ışıklı yüzeyler (inset hairline, ışıklı
    pill buton, kademeli siyahlar).

  `verify.js`'in `ai*` kontrolleri bu gerçek sitede denendi. Üç yanlış
  pozitif giderildi:
  - Hover "text roll" için gizlenmiş ikinci kopya, buton yazısını iki satır
    sandırıyordu.
  - Sayaçlar buton yazısı sayılıyordu.
  - Kartlardaki "New" rozeti işaretleniyordu.
- **Motion (motion.dev) motoru:** `motion-engine.md` §8 — kişiliğe göre
  spring ayarları (`visualDuration`/`bounce`), `MotionConfig reducedMotion`,
  `layoutId`, `AnimatePresence`, `useScroll`/`useTransform`, vanilla
  `inView`/`scroll`, `LazyMotion`. SSR'da `initial={{opacity:0}}` sayfayı
  JS'siz boş bırakıyor: yalnız transform ile ilk ekran, aşağıda mount sonrası
  `<Reveal>`. GSAP ↔ Motion seçim kuralı motor tablosunda.
- **Diğer tasarım skill'lerinden damıtılanlar** (preset stil listeleri ve
  rastgele seçim alınmadı; yönler hâlâ üründen türetiliyor):
  - `scripts/verify.js`: bu izlerin çoğunu artık ölçüyor (`aiEyebrows`,
    `aiNumberedEyebrows`, `aiDashSeparators`, `aiDotChains`, `aiCtaWrap`,
    `aiCtaLabels`, `aiNav`, `aiHero`, `aiPhrases`; yalnız uyarı). İzlerle dolu
    bir test sayfası, temiz bir sayfa ve öneri panosu şablonunda denendi;
    tek harfli etiketler ve başlık bloğu yanlış pozitifleri giderildi.
  - `visual-critique.md`: sayılabilir yapay-zekâ izleri (eyebrow sayısı,
    tire ayırıcı, tek niyet tek CTA, hero metin sınırı, zigzag, kaydırma
    ipucu, sahte UI).
  - `craft-baseline.md`: zemine renk verilmiş katmanlı gölge, z-index ölçeği,
    ikon sistemi, optik düzeltmeler, `100dvh`/safe-area/zoom, skip link ve
    rota sonrası odak, her zeminde görünen odak halkası, cam ve grain
    kuralları, durum önceliği, "Geri al" toast'u.
  - `motion-engine.md`: hareket yönü anlamı, kesilebilir animasyon, soluk
    durum ≥ .25, FLIP / `will-change` / miras değişken / tek animasyon
    sistemi, React'te `useState` ile pointer takibi yok.
  - `component-craft.md`: "machined" iç içe kasa malzemesi (seçenek, varsayılan değil).
  - `copy.md`: numaralı eyebrow örneği düzeltildi, mikro metin izleri.
  - `high-end.md`: "Kaydır" ipucu yerine bir sonraki sahnenin üst kenarını göstermek.
  - `type-library.md` / `panel-patterns.md`: UI UX Pro Max'in Google Fonts ve
    grafik veri setini (kuruluysa) arama aracı olarak kullanma.

- **Sektör kıyaslamaları:** yeni `references/sectors/` klasörü. İlk dosya
  `womens-health.md`: 53 canlı kadın doğum, tüp bebek, kadın sağlığı ve
  premium doktor sitesinin (Kasım 2026) incelenmesinden çıktı. Kategorinin
  varsayılan görünümleri (kaçınılacak komşular), en iyi sitelerin içerik
  kalıpları (niyet kartları, ilk muayene adımları, haftalık gebelik takvimi,
  tek hekim sürekliliği…), mobil/dönüşüm kuralları, Türkiye tanıtım
  yönetmeliği ve KVKK sınırları, sık hatalar ve `direction-finding.md` için
  alanın ham nesneleri. `SKILL.md` ve `direction-finding.md` §1 bu klasöre
  yönlendiriyor.

## 1.3.0

- **Kendini tekrar etme sorunu:** SKILL.md her landing için sabit bir bölüm
  sırası veriyordu (hero → entegrasyonlar → akış → sabitlenen adımlar →
  bento → hesaplayıcı → fiyat → SSS carousel → CTA → footer'da dev yazı);
  brief şablonu ve animasyon kataloğu da aynı listeyi öneriyordu. Bu yüzden
  her sayfa aynı iskelette ve aynı footer'la çıkıyordu. Sabit sıra kaldırıldı;
  yerine ürünün hikâyesinden çıkan bir sahne planı geldi. Footer'daki dev
  yazı artık varsayılan değil, yalnızca marka adı yönün fikriyse
  kullanılıyor.
- **Sayfa hareketleri hafızada:** `learn.py build` kullanılan sahne planını
  ve hareketleri (footer-wordmark, pinned-steps, carousel…) kaydediyor;
  `recall` son projelerde 2+ kez kullanılanları "varsayılan olarak kapalı"
  diye listeliyor.
- **Üst düzey tasarım rehberi:** yeni `references/high-end.md`, ajans
  seviyesindeki bir siteyi (teknokent tanıtım sitesi) inceleyerek yazıldı:
  sahneler (5–8, yan yana iki sahne aynı düzende değil, uzun hikâyeler
  sabitlenen dizilerle), marka şeklinin grafik sistem olması, gerçek
  fotoğraf ve ürüne özel görseller, gerçek verinin keşfedilebilir
  görselleştirmesi (kat planı, harita), arayüz detayları, tipografik
  kontrast, scroll'a bağlı koreografi. 8 maddelik seviye kontrolü (16
  üzerinden 12 altı gösterilmiyor). Öneri panosuna "Sayfa kurgusu" eklendi.
- **Bileşen kapsamı:** "sadece inputlar", "butonlar", "tablolar" gibi
  istekler artık skill'in içinde. Yeni `references/component-craft.md`
  (kapsam kuralları, durum matrisi, türce farklı varyantlar, input / select
  / checkbox / buton / tablo tarifleri, Türkçe formatlar) ve
  `assets/component-board.html`. Bu kapsamda bölüm, footer ya da sayfa
  düzeni değişmiyor; bileşen merkezden (ortak bileşen ya da tema) değişiyor.
- **Eval:** (1) "Sadece inputları premium yap": skill projeye dokunmadan 9
  alanı buldu, mevcut slate renkleriyle türce farklı üç varyant (çerçeve +
  halka, dolgulu + parıltı, etiket solda grup kartı) ve tüm durumları açık
  ve koyu gösterdi; uygulama planı ortak bileşen ve tema üzerinden, sayfa
  düzeni değişmeden. Gerçek bir hata da yakaladı: `--input` ve `--ring`
  tanımsız olduğu için inputlar varsayılan griye düşüyordu. (2) Hafızasında
  footer yazısı 6, sabitlenen adımlar 4 kez geçen bir kullanıcıyla "ajans
  işi landing": 7 sahnelik kurgu, yan yana aynı düzen yok, footer sade
  (menü, iletişim, yasal), sık kullanılan hareketlerin hiçbiri yok. Seviye
  kontrolü 14/16; en zayıf madde görseller (projede fotoğraf yok).
- **Tasarım araştırması sonrası eklemeler** (ödül alan siteler üzerine
  yazılar, jüri rehberleri ve web platformu güncellemeleri):
  - `references/motion-engine.md`: GSAP + ScrollTrigger (artık ücretsiz),
    Lenis, CSS scroll-driven animations ve View Transitions için hangi
    durumda hangisi; koreografi token'ları (süre, gecikme, üç easing,
    kişilik), sahne başına tek ana zaman çizelgesi, kaydırma hızına uyum,
    sayfa ve durum geçişleri, hareket bütçesi.
  - **İmza anı:** sayfa tek bir unutulmaz an etrafında kuruluyor; kodlamadan
    önce üç karelik senaryo, her kare tek başına güçlü olmalı. Öneri
    panosuna eklendi.
  - `references/art-direction.md`: görsel envanteri, tüm fotoğraflara tek
    işlem, fotoğraf yoksa kullanıcıya çekim listesi (stok ya da üretilmiş
    insan yok), gerçek veriden SVG görseller, kinetik ve değişken fontlu
    tipografi.
  - `references/copy.md`: başlık kalıpları, yasak klişeler ("geleceği…",
    "yenilikçi çözümler"), sahne metni düzeni.
  - `scripts/study.js`: referans siteyi tarayıcıda ölçüyor (sahneler,
    sabitlenen bölümler, ölçek sıçraması, palet, GSAP/Lenis/CSS scroll
    timeline, hover sayısı). Bir teknokent sitesinde denendi: 8 sahne,
    3'ü sabitlenmiş, 72/14,5 px (5×), Lenis + ScrollTrigger, 155 hover
    kuralı.
  - `references/webgl.md`: isteğe bağlı 3D katmanı; yalnızca fiziksel ürün
    ya da yer için, cihaz kademeleri, düz HTML yedeği.
  - Arayüz detayları (imleç, menü, dokunmatik karşılık, sahne geçişi)
    `high-end.md`'ye eklendi.
  - `verify.js` performans bloğu: LCP, CLS, sayfa ağırlığı, JS boyutu,
    yükleme sonrası uzun kareler, DOM boyutu (laboratuvar ölçümü, yalnızca
    uyarı).
  - Görsel kontrole üç eleştirmen (sanat yönetmeni, hareket tasarımcısı,
    erişilebilirlik) ve "yapay zekâ yapmış gibi mi" testi.
- **Uçtan uca build eval'i:** skill'e "Atölye Moda" (eski matbaada ortak
  çalışma alanı, düz HTML) tanıtım sitesini baştan yaptırıldı ve gerçek
  zamanlı kaydırılarak masaüstü ve mobilde incelendi. Yön binanın kendisinden
  çıktı ("Kesit": beton grisi, kiriş astarı kırmızısı, Archivo'nun genişlik
  ekseni); logodaki silindir ve kâğıt şeridi tüm sayfada motif; 7 sahne
  (kesit çiziminde katların gerçek masa/oda sayıları, gün sayısına göre üyelik
  hesaplayıcı, yürüme dakikalarıyla şematik harita, 24 saatlik çizelge);
  footer sade. `verify.js` iki genişlikte temiz; seviye kontrolü 15/16 (en
  zayıf: fotoğraf yok, çekim listesi verildi). Bulunan iki sorun pitfalls'a
  eklendi: veri taşıyan çubuk/rotalar sahne dururken eksik çiziliyordu
  (7/24 çubuğu ~7 saat gösteriyordu) ve `snapshot.py`'nin tam sayfa
  görüntüsü kaydırmaya bağlı sayfaları gösteremiyor. Bunun için
  `scripts/scenes.mjs` eklendi.
- **`verify.js`:** odak stili kontrolü artık sarmalayıcıdaki `:focus-within`
  kuralını da sayıyor (stillenmiş alan içindeki input yanlış uyarı
  veriyordu).

## 1.2.0

- **Tekdüzeliğe karşı yön bulma yöntemi:** eval'de skill her projede aynı üç
  yönü (sıcak kâğıt + italik serif, koyu "kontrol kulesi", sarı-siyah afiş)
  ve aynı landing görünümünü üretiyordu. Yeni `references/direction-finding.md`
  yönleri ürünün dünyasından, kitlesinden ve mevcut marka varlıklarından
  türetiyor. Yönler en az üç eksende farklı olmak zorunda. Sık kullanılan
  kalıplar yalnızca ürüne özgü bir gerekçeyle seçilebiliyor. Her yön "takas"
  ve "kısma" testlerinden geçiyor.
- **Kalıp oluşturan örnekler kaldırıldı:** SKILL.md'deki örnek yönler,
  proposal-board.md'deki sabit "editoryal / koyu / cesur" dağılımı, brief
  şablonundaki görünüm örneği ve panel/auth tariflerindeki "kâğıt" ile
  "serif vurgu" varsayımları çıkarıldı.
- **Nötr şablon:** `assets/proposal-board.html` artık gri tonlar ve sistem
  fontuyla gelen bir iskelet. Hazır font, renk ve isim içermiyor. Vurgu,
  `--em-*` token'larıyla yönün kendi vurgu aracına (ağırlık, renk, büyük harf,
  ikinci font, vurgulama) bağlanıyor.
- **Çeşitlilik eval'i sonrası:** üç farklı üründe (kargo, fatura, QR menü)
  1.1.0'ın 9 yönünün 6'sı "kâğıt + italik serif" ya da "kontrol kulesi"
  kalıbındaydı; 1.2.0'da 12 yönden yalnızca 1'i. Yerine yeni bir çekim
  noktası çıktı (koyu lacivert + Barlow Condensed büyük harf, kraft bej,
  IBM Plex). Bunlar da sık kullanılan kalıplar listesine eklendi. Panoda
  sık kullanılan fontlardan en fazla biri olabiliyor. "Her panoda bir koyu
  yön" alışkanlığı kaldırıldı. Yeniden öneri istendiğinde önceki panonun
  metaforları ve fontları tekrar kullanılamıyor.
- **Çeşitlilik eval'i, ikinci tur:** Barlow, IBM Plex, kraft bej ve koyu
  lacivert + dar büyük harf tamamen kayboldu. 4 panoda 13 farklı font ailesi
  (önceki tur 9). Yeni tekrarlar (Rubik, "her şey mono + büyük harf + 2px
  çerçeve") listeye eklendi. Aynı panoda bir font yalnızca bir yönde
  kullanılabiliyor. Renkli zeminde görünmeyen ghost buton hatası pitfalls'a
  eklendi.
- **Tipografi kütüphanesi:** yeni `references/type-library.md` yaklaşık 125
  Google Fonts yazı tipini 12 türe ayırıyor (geometrik, grotesk, humanist,
  yuvarlak, dar, geniş, iki tür serif, slab, mono, el yazısı, display) ve
  her birine karakter ve uygun olduğu dünya notu ekliyor. Listeler
  alfabetik; skill fontu ilk sıradan değil, yönün metaforuna uyan nottan
  seçiyor. Yeni `scripts/check-fonts.py` font dosyasının glif tablosunu
  okuyup Türkçe karakterleri kontrol ediyor. 11 popüler fontta (Fredoka,
  Arvo, Prata, Lilita One…) ğ, ş ya da İ eksik çıktı; Atkinson Hyperlegible
  ve Titan One latin-ext sunduğu halde İ içermiyor.
- **Çeşitlilik eval'i, üçüncü tur (kütüphaneyle):** 4 panoda 17 farklı font
  ailesi (önceki tur 13). Sık kullanılan fontlar listesinden hiçbiri ve
  "her şey mono + büyük harf" yönü hiç çıkmadı. Hiçbir font 3 panoda
  tekrar etmedi. Dört panonun hepsi `verify.js` kontrollerini geçti (önceki
  turda iki panoda kontrast hatası vardı). Kalan tekrar: aynı ürünün
  bağımsız iki çalıştırması aynı üç metafora (otoyol tabelası, SMS,
  15 dakikalık tur) ve dolayısıyla aynı fontlara dönüyor.
- **Az belirgin metafor kuralı:** `direction-finding.md` artık ürünün
  nesnelerini "belirgin" ve "az belirgin" diye ayırıyor; panodaki yönlerden
  en az biri az belirgin yarıdan (bir ritüel, ses, zanaat aleti, günün bir
  saati) gelmek zorunda. Dördüncü turda etkisi sınırlı kaldı: 12 yönden
  yalnızca 2'si yeniydi (Sevk İrsaliyesi, Masa Kartı). Aynı ürün bağımsız
  çalıştırmalarda büyük ölçüde aynı metaforlara, aynı metafor da
  kütüphanedeki aynı fonta gidiyor (Defterim iki turda da Antonio, Onest,
  Kumbh Sans). Bir kullanıcı tek pano gördüğü ve "başka seçenek"
  istendiğinde önceki pano tekrar edilmediği için bu kabul edildi.
- **Görsel eleştiri adımı:** yeni `references/visual-critique.md`. Pano
  doldurulduktan sonra ve her bölüm yapıldıktan sonra ekran görüntüsü
  alınıyor ve altı soru yanıtlanıyor: okunuyor mu, bitmiş mi, kırık mı,
  kısma, takas, mobil. Bulunanlar düzeltilip görüntü yeniden alınıyor,
  en fazla iki tur.
- **`scripts/snapshot.py`:** tarayıcı aracı olmayan ortamlar için. Makinedeki
  Chrome/Chromium/Edge'i headless çalıştırıp yerel bir HTML dosyasının
  masaüstü ve mobil ekran görüntüsünü alıyor, `verify.js` raporunu aynı
  sayfada üretiyor. Headless Chrome 500px'ten dar pencere açmadığı için
  mobil görünüm tam genişlikte bir iframe içinde çiziliyor.
- **Görsel kontrol eval'i:** 4 panoda modeller kendi ekran görüntülerinde
  10 sorun bulup düzeltti: ilk karede boş telefon/bant animasyonları, iki
  satıra bölünen etiketler, taşan kaşe, kesilen yazı. Bağımsız ölçümde
  dört panonun hepsi masaüstü ve mobilde `verify.js` kontrollerinin
  hepsini geçti. Önceki üç turda her turda bir ya da iki panoda ghost buton
  kontrast hatası vardı. 4 panoda 19 farklı font ailesi kullanıldı.
- README görseli son turun Masada panosuyla değiştirildi.
- **Kendini geliştirme (hafıza):** yeni `scripts/learn.py` ve
  `references/learning.md`. Skill her oturumun başında `recall` ile önceki
  panolarda kullanılan fontları ve metaforları, bu projede daha önce
  gösterilenleri, kullanıcının seçimlerini ve sözlerini, tekrar eden hataları
  ve dersleri okuyor. Oturum sırasında panoyu, seçimi, geri bildirimi ve
  bulunan hataları kaydediyor; sonda en fazla üç ders çıkarıyor. 3 kez
  tekrarlayan hata için `pitfalls.md` satırı öneriyor. Hafıza
  `~/.claude/premium-ui/` altında, plugin güncellemesinden etkilenmiyor;
  `PREMIUM_UI_MEMORY=off` ile kapanıyor. Hafıza yalnızca tekrarı önlemek
  için kullanılıyor; beğenilen görünümü yeniden üretmek için değil.
- **Hafıza eval'i:** önceki üç turun panoları hafızaya yüklenip iki ajan
  çalıştırıldı. Kargonet, altı turdur dönüp durduğu metaforlardan (otoyol
  tabelası, çeyrek saat, aktarma bandı) ilk kez çıktı: Seksen Bir İl, El
  Terminali, Kapı Numarası; 7 fontun hiçbiri önceki panolarda yoktu.
  Masada, kayıtlı "kırtasiye hissi istemiyorum, akşam servisi gibi canlı
  olsun" geri bildirimine uydu (Kordon Masası, Ocak Başı, Kuş Bakışı Sofra).
  İki pano da masaüstü ve mobilde `verify.js` kontrollerini geçti. Ajanlar
  hafızaya kendi dersini ekledi; biri mevcut dersi kopyalamak yerine
  genişletti. Ghost buton hatası ders varken yine çıktı ama görsel kontrolde
  yakalandı; `pitfalls.md` satırına `:not(.ghost)` ayrıntısı eklendi.
- **Öğrenilenleri paylaşma:** `learn.py share`, son paylaşımdan bu yana
  birikenlerden anonim bir rapor hazırlıyor: dersler, hata türü sayıları,
  kullanılan fontlar, seçilen yönlerin açık/koyu ve köşe dağılımı. Proje
  adları, yollar, URL'ler ve e-postalar maskeleniyor; kullanıcının sözleri,
  metafor adları ve kod rapora girmiyor. Skill raporu kullanıcıya gösterip
  yalnızca açık onayla gönderiyor (`gh` ile issue ya da önceden doldurulmuş
  bağlantı). Yeterince şey öğrendiğinde oturum sonunda bir kez soruyor;
  "bir daha sorma" kalıcı. Bakımcı için `tools/collect-lessons.py` açık
  `[öğrenilenler]` issue'larını toplayıp birden fazla kullanıcıdan gelen dersleri,
  `pitfalls.md`'de olmayan hata türlerini ve † işaretsiz ama sık kullanılan
  fontları listeliyor. `.github/ISSUE_TEMPLATE/ogrenilenler.md` eklendi.
- README baştan yazıldı: neden, nasıl çalışır, gereksinimler, kurulum
  (plugin, güncelleme, elle), kullanım örnekleri, hafıza.

## 1.1.0

- **Stack'e özel dosyalar:** Laravel/Livewire/Flux tarifleri ve hataları
  `references/stacks/laravel-livewire.md` dosyasına taşındı. `react-next.md`
  (React, Next.js, shadcn/ui) ve `vue-nuxt.md` (Vue, Nuxt, Inertia + Vue)
  eklendi. Skill önce stack'i tespit ediyor ve yalnızca ona uyan dosyayı okuyor.
- **`scripts/verify.js`:** tarayıcıda çalışan sayfa denetimi. Yatay taşma,
  tıklama alanı, WCAG AA kontrast, odak stili, reduced-motion, layout
  animasyonu, görsel alt/boyut, lazy hero görseli, font-display ve sayfa
  temellerini kontrol edip JSON rapor veriyor. Gerçek bir sitede denenip
  yanlış pozitiflere karşı ayarlandı: kardeş elemandan gelen arka planlar,
  gradyan/blend yazılar, üst üste binen katmanlar, etrafı boş küçük hedefler
  (WCAG 2.5.8) ve okunamayan cross-origin CSS (`unverified` durumu).
- **`assets/proposal-board.html`:** üç yönlü, çalışan öneri panosu şablonu.
- **`references/craft-baseline.md`:** tip ve boşluk ölçekleri, erişilebilirlik,
  performans bütçesi, metin (copy) kuralları, yükleniyor/boş/hata/limit durumları.
- **Tetiklenme:** description alanına skill'in hangi durumlarda
  kullanılmayacağı eklendi.
- **Pitfalls:** oturumda yeni bir hata düzeltildiğinde `pitfalls.md`'ye
  satır önerme kuralı eklendi.
- **Eval seti:** `skills/premium-ui/evals/` altında üç test senaryosu
  (`claude plugin eval` formatında, örnek bir Next.js projesiyle) ve repo
  kökündeki `evals/trigger-queries.json` içinde 20 tetiklenme sorgusu.
- **README:** örnek öneri panosu görseli (`docs/proposal-board.png`).
- **Eval'den çıkan düzeltmeler:** scroll-pinned tarifi artık
  `grid-template-rows`/`width` animasyonu önermiyor; JS ile gizlenen her durum
  `.armed` altında; butonlarda uydurma teklif ("Ücretsiz başla") yasak;
  opacity ile gizlenen durumlara `aria-hidden`; sayaç ekrandaki değerden
  devam ediyor.

## 1.0.0

- İlk sürüm: öneri panosu akışı, motion kataloğu, panel kalıpları, pitfalls,
  brief şablonu.
