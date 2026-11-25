# Historical claims: verification status

The canonical register is `js/content/sources.js`. The game shows it under each claim's **Sources** link and on the About page.

## What was done
On 2026-10-25, every claim was checked against search results that summarized or quoted the listed institutional or specialist pages. Direct page fetches were **blocked** in the build environment: WebFetch failed with DNS `ENOTFOUND`, and the HTTPS proxy refused CONNECT with 403. So every claim is marked `search-checked`, and the game says "full-page review pending before release".

## Claims and sources
| ID | Kind | Claim (short) | Sources |
|---|---|---|---|
| B1 | fact | Kool Herc, Aug 1973, 1520 Sedgwick Ave rec room, organized by Cindy Campbell; often cited as one starting point | Smithsonian Magazine; Britannica "DJ Kool Herc" |
| B2 | fact | Two copies of a record to extend the break ("merry-go-round") | Britannica; Rock & Roll Hall of Fame |
| B3 | fact | b-boys and b-girls | Britannica (Herc; Break dancing) |
| B4 | fact | Grandmaster Flash's "quick mix theory" | NPR Fresh Air 2005; Smithsonian turntable object |
| B5 | disputed | Grand Wizzard Theodore credited with the scratch, mid-1970s, from his own accounts | OUP Blog (Mark Katz); NPR 2023 |
| B6 | fact | Many communities, no single inventor | Smithsonian NMAH "The sazón in hip-hop"; NPR 2023 |
| H1 | fact | Son vs rumba clave differ by one stroke | Berklee PULSE; Smithsonian Folkways lesson |
| H2 | fact | 3-2 / 2-3 = which side comes first | Berklee PULSE |
| H3 | fact | Son clave in son and most salsa; rumba clave in rumba | Berklee PULSE; Smithsonian Folkways |
| C1 | fact | Chicago, Frankie Knuckles, the Warehouse (1977), name "commonly traced" | City of Chicago landmark notice; NPR 2014 |
| C2 | fact | 808/909, four-on-the-floor, "often" offbeat hats | Roland TR-909 Story; WTTW |
| C3 | fact | Black, Latino and gay club communities | WTTW Chicago Stories; NPR 2023 |
| T1 | fact | TR-808 released 1980, analog synthesis | Roland TR-808 Story |
| T2 | fact | Not a big seller at first, discontinued early 1980s, later central to many styles | Roland; NPR 2017 |
| W1 | fact | Waltz in 3/4 from the Ländler, 19th-century Vienna | Britannica (Waltz; Ländler) |
| W2 | fact | "The Blue Danube" (1867) | Britannica |
| W3 | fact | Close hold shocked some people | Britannica (Waltz; Viennese waltz) |
| K1 | fact | Reggae grew up mainly in Western Kingston among marginalized communities; social commentary, catharsis, praise; UNESCO inscription 2018. Page says nothing about dub. | UNESCO ICH |
| K2 | fact | 1970s dub versions: instruments and vocals phased in and out, repeats and echoes added; developed by several producers; many releases had a dub version | Charters, *A Language of Song* (2009), pp. 222–223; CU Boulder CAAAS ep. 45 |
| K3 | fact | Dub as collective practice, studio as instrument; King Tubby, Lee "Scratch" Perry, Errol Thompson among many | CU Boulder CAAAS ep. 45; Charters |
| L1 | fact | Afrobeat began in Lagos in the late 1960s; borrowed from American jazz, funk and soul, mixed with local rhythms and styles | NPR 2000 "Afrobeat" |
| L2 | fact | Fela Kuti created Afrobeat in the late 1960s with the key collaboration of drummer Tony Allen (polyrhythms) | NPR Fresh Air 2010 (Milo Miles) |

K1–K3 were checked on 2026-11-21 by reading the pages themselves (status `page-verified`). Charters' pages were read from the Library of Congress e-book PDF. No single inventor or exact first date is claimed; the CU page notes that discography dates conflict.

L1–L2 were checked on 2026-11-25 by reading the NPR pages themselves (status `page-verified`). Call and response and interlocking parts are explained in the Lagos activity as plain teaching text, not as a history claim: no reachable page confirmed them for Afrobeat specifically. The Lagos pattern is the game's own and is presented as one idea, not all of Afrobeat.

URLs are in `js/content/sources.js`.

## Clave positions
The one-based 16-pulse targets were derived and cross-checked against the standard two-bar forms, with 2-3 being 3-2 rotated by 8 pulses. Unit tests check the rotation and the single-stroke son/rumba difference. A specialist page listing the rumba positions directly was not reachable.

## Production-content gap (must close before release)
1. Open every listed page and confirm the wording, especially B1 (Smithsonian "recreation room … West Bronx") and any quoted phrase.
2. Flip each claim's `status` to `page-verified`.
3. Have the clave demonstrations and notation reviewed by a specialist.
4. Review the cultural framing of the Havana and Chicago text with community or specialist reviewers.

## Game-fiction boundaries
- Mentors are fictional and labelled "Fictional mentor". They never present themselves as witnesses.
- No quotations are invented.
- Required quiz answers do not depend on disputed dates or tempo ranges.
- The 122 BPM Chicago demo tempo is described as a game choice.
