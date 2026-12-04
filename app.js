"use strict";

const glyphs = {
  search: '<circle cx="10.6" cy="10.6" r="6.8"/><path d="m16 16 5 5"/>',
  book: '<path d="M3 4.5c3-.9 6-.6 9 1.2 3-1.8 6-2.1 9-1.2v14c-3-.9-6-.6-9 1.2-3-1.8-6-2.1-9-1.2zM12 5.7v14"/>',
  sliders: '<path d="M3 6h7m4 0h7M3 17h3m4 0h11"/><circle cx="12" cy="6" r="2"/><circle cx="8" cy="17" r="2"/>',
  layers: '<path d="m2 8 10-5 10 5-10 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  file: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  bookmark: '<path d="M6 3.5h12v17l-6-4-6 4z"/>',
  gamepad: '<path d="M7.5 6.5h9c2.4 0 3.7 2 4.3 4.3l1 5c.6 3.3-2.4 4.7-4.1 2.5L15 15H9l-2.7 3.3c-1.7 2.2-4.7.8-4.1-2.5l1-5c.6-2.3 1.9-4.3 4.3-4.3zM7 9v4m-2-2h4M16 10h.2M18 12h.2"/>',
  code: '<path d="m7.5 7-5 5 5 5M16.5 7l5 5-5 5M14 4l-4 16"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx=".5"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/>',
  terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 8 4 4-4 4m7 0h4"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m4 18 5-5 3 3 4-6 5 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pencil: '<path d="m15 4 5 5M3 21l4.8-1 13-13a2 2 0 0 0-5-5l-13 13z"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>'
};

function drawIcon(element, name) {
  element.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + glyphs[name] + '</svg>';
}

document.querySelectorAll("[data-icon]").forEach(element => drawIcon(element, element.dataset.icon));

const nav = document.getElementById("main-nav");
const menuButton = document.querySelector(".menu-trigger");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Sulje valikko" : "Avaa valikko");
  drawIcon(menuButton.querySelector(".icon"), open ? "x" : "menu");
}

menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("pointerdown", event => {
  if (nav.classList.contains("open") && !event.target.closest(".site-header")) setMenu(false);
});
matchMedia("(min-width: 681px)").addEventListener("change", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

const cards = [...document.querySelectorAll("[data-card]")];
if (cards.length) {
  const storageKey = "devpolku.saved.v1";
  let saved = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(stored)) saved = new Set(stored);
  } catch { /* Bookmarks still work for this visit when storage is unavailable. */ }

  let onlySaved = false;
  function refreshCards() {
    let count = 0;
    for (const card of cards) {
      const isSaved = saved.has(card.dataset.card);
      const button = card.querySelector("[data-save]");
      const name = card.querySelector("h3").textContent;
      const label = isSaved ? "Poista tallennuksista: " + name : "Tallenna polku: " + name;
      button.setAttribute("aria-pressed", String(isSaved));
      button.setAttribute("aria-label", label);
      button.title = label;
      card.hidden = onlySaved && !isSaved;
      if (!card.hidden) count++;
    }
    document.getElementById("empty-saved").hidden = count !== 0;
    document.getElementById("filter-status").textContent = count + (count === 1 ? " polku näkyvissä." : " polkua näkyvissä.");
    document.querySelectorAll("[data-filter]").forEach(button => {
      button.setAttribute("aria-pressed", String((button.dataset.filter === "saved") === onlySaved));
    });
  }

  document.querySelectorAll("[data-save]").forEach(button => {
    button.addEventListener("click", () => {
      const id = button.dataset.save;
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try { localStorage.setItem(storageKey, JSON.stringify([...saved])); } catch {}
      refreshCards();
      if (onlySaved && !saved.has(id)) document.querySelector('[data-filter="saved"]').focus();
    });
  });
  document.querySelectorAll("[data-filter], [data-show-all]").forEach(button => {
    button.addEventListener("click", () => {
      onlySaved = button.dataset.filter === "saved";
      refreshCards();
      if (button.hasAttribute("data-show-all")) document.querySelector('[data-filter="all"]').focus();
    });
  });
  refreshCards();

  const navLinks = [...nav.querySelectorAll("[data-nav]")];
  const sections = navLinks.map(link => document.getElementById(link.dataset.nav));
  function updateActiveLink() {
    const top = window.scrollY + document.querySelector(".site-header").offsetHeight + 48;
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top + window.scrollY <= top) active = index;
    });
    if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) active = sections.length - 1;
    navLinks.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  let framePending = false;
  window.addEventListener("scroll", () => {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(() => { updateActiveLink(); framePending = false; });
  }, { passive: true });
  window.addEventListener("resize", updateActiveLink);
  updateActiveLink();
}

