import { useEffect, useState } from "react";
import { initAnalytics, track, getUtm, EVENTS } from "./lib/analytics";
import { submitLead, submitInterest, submitFeedback } from "./lib/api";

// Bumped whenever the numbers below change, so a stored lead can be traced back
// to the exact model that produced the figures the user was shown.
const ENGINE_VERSION = "v0.1.0";

// The price we are probing. Nothing is charged — see the premium probe UI.
// Stored in cents so a future price test is unambiguous.
const PREMIUM_PROBE_PRICE_CENTS = 2900;

// Stored verbatim against every lead. If this wording changes, the change is
// recorded per-row, which is what makes an Australian Privacy Principles
// request answerable a year from now.
const CONSENT_TEXT =
  "I agree to Fair Offer and NewPF Business Group contacting me about this property enquiry, and I have read the Privacy Policy.";

const SUBURB_DATA = {
  "richmond": { house: 1420000, unit: 680000, growth: 3.2, competition: "very high", daysOnMarket: 18 },
  "fitzroy": { house: 1650000, unit: 720000, growth: 4.1, competition: "very high", daysOnMarket: 16 },
  "collingwood": { house: 1480000, unit: 650000, growth: 3.8, competition: "high", daysOnMarket: 20 },
  "brunswick": { house: 1280000, unit: 560000, growth: 3.5, competition: "high", daysOnMarket: 22 },
  "northcote": { house: 1350000, unit: 590000, growth: 3.9, competition: "high", daysOnMarket: 19 },
  "prahran": { house: 1520000, unit: 710000, growth: 3.3, competition: "very high", daysOnMarket: 17 },
  "south yarra": { house: 1780000, unit: 780000, growth: 2.9, competition: "very high", daysOnMarket: 21 },
  "st kilda": { house: 1390000, unit: 620000, growth: 2.7, competition: "high", daysOnMarket: 24 },
  "hawthorn": { house: 1920000, unit: 740000, growth: 3.1, competition: "very high", daysOnMarket: 19 },
  "camberwell": { house: 1750000, unit: 680000, growth: 3.4, competition: "very high", daysOnMarket: 18 },
  "malvern": { house: 2100000, unit: 760000, growth: 2.8, competition: "very high", daysOnMarket: 22 },
  "toorak": { house: 4200000, unit: 1100000, growth: 2.1, competition: "very high", daysOnMarket: 35 },
  "armadale": { house: 2350000, unit: 820000, growth: 2.6, competition: "very high", daysOnMarket: 28 },
  "fitzroy north": { house: 1720000, unit: 740000, growth: 3.9, competition: "very high", daysOnMarket: 17 },
  "carlton": { house: 1450000, unit: 580000, growth: 3.2, competition: "high", daysOnMarket: 22 },
  "carlton north": { house: 1580000, unit: 620000, growth: 3.5, competition: "high", daysOnMarket: 20 },
  "brunswick east": { house: 1220000, unit: 540000, growth: 3.8, competition: "high", daysOnMarket: 21 },
  "brunswick west": { house: 1180000, unit: 520000, growth: 3.6, competition: "high", daysOnMarket: 23 },
  "clifton hill": { house: 1420000, unit: 640000, growth: 3.7, competition: "high", daysOnMarket: 20 },
  "abbotsford": { house: 1380000, unit: 620000, growth: 3.4, competition: "high", daysOnMarket: 21 },
  "cremorne": { house: 1320000, unit: 680000, growth: 4.2, competition: "high", daysOnMarket: 19 },
  "port melbourne": { house: 1580000, unit: 720000, growth: 3.1, competition: "high", daysOnMarket: 22 },
  "south melbourne": { house: 1620000, unit: 740000, growth: 3.0, competition: "high", daysOnMarket: 23 },
  "albert park": { house: 2100000, unit: 820000, growth: 2.8, competition: "very high", daysOnMarket: 25 },
  "middle park": { house: 2250000, unit: 860000, growth: 2.6, competition: "very high", daysOnMarket: 27 },
  "elwood": { house: 1680000, unit: 720000, growth: 2.9, competition: "high", daysOnMarket: 24 },
  "st kilda east": { house: 1320000, unit: 590000, growth: 2.8, competition: "high", daysOnMarket: 24 },
  "st kilda west": { house: 1680000, unit: 740000, growth: 2.7, competition: "high", daysOnMarket: 26 },
  "balaclava": { house: 1480000, unit: 680000, growth: 2.9, competition: "high", daysOnMarket: 22 },
  "ripponlea": { house: 1420000, unit: 650000, growth: 3.1, competition: "high", daysOnMarket: 21 },
  "windsor": { house: 1520000, unit: 700000, growth: 3.2, competition: "high", daysOnMarket: 20 },
  "docklands": { house: 0, unit: 620000, growth: 2.5, competition: "medium", daysOnMarket: 35 },
  "west melbourne": { house: 1280000, unit: 580000, growth: 3.3, competition: "medium", daysOnMarket: 24 },
  "north melbourne": { house: 1320000, unit: 580000, growth: 3.4, competition: "high", daysOnMarket: 21 },
  "kensington": { house: 1180000, unit: 560000, growth: 3.8, competition: "high", daysOnMarket: 20 },
  "hawthorn east": { house: 1860000, unit: 720000, growth: 3.0, competition: "very high", daysOnMarket: 20 },
  "glen iris": { house: 1820000, unit: 720000, growth: 3.1, competition: "very high", daysOnMarket: 21 },
  "malvern east": { house: 1950000, unit: 740000, growth: 2.7, competition: "very high", daysOnMarket: 23 },
  "ashburton": { house: 1480000, unit: 680000, growth: 3.2, competition: "high", daysOnMarket: 22 },
  "surrey hills": { house: 1680000, unit: 680000, growth: 3.3, competition: "very high", daysOnMarket: 20 },
  "mont albert": { house: 1580000, unit: 660000, growth: 3.4, competition: "high", daysOnMarket: 21 },
  "box hill": { house: 1090000, unit: 580000, growth: 5.1, competition: "very high", daysOnMarket: 15 },
  "box hill south": { house: 1050000, unit: 560000, growth: 5.0, competition: "high", daysOnMarket: 17 },
  "box hill north": { house: 980000, unit: 540000, growth: 4.8, competition: "high", daysOnMarket: 18 },
  "nunawading": { house: 920000, unit: 520000, growth: 4.6, competition: "high", daysOnMarket: 20 },
  "mitcham": { house: 880000, unit: 500000, growth: 4.7, competition: "medium", daysOnMarket: 22 },
  "vermont": { house: 920000, unit: 510000, growth: 4.5, competition: "medium", daysOnMarket: 23 },
  "vermont south": { house: 960000, unit: 520000, growth: 4.4, competition: "medium", daysOnMarket: 22 },
  "forest hill": { house: 870000, unit: 490000, growth: 4.8, competition: "medium", daysOnMarket: 23 },
  "blackburn": { house: 1020000, unit: 560000, growth: 4.6, competition: "high", daysOnMarket: 20 },
  "blackburn south": { house: 980000, unit: 540000, growth: 4.5, competition: "high", daysOnMarket: 21 },
  "blackburn north": { house: 960000, unit: 530000, growth: 4.4, competition: "medium", daysOnMarket: 22 },
  "doncaster": { house: 1150000, unit: 640000, growth: 4.2, competition: "high", daysOnMarket: 20 },
  "doncaster east": { house: 1080000, unit: 600000, growth: 4.4, competition: "high", daysOnMarket: 19 },
  "templestowe": { house: 1280000, unit: 660000, growth: 3.8, competition: "high", daysOnMarket: 24 },
  "templestowe lower": { house: 1180000, unit: 640000, growth: 3.9, competition: "high", daysOnMarket: 22 },
  "bulleen": { house: 1120000, unit: 620000, growth: 4.1, competition: "high", daysOnMarket: 21 },
  "balwyn": { house: 1680000, unit: 680000, growth: 3.2, competition: "very high", daysOnMarket: 20 },
  "balwyn north": { house: 1580000, unit: 660000, growth: 3.3, competition: "very high", daysOnMarket: 19 },
  "deepdene": { house: 1820000, unit: 700000, growth: 3.0, competition: "very high", daysOnMarket: 22 },
  "thornbury": { house: 1120000, unit: 540000, growth: 4.2, competition: "high", daysOnMarket: 20 },
  "reservoir": { house: 820000, unit: 470000, growth: 5.6, competition: "high", daysOnMarket: 18 },
  "preston": { house: 910000, unit: 500000, growth: 5.1, competition: "high", daysOnMarket: 19 },
  "coburg": { house: 980000, unit: 520000, growth: 4.8, competition: "high", daysOnMarket: 20 },
  "coburg north": { house: 920000, unit: 500000, growth: 4.9, competition: "high", daysOnMarket: 21 },
  "pascoe vale": { house: 880000, unit: 490000, growth: 5.0, competition: "high", daysOnMarket: 20 },
  "pascoe vale south": { house: 920000, unit: 500000, growth: 4.8, competition: "high", daysOnMarket: 21 },
  "fawkner": { house: 720000, unit: 440000, growth: 5.8, competition: "medium", daysOnMarket: 22 },
  "glenroy": { house: 740000, unit: 450000, growth: 5.6, competition: "medium", daysOnMarket: 23 },
  "oak park": { house: 820000, unit: 470000, growth: 5.2, competition: "high", daysOnMarket: 21 },
  "heidelberg": { house: 980000, unit: 520000, growth: 4.4, competition: "medium", daysOnMarket: 23 },
  "heidelberg heights": { house: 880000, unit: 490000, growth: 4.6, competition: "medium", daysOnMarket: 24 },
  "heidelberg west": { house: 820000, unit: 470000, growth: 4.8, competition: "medium", daysOnMarket: 24 },
  "rosanna": { house: 1080000, unit: 560000, growth: 4.2, competition: "high", daysOnMarket: 22 },
  "macleod": { house: 980000, unit: 530000, growth: 4.4, competition: "medium", daysOnMarket: 23 },
  "watsonia": { house: 880000, unit: 490000, growth: 4.6, competition: "medium", daysOnMarket: 24 },
  "greensborough": { house: 820000, unit: 470000, growth: 4.8, competition: "medium", daysOnMarket: 25 },
  "bundoora": { house: 780000, unit: 460000, growth: 5.0, competition: "medium", daysOnMarket: 24 },
  "lalor": { house: 680000, unit: 420000, growth: 5.8, competition: "medium", daysOnMarket: 26 },
  "thomastown": { house: 700000, unit: 430000, growth: 5.6, competition: "medium", daysOnMarket: 25 },
  "epping": { house: 720000, unit: 440000, growth: 5.5, competition: "medium", daysOnMarket: 25 },
  "south morang": { house: 740000, unit: 450000, growth: 5.3, competition: "medium", daysOnMarket: 26 },
  "doreen": { house: 680000, unit: 420000, growth: 5.8, competition: "medium", daysOnMarket: 28 },
  "mernda": { house: 660000, unit: 410000, growth: 6.0, competition: "medium", daysOnMarket: 27 },
  "craigieburn": { house: 620000, unit: 410000, growth: 6.8, competition: "medium", daysOnMarket: 29 },
  "roxburgh park": { house: 600000, unit: 390000, growth: 6.5, competition: "medium", daysOnMarket: 28 },
  "meadow heights": { house: 580000, unit: 380000, growth: 6.6, competition: "medium", daysOnMarket: 29 },
  "essendon": { house: 1380000, unit: 620000, growth: 3.6, competition: "high", daysOnMarket: 21 },
  "essendon north": { house: 1280000, unit: 580000, growth: 3.7, competition: "high", daysOnMarket: 22 },
  "essendon west": { house: 1220000, unit: 560000, growth: 3.8, competition: "high", daysOnMarket: 22 },
  "moonee ponds": { house: 1250000, unit: 580000, growth: 3.9, competition: "high", daysOnMarket: 20 },
  "ascot vale": { house: 1180000, unit: 560000, growth: 4.0, competition: "high", daysOnMarket: 21 },
  "flemington": { house: 1120000, unit: 540000, growth: 4.2, competition: "high", daysOnMarket: 20 },
  "avondale heights": { house: 880000, unit: 490000, growth: 4.8, competition: "medium", daysOnMarket: 24 },
  "keilor east": { house: 820000, unit: 470000, growth: 5.0, competition: "medium", daysOnMarket: 25 },
  "keilor": { house: 780000, unit: 450000, growth: 5.2, competition: "medium", daysOnMarket: 26 },
  "niddrie": { house: 1020000, unit: 540000, growth: 4.4, competition: "high", daysOnMarket: 22 },
  "strathmore": { house: 1080000, unit: 560000, growth: 4.2, competition: "high", daysOnMarket: 21 },
  "tullamarine": { house: 760000, unit: 450000, growth: 5.3, competition: "medium", daysOnMarket: 25 },
  "williamstown": { house: 1320000, unit: 640000, growth: 3.2, competition: "high", daysOnMarket: 23 },
  "newport": { house: 1180000, unit: 580000, growth: 3.7, competition: "high", daysOnMarket: 22 },
  "altona": { house: 920000, unit: 510000, growth: 4.2, competition: "high", daysOnMarket: 23 },
  "altona north": { house: 860000, unit: 490000, growth: 4.4, competition: "medium", daysOnMarket: 24 },
  "altona meadows": { house: 780000, unit: 460000, growth: 4.8, competition: "medium", daysOnMarket: 26 },
  "laverton": { house: 700000, unit: 430000, growth: 5.5, competition: "medium", daysOnMarket: 27 },
  "hoppers crossing": { house: 650000, unit: 410000, growth: 5.8, competition: "medium", daysOnMarket: 28 },
  "werribee": { house: 590000, unit: 390000, growth: 6.2, competition: "medium", daysOnMarket: 30 },
  "point cook": { house: 720000, unit: 450000, growth: 5.5, competition: "medium", daysOnMarket: 26 },
  "truganina": { house: 660000, unit: 420000, growth: 6.0, competition: "medium", daysOnMarket: 28 },
  "tarneit": { house: 640000, unit: 410000, growth: 6.2, competition: "medium", daysOnMarket: 29 },
  "wyndham vale": { house: 580000, unit: 380000, growth: 6.5, competition: "medium", daysOnMarket: 30 },
  "footscray": { house: 890000, unit: 490000, growth: 5.2, competition: "high", daysOnMarket: 19 },
  "yarraville": { house: 980000, unit: 520000, growth: 4.8, competition: "high", daysOnMarket: 20 },
  "seddon": { house: 1020000, unit: 530000, growth: 4.6, competition: "high", daysOnMarket: 20 },
  "spotswood": { house: 980000, unit: 510000, growth: 4.7, competition: "high", daysOnMarket: 21 },
  "kingsville": { house: 1050000, unit: 540000, growth: 4.5, competition: "high", daysOnMarket: 20 },
  "maidstone": { house: 880000, unit: 490000, growth: 5.0, competition: "high", daysOnMarket: 21 },
  "maribyrnong": { house: 920000, unit: 510000, growth: 4.8, competition: "high", daysOnMarket: 21 },
  "sunshine": { house: 780000, unit: 460000, growth: 5.5, competition: "high", daysOnMarket: 20 },
  "sunshine north": { house: 740000, unit: 450000, growth: 5.6, competition: "medium", daysOnMarket: 22 },
  "sunshine west": { house: 720000, unit: 440000, growth: 5.7, competition: "medium", daysOnMarket: 22 },
  "deer park": { house: 680000, unit: 420000, growth: 5.9, competition: "medium", daysOnMarket: 25 },
  "caroline springs": { house: 680000, unit: 420000, growth: 5.8, competition: "medium", daysOnMarket: 26 },
  "brooklyn": { house: 760000, unit: 450000, growth: 5.4, competition: "medium", daysOnMarket: 24 },
  "brighton": { house: 2400000, unit: 880000, growth: 2.4, competition: "very high", daysOnMarket: 30 },
  "brighton east": { house: 2100000, unit: 820000, growth: 2.5, competition: "very high", daysOnMarket: 28 },
  "sandringham": { house: 1650000, unit: 720000, growth: 3.0, competition: "high", daysOnMarket: 25 },
  "hampton": { house: 1820000, unit: 780000, growth: 2.8, competition: "very high", daysOnMarket: 26 },
  "hampton east": { house: 1620000, unit: 720000, growth: 2.9, competition: "high", daysOnMarket: 26 },
  "beaumaris": { house: 1780000, unit: 740000, growth: 2.9, competition: "high", daysOnMarket: 27 },
  "black rock": { house: 1950000, unit: 800000, growth: 2.7, competition: "high", daysOnMarket: 29 },
  "mentone": { house: 1280000, unit: 620000, growth: 3.4, competition: "high", daysOnMarket: 24 },
  "parkdale": { house: 1180000, unit: 590000, growth: 3.6, competition: "high", daysOnMarket: 23 },
  "cheltenham": { house: 1120000, unit: 570000, growth: 3.8, competition: "high", daysOnMarket: 22 },
  "highett": { house: 1080000, unit: 560000, growth: 3.9, competition: "high", daysOnMarket: 22 },
  "moorabbin": { house: 1020000, unit: 540000, growth: 4.1, competition: "high", daysOnMarket: 21 },
  "bentleigh": { house: 1280000, unit: 600000, growth: 3.5, competition: "very high", daysOnMarket: 20 },
  "bentleigh east": { house: 1180000, unit: 580000, growth: 3.7, competition: "high", daysOnMarket: 21 },
  "mckinnon": { house: 1380000, unit: 630000, growth: 3.4, competition: "very high", daysOnMarket: 19 },
  "ormond": { house: 1280000, unit: 610000, growth: 3.5, competition: "high", daysOnMarket: 21 },
  "glen huntly": { house: 1220000, unit: 590000, growth: 3.6, competition: "high", daysOnMarket: 21 },
  "caulfield": { house: 1480000, unit: 680000, growth: 3.1, competition: "very high", daysOnMarket: 21 },
  "caulfield north": { house: 1680000, unit: 720000, growth: 3.0, competition: "very high", daysOnMarket: 22 },
  "caulfield south": { house: 1420000, unit: 660000, growth: 3.2, competition: "high", daysOnMarket: 22 },
  "caulfield east": { house: 1380000, unit: 640000, growth: 3.3, competition: "high", daysOnMarket: 22 },
  "glen waverley": { house: 1180000, unit: 620000, growth: 4.8, competition: "very high", daysOnMarket: 16 },
  "mount waverley": { house: 1120000, unit: 600000, growth: 4.9, competition: "very high", daysOnMarket: 17 },
  "mulgrave": { house: 920000, unit: 520000, growth: 5.2, competition: "high", daysOnMarket: 20 },
  "wheelers hill": { house: 1020000, unit: 560000, growth: 4.8, competition: "high", daysOnMarket: 20 },
  "rowville": { house: 880000, unit: 500000, growth: 5.0, competition: "medium", daysOnMarket: 23 },
  "ferntree gully": { house: 780000, unit: 460000, growth: 5.4, competition: "medium", daysOnMarket: 24 },
  "knoxfield": { house: 820000, unit: 470000, growth: 5.2, competition: "medium", daysOnMarket: 24 },
  "wantirna": { house: 860000, unit: 490000, growth: 5.0, competition: "medium", daysOnMarket: 23 },
  "wantirna south": { house: 920000, unit: 510000, growth: 4.9, competition: "medium", daysOnMarket: 22 },
  "bayswater": { house: 800000, unit: 460000, growth: 5.3, competition: "medium", daysOnMarket: 24 },
  "boronia": { house: 760000, unit: 450000, growth: 5.4, competition: "medium", daysOnMarket: 25 },
  "ringwood": { house: 880000, unit: 520000, growth: 4.9, competition: "medium", daysOnMarket: 25 },
  "ringwood east": { house: 840000, unit: 490000, growth: 5.0, competition: "medium", daysOnMarket: 25 },
  "ringwood north": { house: 920000, unit: 520000, growth: 4.8, competition: "medium", daysOnMarket: 24 },
  "croydon": { house: 820000, unit: 490000, growth: 5.0, competition: "medium", daysOnMarket: 26 },
  "croydon north": { house: 800000, unit: 470000, growth: 5.1, competition: "medium", daysOnMarket: 26 },
  "croydon south": { house: 840000, unit: 490000, growth: 4.9, competition: "medium", daysOnMarket: 25 },
  "mooroolbark": { house: 780000, unit: 460000, growth: 5.2, competition: "medium", daysOnMarket: 26 },
  "lilydale": { house: 740000, unit: 440000, growth: 5.5, competition: "medium", daysOnMarket: 27 },
  "kilsyth": { house: 720000, unit: 430000, growth: 5.6, competition: "medium", daysOnMarket: 27 },
  "frankston": { house: 680000, unit: 420000, growth: 5.8, competition: "medium", daysOnMarket: 28 },
  "frankston south": { house: 820000, unit: 480000, growth: 5.4, competition: "medium", daysOnMarket: 28 },
  "frankston north": { house: 580000, unit: 380000, growth: 6.2, competition: "medium", daysOnMarket: 30 },
  "langwarrin": { house: 720000, unit: 440000, growth: 5.5, competition: "medium", daysOnMarket: 28 },
  "seaford": { house: 700000, unit: 430000, growth: 5.7, competition: "medium", daysOnMarket: 27 },
  "carrum": { house: 820000, unit: 480000, growth: 5.2, competition: "medium", daysOnMarket: 26 },
  "chelsea": { house: 860000, unit: 490000, growth: 5.0, competition: "medium", daysOnMarket: 26 },
  "mordialloc": { house: 980000, unit: 540000, growth: 4.5, competition: "high", daysOnMarket: 24 },
  "aspendale": { house: 1080000, unit: 570000, growth: 4.2, competition: "high", daysOnMarket: 24 },
  "berwick": { house: 750000, unit: 480000, growth: 5.3, competition: "medium", daysOnMarket: 27 },
  "beaconsfield": { house: 720000, unit: 450000, growth: 5.5, competition: "medium", daysOnMarket: 28 },
  "narre warren": { house: 660000, unit: 420000, growth: 5.9, competition: "medium", daysOnMarket: 28 },
  "narre warren south": { house: 700000, unit: 430000, growth: 5.7, competition: "medium", daysOnMarket: 28 },
  "hampton park": { house: 620000, unit: 400000, growth: 6.2, competition: "medium", daysOnMarket: 29 },
  "cranbourne": { house: 620000, unit: 400000, growth: 6.3, competition: "medium", daysOnMarket: 29 },
  "cranbourne north": { house: 640000, unit: 410000, growth: 6.2, competition: "medium", daysOnMarket: 29 },
  "cranbourne east": { house: 620000, unit: 400000, growth: 6.3, competition: "medium", daysOnMarket: 30 },
  "pakenham": { house: 620000, unit: 400000, growth: 6.1, competition: "medium", daysOnMarket: 29 },
  "officer": { house: 640000, unit: 410000, growth: 6.0, competition: "medium", daysOnMarket: 29 },
  "clyde north": { house: 600000, unit: 390000, growth: 6.4, competition: "medium", daysOnMarket: 30 },
  "mornington": { house: 820000, unit: 500000, growth: 5.2, competition: "medium", daysOnMarket: 28 },
  "mount eliza": { house: 1080000, unit: 580000, growth: 4.4, competition: "medium", daysOnMarket: 30 },
  "mount martha": { house: 980000, unit: 560000, growth: 4.6, competition: "medium", daysOnMarket: 30 },
  "rosebud": { house: 680000, unit: 430000, growth: 5.6, competition: "low", daysOnMarket: 35 },
  "rye": { house: 720000, unit: 450000, growth: 5.4, competition: "low", daysOnMarket: 36 },
  "sorrento": { house: 1280000, unit: 680000, growth: 4.0, competition: "low", daysOnMarket: 40 },
  "portsea": { house: 2200000, unit: 900000, growth: 3.0, competition: "low", daysOnMarket: 45 },
  "dromana": { house: 780000, unit: 480000, growth: 5.2, competition: "low", daysOnMarket: 34 },
  "hastings": { house: 620000, unit: 400000, growth: 5.9, competition: "low", daysOnMarket: 36 },
  "carnegie": { house: 1180000, unit: 580000, growth: 3.7, competition: "high", daysOnMarket: 21 },
  "murrumbeena": { house: 1220000, unit: 590000, growth: 3.6, competition: "high", daysOnMarket: 21 },
  "oakleigh": { house: 1080000, unit: 560000, growth: 4.0, competition: "high", daysOnMarket: 21 },
  "oakleigh south": { house: 1020000, unit: 540000, growth: 4.1, competition: "high", daysOnMarket: 22 },
  "oakleigh east": { house: 980000, unit: 530000, growth: 4.2, competition: "high", daysOnMarket: 22 },
  "huntingdale": { house: 980000, unit: 530000, growth: 4.3, competition: "high", daysOnMarket: 22 },
  "clayton": { house: 980000, unit: 540000, growth: 4.4, competition: "high", daysOnMarket: 21 },
  "clayton south": { house: 940000, unit: 520000, growth: 4.5, competition: "high", daysOnMarket: 22 },
  "springvale": { house: 820000, unit: 470000, growth: 5.3, competition: "high", daysOnMarket: 20 },
  "noble park": { house: 760000, unit: 450000, growth: 5.6, competition: "medium", daysOnMarket: 22 },
  "dandenong": { house: 680000, unit: 420000, growth: 5.9, competition: "medium", daysOnMarket: 22 },
  "keysborough": { house: 820000, unit: 480000, growth: 5.2, competition: "medium", daysOnMarket: 23 },
  "bayside": { house: 1820000, unit: 760000, growth: 2.8, competition: "high", daysOnMarket: 27 },
};

