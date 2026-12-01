/* Fristkatalog og fristmotor for Frister-modulen. Ren data og regning, ingen skjerm. Sist kontrollert mot kilder 1. desember 2026.
   Datoene regnes ut fra regler og flyttes til neste virkedag. Maler bør gjennomgås av regnskapsfører. */
(function () {
  var KATALOG = [
 {
  "id": "mva",
  "tittel": "Mva-melding",
  "kat": "Skatt",
  "gjelder": "AS og ENK med mva-plikt",
  "datoer": "6 terminer: 10. apr, 10. jun, 31. aug, 12. okt, 10. des 2026 og 10. feb 2027. Små bedrifter med årsvis levering: 10. mars 2027.",
  "regel": "10. i andre måned etter terminen, 31. aug for juli–august. Faller datoen på helg eller helligdag, flyttes den til neste virkedag.",
  "info": "Mva-meldingen oppgir utgående og inngående mva for to måneder. Både levering og betaling må være gjort innen fristen.",
  "steg": [
   "Sjekk at alle kassarapporter og leverandørfakturaer for perioden er bokført",
   "Avstem salg per mva-sats mot kassesystemet",
   "Kontroller inngående mva (ikke fradrag på representasjon og private utgifter)",
   "Lever mva-meldingen i regnskapssystemet eller Altinn",
   "Betal skyldig mva med KID fra Skatteetaten",
   "Lagre kvittering og avstemming i bilagsarkivet"
  ],
  "kilde": "DNB frister (Skatteetaten-datoer)",
  "status": "Kontrollert mot kilde 1. des 2026",
  "cond": ""
 },
 {
  "id": "amelding",
  "tittel": "A-melding",
  "kat": "Skatt",
  "gjelder": "Alle med ansatte",
  "datoer": "Hver måned, senest 5. i måneden etter lønnsutbetaling.",
  "regel": "Skatteetaten oppgir at a-melding skal leveres minst én gang per kalendermåned. Datoen 5. i måneden etter er ikke bekreftet i kilden som ble hentet.",
  "info": "Oppgaven viser lønn, trekk og arbeidsgiveravgiftsgrunnlag per ansatt. Brukes også av NAV og SSB.",
  "steg": [
   "Kjør lønn og kontroller at alle utbetalinger er med",
   "Sjekk nye og avsluttede arbeidsforhold, stillingsprosent og timer",
   "Lever a-meldingen fra lønnssystemet",
   "Rett eventuelle feilmeldinger og lever på nytt",
   "Avstem lønnskostnad mot regnskapet"
  ],
  "kilde": "Skatteetaten, arbeidsgiver",
  "status": "Bekreft mot kilden før bruk",
  "cond": ""
 },
 {
  "id": "forskuddstrekk",
  "tittel": "Forskuddstrekk",
  "kat": "Skatt",
  "gjelder": "Alle med ansatte",
  "datoer": "Første virkedag etter hver lønnsutbetaling.",
  "regel": "Ingen faste terminer. Samme regel gjelder utleggstrekk.",
  "info": "Skatten du har trukket fra lønn skal betales inn raskt. Bruk riktig KID.",
  "steg": [
   "Finn summen av skattetrekk fra lønnskjøringen",
   "Betal til skattetrekkskontoen med KID fra Skatteetaten",
   "Avstem betalingen mot a-meldingen",
   "Lagre betalingsbekreftelse"
  ],
  "kilde": "Skatteetaten, betaling av forskuddstrekk",
  "status": "Kontrollert mot kilde 1. des 2026",
  "cond": ""
 },
 {
  "id": "arbavgift",
  "tittel": "Arbeidsgiveravgift",
  "kat": "Skatt",
  "gjelder": "Alle med ansatte",
  "datoer": "15. jan, 15. mars, 15. mai, 15. juli, 15. sep og 15. nov.",
  "regel": "Seks terminer. Hver betaling dekker de to foregående månedene. Hva som skjer når 15. er helg, står ikke i kilden; vanlig regel er neste virkedag.",
  "info": "Avgiften beregnes av a-meldingene. Satsen avhenger av hvilken sone virksomheten ligger i.",
  "steg": [
   "Sjekk avgiftsgrunnlaget for de to månedene i a-meldingene",
   "Kontroller riktig sone og sats",
   "Betal med KID fra Skatteetaten",
   "Avstem mot regnskapet",
   "Lagre betalingsbekreftelse"
  ],
  "kilde": "Skatteetaten, betaling av arbeidsgiveravgift",
  "status": "Kontrollert mot kilde 1. des 2026",
  "cond": ""
 },
 {
  "id": "fskatt_as",
  "tittel": "Forskuddsskatt, AS",
  "kat": "Skatt",
  "gjelder": "Aksjeselskap",
  "datoer": "15. feb og 15. apr året etter inntektsåret.",
  "regel": "To like terminer. Betales ikke første termin innen fristen, forfaller hele årets forskuddsskatt samme dag.",
  "info": "Varsel kommer elektronisk i januar til selskapets e-post i Altinn.",
  "steg": [
   "Finn forskuddsskatt-varselet fra Skatteetaten",
   "Vurder om beregnet inntekt stemmer, og endre i Altinn om den er feil",
   "Sjekk at likviditeten dekker begge terminene",
   "Betal første termin innen 15. februar",
   "Betal andre termin innen 15. april"
  ],
  "kilde": "Skatteetaten, forskuddsskatt for AS",
  "status": "Kontrollert mot kilde 1. des 2026",
  "cond": "as"
 },
 {
  "id": "fskatt_enk",
  "tittel": "Forskuddsskatt, enkeltpersonforetak",
  "kat": "Skatt",
  "gjelder": "Enkeltpersonforetak",
  "datoer": "15. mars, 15. juni, 15. sep og 15. des.",
  "regel": "Fire like terminer. Du får faktura før hver forfallsdato.",
  "info": "Beregnes fra forventet næringsinntekt. Husk at den også dekker trygdeavgift.",
  "steg": [
   "Sjekk fakturaen fra Skatteetaten",
   "Vurder om forventet inntekt stemmer, og endre om den er feil",
   "Betal innen forfall",
   "Lagre betalingsbekreftelse"
  ],
  "kilde": "Skatteetaten, forskuddsskatt for ENK",
  "status": "Kontrollert mot kilde 1. des 2026",
  "cond": "enk"
 },
 {
  "id": "aksjonaer",
  "tittel": "Aksjonærregisteroppgave",
  "kat": "Regnskap",
  "gjelder": "Aksjeselskap",
  "datoer": "31. januar. I 2027 faller den på søndag, så fristen er mandag 1. februar.",
  "regel": "31. januar hvert år, flyttes til neste virkedag ved helg.",
  "info": "Oppgaven viser hvem som eide aksjene 31. desember, utbytte og eventuelle endringer.",
  "steg": [
   "Hent aksjeboken per 31. desember",
   "Registrer kjøp, salg og utbytte gjennom året",
   "Kontroller fødselsnummer og antall aksjer for hver eier",
   "Lever oppgaven i Altinn",
   "Lagre kvitteringen"
  ],
  "kilde": "DNB frister (Skatteetaten-datoer)",
  "status": "Kontrollert mot kilde 1. des 2026",
  "cond": "as"
 },
 {
  "id": "skattemelding",
  "tittel": "Skattemelding for næringsdrivende",
  "kat": "Skatt",
  "gjelder": "AS og ENK",
  "datoer": "2026: 1. juni (31. mai var søndag). 2027: 31. mai.",
  "regel": "31. mai, flyttes til neste virkedag. Datoen for 2027 er regnet ut og er ikke bekreftet av Skatteetaten ennå.",
  "info": "Næringsoppgave og skattemelding for forrige inntektsår. Restskatt betales uten renter hvis den er betalt innen fristen. Utsettelse må søkes før fristen.",
  "steg": [
   "Sjekk at årsoppgjøret er ferdig og bilag avstemt",
   "Gå gjennom forhåndsutfylt skattemelding",
   "Fyll ut og kontroller næringsoppgaven",
   "Lever i regnskapssystemet eller Altinn",
   "Betal eventuell restskatt innen fristen for å unngå renter",
   "Lagre innsendt melding"
  ],
  "kilde": "DNB frister (Skatteetaten-datoer); 2027 regnet ut",
  "status": "Bekreft mot kilden før bruk",
  "cond": ""
 },
 {
  "id": "arsregnskap",
  "tittel": "Årsregnskap og generalforsamling",
  "kat": "Regnskap",
  "gjelder": "Aksjeselskap",
  "datoer": "30. juni: generalforsamling skal være holdt. 31. juli: årsregnskap sendt til Regnskapsregisteret.",
  "regel": "Årlige frister for regnskapsåret som sluttet 31. desember.",
  "info": "Styret signerer årsregnskap og årsberetning. Generalforsamlingen godkjenner. Deretter leveres alt til Regnskapsregisteret.",
  "steg": [
   "Få ferdig årsregnskap og eventuell revisjonsberetning",
   "Styret signerer regnskap og årsberetning",
   "Hold generalforsamling og skriv protokoll",
   "Lever årsregnskapet til Regnskapsregisteret",
   "Lagre signert regnskap og protokoll"
  ],
  "kilde": "DNB frister",
  "status": "Kontrollert mot kilde 1. des 2026",
  "cond": "as"
 },
 {
  "id": "efaktura",
  "tittel": "E-faktura-plikt",
  "kat": "Regnskap",
  "gjelder": "Bokføringspliktige virksomheter",
  "datoer": "Gjelder fra 1. januar 2027.",
  "regel": "Engangsfrist. Detaljer om hvem og hva som omfattes må leses i kilden.",
  "info": "Skatteetaten oppgir at plikten til å sende e-faktura gjelder fra 1. januar 2027 for bokføringspliktige.",
  "steg": [
   "Sjekk om virksomheten din er omfattet",
   "Spør regnskapsprogrammet om det kan sende e-faktura",
   "Lag rutine for å sende e-faktura til kunder fra 1. januar",
   "Informer ansatte som fakturerer"
  ],
  "kilde": "Skatteetaten, Frister",
  "status": "Bekreft mot kilden før bruk",
  "cond": ""
 },
 {
  "id": "omsetning",
  "tittel": "Omsetningsoppgave og bevillingsgebyr, alkohol",
  "kat": "Kommune",
  "gjelder": "Alle med salgs- eller skjenkebevilling",
  "datoer": "Settes av hver kommune. Eksempler: Oslo 16. mars 2026. Bærum 1. mars. Bergen 17. februar 2026. Asker sender skjema i februar med dato i e-posten. Hitra oppgir ikke dato på nettsiden.",
  "regel": "Alkoholforskriften § 6-3: bevillingsmyndigheten fastsetter fristen for omsetningsoppgaven og datoen for betaling av gebyret.",
  "info": "Gjelder omsetning og forventet omsetning i liter per alkoholgruppe. Mange kommuner krever bekreftelse fra revisor eller regnskapsfører. Uten bekreftelsen regnes oppgaven som ikke levert (Oslo, Bærum). Oslo gir to prikker per mistet frist, og 12 prikker på to år gir minst én ukes stenging.",
  "steg": [
   "Finn kommunens varsel eller skjema (ofte sendt i februar)",
   "Skriv inn dato fra kommunen i appen",
   "Hent litersalg for forrige år fra kassesystemet, per alkoholgruppe",
   "Beregn forventet litersalg for året",
   "Få bekreftelse fra revisor eller regnskapsfører",
   "Lever oppgaven i kommunens portal og betal gebyret",
   "Lagre kvittering og bekreftelsen"
  ],
  "kilde": "Oslo, Bærum, Bergen, Asker, Hitra kommune; Helsedirektoratet",
  "status": "Dato må hentes fra egen kommune",
  "cond": "alk"
 },
 {
  "id": "omsetning_endring",
  "tittel": "Omsetningsoppgave ved overtakelse, nedleggelse og enkeltanledning",
  "kat": "Kommune",
  "gjelder": "Alle med bevilling",
  "datoer": "Overtakelse: innen 14 dager etter søknad om ny bevilling (Bærum, Hitra). Nedleggelse eller salg: innen én måned (Oslo). Enkeltanledning over 600 deltakere: innen 14 dager etter arrangementet (Bærum).",
  "regel": "Reglene varierer fra kommune til kommune.",
  "info": "Gebyret løper til bevillingen formelt er avsluttet. Mangler oppgaven, regner kommunen ut gebyret selv.",
  "steg": [
   "Sjekk kommunens regel for din situasjon",
   "Ta ut litersalg til siste driftsdag",
   "Få bekreftelse fra revisor eller regnskapsfører",
   "Lever oppgaven innen fristen",
   "Meld inn avslutning til kommunen skriftlig"
  ],
  "kilde": "Oslo, Bærum, Hitra kommune",
  "status": "Bekreft i egen kommune",
  "cond": "alk"
 },
 {
  "id": "bevilling",
  "tittel": "Fornyelse av salgs- og skjenkebevilling",
  "kat": "Kommune",
  "gjelder": "Alle med bevilling",
  "datoer": "Bevillingen utløper senest 30. september året etter at nytt kommunestyre trer til. Neste kommunevalg er i 2027, så det gir senest 30. september 2028.",
  "regel": "Alkoholloven § 1-6. Kommunen setter fristen for å søke om fornyelse, og kan velge å forlenge alle bevillinger.",
  "info": "Kommunen kan ha satt en tidligere utløpsdato i sitt bevillingsreglement. Etter 30. september er det ikke fornyelse, men ny søknad.",
  "steg": [
   "Slå opp bevillingsreglementet til kommunen din",
   "Skriv inn utløpsdato fra bevillingen",
   "Ta kontakt med kommunen om fornyelse høsten 2027 og vinteren 2028",
   "Sjekk at styrer og stedfortreder har gyldig kunnskapsprøve",
   "Send søknad om fornyelse innen kommunens frist",
   "Lagre ny bevilling"
  ],
  "kilde": "Helsedirektoratet, alkoholloven § 1-6",
  "status": "Kommunen kan ha tidligere dato",
  "cond": "alk"
 }
];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function mk(y, m, d) { return new Date(y, m - 1, d); }
  function addD(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      hh = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - hh - k) % 7, m = Math.floor((a + 11 * hh + 22 * l) / 451),
      mo = Math.floor((hh + l - 7 * m + 114) / 31), da = ((hh + l - 7 * m + 114) % 31) + 1;
    return mk(y, mo, da);
  }
  var holCache = {};
  function holidays(y) {
    if (holCache[y]) return holCache[y];
    var e = easter(y), s = {};
    [mk(y, 1, 1), addD(e, -3), addD(e, -2), e, addD(e, 1), mk(y, 5, 1), mk(y, 5, 17), addD(e, 39), addD(e, 49), addD(e, 50), mk(y, 12, 25), mk(y, 12, 26)].forEach(function (d) { s[ymd(d)] = 1; });
    return (holCache[y] = s);
  }
  function offDay(d) { var w = d.getDay(); return w === 0 || w === 6 || !!holidays(d.getFullYear())[ymd(d)]; }
  function nextWork(d) { var x = new Date(d.getTime()); while (offDay(x)) x.setDate(x.getDate() + 1); return x; }
  function byId(id) { return KATALOG.filter(function (k) { return k.id === id; })[0]; }
  var MON = ['januar', 'februar', 'mars', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'desember'];
  /* Gir alle frister mellom fra og til (ymd-tekst) for en virksomhet: org = { company_form, has_alcohol } */
  function upcoming(org, from, to) {
    var out = [], form = (org && org.company_form) || 'as', alk = !!(org && org.has_alcohol), y0 = +from.slice(0, 4) - 1, y1 = +to.slice(0, 4) + 1;
    function push(id, key, d, label, extra) {
      var k = byId(id); if (!k) return;
      if (k.cond === 'as' && form !== 'as') return; if (k.cond === 'enk' && form !== 'enk') return; if (k.cond === 'alk' && !alk) return;
      var due = d ? ymd(extra && extra.fixed ? d : nextWork(d)) : null;
      if (due && (due < from || due > to)) return;
      out.push(Object.assign({ key: key, id: id, title: label || k.tittel, kat: k.kat, due: due, tmpl: k }, extra || {}));
    }
    for (var y = y0; y <= y1; y++) {
      [[2, 10, 'november–desember', y - 1, 6], [4, 10, 'januar–februar', y, 1], [6, 10, 'mars–april', y, 2], [8, 31, 'mai–juni', y, 3], [10, 10, 'juli–august', y, 4], [12, 10, 'september–oktober', y, 5]].forEach(function (t) {
        var term = t[4]; push('mva', 'mva-' + t[3] + '-' + term, mk(y, t[0], t[1]), 'Mva-melding, ' + term + '. termin', { period: t[2] + ' ' + t[3], rule: 'Mva-melding for ' + t[2] + ' ' + t[3] });
      });
      for (var m = 1; m <= 12; m++) {
        var py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
        push('amelding', 'amelding-' + y + '-' + pad(m), mk(y, m, 5), 'A-melding for ' + MON[pm - 1], { period: MON[pm - 1] + ' ' + py });
        if (m % 2 === 1) { var p1 = m === 1 ? 11 : m - 2; push('arbavgift', 'arbavgift-' + y + '-' + pad(m), mk(y, m, 15), 'Arbeidsgiveravgift, ' + MON[p1 - 1] + '–' + MON[(p1 % 12)], { period: MON[p1 - 1] + '–' + MON[p1 % 12] }); }
      }
      push('fskatt_as', 'fskatt_as-' + y + '-1', mk(y, 2, 15), 'Forskuddsskatt, 1. termin'); push('fskatt_as', 'fskatt_as-' + y + '-2', mk(y, 4, 15), 'Forskuddsskatt, 2. termin');
      [[3, 1], [6, 2], [9, 3], [12, 4]].forEach(function (t) { push('fskatt_enk', 'fskatt_enk-' + y + '-' + t[1], mk(y, t[0], 15), 'Forskuddsskatt, ' + t[1] + '. termin'); });
      push('aksjonaer', 'aksjonaer-' + y, mk(y, 1, 31), 'Aksjonærregisteroppgave ' + (y - 1));
      push('skattemelding', 'skattemelding-' + y, mk(y, 5, 31), 'Skattemelding for ' + (y - 1));
      push('arsregnskap', 'arsregnskap-gf-' + y, mk(y, 6, 30), 'Generalforsamling og årsregnskap ' + (y - 1));
      push('arsregnskap', 'arsregnskap-reg-' + y, mk(y, 7, 31), 'Årsregnskap til Regnskapsregisteret ' + (y - 1));
      /* Kommunens dato er ikke kjent før leder legger den inn. Foreslått plass i listen: 1. mars. */
      push('omsetning', 'omsetning-' + y, mk(y, 3, 1), 'Omsetningsoppgave alkohol ' + (y - 1), { municipal: true });
    }
    push('efaktura', 'efaktura-2027', mk(2027, 1, 1), 'E-faktura-plikt starter', { fixed: true });
    push('bevilling', 'bevilling-2028', mk(2028, 9, 30), 'Bevillingen utløper senest', { municipal: true, fixed: true });
    return out;
  }
  window.FRISTER = { katalog: KATALOG, upcoming: upcoming, nextWork: nextWork, byId: byId };
})();
