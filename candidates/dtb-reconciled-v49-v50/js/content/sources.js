// Claim-to-source register for historical teaching text. See docs/SOURCES.md.
//
// VERIFICATION STATUS (development build): every claim below was checked against search
// results that summarize or quote the listed pages. Direct page fetches were blocked in the
// build environment (DNS failure / proxy refusal), so each claim is marked 'search-checked'
// rather than 'page-verified'. Production release requires opening each page and confirming
// the wording (docs/SOURCES.md lists exactly what to check).
export const VERIFICATION_LEVELS = Object.freeze({
  'search-checked': 'Checked against search summaries of the sources below; full-page review pending before release.',
  'page-verified': 'Confirmed by reading the source pages.',
});

export const CLAIMS = Object.freeze({
  B1: {
    kind: 'fact',
    text: 'In August 1973, DJ Kool Herc played a back-to-school party organized by his sister Cindy Campbell in the recreation room of 1520 Sedgwick Avenue in the Bronx. It is often cited as one starting point of hip hop.',
    status: 'search-checked',
    note: 'The exact date (often given as August 11) comes from participants’ memories. Hip hop grew in many places; this party is one key event, not the single birthplace.',
    sources: [
      { title: 'How Hip-Hop Was Born 50 Years Ago at a Block Party in the Bronx', publisher: 'Smithsonian Magazine', url: 'https://www.smithsonianmag.com/smithsonian-institution/how-the-block-party-became-an-urban-phenomenon-180980560/' },
      { title: 'DJ Kool Herc', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/biography/Kool-Herc' },
    ],
  },
  B2: {
    kind: 'fact',
    text: 'Herc saw dancers go wild during the instrumental break of funk and soul records. He used two copies of the same record on two turntables to repeat and extend the break, a technique he called the “merry-go-round”.',
    status: 'search-checked',
    note: 'The name and story come from Herc’s own accounts; he dated it to 1972 or 1973 in different interviews.',
    sources: [
      { title: 'DJ Kool Herc', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/biography/Kool-Herc' },
      { title: 'DJ Kool Herc (inductee page)', publisher: 'Rock & Roll Hall of Fame', url: 'https://rockhall.com/inductees/dj-kool-herc/' },
    ],
  },
  B3: {
    kind: 'fact',
    text: 'Dancers who danced during the breaks became known as b-boys and b-girls.',
    status: 'search-checked',
    sources: [
      { title: 'DJ Kool Herc', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/biography/Kool-Herc' },
      { title: 'Break dancing', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/art/break-dance' },
    ],
  },
  B4: {
    kind: 'fact',
    text: 'Grandmaster Flash worked out precise ways of cutting between two copies of a break in time — he called it his “quick mix theory”.',
    status: 'search-checked',
    note: 'Often spelled “Quik Mix Theory”. Descriptions come mainly from Flash himself.',
    sources: [
      { title: 'DJ and Hip-Hop Pioneer Grandmaster Flash (Fresh Air)', publisher: 'NPR', url: 'https://www.npr.org/2005/08/29/4821652/dj-and-hip-hop-pioneer-grandmaster-flash' },
      { title: 'Turntable Used by Grandmaster Flash', publisher: 'Smithsonian', url: 'https://music.si.edu/object-day/turntable-used-grandmaster-flash' },
    ],
  },
  B5: {
    kind: 'disputed',
    text: 'Grand Wizzard Theodore is widely credited with discovering the scratch in the mid-1970s. The story comes mostly from his own telling, and the year and his age differ between accounts.',
    status: 'search-checked',
    sources: [
      { title: 'Twelve crucial moments in hip-hop DJ history (Mark Katz)', publisher: 'OUP Blog', url: 'https://blog.oup.com/2012/05/twelve-crucial-moments-in-hip-hop-dj-history/' },
      { title: 'In 1977, a 12-year-old invented record scratching and changed hip-hop forever', publisher: 'NPR', url: 'https://www.npr.org/2023/12/09/1218415793/in-1977-a-12-year-old-invented-record-scratching-and-changed-hip-hop-forever' },
    ],
  },
  B6: {
    kind: 'fact',
    text: 'Hip hop grew out of many people and communities in the Bronx — including African American, Puerto Rican, Jamaican and other Caribbean communities — rather than a single inventor.',
    status: 'search-checked',
    sources: [
      { title: 'The sazón in hip-hop', publisher: 'Smithsonian National Museum of American History', url: 'https://americanhistory.si.edu/explore/stories/sazon-hip-hop' },
      { title: 'As hip-hop turns 50, reflecting on the role Latin artists played', publisher: 'NPR', url: 'https://www.npr.org/2023/08/11/1193393702/as-hip-hop-turns-50-reflecting-on-the-role-latin-artists-played' },
    ],
  },
  H1: {
    kind: 'fact',
    text: 'Clave is a key rhythm pattern in Afro-Cuban music. Son clave and rumba clave differ by one stroke: in rumba clave, the last stroke of the three-side comes one eighth note later (counted across two bars).',
    status: 'search-checked',
    sources: [
      { title: 'The Clave', publisher: 'Berklee PULSE', url: 'https://pulse.berklee.edu/?id=4&lesson=14' },
      { title: 'Braiding Rhythms: The Role of Bell Patterns in West African and Afro-Caribbean Music (lesson plan)', publisher: 'Smithsonian Folkways', url: 'https://folkways.si.edu/braiding-rhythms-the-role-of-bell-patterns-in-west-african-and-afro-caribbean-music/tools-for-teaching/smithsonian' },
    ],
  },
  H2: {
    kind: 'fact',
    text: 'Clave has a three-stroke side and a two-stroke side. Playing it “3-2” or “2-3” means which side comes first, to fit the song. Both son and rumba clave can be played either way.',
    status: 'search-checked',
    note: 'The 3-2 / 2-3 labels are mostly a US teaching convention; musicians sometimes disagree about which a song uses.',
    sources: [{ title: 'The Clave', publisher: 'Berklee PULSE', url: 'https://pulse.berklee.edu/?id=4&lesson=14' }],
  },
  H3: {
    kind: 'fact',
    text: 'Son clave is the usual clave in son and most salsa. Rumba clave is the usual clave in rumba.',
    status: 'search-checked',
    sources: [
      { title: 'The Clave', publisher: 'Berklee PULSE', url: 'https://pulse.berklee.edu/?id=4&lesson=14' },
      { title: 'Braiding Rhythms (lesson plan)', publisher: 'Smithsonian Folkways', url: 'https://folkways.si.edu/braiding-rhythms-the-role-of-bell-patterns-in-west-african-and-afro-caribbean-music/tools-for-teaching/smithsonian' },
    ],
  },
  C1: {
    kind: 'fact',
    text: 'House music took shape in Chicago in the late 1970s and early 1980s. Frankie Knuckles was the resident DJ at the Warehouse, which opened in 1977; the name “house” is commonly traced to the club.',
    status: 'search-checked',
    note: 'Britannica says the term is “believed to be” derived from the club; accounts differ on exactly how the name spread.',
    sources: [
      { title: 'Birthplace of House Music Designated as Chicago Landmark', publisher: 'City of Chicago', url: 'https://www.chicago.gov/city/en/depts/dcd/provdrs/hist/news/2023/june/landmark-status-approved-for--the-warehouse--building--known-as-.html' },
      { title: 'How Frankie Knuckles Became The Godfather Of House Music', publisher: 'NPR', url: 'https://www.npr.org/2014/04/02/298328965/how-frankie-knuckles-became-the-godfather-of-house-music' },
    ],
  },
  C2: {
    kind: 'fact',
    text: 'Chicago producers used drum machines such as Roland’s TR-808 and TR-909. A steady kick on every beat — “four on the floor” — is a hallmark of house, often with hi-hats on the offbeats.',
    status: 'search-checked',
    note: 'The offbeat hi-hat detail is standard in descriptions of the style but was not found in an institutional source; it is worded as “often”.',
    sources: [
      { title: 'The TR-909 Story', publisher: 'Roland', url: 'https://www.roland.com/global/promos/roland_tr-909/' },
      { title: 'The Beat Goes On and On: Chicago House Music in the ’80s', publisher: 'WTTW', url: 'https://www.wttw.com/remembering-chicago/beat-goes-and-chicago-house-music-80s' },
    ],
  },
  C3: {
    kind: 'fact',
    text: 'Black, Latino and gay club communities in Chicago were at the heart of house music.',
    status: 'search-checked',
    sources: [
      { title: 'How a Group of Chicago Friends Laid the Foundation for the House Music Movement', publisher: 'WTTW Chicago Stories', url: 'https://www.wttw.com/chicago-stories/house-music/foundation-for-the-house-music-movement' },
      { title: 'From the Warehouse to the world: Chicago and the birth of house music', publisher: 'NPR', url: 'https://www.npr.org/2023/03/02/1160484070/chicago-birth-of-house-music' },
    ],
  },
  T1: {
    kind: 'fact',
    text: 'Roland released the TR-808 Rhythm Composer in 1980. It made its sounds with analog circuits (synthesis) rather than recorded samples.',
    status: 'search-checked',
    note: 'Roland pages give slightly different production dates; 1980 is the usual launch year.',
    sources: [{ title: 'The TR-808 Story', publisher: 'Roland', url: 'https://www.roland.com/us/promos/roland_tr-808/' }],
  },
  T2: {
    kind: 'fact',
    text: 'The TR-808 was not a big seller at first and was discontinued in the early 1980s, but its sounds — especially its long, booming kick — became central to hip hop, electro, house and many later styles.',
    status: 'search-checked',
    sources: [
      { title: 'The TR-808 Story', publisher: 'Roland', url: 'https://www.roland.com/us/promos/roland_tr-808/' },
      { title: 'Ikutaro Kakehashi, Founder Of Roland, Dies At 87', publisher: 'NPR', url: 'https://www.npr.org/sections/therecord/2017/04/02/522328217/ikutaro-kakehashi-founder-of-roland-drum-machines-dies-at-87' },
    ],
  },
  W1: {
    kind: 'fact',
    text: 'The waltz is a turning couple dance in triple meter (3/4). It grew from Austrian and southern German folk dances such as the Ländler in the 1700s and became the great ballroom dance of 19th-century Vienna.',
    status: 'search-checked',
    sources: [
      { title: 'Waltz', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/art/waltz' },
      { title: 'Ländler', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/art/Landler' },
    ],
  },
  W2: {
    kind: 'fact',
    text: 'Johann Strauss II’s “The Blue Danube” (1867) is one of the most famous waltzes.',
    status: 'search-checked',
    sources: [{ title: 'The Blue Danube', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/topic/The-Blue-Danube' }],
  },
  W3: {
    kind: 'fact',
    text: 'When the waltz spread, its close hold and spinning couples shocked some people.',
    status: 'search-checked',
    sources: [
      { title: 'Waltz', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/art/waltz' },
      { title: 'Viennese waltz', publisher: 'Encyclopaedia Britannica', url: 'https://www.britannica.com/art/Viennese-waltz' },
    ],
  },
  K1: {
    kind: 'fact',
    text: 'Reggae grew up mainly in Western Kingston, Jamaica, in neighborhoods that were home to people pushed to the margins. It became a way to comment on society, to let feelings out and to praise God. In 2018 UNESCO added the reggae music of Jamaica to its list of the world’s living heritage.',
    status: 'page-verified',
    note: 'UNESCO’s page is about reggae as a whole; it does not discuss dub.',
    sources: [{ title: 'Reggae music of Jamaica (inscribed 2018, Representative List)', publisher: 'UNESCO Intangible Cultural Heritage', url: 'https://ich.unesco.org/en/RL/reggae-music-of-jamaica-01398' }],
  },
  K2: {
    kind: 'fact',
    text: 'In the 1970s, several adventurous Kingston producers made dub versions of their records. Instruments, and even the lead vocal, dropped in and out of the mix, and repeats and echoes were added to the words and the rhythm. Many new records came with a dub version.',
    status: 'page-verified',
    note: 'From a writer who heard Kingston musicians in those years. No single inventor or exact first date is claimed.',
    sources: [{ title: 'A Language of Song: Journeys in the Musical World of the African Diaspora (2009), “Reggae Is a New Bag”, pp. 222–223', publisher: 'Samuel Charters, Duke University Press (Library of Congress e-book)', url: 'https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/93/41/2020719341/2020719341.pdf' }, { title: 'Episode 45. Dub: The Golden Age of Dub Reggae, 1973–1983', publisher: 'Center for African & African American Studies, University of Colorado Boulder', url: 'https://www.colorado.edu/center/caaas/podcast/episodes/episode-45-dub-golden-age-dub-reggae-1973-1983' }],
  },
  K3: {
    kind: 'fact',
    text: 'Dub was teamwork: producers ran the session, musicians built the riddim, and engineers took the recording apart and put it back together, using the studio itself as an instrument. King Tubby, Lee “Scratch” Perry and Errol Thompson were among the many who did it.',
    status: 'page-verified',
    note: 'Many people shaped dub at once; release dates in old discographies often disagree.',
    sources: [{ title: 'Episode 45. Dub: The Golden Age of Dub Reggae, 1973–1983', publisher: 'Center for African & African American Studies, University of Colorado Boulder', url: 'https://www.colorado.edu/center/caaas/podcast/episodes/episode-45-dub-golden-age-dub-reggae-1973-1983' }, { title: 'A Language of Song: Journeys in the Musical World of the African Diaspora (2009), “Reggae Is a New Bag”, pp. 222–223', publisher: 'Samuel Charters, Duke University Press (Library of Congress e-book)', url: 'https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/93/41/2020719341/2020719341.pdf' }],
  },
  L1: {
    kind: 'fact',
    text: 'Afrobeat began in Lagos, Nigeria, in the late 1960s. It borrowed a lot from American jazz, funk and soul and mixed in local rhythms and styles.',
    status: 'page-verified',
    note: 'One short pattern in this game cannot stand for all of Afrobeat.',
    sources: [{ title: 'Afrobeat (2000)', publisher: 'NPR', url: 'https://www.npr.org/2000/12/06/1115091/afrobeat' }],
  },
  L2: {
    kind: 'fact',
    text: 'In the late 1960s, bandleader Fela Kuti created the style called Afrobeat, with the key collaboration of his drummer, Tony Allen, known for his polyrhythms: several rhythms played at once.',
    status: 'page-verified',
    note: 'Many musicians played in these bands; the game names only the two the source names.',
    sources: [{ title: 'Beyond Fela Kuti, The Enduring Appeal Of Afrobeat (Milo Miles, 2010)', publisher: 'NPR Fresh Air', url: 'https://www.npr.org/2010/06/21/127853859/beyond-fela-kuti-the-enduring-appeal-of-afrobeat' }],
  },
});
