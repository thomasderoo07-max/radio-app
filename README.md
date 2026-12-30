# Radio-app (RTV Purmerend)

Webapp voor luisteraars met drie onderdelen:

1. **Nu op de radio**: welk nummer er nu speelt, plus een knop om live mee te luisteren.
2. **Plaat aanvragen**: luisteraars zoeken via Deezer (titel en artiest zijn dus altijd goed gespeld) en voegen eventueel een opdracht toe.
3. **Tips insturen**: nieuws uit de wijk, interviewtips of iets anders.

Daarnaast is er een **beheerpagina** op `/beheer` (met wachtwoord), waar jij alle aanvragen en tips ziet.

## Lokaal starten

Je hebt alleen [Node.js](https://nodejs.org) (versie 18 of hoger) nodig. Er hoeven geen extra pakketten geïnstalleerd te worden.

```bash
cd radio-app
node server.js
```

Open daarna:

- http://localhost:3000 voor de app voor luisteraars
- http://localhost:3000/beheer voor de beheerpagina (standaardwachtwoord: `verander-mij`)

## Instellingen (omgevingsvariabelen)

| Variabele        | Betekenis                                | Standaard |
|------------------|------------------------------------------|-----------|
| `ADMIN_PASSWORD` | Wachtwoord voor de beheerpagina. **Verplicht aanpassen!** | `verander-mij` |
| `PORT`           | Poort waarop de server draait            | `3000` |
| `STREAM_URL`     | Live-stream van RTV Purmerend            | `https://radiostream.rtvpurmerend.nl/radiopurmerend_bb` |

De naam en de ondertitel van het programma pas je aan in de beheerpagina, onder Instellingen. Daar kun je ook aanvragen openen of sluiten.

## Hoe "Nu op de radio" werkt

De app heeft vijf bronnen. AerOn en je **playlist** gaan altijd voor de muziekherkenning. Van AerOn, de playlist en handmatig wint de nieuwste.

0. **Playlist** (Beheer → Playlist). Zet vooraf je nummers klaar via Deezer, met hoes en lengte, of zet aanvragen erin met **+ Playlist**. Tijdens de uitzending gebruik je **▶ Volgende** of klik je op een nummer. Met **automatisch doorschuiven** start na afloop vanzelf het volgende nummer. Een nummer blijft tot 30 seconden na zijn lengte staan. Zolang de playlist speelt, staat de muziekherkenning stil.

De overige bronnen:

1. **AerOn (aanbevolen).** Na elke trackwissel schrijft AerOn een klein exportbestand en start het `NuOpDeRadio.bat`. Dat script stuurt het bestand met `curl` (dat al in Windows 10/11 zit) naar `POST /api/aeron`, beveiligd met een geheime sleutel. De app zoekt de albumhoes er zelf bij via Deezer. Na afloop van de plaat (de lengte plus 90 seconden marge) verdwijnt hij automatisch, zodat er nooit een oud nummer blijft hangen.
2. **Handmatig**, via de beheerpagina: met **"▶ Nu draaien"** bij een aanvraag, of door te zoeken. Het nieuwste van AerOn en handmatig wint, dus je kunt AerOn altijd even overrulen. Een handmatig ingesteld nummer verdwijnt na 20 minuten.
3. **Muziekherkenning ("Shazam" op de stream)** via [AudD](https://audd.io). De server neemt 10 seconden van de stream op en laat AudD het nummer herkennen. Daarbij is hij zuinig:
   - Is een nummer herkend, dan kijkt de server pas weer rond het einde van dat nummer.
   - Tijdens praatjes kijkt hij elke 45 seconden.
   - Is AerOn verbonden, dan staat de herkenning stil, zodat je niet dubbel betaalt.

   - Je kiest per moment de dienst: **AudD** (betaald, officieel) of **Shazam** (gratis, via `vendor/shazamio-core`, een niet-officiële toegang die zomaar kan stoppen). Kiezen kan op Home en onder AerOn Connectie. Geeft Shazam een fout, dan neemt AudD het over (uit te zetten). Alleen AudD telt mee voor de maandlimiet.
   - Met een **maandlimiet** (Beheer → AerOn Connectie → Muziekherkenning) stopt hij vanzelf als het ingestelde aantal bereikt is, tot de eerste van de volgende maand. 0 = geen limiet.

   Je zet hem aan met de variabele `AUDD_API_TOKEN` (een sleutel uit je AudD-dashboard). In **Beheer → Instellingen** kies je daarna "alleen tijdens mijn uitzending" (standaard), "altijd" of "uit". De beheerpagina toont het aantal herkenningen deze maand. Met `AUDD_API_TOKEN=test` gebruik je lokaal AudD's paar gratis proefherkenningen zonder sleutel.
4. **De streamtitel** (ICY *StreamTitle*). Die wordt alleen gebruikt als er niets anders is. Bij RTV Purmerend is hij op dit moment leeg.

### AerOn instellen (eenmalig, op de studio-pc)

Ga in de beheerpagina naar **AerOn-koppeling** en vul het online adres van de app en de Export-map van AerOn in. Klik daarna op **Bestanden maken** en volg de stappen. Kort samengevat:

- `NuOpDeRadio.txt` (hoofdsjabloon) en `NuOpDeRadioOnAir.txt` (sjabloon voor het actieve item, met `<#Artist>`, `<#Title>`, `<#Track_Start>`, `<#Track_Length>` en `<#SongType>`) gaan in `Export\Source`.
- `NuOpDeRadio.bat` gaat ook in `Export\Source`. Dit bestand bevat de geheime sleutel.
- In AerOn: **Instellingen → Automatisering → Export HTML/XML/Tekst**. Kies daar `NuOpDeRadio.txt` als bron en `Export\Target\NuOpDeRadio.txt` als doel, vink **Actief** aan en vul bij **Uitvoeren met actief sjabloon** het pad naar `NuOpDeRadio.bat` in.
- Werkt het niet? Kijk dan in `Export\Source\NuOpDeRadio-log.txt`. Daar staat het antwoord van de app.

Let op: de studio-pc moet de app via internet kunnen bereiken. `localhost` werkt dus alleen als de app op diezelfde pc draait.

## TV Vormgeving: overlay voor CasparCG

**`/tv/overlay`** is één HTML-pagina (1920×1080, doorzichtig) met beide graphics: de tickertape onderin en de Now Playing rechtsboven. In **Beheer → TV Vormgeving** bedien je ze elk apart. Gebruik in CasparCG: `PLAY 1-20 [HTML] "https://<app>/tv/overlay"`.

Wil je de twee op aparte lagen, dan toont dezelfde pagina via `/tv/ticker` alleen de tickertape en via `/tv/nowplaying` alleen de Now Playing. In de overlay geldt voor CasparCG: `stop()` verbergt alles, `play()` geeft de bediening terug aan de beheerpagina en `next()` toont de Now Playing direct.

### Nieuws-headlines

Bij de start van het nieuws druk je op **📰 Headlines in beeld**. Die knop staat in **TV Vormgeving** en op **Home**. In de overlay (`/tv/overlay`, of los via `/tv/news`) verschijnt dan schermvullend "NIEUWS – RTV Purmerend", met de headlines één voor één: de foto over het hele beeld met de kop groot eroverheen, een teller (1 / 4) en een balk die aftelt. Zonder foto komt de kop extra groot op een gekleurde achtergrond.

- **Bronnen:** RTV Purmerend, NOS en NOS Sport staan klaar. Met **+ Feed of website toevoegen** voeg je een RSS-feed of een gewone nieuwspagina toe; de app zoekt zelf de feed of de koppen. Je wisselt met de knoppen bovenaan en elke bron onthoudt zijn eigen keuze. Met **Bronnen combineren** komen meerdere bronnen na elkaar.
- **Bronvermelding:** bij nieuws van anderen staat altijd "Bron: …" in beeld. Foto's van andere bronnen staan standaard uit (auteursrecht).
- **Het weer:** het blok eindigt met het weer in Purmerend (standaard 12 seconden, uit te zetten).
- Standaard 8 seconden per headline. Na de laatste verdwijnt het blok vanzelf. Met **⏭ Volgende** en **■ Stop** bedien je het zelf.
- De headlines worden elke 10 minuten ververst (nieuwste eerst). Standaard gaan de 4 nieuwste van de gekozen bron mee. Een kop die je zelf aanvinkt, blijft nog een dag staan als hij van de feed valt. Je kunt zelf andere aanvinken, een kop inkorten met ✎, of een **eigen headline** toevoegen.
- **Links toevoegen:** plak in het invoerveld een of meer links naar artikelen (ook van andere sites). Kop en foto worden van die pagina gehaald. Sommige sites blokkeren dat; voeg de kop dan zelf toe.
- **Foto's (auteursrecht):** klik op de foto bij een headline. Je kunt een **eigen foto uploaden** (wordt verkleind tot max. 1920×1080 en op het volume bewaard), een fotolink plakken, de **foto weghalen** of de foto van de website terugzetten. Met **Fotobron** zet je bijvoorbeeld "Foto: ANP" in beeld.
- Tijdens het nieuws blijft de Now Playing-kaart weg. CasparCG `stop()` haalt ook het nieuws weg.

### Social pop-up

Voor bijvoorbeeld de eindtune: een pop-up die uit de tickertape omhoog schuift, met links een klein logo (Instagram, Facebook, TikTok, YouTube, X of Website) en daarnaast je naam, standaard **@rtvpurmerend**. Aan- en uitzetten doe je in **TV Vormgeving → Social pop-up** of met **📣 Social pop-up** op **Home**. Daar stel je ook het platform, de tekst en de duur in (standaard 30 seconden; 0 = blijft staan tot je hem weghaalt). Staat de tickertape uit beeld, dan komt de pop-up onderin. Hij zit in de overlay (`/tv/overlay`) en in `/tv/ticker`; CasparCG `stop()` haalt hem ook weg.

### Tickertape

De tickertape is een een lopende tekstbalk in de huisstijl. De inhoud en het in- of uit beeld zetten regel je in **Beheer → TV Vormgeving**. Wijzigingen komen direct binnen (Server-Sent Events), zonder herladen.

- **Afspelen in CasparCG:** `PLAY 1-20 [HTML] "https://<app>/tv/ticker"`. Je kunt hem ook als HTML-item in de CasparCG Client zetten.
- **In/uit beeld vanuit CasparCG zelf:** `CG 1-20 ADD 1 "https://<app>/tv/ticker" 0`, gevolgd door `CG 1-20 PLAY 1` en `CG 1-20 STOP 1`. De pagina heeft de templatefuncties `play()`, `stop()`, `next()` en `update()`. Met `update` kun je JSON meesturen, bijvoorbeeld `{"label":"NIEUWS"}`. Een wijziging in de beheerpagina neemt de bediening daarna weer over.
- **URL-opties:** `?always=1` (altijd in beeld) en `?preview=1` (het voorbeeld in de beheerpagina).
- **Inhoud:** je eigen berichten (aan/uit en volgorde), afgewisseld met de koppen uit je **nieuwsfeeds**: bericht, kop, bericht, kop … Zijn er meer koppen dan berichten, dan komen je berichten opnieuw langs. Meerdere feeds gaan om en om.
- **Nieuwsfeeds:** standaard de NOS (`feeds.nos.nl/nosnieuwsalgemeen`). Onder **Nieuwsfeeds** voeg je meer RSS-feeds toe (link + korte naam), zet je ze aan/uit, verander je de volgorde en kies je hoeveel koppen per feed meegaan. Voor elke kop staat de naam van de bron, bijv. **NOS**. De feeds worden elke 5 minuten ververst.

### Now Playing rechtsboven

De Now Playing is een kaart rechtsboven in beeld met hoes, titel en artiest van wat er nu speelt. Die informatie komt uit AerOn, je playlist, de muziekherkenning of wat je handmatig instelt.

- **Bij een nieuw nummer** komt de kaart direct in beeld voor 10 seconden. Daarna komt hij elke 60 seconden terug, tot de plaat is afgelopen. Beide tijden zijn instelbaar in **Beheer → TV Vormgeving**.
- **Is het einde van de plaat bekend** (playlist, AerOn of herkenning), dan start de kaart niet meer als er minder tijd over is dan hij in beeld zou staan.
- **Te lange titel?** In de playlist kun je titel en artiest bewerken met ✎. De app waarschuwt met "⚠ te lang voor tv" als iets waarschijnlijk niet in de kaart past.
- **"Nu tonen"** zet hem direct in beeld. "Automatisch tonen" kun je uitzetten.
- **CasparCG:** `PLAY 1-21 [HTML] "https://<app>/tv/nowplaying"`. De templatefunctie `stop()` verbergt hem en onderdrukt verdere vertoningen; `play()` en `next()` zetten hem weer in beeld.
- **Compatibel met oudere browsers:** de pagina is geschreven zonder nieuwe JavaScript-syntax, omdat CasparCG een oudere Chromium gebruikt.

## Studio Vormgeving: studioschermen (CasparCG Channel 2)

`/tv/studio` is een vol beeld van 1920×1080 voor de tv's achter de DJ-plek. Het beeld wordt op beide schermen gespiegeld. Afspelen in CasparCG: `PLAY 2-10 [HTML] "https://<app>/tv/studio"`. Bediening in **Beheer → Studio Vormgeving**.

Bovenaan staat een vaste kop met RTV Purmerend, de programmanaam, de **ON AIR**-lamp (automatisch, aan of uit) en de klok. Daaronder draait een **diashow**. Volgorde, aan/uit en het aantal seconden per dia stel je in de beheerpagina in:

1. **Programma:** Thomas In De Middag, elke zaterdag van 12:00 tot 14:00 op RTV Purmerend, met een aftelling ("Live over 5 dagen") of "We zijn nu live".
2. **Nu op de radio:** grote hoes, titel, artiest en voortgang. Bij een nieuw nummer springt de diashow hier direct naartoe (in te stellen).
3. **Vraag je plaat aan:** met een **QR-code** naar de app. Die wordt gemaakt met *qrcode-generator* via cdnjs. Standaard is het adres van de app; je kunt een ander adres instellen.
4. **Programmering RTV Purmerend:** **één dia per dag** (vandaag, morgen, enz.) met tijd, programma, omschrijving, je eigen programma uitgelicht en "NU" bij wat er op dat moment loopt. Kies tussen *alle dagen achter elkaar* of *één dag per ronde*, hoeveel dagen vooruit, en of lege dagen worden overgeslagen.
5. **Straks in de playlist:** de volgende 3 nummers.
6. **Eigen dia's:** een titel en tekst, bijvoorbeeld "Vandaag te gast: …".

Een dia zonder inhoud (bijvoorbeeld geen nummer bekend) wordt vanzelf overgeslagen. **Groeten** (📺 Op scherm) verschijnen over de diashow heen en verdwijnen na het ingestelde aantal seconden. Met `?slide=<id>` toon je één dia vast (dat doet het 👁-voorbeeld), en met `?debug=1` krijg je een diagnose in beeld. CasparCG `next()` gaat naar de volgende dia.

## Accounts en toegang

Je logt in met een **gebruikersnaam** en wachtwoord. Het hoofdaccount heet standaard `admin` (aan te passen onder **Instellingen Website → Accounts**) en gebruikt `ADMIN_PASSWORD` uit Railway; het heeft altijd overal toegang en is het enige account dat accounts mag beheren.

Onder **Accounts** maak je extra inlogs aan (gebruikersnaam + wachtwoord van minimaal 8 tekens). Per account vink je aan welke onderdelen het mag gebruiken. Een nieuw account mag standaard alles behalve **AerOn Connectie**, **Instellingen Website** en **Programmering**. Onderdelen zonder toegang blijven in het menu staan, maar donker met een slotje; openen geeft een "Geen toegang"-scherm, en de server weigert de bijbehorende acties ook. Wachtwoorden worden alleen versleuteld (scrypt-hash) bewaard in `accounts.json` op het volume. Een nieuw wachtwoord of het verwijderen van een account logt die gebruiker overal uit.

## Groetjes op TV en spamfilter

- **Groetjes op TV:** klik in Input Luisteraars bij een verzoekje of tip op "📡 Op TV", of typ zelf een groet in TV Vormgeving. De groet verschijnt in `/tv/overlay` en `/tv/ticker`.
- **Afhandelen** (Input Luisteraars): vraagt om naam en programma; die staan met tijd en account in de map Afgehandeld.
- **Spamfilter** (eigen pagina, eigen toegang per account): maximum aantal verzoekjes en tips per persoon per uur, en geblokkeerde woorden. `woord*` blokkeert ook langere woorden die ermee beginnen.

## Thema's

- **Beheer → Vormgeving → Thema's:** standaard, Sinterklaas, kerst, oud en nieuw, winter, lente, Pasen, Koningsdag, EK/WK voetbal, zomer en herfst. In elk decor staan de Melkwegbrug, het koeienbeeld op de Koemarkt en het oude stadhuis (`city()` in `themes.js`). "Zet aan" verandert de luisterapp, de TV-overlay en de studioschermen tegelijk.
- **Automatisch wisselen** kiest het thema op datum (zie `LOOK_DATES`, `movingLook()` en `VOETBAL_DATES` in `server.js`).
- **Uitzenddagen op locatie** (nu: De Wherevogels, 13 maart 2027): het thema gaat die hele dag vanzelf aan en gaat voor op de programma's. De datum staat in `EVENT_LOOKS` in server.js.
- **Programma's met een eigen look** (nu: Purmission, Purmerend Sport, Koffie Lokaal en De ZaterdagOchtend): gaat vanzelf aan zolang het programma volgens de programmering bezig is, als dat bij Thema's is aangezet. Toevoegen doe je in `PROGRAM_LOOKS` (`server.js`) en `THEMES` (`themes.js`, met `show`).
- **Voorbeeld via de link:** `?look=kerst` achter `/`, `/tv/overlay?preview=look&look=kerst` of `/tv/studio`.
- Kleuren en decor staan in `public/themes.js`. Het schermvullende nieuws en "Laatste nieuws" houden hun eigen kleuren.

**Streekomroep WLD:** dit thema gebruikt de kleuren, het lettertype en het logo van wld.nl. Zolang het gekozen is, heet de omroep overal "Streekomroep WLD": in de luisterapp, op TV (ook bij het nieuws) en op de studioschermen, ook tijdens een programma met een eigen look. Onder Studio Vormgeving → **Tekst midden in beeld** kies je wat er groot op het studioscherm staat: de omroep, je programma of een eigen tekst. Bij een eigen tekst kun je laten aftellen naar je volgende uitzending of naar een eigen tijd (elke dag of op één datum).

## Laatste nieuws, Straks, verjaardagen en verslag

- **Laatste nieuws** (TV Vormgeving): rode balk over de tickertape, met een tijd of tot je hem weghaalt.
- **Straks in de uitzending** (TV Vormgeving): zet onderwerpen met een tijd klaar en toon er één of een overzicht (max. 4).
- **Verjaardagen** (Input Luisteraars): elke jarige staat bij de eerste uitzending op of na de verjaardag. Maximaal 3 per persoon per uur; 14 dagen na de verjaardag vanzelf verwijderd.
- **Uitzendverslag** (Radio): gedraaide platen, verzoekjes, tips en jarigen, te printen of als CSV te downloaden. Platen uit het eigen programma blijven bewaard, andere 14 dagen.
- **WhatsApp-nummer en link naar Uitzending gemist:** Beheer → Instellingen Website.

## Net gedraaid, weer, naambalk en draaiboek

- **Net gedraaid:** de luisterapp toont de laatste platen (maximaal 10, van de afgelopen 12 uur) uit de bijgehouden draailijst.
- **Weer in Purmerend:** een dia op het studioscherm (Studio Vormgeving → Dia's) en een bericht in de tickertape (TV Vormgeving → Tickertape). De meting komt van het weerstation van [MeteoPurmerend](https://meteopurmerend.nl/weer/), de verwachting van Open-Meteo. Elke 10 minuten ververst. Zonder verse gegevens (90 minuten) blijven dia en bericht weg.
- **Programma-presets:** per programma de onderwerpen voor Straks, de gasten, de tickertape en de social-naam bewaren en met één klik klaarzetten (TV Vormgeving). Er komt niets vanzelf in beeld; de opzet van daarvoor is één stap terug te zetten.
- **Live:** alles voor tijdens de uitzending op één pagina met grote knoppen, met "Pop-ups weg" en "Alles uit beeld". Volledig scherm is handig op een tablet. Werkt voor accounts met TV Vormgeving.
- **Presets vanzelf klaarzetten:** per preset aan te zetten, 0 tot 30 minuten voor het programma begint volgens de programmering. De naam van de preset moet gelijk zijn aan die van het programma. Een programma dat nog bezig is met zijn eigen preset wordt niet onderbroken.
- **Pauzescherm:** schermvullend op TV met aftelklok, achter de tickertape. Verdwijnt vanzelf op nul.
- **Quote in beeld:** uitspraak van een gast; staat op de plek van de naambalk en de crowdfunding, dus die gaan dan weg.
- **Draaiboek klaarzetten:** onderwerpen naar Straks en gasten naar de naambalk (recht TV Vormgeving nodig). Terug te draaien bij Programma-presets.
- **Berichten plannen:** een bericht in de tickertape kan een begin- en einddatum hebben.
- **Agenda in de luisterapp:** luisteraars kunnen evenementen doorgeven. Die komen eerst bij de redactie; inzendingen met naam verdwijnen na de datum.
- **Agenda Purmerend:** evenementen als dia op het studioscherm en in de tickertape. Na de laatste dag worden ze vanzelf verwijderd.
- **Foto's:** albums voor de dia Foto's op het studioscherm. Opgeslagen in `data/photos`, niet in de back-up.
- **Programma's:** per programma een pagina in de luisterapp (presentatoren, tekst, foto, tijden, Uitzending gemist), te openen met `/#programma=naam`.
- **Seintje als een programma begint:** web push zonder extra pakketten. Sleutels in `data/push-keys.json` (niet verwijderen of delen: dan moeten alle luisteraars zich opnieuw aanmelden), aanmeldingen in `data/push-subs.json`. Beide zitten niet in de back-up. Werkt in Chrome, Edge en Firefox, en op iPhone als de app op het beginscherm staat. De Android-app (versie 1.1 en hoger) zet zelf een wekker op de telefoon en telt niet mee bij het aantal aanmeldingen.
- **Naambalk voor gasten:** naam en functie linksonder in de overlay (`/tv/overlay` en `/tv/ticker`), te bedienen in TV Vormgeving.
- **Draaiboek:** per uitzending onderwerpen, gasten, tijden en notities. Wie ook toegang heeft tot TV Vormgeving, zet van daaruit "Straks" en de naambalk in beeld. Het is een eigen onderdeel in de accountrechten.

## Tussenstand crowdfunding

In TV Vormgeving → **Tussenstand crowdfunding** vul je naam, doelbedrag, opgehaald bedrag en donatielink in. **Op TV tonen** zet een balk met QR-code boven de tickertape. Op het studioscherm is het een dia, standaard alleen op een uitzenddag. Een nieuw bedrag staat meteen in beeld.

## Wachtwoord op de luisterapp

Onder **Instellingen Website → Wachtwoord op de app** kun je de luisterapp afschermen met één gedeeld wachtwoord (minimaal 4 tekens). Luisteraars zien dan eerst een inlogscherm (`lock.html`) en blijven daarna 90 dagen ingelogd op dat apparaat. Alleen de app zelf (`/`) en de bijbehorende API's (`/api/info`, `/api/search`, `/api/requests`, `/api/tips`) zitten achter het slot; de TV-graphics, AerOn en het beheer werken gewoon. Wie in het beheer is ingelogd, komt er altijd in. Het wachtwoord wordt als scrypt-hash bewaard in `site-lock.json` op het volume; een nieuw wachtwoord logt alle luisteraars uit.

## Programmering (eigen weekschema)

Onder **Beheer → Programmering** beheer je zelf het vaste weekschema (ma t/m zo): begintijd, eindtijd (optioneel), naam en een korte omschrijving per programma. Zonder eindtijd loopt een programma tot het volgende begint (uiterlijk middernacht). Wat er nu op RTV Purmerend is, staat groot bovenaan de luisteraarspagina, met wat er straks komt; zonder programma staat er "Non-stop muziek". Bij de eerste start wordt het schema eenmalig gevuld met wat er op rtvpurmerend.nl staat; daarna pas je het zelf aan. Je kunt ook:

- de programmering van de website opnieuw **overnemen** (vervangt je eigen schema);
- **kopiëren naar ma–vr** voor programma's die elke werkdag hetzelfde zijn;
- als bron de **website** kiezen (die wordt elke 3 uur opgehaald) in plaats van je eigen schema.

Rechts zie je meteen hoe de gekozen dag op het studioscherm staat.

## Opslag

Aanvragen, tips, instellingen (inclusief de AerOn-sleutel) en het laatste AerOn-nummer worden opgeslagen in de map `data/`, als JSON-bestanden. Deel de map niet.

**Back-ups:** elke nacht na 3:00 komt er een ingepakte kopie in `data/backups/` (de laatste 14 nachten blijven staan). Het hoofdaccount kan ze in Beheer → Instellingen Website downloaden en terugzetten. Bij terugzetten wordt de huidige stand eerst bewaard. Eigen nieuwsfoto's en de inlogsessies zitten er niet in. De kopieën staan op hetzelfde volume als de app, dus bewaar er ook af en toe een op je eigen computer.

## Online zetten

De app is één Node.js-server. Hij draait op elke host die Node.js ondersteunt en **een blijvende schijf** heeft voor de map `data/`, bijvoorbeeld een kleine VPS, Railway (met een volume) of Fly.io (met een volume). Stel op die host `ADMIN_PASSWORD` in en zorg voor HTTPS.
