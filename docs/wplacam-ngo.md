# Wpłacam na stronie statycznej

11 grudnia 2026.

Pytanie: jak osadzić wpłacam.ngo na statycznej stronie i ile pikseli zajmuje oficjalny widget. Właściciel 11 grudnia 2026 odrzucił to rozwiązanie. Nie wdrażać. „Kopiuj” zostaje.

Obecny blok, zmierzony w przeglądarce: 384×159 px, w `header.title-container` na stronie głównej. CSS: `flex: 1 1 16rem`, `max-width: 24rem` (384 px), `padding: 1rem 1.15rem 1.1rem`, `border-radius: 1rem`. W środku: nazwa organizacji, KRS, numer konta mBank i przycisk Kopiuj. Stowarzyszenie Ultrakrew, KRS 0000700359, mBank 61 1140 2004 0000 3102 7724 0348.

## Co zostało otwarte

Nazwa `wplacam.ngo` 11 grudnia 2026 nie rozwiązuje się w DNS (`Could not resolve host: wplacam.ngo`). Oficjalny adres w regulaminie i na stronie produktu to `wplacam.ngo.pl`. Regulamin nazywa serwisem stronę pod `https://platnosci.ngo.pl/`. Ten adres odpowiada HTTP 302 na `https://nowe.platnosci.ngo.pl/`.

Strony przeczytane w całości:

- https://wplacam.ngo.pl/
- https://wplacam.ngo.pl/faq
- https://wplacam.ngo.pl/regulamin
- https://nowe.platnosci.ngo.pl/ (skorupa HTML, potem paczka aplikacji)
- https://nowe.platnosci.ngo.pl/campaign.js
- https://nowe.platnosci.ngo.pl/assets/index-52694814.js
- https://nowe.platnosci.ngo.pl/assets/Summary-de797e7a.js
- https://nowe.platnosci.ngo.pl/assets/Banner-2cfb8d6a.js
- https://nowe.platnosci.ngo.pl/assets/sendHeightToParent-15ed9fce.js
- https://nowe.platnosci.ngo.pl/assets/CampaignPreview-559fbdd6.js
- https://nowe.platnosci.ngo.pl/assets/CampaignBanner-525612f8.css
- https://nowe.platnosci.ngo.pl/assets/CampaignPreview-7249fc98.css

`https://platnosci.ngo.pl/` i `https://nowe.platnosci.ngo.pl/` są rysowane przez JavaScript. WebFetch dostał pustą stronę i napisał, że strona wymaga JavaScriptu. Curl bez JavaScriptu dostał skorupę z 11 grudnia 2026 (nagłówek `last-modified: Mon, 26 Oct 2026`, 673 bajty). Tytuł w skorupie to `Vite App`. Ciało to `<div id="app"></div>` i skrypt `/assets/index-52694814.js`. Reszta interfejsu jest w tej paczce i w ładowanych z niej plikach.

Strony `https://wplacam.ngo.pl/`, `/faq` i `/regulamin` oddały czytelny HTML bez potrzeby JavaScriptu.

Artykuł https://publicystyka.ngo.pl/zbieraj-darowizny-na-swojej-stronie-www-z-wplacam przy pobraniu zwrócił HTTP 503. Nie jest źródłem poniższych zdań.

## 1. Co to jest i kto to prowadzi

