/**
 * Licensed destination photographs (Wikimedia Commons). Each one is published as compressed WebP
 * files named "<id>-<width>.webp" in public/images/photos; `widths` lists the available sizes
 * (shown with components/common/ResponsivePhoto). Originals are kept in docs/photo-originals.
 * Every photo shows the real place named in `alt`. CC BY licences require the credit shown in the app.
 * Full list is displayed on the /credits page.
 */
export const PHOTOS = {
  "diriyah-at-turaif": {
    "id": "diriyah-at-turaif",
    "widths": [480, 800, 1200, 1600],
    "width": 1600,
    "height": 1200,
    "alt": "At-Turaif District, Diriyah (Riyadh)",
    "author": "Radosław Botev",
    "license": "CC BY 3.0 pl",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/pl/deed.en",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:At-Turaif_District_in_ad-Dir%27iyah_(2).jpg"
  },
  "jeddah-al-balad": {
    "id": "jeddah-al-balad",
    "widths": [480, 800, 1200, 1600],
    "width": 1600,
    "height": 1067,
    "alt": "Roshan balconies in Al-Balad, Historic Jeddah",
    "author": "xiquinhosilva",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Old_Jeddah_-_55362178648.jpg"
  },
  "alula-elephant-rock": {
    "id": "alula-elephant-rock",
    "widths": [480, 800, 1200],
    "width": 1200,
    "height": 800,
    "alt": "Elephant Rock (Jabal AlFil), AlUla",
    "author": "Richard Mortel",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Elephant_Rock_2020.jpg"
  },
  "jeddah-king-fahd-fountain": {
    "id": "jeddah-king-fahd-fountain",
    "widths": [480, 800, 1200],
    "width": 1200,
    "height": 900,
    "alt": "King Fahd's Fountain, Jeddah Corniche",
    "author": "ほっきー",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:King_Fahd%E2%80%99s_Fountain_2025.jpg"
  },
  "abha-jabal-sawda": {
    "id": "abha-jabal-sawda",
    "widths": [480, 800, 1200],
    "width": 1200,
    "height": 800,
    "alt": "Jabal Sawda (Al-Soudah), near Abha",
    "author": "Chad Nagle",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Jabal_Sawda_(51291339310).jpg"
  }
};

export const PHOTO_LIST = Object.values(PHOTOS);