const BEDROOM_ADJUSTMENTS = { 1: -0.32, 2: -0.12, 3: 0, 4: 0.22, 5: 0.42 };
const LAND_ADJUSTMENTS = {
  "under300": -0.12,
  "300to500": 0,
  "500to700": 0.10,
  "700plus": 0.22
};

function findSuburb(input) {
  const clean = input.toLowerCase().trim().replace(/\s+/g, " ");
  if (SUBURB_DATA[clean]) return { key: clean, data: SUBURB_DATA[clean] };
  for (const key of Object.keys(SUBURB_DATA)) {
    if (key.startsWith(clean) || clean.startsWith(key)) return { key, data: SUBURB_DATA[key] };
  }
  for (const key of Object.keys(SUBURB_DATA)) {
    if (key.includes(clean) || clean.includes(key)) return { key, data: SUBURB_DATA[key] };
  }
  return null;
}

function fmt(n) {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
  return `$${(n / 1000).toFixed(0)}k`;
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function getPricePosition(listing, low, high) {
  if (listing < low * 0.95) return { label: "Underpriced", color: "#1B6B45", bg: "#E6F4ED", icon: "↓" };
  if (listing <= high * 1.02) return { label: "Fairly Priced", color: "#1B6B45", bg: "#E6F4ED", icon: "✓" };
  if (listing <= high * 1.10) return { label: "Slightly High", color: "#C47A0A", bg: "#FDF3E7", icon: "⚠" };
  return { label: "Overpriced", color: "#C0392B", bg: "#FDECEA", icon: "✕" };
}

function getStrategies(pos, comp, dom, listing, low, high, open, walk) {
  if (pos === "Overpriced") {
    const gap = ((listing - high) / listing * 100).toFixed(1);
    return [
      `The listing is ${gap}% above fair market value. Open with a written offer at ${fmt(open)} with a 24–48 hour expiry. This anchors the negotiation on your terms.`,
      `Request the vendor's comparable sales evidence. If they cannot justify the price with real sold data, you have leverage to hold firm.`,
      `Your walk-away number is ${fmt(walk)}. Do not exceed this. If the vendor won't move, the market will eventually prove them wrong.`
    ];
  }
  if (pos === "Slightly High") return [
    `The property is priced slightly above fair value. Open at ${fmt(open)} and signal you're a serious buyer — finance pre-approved, flexible on settlement.`,
    `Use days on market as leverage. At ${dom} average days in this suburb, a longer-listed property means the vendor is feeling pressure.`,
    `Your walk-away number is ${fmt(walk)}. Above this you're paying a premium the market doesn't support.`
  ];
  if (pos === "Fairly Priced") return [
    `The property is fairly priced. In a ${comp} competition market, move quickly. Open at ${fmt(open)} with strong terms — short settlement, pre-approved finance.`,
    `Don't low-ball. You risk losing the property for a small saving. Focus on terms: settlement date, inclusions, and conditions.`,
    `Your walk-away is ${fmt(walk)}. Above this you're paying above market with no data to support it.`
  ];
  return [
    `This property appears underpriced. Move fast — competition will be strong. Open at or near asking price and focus on terms over price.`,
    `Book a building and pest inspection immediately. Underpriced properties sometimes carry issues that explain the price.`,
    `Your walk-away is ${fmt(walk)}. Even if bidding goes above asking, you have room before hitting the fair value ceiling.`
  ];
}

function getRisks(comp, dom, listing, high) {
  const risks = [];
  if (comp === "very high") risks.push({ level: "high", text: "Very high competition suburb — expect multiple offers or strong auction competition." });
  if (listing > high * 1.08) risks.push({ level: "high", text: `Bank valuation risk: lenders may value this property lower than your offer. A gap of ${fmt(listing - high)} could affect your lending approval.` });
  if (dom < 20 && comp === "very high") risks.push({ level: "medium", text: "Properties in this suburb sell fast. Delays in decision-making typically cost buyers the deal." });
  risks.push({ level: "medium", text: "Always obtain a building and pest inspection before going unconditional, regardless of price." });
  risks.push({ level: "low", text: "Review the section 32 vendor statement for encumbrances, easements, or zoning overlays." });
  return risks;
}

const LAND_LABELS = {
  "under300": "Under 300sqm",
  "300to500": "300–500sqm",
  "500to700": "500–700sqm",
  "700plus": "700sqm+"
};

export default function App() {
  const [step, setStep] = useState("home");
  const [form, setForm] = useState({ suburb: "", propertyType: "house", bedrooms: "3", landSize: "300to500", listingPrice: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Lead capture
  const [lead, setLead] = useState({ name: "", email: "", phone: "", consent: false, company: "" });
  const [leadState, setLeadState] = useState("idle"); // idle | sending | sent
  const [leadError, setLeadError] = useState("");

  // Premium price probe
  const [probe, setProbe] = useState("idle"); // idle | open | sent
  const [probeEmail, setProbeEmail] = useState("");
  const [probeError, setProbeError] = useState("");

  // Exit questions
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [wouldPay, setWouldPay] = useState("");

  useEffect(() => {
    initAnalytics();
    track(EVENTS.LANDING_VIEWED);
  }, []);

  const G = "#1B6B45", AM = "#E8943A", CR = "#F7F5F1", DK = "#1A1A1A", MD = "#4A4A4A";

  const s = {
    app: { fontFamily: "'Inter', -apple-system, sans-serif", background: CR, minHeight: "100vh", color: DK, maxWidth: 480, margin: "0 auto" },
    hero: { background: G, padding: "32px 20px 40px" },
    heroEye: { fontSize: 11, fontWeight: 700, color: AM, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 10 },
    heroH1: { fontSize: 32, fontWeight: 900, color: "#fff", lineHeight: 1.1, letterSpacing: "-1px", marginBottom: 14 },
    heroSub: { fontSize: 15, color: "rgba(255,255,255,.8)", lineHeight: 1.6, marginBottom: 28 },
    heroBtn: { background: AM, color: "#fff", border: "none", borderRadius: 12, padding: 16, fontSize: 17, fontWeight: 700, cursor: "pointer", width: "100%" },
    trust: { background: "#fff", display: "flex", borderBottom: "1px solid #E8E4DF" },
    trustItem: { flex: 1, textAlign: "center", padding: "14px 8px" },
    trustN: { fontSize: 15, fontWeight: 900, color: G },
    trustL: { fontSize: 10, color: MD, textTransform: "uppercase", letterSpacing: ".5px", marginTop: 2 },
    sec: { padding: "24px 20px" },
    lbl: { fontSize: 12, fontWeight: 700, color: MD, letterSpacing: ".3px", marginBottom: 7, display: "block", textTransform: "uppercase" },
    inp: { width: "100%", padding: "13px 14px", borderRadius: 10, border: "1.5px solid #D8D4CF", fontSize: 16, background: "#fff", color: DK, boxSizing: "border-box", outline: "none", fontFamily: "inherit" },
    sel: { width: "100%", padding: "13px 14px", borderRadius: 10, border: "1.5px solid #D8D4CF", fontSize: 16, background: "#fff", color: DK, boxSizing: "border-box", outline: "none", appearance: "none", fontFamily: "inherit" },
    row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
    fg: { marginBottom: 18 },
    err: { background: "#FDECEA", border: "1px solid #F5C6C2", borderRadius: 8, padding: "11px 13px", fontSize: 13, color: "#C0392B", marginBottom: 14 },
    aBtn: { background: G, color: "#fff", border: "none", borderRadius: 12, padding: 16, fontSize: 17, fontWeight: 700, cursor: "pointer", width: "100%", fontFamily: "inherit" },
    hdr: { background: G, padding: "16px 20px 12px", position: "sticky", top: 0, zIndex: 10 },
    back: { background: "none", border: "none", color: "rgba(255,255,255,.75)", fontSize: 13, cursor: "pointer", padding: "0 0 6px", display: "block", fontFamily: "inherit" },
    hdrLogo: { fontSize: 19, fontWeight: 800, color: "#fff" },
    hdrSub: { fontSize: 11, color: "rgba(255,255,255,.6)", textTransform: "uppercase", letterSpacing: ".5px", marginTop: 2 },
    card: { background: "#fff", borderRadius: 12, padding: 18, marginBottom: 16, boxShadow: "0 1px 3px rgba(0,0,0,.06)" },
    cardTitle: { fontSize: 12, fontWeight: 700, color: MD, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 14 },
    ctaCard: { background: G, borderRadius: 14, padding: "22px 18px", marginBottom: 20 },
    ctaInp: { width: "100%", padding: "13px 14px", borderRadius: 10, border: "none", fontSize: 15, background: "rgba(255,255,255,.15)", color: "#fff", marginBottom: 8, fontFamily: "inherit", outline: "none", boxSizing: "border-box" },
    ctaBtn: { background: AM, color: "#fff", border: "none", borderRadius: 12, padding: 15, fontSize: 16, fontWeight: 700, cursor: "pointer", width: "100%", fontFamily: "inherit" },
    footer: { background: "#fff", borderTop: "1px solid #E8E4DF", padding: "18px 20px", textAlign: "center", fontSize: 12, color: MD, lineHeight: 1.7 },
    landBtn: { flex: 1, padding: "10px 4px", borderRadius: 8, border: "1.5px solid #D8D4CF", fontSize: 12, fontWeight: 600, cursor: "pointer", textAlign: "center", background: "#fff", color: MD, fontFamily: "inherit", transition: "all 0.15s" },
    landBtnActive: { flex: 1, padding: "10px 4px", borderRadius: 8, border: `1.5px solid ${G}`, fontSize: 12, fontWeight: 700, cursor: "pointer", textAlign: "center", background: "#E6F4ED", color: G, fontFamily: "inherit" },
    ctaErr: { background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.35)", borderRadius: 8, padding: "10px 12px", fontSize: 13, color: "#fff", marginBottom: 10, lineHeight: 1.45 },
    consentRow: { display: "flex", gap: 9, alignItems: "flex-start", margin: "4px 0 14px", cursor: "pointer" },
    consentBox: { width: 18, height: 18, minWidth: 18, marginTop: 1, accentColor: AM, cursor: "pointer" },
    consentTxt: { fontSize: 12, color: "rgba(255,255,255,.85)", lineHeight: 1.5 },
    link: { color: G, fontWeight: 600, textDecoration: "underline", cursor: "pointer", background: "none", border: "none", padding: 0, font: "inherit" },
    probeBtn: { background: "#fff", color: G, border: `1.5px solid ${G}`, borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: "pointer", width: "100%", fontFamily: "inherit" },
    pill: { padding: "9px 14px", borderRadius: 20, border: "1.5px solid #D8D4CF", background: "#fff", fontSize: 13, fontWeight: 600, color: MD, cursor: "pointer", fontFamily: "inherit" },
    legalP: { fontSize: 13.5, color: MD, lineHeight: 1.65, marginBottom: 13 },
    legalH: { fontSize: 15, fontWeight: 800, color: DK, margin: "22px 0 8px" },
  };

  const goTo = (screen) => { setStep(screen); window.scrollTo(0, 0); };

  const analyse = () => {
    setError("");
    const found = findSuburb(form.suburb);
    if (!found) {
      // Worth tracking precisely: a high rate of unknown suburbs is a direct
      // measure of how badly the Melbourne-only dataset is limiting us, and
      // the search terms tell us which market to add next.
      track(EVENTS.ANALYSIS_FAILED, { reason: "suburb_not_found", query: form.suburb.trim().toLowerCase().slice(0, 60) });
      setError("Suburb not found. Try suburbs like Hawthorn, Bentleigh, Frankston, or Brighton.");
      return;
    }
    const { key, data } = found;
    const base = form.propertyType === "house" ? data.house : data.unit;
    if (!base) {
      track(EVENTS.ANALYSIS_FAILED, { reason: "no_data_for_type", suburb: key, propertyType: form.propertyType });
      setError("No data available for this property type in this suburb.");
      return;
    }
    const bedAdj = BEDROOM_ADJUSTMENTS[parseInt(form.bedrooms)] || 0;
    const landAdj = form.propertyType === "house" ? (LAND_ADJUSTMENTS[form.landSize] || 0) : 0;
    const mid = Math.round(base * (1 + bedAdj + landAdj) / 1000) * 1000;
    const low = Math.round(mid * 0.92 / 1000) * 1000;
    const high = Math.round(mid * 1.08 / 1000) * 1000;
    const listing = parseInt(form.listingPrice.replace(/[^0-9]/g, ""));
    if (!listing || listing < 100000) {
      track(EVENTS.ANALYSIS_FAILED, { reason: "invalid_price" });
      setError("Please enter a valid listing price.");
      return;
    }
    const pos = getPricePosition(listing, low, high);
    const open = Math.round(low * 0.97 / 1000) * 1000;
    const walk = Math.round(high * 1.03 / 1000) * 1000;
    const strategies = getStrategies(pos.label, data.competition, data.daysOnMarket, listing, low, high, open, walk);
    const risks = getRisks(data.competition, data.daysOnMarket, listing, high);
    const needsPro = pos.label === "Overpriced" || pos.label === "Slightly High" || data.competition === "very high";
    setResult({ low, high, pos, strategies, open, walk, risks, needsPro, listing, data, suburb: key, propertyType: form.propertyType, bedrooms: form.bedrooms, landSize: form.landSize });

    track(EVENTS.ANALYSIS_COMPLETED, {
      suburb: key,
      propertyType: form.propertyType,
      bedrooms: parseInt(form.bedrooms),
      landSize: form.propertyType === "house" ? form.landSize : null,
      askingPrice: listing,
      fairValueLow: low,
      fairValueHigh: high,
      verdict: pos.label,
      competition: data.competition,
      needsPro,
      engineVersion: ENGINE_VERSION,
    });
    track(EVENTS.LEAD_FORM_VIEWED, { suburb: key, verdict: pos.label });

    goTo("result");
  };

  // Property context attached to every submission, so a lead in the database
  // carries the analysis the person was looking at when they asked for help.
  const propertyContext = () => ({
    suburb: result.suburb,
    propertyType: result.propertyType,
    bedrooms: result.bedrooms,
    landSize: result.propertyType === "house" ? LAND_LABELS[result.landSize] : null,
    askingPrice: result.listing,
    fairValueLow: result.low,
    fairValueHigh: result.high,
    verdict: result.pos.label,
    engineVersion: ENGINE_VERSION,
  });

  const sendLead = async () => {
    setLeadError("");

    if (!lead.name.trim()) { setLeadError("Please enter your name."); return; }
    if (!lead.email.trim()) { setLeadError("Please enter your email so we can reply."); return; }
    if (!lead.consent) { setLeadError("Please tick the consent box so we know we can contact you."); return; }

    setLeadState("sending");

    const res = await submitLead({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company, // honeypot — always empty for a real user
      category: "negotiation",
      consentGiven: true,
      consentText: CONSENT_TEXT,
      source: "web",
      utm: getUtm(),
      ...propertyContext(),
    });

    if (!res.ok) {
      // Note what we do NOT do here: claim success. The previous version showed
      // a confirmation whether or not the lead ever arrived.
      setLeadState("idle");
      setLeadError(res.error);
      track(EVENTS.LEAD_FAILED, { reason: res.error });
      return;
    }

    setLeadState("sent");
    track(EVENTS.LEAD_SUBMITTED, { suburb: result.suburb, verdict: result.pos.label, needsPro: result.needsPro });
  };

  const openProbe = () => {
    setProbe("open");
    track(EVENTS.PREMIUM_PROBE_CLICKED, {
      priceCents: PREMIUM_PROBE_PRICE_CENTS,
      suburb: result.suburb,
      verdict: result.pos.label,
    });
  };

  const sendProbe = async () => {
    setProbeError("");
    const res = await submitInterest({
      email: probeEmail,
      priceShown: PREMIUM_PROBE_PRICE_CENTS,
      suburb: result.suburb,
      askingPrice: result.listing,
      verdict: result.pos.label,
    });
    if (!res.ok) { setProbeError(res.error); return; }
    setProbe("sent");
    track(EVENTS.PREMIUM_INTEREST_SUBMITTED, { priceCents: PREMIUM_PROBE_PRICE_CENTS, gaveEmail: !!probeEmail.trim() });
  };

  const sendFeedback = async (wasUseful, payAnswer) => {
    setFeedbackSent(true); // optimistic: feedback is low-stakes and we don't want a spinner here
    track(EVENTS.FEEDBACK_SUBMITTED, { wasUseful, wouldPay: payAnswer || null });
    await submitFeedback({
      wasUseful,
      wouldPay: payAnswer,
      suburb: result.suburb,
      verdict: result.pos.label,
    });
  };

  if (step === "home") return (
    <div style={s.app}>
      <div style={s.hero}>
        <p style={s.heroEye}>Melbourne Property Tool</p>
        <h1 style={s.heroH1}>Is the price fair?</h1>
        <p style={s.heroSub}>Get a free price check and negotiation strategy for any Melbourne property — in under 60 seconds.</p>
        <button style={s.heroBtn} onClick={() => { track(EVENTS.FORM_STARTED); goTo("form"); }}>Check a Property →</button>
      </div>
      <div style={s.trust}>
        {[["Buyer", "Side Only"], ["Fixed", "Fee Only"], ["Free", "Price Check"]].map(([n, l]) => (
          <div key={n} style={s.trustItem}><div style={s.trustN}>{n}</div><div style={s.trustL}>{l}</div></div>
        ))}
      </div>
      <div style={s.sec}>
        <p style={{ fontSize: 12, fontWeight: 700, color: MD, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 16 }}>How it works</p>
        {[["Enter the details", "Suburb, property type, bedrooms, land size and the asking price."], ["Get your price check", "We compare the listing against suburb median data."], ["Get your strategy", "Opening offer, walk-away number, and what to say."], ["Talk to an expert", "Complex deal? Book a free NewPF consultation."]].map(([title, desc], i) => (
          <div key={i} style={{ display: "flex", gap: 14, marginBottom: 18, alignItems: "flex-start" }}>
            <div style={{ background: G, color: "#fff", borderRadius: "50%", width: 30, height: 30, minWidth: 30, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700 }}>{i + 1}</div>
            <div><p style={{ fontSize: 15, fontWeight: 700, marginBottom: 3, color: DK }}>{title}</p><p style={{ fontSize: 13, color: MD, lineHeight: 1.5 }}>{desc}</p></div>
          </div>
        ))}
      </div>
      <div style={{ padding: "0 20px 24px" }}>
        <div style={{ background: "#E6F4ED", borderRadius: 12, padding: 14, borderLeft: `4px solid ${G}` }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: G, marginBottom: 4 }}>Built by NewPF Business Group</p>
          <p style={{ fontSize: 13, color: MD, lineHeight: 1.5 }}>Melbourne's buyer-side property negotiation service. We work for buyers only. Fixed fee. No commission.</p>
        </div>
      </div>
      <div style={s.footer}>
        <a href="mailto:erhan@newpfproperty.com.au" style={{ color: G, fontWeight: 600 }}>erhan@newpfproperty.com.au</a><br />
        <a href="https://newpfproperty.com.au" style={{ color: G, fontWeight: 600 }}>newpfproperty.com.au</a><br />
        <button style={{ ...s.link, marginTop: 6 }} onClick={() => { track(EVENTS.PRIVACY_VIEWED); goTo("privacy"); }}>Privacy Policy</button>
      </div>
    </div>
  );

  if (step === "form") return (
    <div style={s.app}>
      <div style={s.hdr}>
        <button style={s.back} onClick={() => goTo("home")}>← Back</button>
        <div style={s.hdrLogo}>Fair Offer</div>
        <div style={s.hdrSub}>Property Price Check</div>
      </div>
      <div style={s.sec}>
        <p style={{ fontSize: 21, fontWeight: 900, marginBottom: 5, letterSpacing: "-.5px" }}>Check this property</p>
        <p style={{ fontSize: 14, color: MD, marginBottom: 22, lineHeight: 1.5 }}>Enter the details to get your free price check and negotiation strategy.</p>
        {error && <div style={s.err}>{error}</div>}
        <div style={s.fg}><label style={s.lbl}>Melbourne Suburb</label><input style={s.inp} placeholder="e.g. Hawthorn, Bentleigh, Frankston" value={form.suburb} onChange={e => setForm({ ...form, suburb: e.target.value })} /></div>
        <div style={{ ...s.row, ...s.fg }}>
          <div><label style={s.lbl}>Property Type</label><select style={s.sel} value={form.propertyType} onChange={e => setForm({ ...form, propertyType: e.target.value })}><option value="house">House</option><option value="unit">Unit / Apt</option></select></div>
          <div><label style={s.lbl}>Bedrooms</label><select style={s.sel} value={form.bedrooms} onChange={e => setForm({ ...form, bedrooms: e.target.value })}>{[1,2,3,4,5].map(n => <option key={n} value={n}>{n} bed</option>)}</select></div>
        </div>
        {form.propertyType === "house" && (
          <div style={s.fg}>
            <label style={s.lbl}>Land Size</label>
            <div style={{ display: "flex", gap: 8 }}>
              {[["under300","<300sqm"],["300to500","300–500"],["500to700","500–700"],["700plus","700sqm+"]].map(([val, label]) => (
                <button key={val} style={form.landSize === val ? s.landBtnActive : s.landBtn} onClick={() => setForm({ ...form, landSize: val })}>{label}</button>
              ))}
            </div>
          </div>
        )}
        <div style={s.fg}><label style={s.lbl}>Asking Price</label><input style={s.inp} placeholder="e.g. 1200000" value={form.listingPrice} onChange={e => setForm({ ...form, listingPrice: e.target.value })} inputMode="numeric" /><p style={{ fontSize: 11, color: MD, marginTop: 5 }}>Enter without $ or commas</p></div>
        <button style={s.aBtn} onClick={analyse}>Analyse This Property →</button>
        <p style={{ fontSize: 11, color: MD, textAlign: "center", marginTop: 14, lineHeight: 1.5 }}>Based on Melbourne suburb median data. Not a formal valuation.</p>
      </div>
    </div>
  );

  if (step === "result" && result) {
    const rc = { high: "#C0392B", medium: AM, low: G };
    return (
      <div style={s.app}>
        <div style={{ ...s.hdr, background: result.pos.color === "#C0392B" ? "#C0392B" : G }}>
          <button style={s.back} onClick={() => goTo("form")}>← Check another</button>
          <div style={s.hdrLogo}>Fair Offer</div>
          <div style={s.hdrSub}>Price Analysis</div>
        </div>
        <div style={{ background: result.pos.bg, padding: "22px 20px 18px" }}>
          <span style={{ background: "rgba(0,0,0,.08)", borderRadius: 20, padding: "4px 11px", fontSize: 11, color: result.pos.color, display: "inline-block", marginBottom: 14, fontWeight: 700 }}>
            {cap(result.suburb)} · {result.bedrooms}bd {result.propertyType}{result.propertyType === "house" ? ` · ${LAND_LABELS[result.landSize]}` : ""}
          </span>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6, color: result.pos.color }}>{result.pos.icon} Verdict</p>
          <p style={{ fontSize: 28, fontWeight: 900, letterSpacing: "-.5px", marginBottom: 3, color: result.pos.color }}>{result.pos.label}</p>
          <p style={{ fontSize: 14, color: result.pos.color, opacity: .8 }}>Listing: {fmt(result.listing)}</p>
        </div>
        <div style={s.sec}>
          <div style={s.card}>
            <p style={s.cardTitle}>Fair Value Range</p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div><p style={{ fontSize: 11, color: MD, marginBottom: 2, textTransform: "uppercase", letterSpacing: ".5px" }}>Low</p><span style={{ fontSize: 22, fontWeight: 900, color: G }}>{fmt(result.low)}</span></div>
              <span style={{ fontSize: 13, color: MD }}>—</span>
              <div style={{ textAlign: "right" }}><p style={{ fontSize: 11, color: MD, marginBottom: 2, textTransform: "uppercase", letterSpacing: ".5px" }}>High</p><span style={{ fontSize: 22, fontWeight: 900, color: DK }}>{fmt(result.high)}</span></div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10, paddingTop: 10, borderTop: "1px solid #F0EDE8" }}>
              <span style={{ fontSize: 13, color: MD }}>Listing price</span>
              <span style={{ fontSize: 16, fontWeight: 800, color: result.pos.color }}>{fmt(result.listing)}</span>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
            <div style={{ ...s.card, textAlign: "center", marginBottom: 0 }}><p style={{ fontSize: 11, color: MD, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 5 }}>Open At</p><p style={{ fontSize: 21, fontWeight: 900, color: G }}>{fmt(result.open)}</p></div>
            <div style={{ ...s.card, textAlign: "center", marginBottom: 0 }}><p style={{ fontSize: 11, color: MD, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 5 }}>Walk Away</p><p style={{ fontSize: 21, fontWeight: 900, color: "#C0392B" }}>{fmt(result.walk)}</p></div>
          </div>
          <div style={s.card}>
            <p style={s.cardTitle}>Your Negotiation Strategy</p>
            {result.strategies.map((st, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "flex-start" }}>
                <div style={{ background: G, color: "#fff", borderRadius: "50%", width: 22, height: 22, minWidth: 22, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{i + 1}</div>
                <p style={{ fontSize: 14, lineHeight: 1.6, color: DK }}>{st}</p>
              </div>
            ))}
          </div>
          <div style={s.card}>
            <p style={s.cardTitle}>Market Context</p>
            {[["Competition", cap(result.data.competition)], ["Avg. Days on Market", `${result.data.daysOnMarket} days`], ["Annual Growth", `${result.data.growth}%`]].map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #F0EDE8", fontSize: 14 }}>
                <span style={{ color: MD }}>{l}</span><span style={{ fontWeight: 700 }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={s.card}>
            <p style={s.cardTitle}>Risk Flags</p>
            {result.risks.map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 9, marginBottom: 10, alignItems: "flex-start" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: rc[r.level], marginTop: 5, minWidth: 8 }} />
                <p style={{ fontSize: 13, lineHeight: 1.5, color: DK }}>{r.text}</p>
              </div>
            ))}
          </div>
          {leadState !== "sent" ? (
            <div style={s.ctaCard}>
              <p style={{ fontSize: 19, fontWeight: 900, color: "#fff", marginBottom: 7 }}>{result.needsPro ? "This deal needs expert eyes." : "Want a second opinion?"}</p>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,.8)", lineHeight: 1.6, marginBottom: 18 }}>{result.needsPro ? "This property has characteristics that typically need professional negotiation. Book a free NewPF consultation — no obligation." : "Book a free consultation with NewPF and we'll pressure-test this deal with you."}</p>

              {leadError && <div style={s.ctaErr}>{leadError}</div>}

              <input style={s.ctaInp} placeholder="Your name" value={lead.name} onChange={e => setLead({ ...lead, name: e.target.value })} autoComplete="name" />
              <input style={s.ctaInp} placeholder="Your email" value={lead.email} onChange={e => setLead({ ...lead, email: e.target.value })} type="email" inputMode="email" autoComplete="email" />
              <input style={s.ctaInp} placeholder="Your phone (optional)" value={lead.phone} onChange={e => setLead({ ...lead, phone: e.target.value })} type="tel" inputMode="tel" autoComplete="tel" />

              {/* Honeypot: hidden from people, irresistible to bots. */}
              <input
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={lead.company}
                onChange={e => setLead({ ...lead, company: e.target.value })}
              />

              <label style={s.consentRow}>
                <input type="checkbox" style={s.consentBox} checked={lead.consent} onChange={e => setLead({ ...lead, consent: e.target.checked })} />
                <span style={s.consentTxt}>
                  I agree to Fair Offer and NewPF Business Group contacting me about this property enquiry, and I have read the{" "}
                  <button style={{ ...s.link, color: "#fff" }} onClick={(e) => { e.preventDefault(); track(EVENTS.PRIVACY_VIEWED); goTo("privacy"); }}>Privacy Policy</button>.
                </span>
              </label>

              <button style={{ ...s.ctaBtn, opacity: leadState === "sending" ? 0.6 : 1 }} onClick={sendLead} disabled={leadState === "sending"}>
                {leadState === "sending" ? "Sending…" : "Book Free Consultation →"}
              </button>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,.55)", textAlign: "center", marginTop: 10 }}>Free. No obligation. Buyer side only.</p>
            </div>
          ) : (
            <div style={{ ...s.ctaCard, textAlign: "center" }}>
              <p style={{ fontSize: 36, marginBottom: 10 }}>✓</p>
              <p style={{ fontSize: 19, fontWeight: 900, color: "#fff", marginBottom: 8 }}>Request received</p>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,.8)", lineHeight: 1.5 }}>Erhan will be in touch shortly on the details you provided. Nothing else to do.</p>
            </div>
          )}

          {/* Price probe. Measures willingness to pay before payments exist. */}
          {probe !== "sent" ? (
            <div style={s.card}>
              <p style={s.cardTitle}>Go deeper</p>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: DK, marginBottom: 14 }}>
                A full report with comparable sales, a suburb deep-dive, and a written negotiation script for this property.
              </p>
              {probe === "idle" ? (
                <button style={s.probeBtn} onClick={openProbe}>
                  Get the full report — ${(PREMIUM_PROBE_PRICE_CENTS / 100).toFixed(0)}
                </button>
              ) : (
                <div>
                  <div style={{ background: "#FDF3E7", border: "1px solid #F2DCC0", borderRadius: 8, padding: "11px 13px", fontSize: 13, color: "#8A5A08", lineHeight: 1.5, marginBottom: 12 }}>
                    <strong>Not available yet — and you won't be charged.</strong> We're building this now. Leave your email and we'll let you know when it's ready.
                  </div>
                  {probeError && <div style={s.err}>{probeError}</div>}
                  <input style={{ ...s.inp, marginBottom: 10 }} placeholder="Your email (optional)" value={probeEmail} onChange={e => setProbeEmail(e.target.value)} type="email" inputMode="email" />
                  <button style={s.aBtn} onClick={sendProbe}>Notify me</button>
                </div>
              )}
            </div>
          ) : (
            <div style={s.card}>
              <p style={s.cardTitle}>Go deeper</p>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: DK }}>
                ✓ Noted — we'll be in touch when the full report is ready. You have not been charged.
              </p>
            </div>
          )}

          {/* Exit questions. At Phase 0 sample sizes these matter as much as the rates. */}
          {!feedbackSent ? (
            <div style={s.card}>
              <p style={s.cardTitle}>Two quick questions</p>
              <p style={{ fontSize: 14, color: DK, marginBottom: 10 }}>Was this useful?</p>
              <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                <button style={s.pill} onClick={() => sendFeedback(true, wouldPay)}>Yes, useful</button>
                <button style={s.pill} onClick={() => sendFeedback(false, wouldPay)}>Not really</button>
              </div>
              <p style={{ fontSize: 14, color: DK, marginBottom: 10 }}>What would you pay for a full report?</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["Nothing", "$19", "$29", "$49", "$99+"].map(v => (
                  <button
                    key={v}
                    style={wouldPay === v ? { ...s.pill, borderColor: G, background: "#E6F4ED", color: G } : s.pill}
                    onClick={() => setWouldPay(v)}
                  >{v}</button>
                ))}
              </div>
            </div>
          ) : (
            <div style={s.card}>
              <p style={{ fontSize: 14, color: MD }}>Thanks — that genuinely helps.</p>
            </div>
          )}

          <div style={s.footer}>
            Fair Offer is built by <a href="https://newpfproperty.com.au" style={{ color: G, fontWeight: 600 }}>NewPF Business Group</a><br />
            Buyer-side · Melbourne · Fixed fee only<br />
            Estimates based on public suburb median data. Not a formal valuation.<br />
            <button style={{ ...s.link, marginTop: 6 }} onClick={() => { track(EVENTS.PRIVACY_VIEWED); goTo("privacy"); }}>Privacy Policy</button>
          </div>
        </div>
      </div>
    );
  }

  if (step === "privacy") return (
    <div style={s.app}>
      <div style={s.hdr}>
        <button style={s.back} onClick={() => goTo(result ? "result" : "home")}>← Back</button>
        <div style={s.hdrLogo}>Fair Offer</div>
        <div style={s.hdrSub}>Privacy Policy</div>
      </div>
      <div style={s.sec}>
        <p style={{ fontSize: 12, color: MD, marginBottom: 18 }}>Last updated 28 July 2026</p>

        <p style={s.legalP}>
          Fair Offer is operated by NewPF Business Group. This policy explains what we collect when
          you use the Fair Offer property price check, and what we do with it. We handle personal
          information in accordance with the Australian Privacy Principles under the Privacy Act 1988 (Cth).
        </p>

        <p style={s.legalH}>What we collect</p>
        <p style={s.legalP}>
          <strong>When you run a price check:</strong> the suburb, property type, bedrooms, land size
          and asking price you enter. This is not personal information and is not linked to your identity.
        </p>
        <p style={s.legalP}>
          <strong>When you request a consultation:</strong> your name, email address and (if you provide
          it) your phone number, together with the property details of the analysis you were viewing.
        </p>
        <p style={s.legalP}>
          <strong>Automatically:</strong> anonymous usage analytics — which screens you visit and which
          buttons you use — so we can understand how the tool is used and improve it. We do not send
          your name, email or phone number to our analytics provider.
        </p>

        <p style={s.legalH}>How we use it</p>
        <p style={s.legalP}>
          We use your contact details only to respond to your enquiry about buying property, and to
          follow up about that enquiry. We use property and usage data to improve the accuracy of our
          estimates and the design of the product.
        </p>
        <p style={s.legalP}>
          <strong>We do not sell your personal information.</strong> We will not pass your details to a
          third party without telling you first and obtaining your consent, except where we are
          required to by law.
        </p>

        <p style={s.legalH}>Where it is stored</p>
        <p style={s.legalP}>
          Enquiries are stored in a hosted database and are accessible only to NewPF Business Group
          staff. Some of our service providers store data outside Australia. We take reasonable steps
          to protect your information from misuse, loss and unauthorised access.
        </p>

        <p style={s.legalH}>Accessing, correcting or deleting your information</p>
        <p style={s.legalP}>
          You can ask us for a copy of the personal information we hold about you, ask us to correct
          it, or ask us to delete it. Email{" "}
          <a href="mailto:erhan@newpfproperty.com.au" style={{ color: G, fontWeight: 600 }}>erhan@newpfproperty.com.au</a>{" "}
          and we will respond within a reasonable period. You can also ask us to stop contacting you
          at any time.
        </p>

        <p style={s.legalH}>About the estimates</p>
        <p style={s.legalP}>
          Fair Offer produces an automated estimate based on public suburb median data. It is
          general information only. <strong>It is not a formal valuation</strong>, not a property
          appraisal, and not personal financial, legal or investment advice. It does not take account
          of your objectives or financial situation. Always obtain independent professional advice, a
          building and pest inspection, and legal review of the vendor statement before you buy.
        </p>

        <p style={s.legalH}>Complaints</p>
        <p style={s.legalP}>
          If you have a privacy concern, contact us first at the address above. If you are not
          satisfied with our response, you can contact the Office of the Australian Information
          Commissioner at oaic.gov.au.
        </p>

        <div style={{ ...s.footer, marginTop: 10 }}>
          NewPF Business Group · <a href="mailto:erhan@newpfproperty.com.au" style={{ color: G, fontWeight: 600 }}>erhan@newpfproperty.com.au</a>
        </div>
      </div>
    </div>
  );

  return null;
}


