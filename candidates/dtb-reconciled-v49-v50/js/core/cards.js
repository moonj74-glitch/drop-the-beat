// The Sound Cards collection. Pure. A card joins your collection when you finish its stop
// (or, for drum machines, its lesson step). Owning a card is worked out from progress and
// never stored, so it survives Save Codes and restores. The four lesson cards are the very
// cards the lessons show; the Kingston card is the only new one. Card ids are stable.
import { stepDef } from '../content/lessons.js';
import { stopStatus } from './progress.js';
import { isStepDone } from './workspace.js';
import { dubCreation, fullPlan, dubDone } from './dub.js';

const stopDone = (ws, id) => Object.values(stopStatus(ws, id).phases).every(Boolean);
const lessonCard = (ref) => stepDef(ref).blocks.find((b) => b.type === 'card');

// The demo dubs the game's own riddim: bar 2 drums and bass only, an echo throw in bar 4.
const demoPlan = (() => {
  const p = fullPlan();
  p.skank[1] = false; p.melody[1] = false; p.melody[2] = false; p.echo[3] = true;
  return p;
})();
const DUB_CARD = Object.freeze({
  id: 'card', type: 'card', title: 'Sound Card: dub', claims: ['K2', 'K3'],
  text: 'Dub is a remix made at the mixing desk: parts drop out and come back, and echoes fill the space they leave. King Tubby was one of the best-known dubbers, among many in 1970s Kingston. This demo is the game’s own riddim, dubbed by the game, not a recording.',
  demo: dubCreation(demoPlan, 'card/dub'), scope: 'arrangement', loops: 1, label: 'Play the dub demo',
});

export const CARDS = Object.freeze([
  { id: 'break', place: 'The Bronx', how: 'Finish the Bronx stop (inside Block Party).', block: lessonCard('block/start'), earned: (ws) => stopDone(ws, 'bronx') },
  { id: 'clave', place: 'Havana', how: 'Finish the Havana stop (inside Rhythm Junction).', block: lessonCard('junction/sync'), earned: (ws) => stopDone(ws, 'havana') },
  { id: 'house', place: 'Chicago', how: 'Finish the Chicago house stop.', block: lessonCard('stop/chicago'), earned: (ws) => stopDone(ws, 'chicago') },
  { id: 'machines', place: 'Studio Time', how: 'Finish the Drum machines step in Studio Time.', block: lessonCard('studio/tr808'), earned: (ws) => isStepDone(ws, 'studio/tr808') },
  { id: 'dub', place: 'Kingston', how: 'Finish the Kingston dub bonus stop.', block: DUB_CARD, earned: dubDone },
]);

export const ownedCards = (ws) => CARDS.filter((c) => c.earned(ws)).map((c) => c.id);
