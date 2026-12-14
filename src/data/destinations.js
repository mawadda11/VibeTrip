/**
 * Featured destinations on the Home page.
 * Each uses a licensed photo of that exact place (see src/data/photos.js).
 * Weather shown on these cards is fetched live from OpenWeather - never hardcoded.
 */
export const DESTINATIONS = [
  {
    id: 'alula',
    title: 'AlUla',
    titleAr: 'العلا',
    city: 'AlUla',
    mood: 'adventure',
    photoId: 'alula-elephant-rock',
    description: 'Sandstone canyons, Nabataean heritage and desert rock formations like Elephant Rock.',
  },
  {
    id: 'jeddah',
    title: 'Jeddah Corniche',
    titleAr: 'كورنيش جدة',
    city: 'Jeddah',
    mood: 'relax',
    photoId: 'jeddah-king-fahd-fountain',
    description: 'Red Sea promenades, waterfront parks and the famous King Fahd’s Fountain.',
  },
  {
    id: 'abha',
    title: 'Abha & Al-Soudah',
    titleAr: 'أبها والسودة',
    city: 'Abha',
    mood: 'culture',
    photoId: 'abha-jabal-sawda',
    description: 'Cloud-kissed mountain viewpoints, juniper forests and Asiri heritage villages.',
  },
];
