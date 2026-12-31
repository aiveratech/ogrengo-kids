import { useEffect, useId, useState } from 'react';
import { getAnimalIllustrationUrl, normalizePreA1Word, PRE_A1_COLOR_SWATCHES } from '../data/preA1Lexicon';
import { renderColorSplash, renderSharedDefs } from './wordVisuals/sceneUtils';
import { renderDailyObjectVisual } from './wordVisuals/visualsDaily';
import { renderPeopleAndActionsVisual } from './wordVisuals/visualsPeopleAndActions';
import { renderWorldVisual } from './wordVisuals/visualsWorld';

type Props = {
  word: string;
  size?: 'small' | 'large';
  className?: string;
  context?: string;
};

export const ILLUSTRATED_WORD_SLUGS = [
  // Food & Drinks
  'apple', 'banana', 'orange', 'egg', 'bread', 'cheese',
  'milk', 'water', 'juice', 'tea', 'lemonade', 'smoothie',
  // School & Home & Everyday Objects
  'book', 'pen', 'pencil', 'bag', 'desk',
  'house', 'home', 'door', 'window', 'bed', 'table', 'chair',
  'cup', 'spoon', 'key', 'clock', 'phone', 'lamp',
  // Numbers & Shapes
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'circle', 'oval', 'square', 'triangle', 'rectangle', 'star', 'heart', 'diamond', 'hexagon',
  // Clothes, Toys & Vehicles
  'shirt', 'trousers', 'dress', 'skirt', 'shoes', 'socks', 'hat', 'coat', 'jacket',
  'ball', 'teddy', 'teddy bear', 'doll', 'blocks', 'kite', 'puzzle', 'robot',
  'car', 'bus', 'train', 'bike', 'plane', 'boat',
  // Nature, Weather & Places
  'sun', 'sunny', 'moon', 'tree', 'flower', 'river', 'cloud', 'cloudy', 'rainy', 'windy', 'snowy', 'hot', 'cold',
  'park', 'school', 'zoo', 'shop', 'beach',
  // Family & Body Parts
  'mother', 'father', 'sister', 'brother', 'baby', 'grandma', 'grandmother', 'grandpa', 'grandfather', 'friend', 'family', 'teacher',
  'head', 'eyes', 'ears', 'nose', 'mouth', 'hands', 'arms', 'legs', 'feet',
  // Emotions & Actions
  'happy', 'sad', 'angry', 'scared', 'sleepy', 'surprised',
  'run', 'walk', 'jump', 'sleep', 'eat', 'read', 'sit', 'stand', 'clap',
  // Greetings, Instructions & Opposites
  'hello', 'hi', 'goodbye', 'bye', 'please', 'thank you',
  'look', 'listen', 'point', 'open', 'close', 'stop',
  'big', 'small', 'fast', 'slow', 'up', 'down',
  // Bridge Units: Positions, Days of Week, About Me
  'in', 'on', 'under', 'near', 'next to', 'behind',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'i am', 'my name is', 'i like', 'i have', 'i can', 'how old are you',
] as const;

export function WordIllustration({ word, size = 'large', className = '', context = '' }: Props) {
  const normalized = normalizePreA1Word(word);
  const dimension = size === 'large' ? 112 : 54;
  const animalUrl = getAnimalIllustrationUrl(normalized);
  const [imgState, setImgState] = useState<'loading' | 'ready' | 'error'>('loading');
  const rawUid = useId();
  const uid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');

  useEffect(() => {
    setImgState('loading');
  }, [animalUrl]);

  if (animalUrl && imgState !== 'error') {
    return (
      <span
        className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden rounded-2xl bg-white border border-[#DCE6F5]/80 ${className}`}
        style={{ width: dimension, height: dimension }}
      >
        {imgState === 'loading' && (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#F4F8FD] to-[#E6F0FC]"
          />
        )}
        <img
          src={animalUrl}
          alt={normalized}
          width={dimension}
          height={dimension}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={(ev) => {
            if (ev.currentTarget.naturalWidth > 0 && ev.currentTarget.naturalHeight > 0) {
              setImgState('ready');
            } else {
              setImgState('error');
            }
          }}
          onError={() => setImgState('error')}
          className={`w-full h-full object-contain transition-opacity duration-150 ${
            imgState === 'ready' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </span>
    );
  }

  const normalizedContext = context.toLocaleLowerCase('tr-TR');
  const isColorContext =
    normalizedContext.includes('color') ||
    normalizedContext.includes('renk') ||
    normalizedContext.includes('turuncu');

  const colorSwatch = PRE_A1_COLOR_SWATCHES[normalized];
  const shouldRenderColorSwatch = Boolean(
    colorSwatch && (normalized !== 'orange' || isColorContext)
  );

  const scene = shouldRenderColorSwatch && colorSwatch
    ? renderColorSplash(uid, colorSwatch.fill, colorSwatch.border)
    : renderDailyObjectVisual(normalized, uid) ||
      renderWorldVisual(normalized, uid) ||
      renderPeopleAndActionsVisual(normalized, uid);

  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 100 100"
      role="img"
      aria-label={normalized}
      className={`shrink-0 ${className}`}
    >
      {renderSharedDefs(uid)}
      {scene || (
        <g>
          <rect x="4" y="4" width="92" height="92" rx="22" fill="#EFF6FF" />
          <circle cx="50" cy="50" r="30" fill="#DBEAFE" stroke="#287CF5" strokeWidth="2.5" />
          <text
            x="50"
            y="59"
            textAnchor="middle"
            fontSize="26"
            fontWeight="800"
            fill="#0D2B6B"
          >
            {normalized.slice(0, 1).toUpperCase()}
          </text>
        </g>
      )}
    </svg>
  );
}
