// Shared constants. Pure: no DOM, audio or storage access.

export const APP_NAME = 'Drop the Beat';
export const APP_VERSION = '0.2.11-test';
// Schema version is independent of the application version.
export const SCHEMA_VERSION = 1;

export const FORMAT_WORKSPACE = 'drop-the-beat.workspace';
export const FORMAT_CODE = 'drop-the-beat.code';

export const STORAGE_KEYS = Object.freeze({
  primary: 'drop-the-beat.save.v1',
  backup: 'drop-the-beat.backup.v1',
  quarantine: 'drop-the-beat.quarantine.v1',
});
// Legacy keys are never written or removed. Listed only so code can refuse them.
export const LEGACY_KEY_PREFIX = 'riffcity.';

// Timing: 96 ticks per quarter note.
export const PPQ = 96;
export const SIXTEENTH = 24;
export const EIGHTH = 48;

// −1 dBFS sample-peak ceiling.
export const CEILING = Math.pow(10, -1 / 20); // 0.891250938...

export const TRACK_IDS = Object.freeze(['kick', 'snare', 'clap', 'hatC', 'hatO', 'perc', 'bass', 'melody', 'harmony']);
export const DRUM_TRACKS = Object.freeze(['kick', 'snare', 'clap', 'hatC', 'hatO', 'perc']);
export const PITCHED_TRACKS = Object.freeze(['bass', 'melody', 'harmony']);
export const MONO_TRACKS = Object.freeze(['bass', 'melody']);

export const TRACK_LABELS = Object.freeze({
  kick: 'Kick',
  snare: 'Snare',
  clap: 'Clap',
  hatC: 'Closed hat',
  hatO: 'Open hat',
  perc: 'Percussion',
  bass: 'Bass',
  melody: 'Melody',
  harmony: 'Harmony',
});

export const SECTION_ROLES = Object.freeze(['intro', 'verse', 'chorus', 'bridge', 'break', 'outro', 'other']);
export const ROLE_LABELS = Object.freeze({
  intro: 'Intro', verse: 'Verse', chorus: 'Chorus', bridge: 'Bridge', break: 'Break', outro: 'Outro', other: 'Other',
});

export const SAVE = Object.freeze({ SAVED: 'SAVED', NOT_WRITTEN: 'NOT_WRITTEN', UNKNOWN: 'UNKNOWN' });
