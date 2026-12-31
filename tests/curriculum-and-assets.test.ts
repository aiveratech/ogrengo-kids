import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PRE_A1_KIDS_UNITS, PRE_A1_KIDS_VOCAB } from '../src/data/preA1KidsAdapter.ts';
import {
  ANIMAL_ASSET_MAP,
  PRE_A1_COLOR_SWATCHES,
  PRE_A1_WORD_LEXICON,
  getAnimalIllustrationUrl,
  getPreA1WordMeta,
  normalizePreA1Word,
} from '../src/data/preA1Lexicon.ts';
import { ILLUSTRATED_WORD_SLUGS } from '../src/components/WordIllustration.tsx';
import { CURRICULUM_UNITS } from '../src/data/curriculum.ts';

const root = process.cwd();

test('Pre-A1 Kids curriculum covers all 22 foundational categories without unitNumber collisions', () => {
  assert.equal(PRE_A1_KIDS_UNITS.length, 22);

  const unitNumbers = new Set(PRE_A1_KIDS_UNITS.map((u) => u.unitNumber));
  assert.equal(unitNumbers.size, 22);

  const expectedIds = [
    'u_kids_pre-a1-colors-micro-sessions-v1',
    'u_kids_pre-a1-animals-micro-sessions-v1',
    'u_kids_pre-a1-numbers-micro-sessions-v1',
    'u_kids_pre-a1-shapes-micro-sessions-v1',
    'u_kids_pre-a1-body-parts-micro-sessions-v1',
    'u_kids_pre-a1-family-micro-sessions-v1',
    'u_kids_pre-a1-food-drinks-micro-sessions-v1',
    'u_kids_pre-a1-drinks-micro-sessions-v1',
    'u_kids_pre-a1-clothes-micro-sessions-v1',
    'u_kids_pre-a1-toys-micro-sessions-v1',
    'u_kids_pre-a1-school-micro-sessions-v1',
    'u_kids_pre-a1-home-micro-sessions-v1',
    'u_kids_pre-a1-nature-micro-sessions-v1',
    'u_kids_pre-a1-weather-micro-sessions-v1',
    'u_kids_pre-a1-vehicles-micro-sessions-v1',
    'u_kids_pre-a1-emotions-micro-sessions-v1',
    'u_kids_pre-a1-actions-micro-sessions-v1',
    'u_kids_pre-a1-places-micro-sessions-v1',
    'u_kids_pre-a1-everyday-objects-micro-sessions-v1',
    'u_kids_pre-a1-greetings-micro-sessions-v1',
    'u_kids_pre-a1-basic-instructions-micro-sessions-v1',
    'u_kids_pre-a1-basic-opposites-micro-sessions-v1',
  ];

  const actualIds = new Set(PRE_A1_KIDS_UNITS.map((u) => u.id));
  for (const id of expectedIds) {
    assert.ok(actualIds.has(id), `Missing unit ${id}`);
  }
  assert.ok(PRE_A1_KIDS_VOCAB.length >= 100);
});

test('Pre-A1 listening and sound_phonics exercises never leak answer displayText before selection', () => {
  for (const unit of PRE_A1_KIDS_UNITS) {
    for (const lesson of unit.lessons) {
      for (const ex of lesson.exercises) {
        if (ex.type === 'listening' || ex.type === 'sound_phonics') {
          assert.equal(ex.displayText, undefined, `Exercise ${ex.id} must not leak displayText`);
          assert.equal(ex.hidePromptDisplay, true, `Exercise ${ex.id} must set hidePromptDisplay`);
          assert.ok(Array.isArray(ex.options) && ex.options.length >= 2, `Exercise ${ex.id} needs >=2 options`);
          assert.ok(ex.options.includes(ex.answerKey), `Exercise ${ex.id} answerKey missing from options`);
        }
      }
    }
  }
});

test('Pre-A1 lessons include model_learn discovery, sound_phonics, word_matching, and memory_game activities', () => {
  const exerciseTypes = new Set<string>();
  for (const unit of CURRICULUM_UNITS) {
    for (const lesson of unit.lessons) {
      for (const ex of lesson.exercises) {
        exerciseTypes.add(ex.type);
      }
    }
  }
  for (const requiredType of ['model_learn', 'listening', 'sound_phonics', 'word_matching', 'memory_game']) {
    assert.ok(exerciseTypes.has(requiredType), `Missing exercise type '${requiredType}'`);
  }
});

test('All 24 animal assets exist on disk as valid non-truncated WebP files', () => {
  const entries = Object.entries(ANIMAL_ASSET_MAP);
  assert.equal(entries.length, 24);
  for (const [word, url] of entries) {
    assert.equal(getAnimalIllustrationUrl(word), url);
    assert.ok(getPreA1WordMeta(normalizePreA1Word(word)), `Missing lexicon metadata for ${word}`);
    const filePath = join(root, 'public', url.replace(/^\//, ''));
    assert.ok(existsSync(filePath), `Animal asset missing on disk: ${filePath}`);
    const buf = readFileSync(filePath);
    assert.ok(buf.length > 2048, `Animal asset unexpectedly small: ${filePath}`);
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
    const declaredLength = buf.readUInt32LE(4) + 8;
    assert.ok(buf.length >= declaredLength, `Animal asset WebP truncated: ${filePath}`);
  }
  assert.equal(existsSync(join(root, 'public', 'assets', 'animals', 'animal-atlas.webp')), false);
});

test('Every Pre-A1 lexicon word has dedicated illustration coverage', () => {
  const supportedNonAnimal = new Set<string>(ILLUSTRATED_WORD_SLUGS);
  for (const word of Object.keys(PRE_A1_WORD_LEXICON)) {
    const hasAnimal = Boolean(ANIMAL_ASSET_MAP[word]);
    const hasColor = Boolean(PRE_A1_COLOR_SWATCHES[word]);
    const hasDedicatedScene = supportedNonAnimal.has(word);
    assert.ok(
      hasAnimal || hasColor || hasDedicatedScene,
      `Missing dedicated illustration for Pre-A1 word: "${word}"`
    );
  }
});

test('Brand name never appears as ÖGRENGÖ, ÖğrenGO, or ÖGRENGO in application UI or docs', () => {
  const forbidden = /(ÖGRENGÖ|ÖğrenGO|ÖGRENGO|OGRENGO)/;
  const targets = [
    join(root, 'index.html'),
    join(root, 'metadata.json'),
    ...readdirSync(join(root, 'src', 'components')).map((f) => join(root, 'src', 'components', f)),
  ];
  for (const file of targets) {
    if (!existsSync(file) || !/\.(html|json|tsx?|css)$/.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    assert.equal(forbidden.test(text), false, `Forbidden brand casing found in ${file}`);
  }
});