const scenarioButtons = document.querySelectorAll("[data-scenario]");
scenarioButtons.forEach(button => {
  button.addEventListener("click", () => {
    const mode = button.dataset.scenario;
    scenarioButtons.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
    document.querySelectorAll("[data-example]").forEach(example => { example.hidden = example.dataset.example !== mode; });
    document.querySelectorAll("[data-example-heading]").forEach(heading => {
      heading.textContent = mode === "game" ? "Kokeile peliprojektissa" : "Kokeile sovellusprojektissa";
    });
  });
});

const searchIndex = [
  [
    "Tekoäly pelimoottorissa ja Unreal Engine 6",
    "Artikkeli",
    "kehittajan-tyo.html#tekoaly-pelimoottorissa",
    "animaatio animaatiot animaatioiden tekeminen prompti tekstiohje pelikehitin pelieditori valaistus Kimodo Sequencer UE5 UE6 Blueprint Verse Scene Graph"
  ],
  [
    "Mitä kehittäjän on osattava tekoälyaikana?",
    "Artikkeli",
    "kehittajan-tyo.html",
    "ohjelmistokehitys pelikehitys osaaminen ennen nyt ennen ja jälkeen työn muutos vähenee kasvaa säilyy ennallaan perustaidot juniori tulevaisuus kirjasto kaksoisvaraus vartija pelitestaus käsikirjoitus tuottavuus tutkimus"
  ],
  [
    "Miten kehittäjän työ muuttuu?",
    "Kehittäjän rooli",
    "index.html#kehittajan-tyo",
    "ohjelmistotuotanto työn muutos tulevaisuus tekoäly osana tuotetta pelihahmo reitinhaku luokittelu käyttäjäpalaute ylläpito"
  ],
  [
    "Oppimispolut",
    "Oppaan osio",
    "index.html#oppimispolut",
    "peliala pelinkehitys ohjelmistotuotanto oppitunnit"
  ],
  [
    "Työkaluvertailu",
    "Oppaan osio",
    "index.html#tyokalut",
    "AI työkalut tekoälyvertailu työkaluvertailut"
  ],
  [
    "Opettajan työpaja",
    "Opettajalle",
    "index.html#opettajalle",
    "opetus arviointi tutkinto näyttö 90 minuutin tuntisuunnitelma opetella opettaa"
  ],
  [
    "Pelikehitys",
    "Oppimispolku",
    "polut/pelikehitys.html",
    "Vie peli-idea prototyypiksi ja opi testaamaan, miltä peli tuntuu pelata. Rakenna yhden huoneen tasohyppelypeli, jossa pelaaja ylittää kuilun. Kun pelissä on vain yksi tärkeä liike, ehdit tutkia, miksi se tuntuu hyvältä tai hankalalta."
  ],
  [
    "Rajaa pelattava idea",
    "Pelikehitys · Oppitunti",
    "polut/pelikehitys.html#prototyyppi",
    "Pelisuunnittelijan ensimmäinen päätös koskee pelaajan toimintaa. Piirrä kenttä paperille ja merkitse siihen lähtö, este ja maali. Kirjoita sitten yksi lause siitä, mitä pelaaja yrittää tehdä. Pyydä tekoälyltä kolme muunnelmaa samasta kuilusta. Valitse yksi ja rakenna se pelimoottoriin pelkistä suorakulmioista. Näin voit kokeilla ohjausta ennen grafiikan piirtämistä. Tekoälyn nopea luonnostelu jättää sinulle aikaa vaihtoehtojen vertailuun. Suunnittelen yhden ruudun tasohyppelykenttää ensikertalaiselle. Liikkeinä ovat kävely ja hyppy. Ehdota kolmea tapaa opettaa kuilun ylitys kentän muodoilla. Kerro, mitä pelaaja oppii kustakin. Anna parin pelata kenttää ilman suullisia ohjeita. Merkitse kohta, jossa hän epäröi. Siirrä yhtä tasoa ja pyydä häntä kokeilemaan uudelleen. Pelaaja tunnistaa tavoitteen ja pääsee kokeilemaan hyppyä. Osaat kertoa, mikä havainto johti muutokseen."
  ],
  [
    "Tutki liikkeen pelituntumaa",
    "Pelikehitys · Oppitunti",
    "polut/pelikehitys.html#pelituntuma",
    "Tasaisessa liikkeessä matka saadaan kertomalla nopeus kuluneella ajalla. Jos lisäät hahmon sijaintiin saman matkan jokaisella piirrettävällä ruudulla, nopeus voi muuttua ruudunpäivityksen mukana. Selvitä ensin, odottaako pelimoottorisi liikefunktio nopeutta vai valmista siirtymää. Anna tekoälylle käyttämäsi moottorin versio ja lyhyt oma koodipätkä. Vertaa selitystä viralliseen rajapintaohjeeseen. Mittaa lopuksi liike oikeassa pelissä. Hahmon nopeudeksi on asetettu 120 pikseliä sekunnissa. Miten testaan, kulkeeko se saman matkan kahdessa sekunnissa eri kuvataajuuksilla? Anna mittaussuunnitelma ja jätä toteutus minulle. Aja sama kahden sekunnin liike 30 ja 60 kuvan sekuntinopeudella. Aloita samasta kohdasta. Kirjaa kuljettu matka ja tutki mahdollinen ero debuggerilla eli ohjelman suoritusta seuraavalla työkalulla. Osaat perustella noin 240 pikselin odotusarvon, kertoa mittaustarkkuuden ja näyttää, missä kohtaa koodi päivittää sijaintia."
  ],
  [
    "Viimeistele pelattava versio",
    "Pelikehitys · Oppitunti",
    "polut/pelikehitys.html#pelitestaus",
    "Tekoäly voi luonnostella taustakuvia, ääniä ja tekstuureja. Pelinkehittäjä päättää, sopivatko ne pelin tyyliin, auttavatko ne suunnistamaan ja pyöriikö peli tavoitelaitteella. Kokeile kahta taustaluonnosta samassa kentässä. Tarkista, erottuvatko tasojen reunat ja hahmo molemmista. Mittaa yksittäisen kuvan piirtämiseen kuluvaa aikaa pelimoottorin profiler-työkalulla. Pidä kirjaa materiaalin alkuperästä ja tarkista sen käyttöehdot ennen jakelua. Kentässäni hahmo katoaa ajoittain taustaan. Ehdota kolme pelitestiä, joilla erotan kontrastiongelman, kameran liikkeen ja ohjauksen vaikutukset toisistaan. Vie peli ajettavaksi versioksi, käynnistä se kohdelaitteella ja anna uudelle pelaajalle yksi yritys. Korjaa yksi havaittu ongelma ja toista sama testi. Tallenna lyhyt pelivideo sekä havainto ennen korjausta ja sen jälkeen. Kirjaa työkalut, käyttämäsi aineistot ja oma osasi työstä."
  ],
  [
    "Sovelluskehitys",
    "Oppimispolku",
    "polut/sovelluskehitys.html",
    "Rakenna käyttäjän tarpeesta toimiva sovellus ja varmista koodin laatu. Tee koulun laitteille pieni varausnäkymä. Yhden lomakkeen avulla voit harjoitella käyttäjätarpeen selvittämistä, tietojen käsittelyä ja palvelun luotettavuuden testaamista."
  ],
  [
    "Muuta tarve testattavaksi",
    "Sovelluskehitys · Oppitunti",
    "polut/sovelluskehitys.html#kayttajatarve",
    "Kysy opiskelijalta, miten hän selvittää vapaan laitteen nyt. Kirjoita havainto omilla sanoillasi. Tavoitteeksi voi riittää, että opiskelija näkee laitteen vapaat ajat ja saa varauksesta vahvistuksen. Pyydä tekoälyä etsimään suunnitelmastasi avoimia kysymyksiä. Keskustele käyttäjän kanssa esimerkiksi peruutuksesta ja päällekkäisistä ajoista. Kirjaa hyväksymisehto eli havaittava tulos, jonka perusteella tiedät ominaisuuden toimivan. Laitelainaamossa voi varata yhden laitteen tunniksi. Keksi viisi kysymystä, jotka minun kannattaa esittää lainaajalle ennen toteutusta. Nosta esiin erityisesti epäonnistuva varaus. Piirrä paperille valinta, vahvistus ja virhetilanne. Pyydä paria varaamaan laite luonnoksen avulla. Kirjoita hänen palautteensa perusteella yksi hyväksymisehto. Toinen opiskelija pystyy päättelemään ehdostasi, onnistuiko varaus. Esimerkiksi varattu aika katoaa saman laitteen vapaiden aikojen listalta."
  ],
  [
    "Toteuta varauksen säännöt",
    "Sovelluskehitys · Oppitunti",
    "polut/sovelluskehitys.html#varauslogiikka",
    "Aloita funktiosta, joka saa laitteen, alkamisajan ja päättymisajan. Päätä, että loppuhetkellä alkava uusi varaus on sallittu. Kirjoita odotukset esimerkeiksi ennen koodia. Tee ensin taulukko kuvitteellisista varauksista. Pyydä koodiavustajaa selittämään yksi vertailuehto kerrallaan. Oikeassa monen käyttäjän palvelussa palvelin tarkistaa säännöt ja tietokanta tallentaa varauksen yhtenä suojattuna toimenpiteenä. Pelkkä selaimen tarkistus ei estä kahta samanaikaista varausta. Laite on varattu klo 10–11. Uusi varaus saa alkaa tasan klo 11. Ehdota testisyötteitä osittaiselle ja täydelle päällekkäisyydelle sekä kahdelle eri laitteelle. Jätä odotusten perustelu minulle. Testaa samalle laitteelle ajat 9.30–10.30, 10–11 ja 11–12. Testaa toiselle laitteelle 10–11. Hylkää myös varaus, jonka päättymisaika on ennen alkua. Ensimmäiset kaksi varausta hylätään ja seuraavat kaksi hyväksytään. Virheellinen aikaväli hylätään. Osaat näyttää koodirivin, joka ratkaisee jokaisen tapauksen."
  ],
  [
    "Testaa ja ylläpidä sovellusta",
    "Sovelluskehitys · Oppitunti",
    "polut/sovelluskehitys.html#julkaisu",
    "Toimiva perustapaus on alku. Käyttäjä voi painaa varausta kahdesti, liikkua pelkällä näppäimistöllä tai menettää verkkoyhteyden kesken tallennuksen. Anna tekoälylle kuvitteellinen virhetilanne ja pyydä ehdotuksia sen toistamiseen. Tarkista selaimen työkaluilla, mitä käyttöliittymän, palvelimen ja tietokannan välillä tapahtuu. Säilytä korjatun virheen testi projektissa, jotta sama vika huomataan seuraavan muutoksen jälkeen. Varauspalvelu vastaa hitaasti. Millä käyttäjän havaittavilla merkeillä testaan, että lomake kertoo tallennuksen olevan kesken, onnistuneen tai epäonnistuneen? Testaa lomake näppäimistöllä ja hitaalla yhteydellä. Jos toteutuksessa on palvelin, lähetä kahdesta selainikkunasta sama varaus yhtä aikaa. Tarkista sekä käyttäjien saamat viestit että tallentuneiden varausten määrä. Onnistumisviesti näkyy vasta vahvistetun tallennuksen jälkeen. Kirjaa löytynyt vika, sen korjaus ja testin tulos. Liitä mukaan ohje, jolla toinen saa projektin käyntiin."
  ],
  [
    "Kehittäjän ydintaidot",
    "Oppimispolku",
    "polut/ydintaidot.html",
    "Opi ohjaamaan tekoälyä, lukemaan koodia ja arvioimaan omia ratkaisuja. Työkalut vaihtuvat. Ongelman rajaaminen, koodin lukeminen ja toimivuuden osoittaminen palvelevat sekä pelitiimissä että sovellusprojektissa. Harjoittele niitä pienellä, tutulla toiminnolla."
  ],
  [
    "Anna tekoälylle hyvä tehtävä",
    "Kehittäjän ydintaidot · Oppitunti",
    "polut/ydintaidot.html#ohjaa-tekoalya",
    "Kielimalli muodostaa vastauksia oppimiensa esimerkkien ja antamasi asiayhteyden pohjalta. Sujuva vastaus voi sisältää vanhan komennon tai väärän oletuksen projektistasi. Kuvaa tavoite, käytössä oleva ympäristö, rajoitteet ja haluamasi lopputulos. Anna lyhyt esimerkki. Rajaa kysymys yhteen muutokseen. Käytä harjoituksissa keksittyjä tietoja ja jaa projektin sisältöä vain tiimin hyväksymään palveluun. Poista tunnukset ja henkilötiedot myös virhelokeista. Opettelen listojen käsittelyä. Lista sisältää pisteet 4, 8 ja 2. Haluan löytää suurimman arvon yhdellä läpikäynnillä. Anna ensin vihje ja kysy, miten käsittelisin tyhjän listan. Ratkaise ongelma ensin paperilla. Pyydä avustajalta vihje, toteuta ratkaisusi ja testaa tyhjällä listalla, yhdellä luvulla ja keskenään yhtä suurilla luvuilla. Osaat selittää silmukan toiminnan ilman avustajaa ja perustella, mitä funktiosi tekee tyhjällä listalla."
  ],
  [
    "Lue muutokset ja testaa",
    "Kehittäjän ydintaidot · Oppitunti",
    "polut/ydintaidot.html#katselmointi",
    "Versionhallinta tallentaa koodin muutoshistorian. Gitin erillisessä kehityshaarassa voit kokeilla ideaa ja tarkistaa muutokset ennen niiden yhdistämistä muiden työhön. Tallenna toimiva lähtötilanne. Pyydä tekoälyä ehdottamaan yhtä muutosta ja tutki rivikohtainen erotus komennolla git diff. Tarkista syötteet, virhepolut ja riippuvuudet. Kirjoita oma testi hyväksymisehdon perusteella, jotta se ei vain toista ehdotetun koodin oletusta. Pisteiden pitäisi kasvaa yhdellä kerättyä kolikkoa kohti. Sama kolikko voi laukaista kaksi törmäystapahtumaa. Ehdota pienin testi, joka paljastaa kaksinkertaisen lisäyksen. Näytä ensin epäonnistuva testi, tee rajattu korjaus ja aja testi uudelleen. Pyydä paria lukemaan muutos ja kertomaan omin sanoin, mitä se tekee. Muutoshistoriasta näkee, mikä muuttui ja miksi. Pystyt selittämään sekä hylkäämäsi ehdotuksen että hyväksymäsi muutoksen."
  ],
  [
    "Näytä, mitä osaat",
    "Kehittäjän ydintaidot · Oppitunti",
    "polut/ydintaidot.html#portfolio",
    "Kun tekoäly tekee ensiluonnoksen nopeasti, kehittäjän arviointikyky näkyy erityisesti valinnoissa. Tiimi tarvitsee tekijän, joka kuuntelee käyttäjiä, perustelee ratkaisun ja seuraa sitä myös julkaisun jälkeen. Valitse portfolioon yksi pieni kokonaisuus. Piirrä, miten tieto tai pelaajan syöte kulkee järjestelmän läpi. Kuvaa yksi vaikea päätös, saamasi palaute ja sen vaikutus seuraavaan versioon. Peliprojektiin sopii pelitesti, hyötysovellukseen käyttäjän suorittama tehtävä. Harjoittelen projektin esittelyä. Kysy minulta yksi kysymys kerrallaan ensin käyttäjän ongelmasta, sitten arkkitehtuurista ja lopuksi siitä, millä testillä perustelen ratkaisuni. Tee kahden minuutin esittely. Näytä toimiva ominaisuus, yksi testitulos ja ennen–jälkeen-esimerkki. Kerro täsmällisesti, missä käytit avustajaa ja mitä päätit itse. Vertainen saa ohjeillasi projektin käyntiin ja osaa nimetä yhden tekemäsi teknisen valinnan. Kirjaa hänen kysymyksensä seuraavaksi oppimistavoitteeksi."
  ],
  [
    "GitHub Copilot",
    "Työkaluvertailu",
    "index.html#tyokalu-1",
    "Koodiavustaja editorissa Täydentää koodia ja selittää valitun funktion editorissa. Sopii pienen muutoksen harjoitteluun. Luonnostele varausfunktion testit. Tarkista itse vierekkäisten aikojen odotetut tulokset. Pyydä selitys hyppyfunktion ehdoille. Testaa, voiko hahmo hypätä uudelleen ilmassa. Ehdotus voi näyttää oikealta ja silti rikkoa reunatapauksen. Ominaisuudet vaihtelevat editorin mukaan."
  ],
  [
    "Claude Code",
    "Työkaluvertailu",
    "index.html#tyokalu-2",
    "Projektissa toimiva koodiagentti Lukee ja muokkaa useita tiedostoja sekä ajaa komentoja. Sopii rajattuun muutokseen projektin eri osissa. Etsi varauslomakkeen ja palvelimen yhteinen sääntö. Pyydä muutossuunnitelma ennen tiedostojen muokkausta. Seuraa pisteen kulkua törmäyksestä pistetauluun. Tarkista ehdotettu muutos yhdellä kerättävällä kolikolla. Muutokset voivat ulottua moneen tiedostoon. Rajaa oikeudet, tarkista komennot ja katselmoi muutos Gitissä."
  ],
  [
    "OpenAI Codex",
    "Työkaluvertailu",
    "index.html#codex",
    "Koodiagentti projektissa. Virheen jäljittäminen, koodin muokkaus ja testaus. Hahmon sijainti ja pelitallennuksen lataaminen. Mobiilivalikon selaintestaus puhelimen levyisessä ikkunassa."
  ],
  [
    "Unity AI",
    "Työkaluvertailu",
    "index.html#tyokalu-3",
    "Pelimoottorin avustaja Auttaa Unity-editorin tehtävissä. Generaattoreilla voi luonnostella esimerkiksi tekstuureja, ääniä ja animaatioita. Unityllä tehdyssä koulutussimulaatiossa voit luonnostella 3D-ympäristön materiaaleja. Tavallisen verkkolomakkeen toteutukseen koodiavustaja sopii paremmin. Kokeile kahta maatekstuuria samassa kentässä. Pelaa molemmat läpi ja tarkista tasojen reunojen erottuvuus. Tarvitsee yhteensopivan Unity-version ja pilviprojektin. Tarkista kytkennät ja suorituskyky kohdelaitteella."
  ],
  [
    "Adobe Firefly",
    "Työkaluvertailu",
    "index.html#tyokalu-4",
    "Kuvien luonnostelu Tuottaa tekstistä kuvavaihtoehtoja. Sopii visuaalisen suunnan kokeiluun ennen varsinaista toteutusta. Kokeile kuvitusta tyhjään varausnäkymään. Varmista, että käyttäjä löytää seuraavan toiminnon myös ilman kuvaa. Luonnostele kaksi taustaa samalle kentälle. Valitse pelihahmon siluettia parhaiten tukeva vaihtoehto. Kuvat vaativat valintaa ja viimeistelyä. Tarkista yhtenäinen tyyli, viitekuvien käyttöoikeudet ja tiedostokoko."
  ]
];
const dialog = document.getElementById("search-dialog");
const query = document.getElementById("query");
const results = dialog.querySelector(".search-results");
const normalize = text => text.toLocaleLowerCase("fi").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function showResults() {
  const terms = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
  const hits = searchIndex.map(([title, group, url, words]) => {
    const titleText = normalize(title);
    const searchable = normalize(title + " " + group + " " + words);
    const score = terms.reduce((sum, term) => sum + Number(titleText.includes(term)), 0);
    return { title, group, url, score, matched: terms.every(term => searchable.includes(term)) };
  }).filter(hit => hit.matched).sort((a, b) => b.score - a.score);
  const list = terms.length ? hits : hits.filter(hit => hit.group === "Oppimispolku" || hit.title === "Työkaluvertailu");
  dialog.querySelector(".search-count").textContent = !terms.length ? "Selaa oppaan sisältöä" : list.length ? list.length + (list.length === 1 ? " hakutulos" : " hakutulosta") : "Hakutuloksia ei löytynyt. Kokeile esimerkiksi sanaa testi.";
  results.replaceChildren();
  for (const hit of list) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    const group = document.createElement("small");
    link.href = document.body.dataset.root + hit.url;
    link.textContent = hit.title;
    group.textContent = hit.group;
    link.append(group);
    item.append(link);
    results.append(item);
  }
  results.scrollTop = 0;
}

function openSearch() {
  setMenu(false);
  query.value = "";
  showResults();
  dialog.showModal();
  query.focus();
}

document.querySelector("[data-search]").addEventListener("click", openSearch);
dialog.querySelector("[data-close-search]").addEventListener("click", () => dialog.close());
query.addEventListener("input", showResults);
dialog.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    dialog.close();
  }
});
results.addEventListener("click", event => { if (event.target.closest("a")) dialog.close(); });
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && !event.ctrlKey && !event.altKey && !event.metaKey && !dialog.open && !event.target.closest("input,textarea,[contenteditable=true]")) {
    event.preventDefault();
    openSearch();
  }
});