Wpłacam oferuje organizacjom pozarządowym narzędzia do zbierania darowizn online i umieszczenia zbiórki na własnej stronie. (https://wplacam.ngo.pl/faq, pytanie ogólne 1; https://wplacam.ngo.pl/, akapit „Zbieranie darowizn na stronie internetowej organizacji”)

Usługodawcą w regulaminie jest Stowarzyszenie Klon/Jawor, KRS 0000031549, ul. Szpitalna 5/5, Warszawa. Serwis jest wspólnym przedsięwzięciem Stowarzyszenia Klon/Jawor, Witkac sp. z o.o. oraz Witaj Świecie! Sp. z o.o.; operatorami technicznymi są Witkac i Witaj Świecie. Płatności obsługuje PayU S.A., ul. Grunwaldzka 182, 60-166 Poznań. (https://wplacam.ngo.pl/regulamin, §2 ust. 2–3, §3 ust. 5 i 13) FAQ nazywa to samo przedsięwzięcie „Witaj Świecie! i Witkac.pl oraz ngo.pl (Stowarzyszenia Klon/Jawor)” i dopisuje, że przy powstaniu merytorycznie wspierało Sentio. (https://wplacam.ngo.pl/faq, pytanie ogólne 3)

## 2. Sposób osadzenia

Aktualny panel nie publikuje gołego iframe do wklejenia. Na stronie podsumowania kampanii generuje kontener i skrypt. Składnia w opublikowanym pliku `Summary-de797e7a.js` jest taka (po zamianie znaczników zapisanych jako encje):

```html
<div class="wplacam-container" data-url="ORIGIN/pl/public/campaign/EXTERNAL_ID"> </div><script src="ORIGIN/campaign.js"></script>
```

`ORIGIN` w tym kodzie to `location.origin` panelu. Panel działa na `https://nowe.platnosci.ngo.pl`, więc opublikowany adres skryptu to `https://nowe.platnosci.ngo.pl/campaign.js`, a `data-url` to `https://nowe.platnosci.ngo.pl/pl/public/campaign/` plus `externalId` kampanii. (https://nowe.platnosci.ngo.pl/assets/Summary-de797e7a.js) Etykieta tego pola w aplikacji to „Kod do udostępnienia kampanii”. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js)

Osobna strona banera w panelu generuje ten sam układ, z dopisanym `/banner`:

```html
<div class="wplacam-container" data-url="ORIGIN/pl/public/campaign/EXTERNAL_ID/banner"> </div><script src="ORIGIN/campaign.js"></script>
```

Etykieta tego pola to „Kod do udostępnienia banneru”. (https://nowe.platnosci.ngo.pl/assets/Banner-2cfb8d6a.js; etykieta w https://nowe.platnosci.ngo.pl/assets/index-52694814.js)

`campaign.js` szuka elementów `.wplacam-container`. Dla każdego czyta atrybut `data-url`. Gdy atrybutu nie ma, wypisuje w konsoli `[WRN] Bad container declaration, "data-url" is missing.` i pomija ten kontener. Gdy kontener jest, tworzy `iframe`, ustawia `iframe.src` na `data-url`, `style.width` na `100%`, `style.border` na `none` i `style.overflow` na `hidden`. Wysokość dopisuje dopiero po komunikacie z iframe. (https://nowe.platnosci.ngo.pl/campaign.js)

Parametry, które są w tym snippecie:

| Fragment | Rola | Wymagany |
| --- | --- | --- |
| klasa `wplacam-container` | selektor, którego szuka `campaign.js` | tak, inaczej skrypt nic nie wstawia |
| `data-url` | adres dokumentu w iframe | tak |
| `ORIGIN` | host panelu, dziś `https://nowe.platnosci.ngo.pl` | tak, jest wklejony w kod |
| `pl` | język w ścieżce, na sztywno w generatorze | tak, w wygenerowanym adresie |
| `externalId` | identyfikator kampanii w ścieżce | tak, żeby adres wskazywał zbiórkę |
| `/banner` | wariant banera zamiast formularza | tylko w kodzie ze strony banera |
| `script src` … `/campaign.js` | skrypt, który tworzy iframe | tak |

Identyfikator organizacji, kwota, identyfikator kampanii jako parametr zapytania i kolor nie występują w tym snippecie. Kwoty, kolor, krój i układ (`prices`, `color`, `fontStyle`, `layoutType`) są polami rekordu kampanii zwracanego przez `GET https://api.nowe.platnosci.ngo.pl/Public/campaign/{externalId}`. (odpowiedź tego API dla publicznych zbiórek otwartych 11 grudnia 2026; pola kolorów i kwot są też w kreatorze, https://nowe.platnosci.ngo.pl/assets/index-52694814.js) Darczyńca wybiera kwotę na widgecie. Snippet nie przyjmuje kwoty.

FAQ nadal pisze o „fragmencie kodu (narzędzie na stronę główną, narzędzie na podstronę oraz baner w trzech formatach)” i nie pokazuje kodu ani wymiarów. (https://wplacam.ngo.pl/faq, pytanie ogólne 10) Mapowanie tych trzech nazw na dwa snippety z panelu (formularz i baner) nie jest opisane w otwartych plikach. Jest nieznane.

W paczce jest też etykieta „Kod do udostępnienia sklepu”. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js) Snippet sklepu nie leży w plikach formularza ani banera. Jego parametry i wymiary są nieznane.

## 3. Wymiary

Żadna otwarta strona produktu, FAQ ani regulamin nie podaje szerokości ani wysokości widgetu w pikselach.

Opublikowany `campaign.js` nie ustawia atrybutów `width` ani `height`. Szerokość iframe to `100%` kontenera. Wysokość bierze z `event.data.height` i wpisuje ją jako piksele (`height` i `style.height`). (https://nowe.platnosci.ngo.pl/campaign.js) Dokument w iframe co 30 ms wysyła `postMessage({height: document.body.clientHeight}, "*")`, gdy sam jest osadzony. (https://nowe.platnosci.ngo.pl/assets/sendHeightToParent-15ed9fce.js) Stałej wysokości w tym kodzie nie ma. Wysokość zależy od treści i od `layoutType` kampanii.

Podgląd formularza dodaje klasę `preview--mobile`, gdy `clientWidth` elementu jest mniejszy niż 520, w przeciwnym razie `preview--desktop`. (https://nowe.platnosci.ngo.pl/assets/CampaignPreview-559fbdd6.js) Przy 384 px i przy 390 px obie szerokości są poniżej 520, więc obie dostają `preview--mobile`.

Pomiary poniżej są zmierzone, nie podane przez dostawcę. 11 grudnia 2026 publiczny dokument kampanii był otwarty w przeglądarce, a szerokość widoku ustawiona na 384 px i na 390 px. Liczba to `document.body.clientHeight` po załadowaniu pierwszego ekranu. Tę liczbę skrypt wysyła rodzicowi jako wysokość iframe. To nie jest wysokość po wybraniu kwoty. Krok z danymi darczyńcy nie był mierzony.

| Publiczna zbiórka | `layoutType` z API | 384 px | 390 px |
| --- | --- | --- | --- |
| https://nowe.platnosci.ngo.pl/pl/public/campaign/rbE64G | `standard`, bez opisu | 477 px | 477 px |
| https://nowe.platnosci.ngo.pl/pl/public/campaign/GNE0Q5 | `exposed`, z opisem i datą końca | 919 px | 921 px |
| https://nowe.platnosci.ngo.pl/pl/public/campaign/reN6KW | `magnified`, z opisem | 1093 px | 1093 px |

Przy 384 px element `.preview` miał 384 px szerokości. Panel w środku miał 376 px (`rbE64G` i `GNE0Q5`). Wysokość, którą rodzic dostaje, jest wysokością `body`, nie panelu.

CSS banera, z pliku dostawcy, podaje progi, nie jeden gotowy prostokąt: poniżej 960 px szerokości baner staje się pionowy, poniżej 620 px dostaje klasę mobilną, w układzie pionowym obraz ma `min-height: 200px`, padding treści to 60 px, a w klasie mobilnej 24 px. (https://nowe.platnosci.ngo.pl/assets/CampaignBanner-d5aadbe6.js; https://nowe.platnosci.ngo.pl/assets/CampaignBanner-525612f8.css)

Publiczny adres banera `https://nowe.platnosci.ngo.pl/pl/public/campaign/reN6KW/banner` 11 grudnia 2026 został pusty: tytuł został `Vite App`, `#app` był pusty, `document.body.clientHeight` było 0. W paczce strażnik tej trasy woła `campaignService.get`, a `campaignService` w oknie tej strony jest `undefined` i w pliku `index-52694814.js` występuje tylko w tym jednym miejscu. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js) Wysokość działającego banera HTML jest więc nieznana. Zmierzona nie została.

Osobny plik „Baner na Facebooka” to obraz z `GET https://api.nowe.platnosci.ngo.pl/Public/Campaign/{externalId}/Banner`, pokazywany w panelu jako `<img>`, nie jako snippet z `campaign.js`. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js, funkcja `bannerUrl`; https://nowe.platnosci.ngo.pl/assets/FacebookBanner-62998161.js) Dla kampanii `reN6KW` odpowiedź miała nagłówek `content-type: image/jpeg`, a bajty pliku to PNG 1360×1010 (IHDR). To pomiar jednego pliku, nie opublikowany wymiar wszystkich banerów. Czy inne kampanie dostają inny rozmiar, jest nieznane.

FAQ nie wymienia pikseli trzech formatów banera. (https://wplacam.ngo.pl/faq, pytanie ogólne 10) Ich wymiary są nieznane.

## 4. Porównanie z pudełkiem 384×159

Iframe formularza ma szerokość `100%` kolumny. W kolumnie 384 px mieści się na szerokość. Na wysokość nie mieści się w 159 px.

Wysokość, której potrzebuje pierwszy ekran w kolumnie 384 px, jest wysokością treści, nie jedną liczbą z dokumentacji. Zmierzone pierwsze ekrany przy 384 px: 477 px (układ `standard` bez opisu), 919 px (układ `exposed` z opisem), 1093 px (układ `magnified` z opisem). Przy szerokości telefonu 390 px te same trzy strony miały 477 px, 921 px i 1093 px. Wszystkie trzy są w klasie `preview--mobile`.

Najniższy zmierzony pierwszy ekran, 477 px, jest wyższy niż 159 px. Pudełko 384×159 nie zakrywa żadnego z tych trzech formularzy. Baner HTML nie dał się zmierzyć, więc nie wiadomo, czy jego wysokość zmieściłaby się w 159 px. Obraz Facebooka 1360×1010 tej jednej kampanii jest szerszy niż 384 px i wyższy niż 159 px.

Padding `1.15rem` z lewej i prawej jest w środku dzisiejszego pudełka 384 px. Pomiar był przy szerokości dokumentu 384 px i 390 px. Wysokość przy węższej szerokości treści, gdyby padding został, nie była mierzona.

Po wybraniu kwoty formularz przechodzi do danych darczyńcy. Polskie etykiety w paczce to „Imię”, „Nazwisko” i „Adres e-mail”. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js) Wysokość tego kroku jest nieznana.

## 5. Co Ultrakrew musi uzyskać, zanim embed zadziała

Identyfikator widgetu Ultrakrew nie jest opublikowany. Tej notatki nie wolno uzupełniać wymyślonym `externalId`. Identyfikator powstaje przy kampanii w panelu i trafia do `data-url`.

Pełna funkcjonalność w regulaminie wymaga łącznie:

1. Rejestracji osoby: imię, nazwisko, adres e-mail, potem kliknięcie linku aktywacyjnego. (https://wplacam.ngo.pl/regulamin, §8 ust. 2; to samo na https://wplacam.ngo.pl/, krok „Zakładasz konto organizacji we Wpłacam”)
2. Akceptacji regulaminu. Umowa o świadczenie usług powstaje z chwilą tej akceptacji. Osobna umowa papierowa z Wpłacam nie jest wymagana. (https://wplacam.ngo.pl/regulamin, §6 ust. 1; https://wplacam.ngo.pl/faq, „Czy organizacja podpisuje umowę z Wpłacam?”)
3. Profilu organizacji: nazwa, NIP, REGON, adres, numer KRS albo nazwa innego rejestru i numer ewidencyjny, imiona i nazwiska wszystkich osób uprawnionych do reprezentacji według KRS, numer IBAN. (https://wplacam.ngo.pl/regulamin, §8 ust. 3)
4. Umowy z PayU, zawartej online w serwisie PayU. (https://wplacam.ngo.pl/regulamin, §8 ust. 3; https://wplacam.ngo.pl/faq, „Kto zawiera umowę z PayU?”)
5. Umowy podpowierzenia przetwarzania danych osobowych, akceptowanej w systemie. (https://wplacam.ngo.pl/regulamin, §8 ust. 3)
6. Przelewu autoryzacyjnego 5,00 zł z konta organizacji, według wskazówek PayU. (https://wplacam.ngo.pl/regulamin, §8 ust. 3; https://wplacam.ngo.pl/, krok „Akceptujesz umowę i weryfikujesz dane”)
7. Pozytywnej weryfikacji PayU. Regulamin pisze o 3 dniach roboczych. Strona główna pisze, że PayU umożliwi płatności w ciągu 2–4 dni roboczych od aktywacji. (https://wplacam.ngo.pl/regulamin, §8 ust. 4; https://wplacam.ngo.pl/)
8. Utworzonej kampanii. Kod do wklejenia jest kodem tej kampanii. (https://wplacam.ngo.pl/, „Każda zbiórka stworzona we Wpłacam ma kod”)

Lista dozwolonych domen nie występuje w `campaign.js` ani w wygenerowanym snippecie. Skrypt wysokości wysyła komunikat z celem `"*"`. (https://nowe.platnosci.ngo.pl/campaign.js; https://nowe.platnosci.ngo.pl/assets/sendHeightToParent-15ed9fce.js) W kreatorze jest pole „Adres strony WWW, na której zamieścisz narzędzie.” Przycisk banera prowadzi pod ten adres, a tekst kodu QR mówi, że QR prowadzi pod ten sam adres. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js) Czy puste pole blokuje iframe, jest nieznane. FAQ pisze, że PayU może prosić o dokumenty, gdy organizacja zmienia dane konta, i podaje jako przykład adres URL. (https://wplacam.ngo.pl/faq, „Jakie dokumenty i dlaczego może żądać PayU”) To jest weryfikacja PayU, nie opis allowlisty iframe.

Z kampanii wygasłej lub nieaktywnej publiczna strona pokazuje nagłówek „Kampania wygasła lub jest nieaktywna” zamiast kwot. Tak było na https://nowe.platnosci.ngo.pl/pl/public/campaign/GwB3m5 11 grudnia 2026. Tekst tego stanu jest w paczce. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js)

## 6. Co musi przepuścić statyczna strona Astro

Strona Ultrakrew jest statycznym HTML na Cloudflare Pages. Dostawca nie opisuje wtyczki serwerowej. Osadzenie to skrypt i iframe w HTML strony.

Host skryptu: `https://nowe.platnosci.ngo.pl/campaign.js`.

Host iframe: `https://nowe.platnosci.ngo.pl`, ścieżka `/pl/public/campaign/{externalId}` albo ta sama ścieżka z `/banner`.

Dokument w iframe, na zmierzonym pierwszym ekranie kampanii `reN6KW`, pobrał zasoby tylko z:

- `nowe.platnosci.ngo.pl`
- `api.nowe.platnosci.ngo.pl` (`GET /Public/campaign/reN6KW`)
- `fonts.googleapis.com`
- `fonts.gstatic.com`

Paczka aplikacji zawiera też adres `https://secure.payu.com/javascript/sdk` i `https://teryt.api.witkac.pl`. (https://nowe.platnosci.ngo.pl/assets/index-52694814.js) Tych hostów nie było na liście żądań pierwszego ekranu `reN6KW`. Kiedy dokładnie się ładują, jest nieznane poza tym, że SDK PayU jest w kodzie ścieżki płatności.

Nagłówki odpowiedzi `https://nowe.platnosci.ngo.pl/pl/public/campaign/reN6KW`, `https://nowe.platnosci.ngo.pl/campaign.js` i `https://api.nowe.platnosci.ngo.pl/Public/campaign/reN6KW` nie zawierają `Content-Security-Policy` ani `Set-Cookie`. Dostawca nie publikuje polityki CSP dla strony, która wkleja widget. W plikach konfiguracyjnych tego repozytorium nie ma nagłówka `Content-Security-Policy`.

Regulamin wymaga do korzystania z serwisu przeglądarki z włączonym JavaScriptem i obsługą cookies. Cookies definiuje jako pliki do personalizacji usług i do statystyk ruchu. (https://wplacam.ngo.pl/regulamin, §3 ust. 10, §5 ust. 1–3) Czy publiczny dokument kampanii ustawia cookies w czystej przeglądarce, jest nieznane: odpowiedzi HTML i API, które pobrano, nie wysłały `Set-Cookie`, a w otwartej paczce nie ma słowa „cookie”. Cookies Hotjar, Facebooka i Google widoczne w tej przeglądarce były już zapisane dla hosta i nie pochodziły z listy żądań pierwszego ekranu kampanii. Nie przypisuję ich widgetowi.

Gdy strona na Cloudflare Pages dostanie własny CSP, dyrektywy muszą objąć skrypt i ramkę z `https://nowe.platnosci.ngo.pl`. Reszta hostów (`api.nowe.platnosci.ngo.pl`, fonty Google, PayU, Teryt) jest wołana wewnątrz iframe, czyli podlega CSP dokumentu dostawcy. Ten dokument CSP nie publikuje.

## 7. Czego widget nie zastępuje

Publiczny JSON kampanii (`externalId`, hasła, opis, kwoty, kolor, `layoutType`, nazwa organizacji) nie zawiera numeru KRS ani numeru konta. (GET `https://api.nowe.platnosci.ngo.pl/Public/campaign/{externalId}` dla `rbE64G`, `GNE0Q5` i `reN6KW`)

Na pierwszym ekranie tych trzech stron nie ma linii KRS ani numeru rachunku. Jest hasło kampanii, ewentualnie opis, kwoty, pole własnej kwoty, przycisk wpłaty i stopka „Kampania realizowana za pomocą systemu” ze linkiem „Wpłacam”. (tekst z tych trzech adresów; stopka w https://nowe.platnosci.ngo.pl/assets/index-52694814.js) Szablon podglądu nie zawiera słów KRS, IBAN ani „konto”. (https://nowe.platnosci.ngo.pl/assets/CampaignPreview-559fbdd6.js)

Widget nie pokazuje KRS 0000700359 ani numeru mBank 61 1140 2004 0000 3102 7724 0348. Te dwie linie obecnego pudełka zostają poza widgetem, jeśli mają być nadal widoczne. Nazwa organizacji jest w JSON i w tekście podziękowania po wpłacie („organization” w stopce podziękowania). Na zmierzonym pierwszym ekranie jej nie było.
