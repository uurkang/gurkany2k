# gurkany2k (Piss Post) — çalışma notları

Arkadaş grubu için eğlence sitesi. Cloudflare Pages'te yayında: https://www.pisspost.com (proje: `pisspost`) — `main`'e push = canlıya çıkış. Eski https://uurkang.github.io/gurkany2k/ adresi index.html başındaki script ile yeni adrese yönlenir; GitHub Pages'i kapatma.
Sahibi Gürkan (admin hesabı "Yeis"), kod bilmiyor; arayüz ve yazılar **Türkçe**. Kısa açıklama sever.

## Yapı
- `index.html` — sitenin neredeyse tamamı (~8.4k satır): Tailwind CDN, Firebase (Firestore + Auth) modül script'i, sekmeler, avatar, rozetler, mağaza, BOING!, balık tutma.
- `cubun-data.js` — Cubun türleri (20 tür × 3 evrim): isim, element, nadirlik, temel stat, piksel çizimler. Çizim formatı: satır string'leri, harf = palet rengi, `.` boş; siyah kontur otomatik eklenir.
- `cubun.js` — Cubun sistemi (yumurta, bakım, XP/evrim, koleksiyon, Cubundex, bakım odası canvas'ı). `window.Cubun.init(api)` ile index.html'den Firebase + yardımcıları alır.
- `cubun-chibi.js` — avatardan 16×20 chibi üretir (haritada oyuncu ve NPC'ler).
- `cubun-savas.js` — sıra tabanlı savaş (`CubunSavas.start`), hamleler, element üstünlüğü, Rulo Topu yakalama, sonuç kaydı.
- `cubun-macera.js` — harita motoru, bölgeler (`ZONES`), NPC'ler ve konuşmaları (`TALK`), hikaye bayrakları, kayıt. Cubun sekmesinde "Macera" modu.
- `noel.js` — yılbaşı teması: `#noelBar` şeridi (8 Ocak 2027'de kendiliğinden kalkar), 7 günlük Noel reyonu (`NOEL_ITEMS`, satış 1 Ocak 2027 00:00'da biter), herkese hediye `noelSapka` (`users.noelHediye2027` bayrağı) ve 4000 rulo (`users.noelRulo2027` bayrağı). Eşya tanımlarını silme, alanların dolabında kalır.
- `hediye.js` — kişiye özel tek seferlik rulo hediyesi: `HEDIYELER` listesine satır ekle (benzersiz id), kişi siteye girince verilir (`users.hediyeler.{id}`). Yönetici başkasının `users` belgesine yazamadığı için böyle. Aynı dosyada `REKORLAR`: tek seferlik pinball rekoru düzeltmesi.
- `tablolar.js` — Ana Tablo + kullanıcı tabloları. Kural: tablolar herkese görünür, SADECE NOTLAR gizli; not okumak ve kutu doldurmak için o tabloya üye olmak gerekir (Sunucular sekmesi, davet kodu, süre kuralı 0/5/15/30/60 dk, kurucu paneli). Kişi başı 1 tablo (`boards/{kurucuUid}`). Kapsül ekranı `gridVeri()` okur; rozetler/oyuncu sayıları hep Ana Tablo'dan (`minutesData`), göremeyenler `users.anaOzet {n,t,b}` özetinden. Özel tabloda günde ilk 5 kutu rulo verir (`users.tabloOdul`).
- Ana Tablo'nun adı: `settings/general.anaAd` (yönetici değiştirir, boşsa "Ana Tablo"); kodda sabit yazma, `anaAd()` kullan. Profildeki "Üye olduğu tablolar": `users.tablolar` (herkes kendi listesini girişte yazar), `Tablolar.tablolari(uid)` okur.
- Vitrin: üye olmayanlar (Ana Tablo dahil) `haritalar/{tabloId|ana}` belgesinden sadece renk/kişi/dakika görür. Bu belge herkese açık, içine ASLA not yazma.
- `blackjack.js` — Oyunlar → Blackjack. Rulo ile bahis (5-200 pul, üst üste sınırsız, tek sınır bakiye), 4 deste, krupiye yumuşak 17'de çeker, kasa avantajı ~%0,35 (node simülasyonuyla ölçüldü). Bahis transaction ile düşer, her çekilen kart `localStorage bjMasa:{uid}`'ye yazılır (yenileyip kaçılmasın). İstatistik `users.bj {el, net, bj}`.
- `rulet.js` — Oyunlar → Rulet. Tek sıfır, kasa payı %2,7. Tek sınır: bir elde en çok 14 farklı sayı (`SAYI_ADET`); pul miktarı sınırsız (Gürkan'ın kararı). Krupiye her elde rastgele bir kullanıcının avatarı. Sonuç `localStorage ruletEl:{uid}`'ye yazılır, yarım kalırsa sonra ödenir. İstatistik `users.rulet {el, net}`. Ortak ses/zemin/pul `window.OyunOrtak` (blackjack.js).
- **Şans oyunları (blackjack, rulet) giriş yapmayana gösterilmez** (Gürkan'ın kararı, 26 Aralık 2026): `SANS_OYUNLARI`, `sansGuncelle()`; adı geçen başlık, güncelleme ve son olay satırları da gizlenir (`SANS_RE`). Yeni şans oyunu eklenirse listeye ve butonuna `data-sans` ekle.
- **Arayüz düzeni (27 Aralık 2026, Gürkan'ın kararları):** kutu tablosunun ve notlar (log) bölümünün tasarımına dokunma, kutular kare kalır. Tablo "arcade ekranı" içinde: `.cam-kasa` > `.cam-ekran` > `.cam-ic`; `#camIsik` tuvali kutu renklerini bulanık yansıtır (`camIsikCiz`); bulanıklık JS'te bir kere hesaplanır, tabloda CSS `filter`/`mix-blend-mode` kullanma (telefonda kaydırmayı kasıyor), `.cam-on` cam yansıması. Üstte canlı saat + "bu dakikayı kap" (`startLiveClock`).
- Kapsül sırası: `.tp` paneli (`#tabloBar`: büyük başlık = açık tablo, dokununca liste; davet kodu/ad/ayrıl "Yönet" arkasında, `barAcik` + `#tabloAraclar` görünüm, dakikaya git, renk sayacı) > tablo > **notlar tablonun hemen altında** (Gürkan'ın kararı). Profil penceresi `.pr-*` sınıfları; SP izlenen ve zıplama rekoru profilde gösterilmez.
- **Tüplü TV** (`tv.js`, 27 Aralık 2026): tablo tüplü TV kasasında. Gerçek kutular (`#gridContainer`) görünmez ama yerinde; `#tvCam` (WebGL) onların resmini bükerek gösterir, tıklamada bükme geri hesaplanır. Bükme `BUKME = 1` ("Orta", Gürkan'ın seçimi). Kutu `class`/`style` değişince MutationObserver yeniler. WebGL yoksa düz tablo görünür. Düğmeler: Güç, Görüntü (renkli / siyah beyaz / yeşil), Kanal (`Tablolar.sonraki`), Ses (Sifon FM; iPhone'da sadece aç/kapa). Boşta sürekli çizim döngüsü ekleme.
- Ana menü `#anaMenu`: bilgisayarda üstte sekme, telefonda (≤767px) altta sabit 5 buton; Sunucular/Öneriler/Güncellemeler (telefonda Oyuncular da) `#menuPanel` içinde. Müzik, ses/CRT ve yönetici butonu başlıktaki `data-ac` açılır pencerelerinde. Yeni açılır pencere: butona `data-ac="id"`, pencereye `.acilir hidden`.
- **Oyun salonu** (`oyun-salonu.js`): Oyunlar sekmesi kapaklı kartlarla açılır (`currentGame = null`), oyun seçilince üstte "‹ Oyunlar" + ad çıkar. Oyun adları (27 Aralık 2026): caglar = Taht Savaşları, jumper = Lağımdan Uzaya (eski BOING!), fishing = Rezervuar, pinball = Klozet Pinball, blackjack = Rulo 21, rulet = Şans Sifonu. Kod içi kimlikler ve Firestore alanları eski adıyla kaldı. Yeni oyun: `OYUNLAR` + `KAPAK`.
- Şans oyunu başarıları **son olaylara yazılmaz ve gösterilmez** (`postActivity` ve `renderActivityTicker` `sansYazisi` ile eler).
- SP Çarkı şimdilik kaldırıldı (sekme butonu yok, kodu `#tab-southpark` duruyor).
- Müzik: eski şarkılar kaldırıldı, tek parça `sifon_fm.mp3` (Claude'un kodla bestelediği özgün, geçici müzik). `MUZIK_BASLANGIC`'tan önce yüklenenler ve eski `customPlaylist` yok sayılır.
- `pinball.js` — Oyunlar → Pinball. Fizik motoru DOM'suz, `require` ile bot testi yapılabilir. Ödül (`oduler`): 100 bin 98, 500 bin 265, 1 milyon 318, 5 milyon 413, 10 milyon 574, 15 milyon 797, tavan 20 milyonda 1107 rulo (Gürkan onayladı, 26 Aralık 2026), rekor `users.pinball {best, oyun}`.
- `firestore.rules` — tabloların güvenlik kuralları. Gizliliği asıl bu sağlar; canlı kuralların tam kopyasıdır (26 Aralık 2026). Push ile yayınlanmaz, Firebase konsoluna elle yapıştırılır; değiştirince önce konsoldakiyle karşılaştır.
- Not düzenleme: kutu sahibi (`ownerUid`) kendi notunu düzenler (`ownEdit*`, alanlar `note`, `editedAt`). Ana Tablo'da ve özel tablolarda çalışır.
- **Performans:** `users` koleksiyonu her değiştiğinde herkesin sayfası tetiklenir. Gizli sekmeyi çizme: `refreshAllCells` ve `Tablolar.ciz` sekme gizliyken atlar, açılınca çizilir. Yeni ağır çizimlerde aynısını yap.
- Script etiketlerinde `?v=N` var: JS dosyası değişince N'i artır (önbellek yüzünden eski dosya yüklenmesin).
- Yeni büyük özellikleri index.html'e gömmek yerine ayrı `.js` dosyasına koy.

## Firestore `users/{uid}` alanları (Cubun)
`cubuns: {id: {sp, xp, born, nick, care:{f,h,c,e,t}, poops, poopT, sleepUntil, cxDay, cx, lastPlay, lastWash}}`, `activeCubun`, `activePet` ("tür:evrim", başkaları avatarın yanında görür), `eggs`, `cubunMigrated`, `cubunHatched`, `cubunCare`, `cubunMaxStage`. Cubun'da `hp` (null = tam can). Macera: `macera: {zone, x, y, dir, flags:{metProf, starter, t_*, usta1..usta5, q1, boss}, kat (kule: yenilen kat sayısı, 7 = şampiyon), championAt, wins, caught}`, `items: {top1, top2, top3, iksir}`. Eski `pets` alanı silinmedi (dönüşüm kaydı).

## Kararlar
- Para birimi **rulo** 🧻. Kutu başı 40 rulo. Balık satış fiyatları (`FISHES` → `v`) 26 Aralık 2026'da 2 katına çıkarıldı; hazine sandığı 40–100 rulo, aynı kaldı. Sağdaki sayaç `myRulo()`.
- Cubun: elementler Su>Ateş>Bitki>Su, Elektrik>Hava>Toprak>Elektrik, Kozmik nötr. Evrim Lv10 ve Lv25 (efsanevi/mitik: Lv15 ve Lv30). Seviye başına gereken XP artar: toplam = 2.7×(L−1)². Bakım XP'si günde en fazla 35 ve sadece Lv20'ye kadar; ötesi savaşla. Bakımsızlık öldürmez, sadece formu/gücü düşürür. Sadece yanındaki Cubun'un ihtiyaçları azalır.
- Mitikler sadece Altın Yumurta (ve ileride boss) — doğada yakalanmaz.
- Çizim stili: ilk evrim sevimli, son evrim büyük/sivri/ürkütücü (Digimon gibi uçuk). Hayvandan esinli yaratıklar, düz hayvan değil. Pokémon tasarımlarını kopyalama.

## Yapılacaklar (Gürkan istedi, henüz yapılmadı)
- **Renkler tabloya özel olsun:** hesap açarken renk seçimi kalksın. Kullanıcı rengini bir tablo kurarken ya da bir tabloya davetle katılırken seçsin; aynı renk aynı tabloda tek kişide olsun, başka tabloda serbest. Etkilenenler: `users.color`, `colorOwners`, `profileForm`, `haritalar`, `boards/{id}/members`, `firestore.rules`, Ana Tablo'daki eski renkler (korunmalı).

## Yol haritası (Cubun)
1. ✅ Faz 1: sekme, 20 tür, yumurta, bakım, evrim, eski petlerin dönüşümü, rozetler.
2. Faz 2a ✅: Sifonköy + Çayırlık, Prof Sifon/Hemşire Rulo/Tüccar Kemal, eğitmenler Cem & Nur, Usta Yonca (Bitki Tıpası), vahşi savaş, yakalama, başlangıç Cubun'u (Kıvılcık/Salyo/Vırak).
   Faz 2b ✅: Göl Kıyısı (Usta Dalga, Su), Karanlık Mağara (Usta Kaya Toprak, Usta Köz Ateş), Sifon Zirvesi (Usta Bora Hava) + boss Tıkayıcı (gizli tür `tikayici`, Lv45+ son evrim efsanevi/mitik kapısı, ödül: mitik Cubun + 1000 rulo), Turnuva Kulesi (köyün kuzeyi, q1 sonrası; 6 kat + Şampiyon Sifonbey, şampiyonlar listesi). Bölgeler arası geçişler `gates` ile bayrağa bağlı. Hikaye: Büyük Sifon tıkandı, 5 Element Tıpası topla, zirvede boss "Tıkayıcı".
   (Eski plan:) harita (köy, çayırlık, göl, mağara, zirve), chibi avatar + arkadan gelen Cubun, kısa hikaye, vahşi savaş (sıra tabanlı, element üstünlüğü), Rulo Topu ile yakalama (40/120/350), Turnuva Kulesi (6 kat + Şampiyon), zirvede çok güçlü boss (Lv45+ son evrim efsanevi gerekir, mitik rozet).
3. Faz 3 ✅: `cubun-arena.js` — Cubun sekmesinde "Arena" modu. Asenkron PvP: rakibin takımı (yanındaki + en yüksek 2) yapay zekayla savaşır, çanta yok, tam can, can kaybı kalıcı değil, kazanınca 15 rulo; XP 12 saatte bir (`pvpXpAt`). Kuraldan önceki fazla arena XP'si girişte bir kerelik geri alındı (`pvpXpFix1`). Günde 10 saldırı, aynı kişiye 3. Yeni koleksiyon AÇILMADI (Firestore kuralları bilinmiyor): kayıt sadece saldıranın belgesinde `pvpLog` (son 40) + kalıcı `pvpAtk {pts,w,l}`. Puan: saldırı +20/−8 (pvpAtk), savunma +6/−3 (başkalarının pvpLog'larından hesaplanır).

## İmza yetenekleri
`cubun-savas.js` → `SIGS`: her türe özel yetenek (crit, stun, defDown, shield, drain, multi, heal, recoil, atkUp). İlk evrimde açılır, son evrimde ★ (×1.2 güç, etki ×1.15). Güç nadirlikle: yaygın 55 / nadir 70 / epik 85 / efsanevi 100 / mitik 115; etki çarpanı 1 / 1.3 / 1.6 / 2 / 2.4. Savaş başına 3 kullanım. Hamle düzeni: Lv0 Çarpma+el1 · 1. evrim +el2 +İmza · 2. evrim Çarpma, el2, el3, İmza★.

## Test
Firebase/Tailwind CDN'leri bu ortamdan erişilemeyebilir; Cubun'u sahte api ile test etmek için `cubun.js`'i bir harness sayfasında `Cubun.init(mockApi)` ile çalıştır. Modül sözdizimi: index.html'deki `<script type="module">` içeriğini `node --check` ile kontrol et.

## Çağlar Boyu Savaş (Oyunlar → ⚔️)
Age of War tarzı. `caglar-motor.js` (kurallar, yapay zeka; node'da `require` edilebilir → simülasyonla denge), `caglar-cizim.js` (kodla piksel çizimler), `caglar.js` (arayüz, döngü). Para = oyun içi altın, **rulo vermez**, Firestore'a yazmaz; kayıt `localStorage` (`caglarSave1`, `caglarStats1`).
6 çağ × 4 asker (yakın/uzak/tank/özel), 3 kule katı, kuleler çağ atlayınca değişmez (sat %50, yenisini al), çağ gücü (80 sn), asker gücü yükseltmesi (5 kademe). Oyuncu tecrübeyle (`XP_NEED`), rakip zamanla (`DIFF.ageMin`) ya da oyuncu atlayınca `catchS` sn sonra çağ atlar. Hedef süre 30-45 dk.
