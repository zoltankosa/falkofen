// Közös adatok. Üres mező = helykitöltő jelenik meg az oldalon.
export const site = {
  name: 'Falkofen',
  domain: 'falkofen.eu',
  draft: true,            // true: a keresők nem indexelik. Élesítéskor: false
  photos: true,           // false: rajzok a gyártói fotók helyett, Stílusok oldal nélkül
  languages: ['hu', 'ro', 'en', 'de'], // az első nyelv a főoldal, a többi almappába kerül
  formEmail: '',          // ide érkeznek a konzultációkérések
  contacts: [
    { key: 'hu', phone: '', email: '', city: '' },
    { key: 'ro', phone: '+40 774 496 146', email: 'ardoceramika@gmail.com', city: '' },
    { key: 'int', phone: '', email: '', city: '' },
  ],
};
const SO = 'Sommerhuber', CE = 'Cerampiù';
// fájl: [szélesség és magasság a buildből jön, forrás]
export const credit = Object.fromEntries([
  ...['kekeszold-lepcso','feher-sarkos','kek-viragos-reszlet','lepcsozetes','szurke-sipos','feher-domboru','telikert-zold','sotetbarna','konyhai-zold','mezsarga','kagylos-ablak','papagajos','kek-viragos','domboru-csempe','zold-nappali','faburkolat-zold'].map(k => [k, SO]),
  ['zold-mazas', CE], ['bezs-magas', CE],
]);
