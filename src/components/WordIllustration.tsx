import { useEffect, useState } from 'react';
import { getAnimalIllustrationUrl, normalizePreA1Word, PRE_A1_COLOR_SWATCHES } from '../data/preA1Lexicon';

type Props = {
  word: string;
  size?: 'small' | 'large';
  className?: string;
};

const palette: Record<string, { bg: string; main: string; accent: string }> = {
  apple: { bg: '#FFF0F0', main: '#EF4444', accent: '#166534' },
  banana: { bg: '#FFF8D9', main: '#FACC15', accent: '#A16207' },
  orange: { bg: '#FFF1E6', main: '#FB923C', accent: '#166534' },
  cat: { bg: '#FFF5EB', main: '#F59E0B', accent: '#9A3412' },
  dog: { bg: '#FFF4E6', main: '#D97706', accent: '#78350F' },
  bird: { bg: '#E0F2FE', main: '#38BDF8', accent: '#075985' },
  fish: { bg: '#E0F2FE', main: '#0EA5E9', accent: '#075985' },
  rabbit: { bg: '#FCE7F3', main: '#F9A8D4', accent: '#9D174D' },
  monkey: { bg: '#F8EBDD', main: '#A66A43', accent: '#633B25' },
  lion: { bg: '#FFF3D6', main: '#F6B94A', accent: '#A65319' },
  tiger: { bg: '#FFF0DC', main: '#F28C28', accent: '#713F12' },
  wolf: { bg: '#EEF2F7', main: '#94A3B8', accent: '#334155' },
  bear: { bg: '#F4E9DD', main: '#A66A43', accent: '#633B25' },
  'polar bear': { bg: '#EFF8FF', main: '#F8FAFC', accent: '#64748B' },
  koala: { bg: '#EEF2F7', main: '#A8B2C1', accent: '#475569' },
  panda: { bg: '#F1F5F9', main: '#F8FAFC', accent: '#334155' },
  hamster: { bg: '#FFF1E6', main: '#D99A65', accent: '#854D0E' },
  mouse: { bg: '#F1F5F9', main: '#A1A1AA', accent: '#52525B' },
  fox: { bg: '#FFF1E6', main: '#F97316', accent: '#9A3412' },
  pig: { bg: '#FCE7F3', main: '#F9A8D4', accent: '#9D174D' },
  ball: { bg: '#EDE9FE', main: '#8B5CF6', accent: '#4C1D95' },
  sun: { bg: '#FEF9C3', main: '#FACC15', accent: '#CA8A04' },
  moon: { bg: '#EEF2FF', main: '#FDE047', accent: '#3730A3' },
  tree: { bg: '#DCFCE7', main: '#22C55E', accent: '#166534' },
  flower: { bg: '#FCE7F3', main: '#EC4899', accent: '#15803D' },
  river: { bg: '#E0F2FE', main: '#38BDF8', accent: '#0369A1' },
  book: { bg: '#DBEAFE', main: '#2563EB', accent: '#1E3A8A' },
  pen: { bg: '#EDE9FE', main: '#6366F1', accent: '#312E81' },
  pencil: { bg: '#FEF3C7', main: '#F59E0B', accent: '#92400E' },
  bag: { bg: '#FCE7F3', main: '#EC4899', accent: '#831843' },
  desk: { bg: '#F5EFE6', main: '#D97706', accent: '#78350F' },
  teacher: { bg: '#E0F2FE', main: '#287CF5', accent: '#0D2B6B' },
  house: { bg: '#FEF2F2', main: '#EF4444', accent: '#991B1B' },
  home: { bg: '#FEF2F2', main: '#EF4444', accent: '#991B1B' },
  door: { bg: '#FEF3C7', main: '#B45309', accent: '#78350F' },
  window: { bg: '#E0F2FE', main: '#7DD3FC', accent: '#0369A1' },
  bed: { bg: '#EDE9FE', main: '#8B5CF6', accent: '#4C1D95' },
  table: { bg: '#F5EFE6', main: '#D97706', accent: '#78350F' },
  chair: { bg: '#FEF3C7', main: '#F59E0B', accent: '#78350F' },
  bus: { bg: '#FEF9C3', main: '#FACC15', accent: '#B45309' },
  bike: { bg: '#DCFCE7', main: '#22C55E', accent: '#166534' },
  plane: { bg: '#E0F2FE', main: '#38BDF8', accent: '#075985' },
  boat: { bg: '#E0F2FE', main: '#0EA5E9', accent: '#0C4A6E' },
  happy: { bg: '#FEF9C3', main: '#FACC15', accent: '#A16207' },
  sad: { bg: '#E0F2FE', main: '#60A5FA', accent: '#1E40AF' },
  angry: { bg: '#FEE2E2', main: '#EF4444', accent: '#991B1B' },
  scared: { bg: '#F3E8FF', main: '#A855F7', accent: '#581C87' },
  sleepy: { bg: '#E0E7FF', main: '#6366F1', accent: '#312E81' },
  surprised: { bg: '#FFEDD5', main: '#FB923C', accent: '#9A3412' },
};

export function WordIllustration({ word, size = 'large', className = '' }: Props) {
  const normalized = normalizePreA1Word(word);
  const dimension = size === 'large' ? 112 : 54;
  const animalUrl = getAnimalIllustrationUrl(normalized);
  const [imgState, setImgState] = useState<'loading' | 'ready' | 'error'>('loading');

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

  const colorSwatch = PRE_A1_COLOR_SWATCHES[normalized];
  if (colorSwatch) {
    return (
      <span
        role="img"
        aria-label={normalized}
        className={`inline-block shrink-0 rounded-2xl border-2 shadow-inner ${className}`}
        style={{
          width: dimension,
          height: dimension,
          backgroundColor: colorSwatch.fill,
          borderColor: colorSwatch.border,
        }}
      />
    );
  }

  const colors = palette[normalized] || { bg: '#EAF2FD', main: '#60A5FA', accent: '#1D4ED8' };
  const common = {
    stroke: colors.accent,
    strokeWidth: 3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 100 100"
      role="img"
      aria-label={normalized}
      className={`shrink-0 ${className}`}
    >
      <circle cx="50" cy="50" r="47" fill={colors.bg} />
      {normalized === 'apple' ? (
        <>
          <path d="M51 30 C30 17 17 37 25 62 C31 84 46 84 51 76 C58 85 74 82 80 59 C87 35 69 19 51 30Z" fill={colors.main} {...common} />
          <path d="M51 30 Q48 18 55 10" fill="none" {...common} />
          <path d="M55 20 Q72 8 79 20 Q69 31 55 26Z" fill="#22C55E" {...common} />
          <path d="M34 43 Q30 53 34 61" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : normalized === 'banana' ? (
        <>
          <path d="M18 26 Q31 73 76 76 Q87 74 87 62 Q53 61 34 19 Q25 12 18 26Z" fill={colors.main} {...common} />
          <path d="M18 25 L24 17 M76 76 L86 66" {...common} />
        </>
      ) : normalized === 'orange' ? (
        <>
          <circle cx="50" cy="53" r="29" fill={colors.main} {...common} />
          <path d="M49 23 Q48 13 57 12" fill="none" {...common} />
          <path d="M55 17 Q70 7 77 17 Q67 28 55 23Z" fill="#22C55E" {...common} />
          <circle cx="39" cy="42" r="3" fill="#fff" opacity=".7" />
        </>
      ) : normalized === 'ball' ? (
        <>
          <circle cx="50" cy="50" r="31" fill={colors.main} {...common} />
          <path d="M22 37 Q50 46 77 30 M22 64 Q52 54 78 70 M42 20 Q58 50 42 80 M61 20 Q44 50 61 80" fill="none" stroke="#fff" strokeWidth="4" />
        </>
      ) : ['egg', 'bread', 'milk', 'water', 'cheese', 'juice', 'tea', 'lemonade', 'smoothie'].includes(normalized) ? (
        normalized === 'egg' ? (
          <>
            <ellipse cx="50" cy="52" rx="23" ry="34" fill="#FFFDF5" stroke="#CBD5E1" strokeWidth="3" />
            <ellipse cx="50" cy="59" rx="11" ry="9" fill="#FACC15" />
          </>
        ) : normalized === 'bread' ? (
          <>
            <path d="M20 43 Q18 22 39 22 Q50 11 61 22 Q82 22 80 43 V77 H20Z" fill="#D99A52" {...common} />
            <path d="M31 39 Q50 26 69 39" fill="none" stroke="#FDE7B8" strokeWidth="5" />
          </>
        ) : normalized === 'milk' ? (
          <>
            <path d="M35 20 H65 L70 32 V82 H30 V32Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="3" />
            <path d="M35 20 L39 12 H61 L65 20Z" fill="#60A5FA" {...common} />
            <path d="M34 51 H66 V72 H34Z" fill="#BAE6FD" />
          </>
        ) : normalized === 'water' ? (
          <>
            <path d="M50 12 C42 29 24 47 24 63 A26 26 0 0 0 76 63 C76 47 58 29 50 12Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
            <path d="M39 62 Q43 72 53 72" fill="none" stroke="#E0F2FE" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : normalized === 'cheese' ? (
          <>
            <path d="M16 68 L29 35 L81 48 L81 76 H16Z" fill="#FACC15" {...common} />
            <circle cx="45" cy="56" r="5" fill="#EAB308" />
            <circle cx="65" cy="67" r="4" fill="#EAB308" />
          </>
        ) : normalized === 'tea' ? (
          <>
            <path d="M24 42 H68 V64 Q68 80 46 80 Q24 80 24 64Z" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
            <path d="M68 48 Q82 48 82 59 Q82 70 68 70" fill="none" stroke="#B45309" strokeWidth="3" />
            <path d="M38 30 Q41 20 38 14 M52 30 Q55 20 52 14" fill="none" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : normalized === 'lemonade' ? (
          <>
            <path d="M31 32 H69 L63 82 H37Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="3" />
            <path d="M56 32 L68 14" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
            <circle cx="33" cy="32" r="10" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          </>
        ) : (
          <>
            <path d="M30 27 H70 L76 77 H24Z" fill="#FB923C" {...common} />
            <path d="M39 27 Q50 12 61 27" fill="none" stroke="#166534" strokeWidth="5" />
            <path d="M40 48 H60" stroke="#FFF7ED" strokeWidth="4" />
          </>
        )
      ) : ['doll', 'blocks', 'puzzle'].includes(normalized) ? (
        normalized === 'doll' ? (
          <>
            <circle cx="50" cy="30" r="17" fill="#F6C9A7" {...common} />
            <path d="M32 24 Q35 8 53 12 Q68 14 68 28" fill="#7C3AED" {...common} />
            <path d="M34 50 Q50 40 66 50 L72 80 H28Z" fill="#F472B6" {...common} />
            <path d="M39 80 L35 91 M61 80 L65 91" {...common} />
          </>
        ) : normalized === 'blocks' ? (
          <>
            <rect x="17" y="49" width="29" height="29" rx="3" fill="#F97316" {...common} />
            <rect x="48" y="49" width="35" height="29" rx="3" fill="#22C55E" {...common} />
            <rect x="32" y="18" width="36" height="29" rx="3" fill="#3B82F6" {...common} />
          </>
        ) : (
          <>
            <rect x="20" y="20" width="60" height="60" rx="8" fill="#FDE68A" {...common} />
            <path d="M50 20 V43 H73 V65 H50 V80 H27 V57 H50 V43 H27 V20Z" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="2" />
            <circle cx="50" cy="50" r="7" fill="#fff" />
          </>
        )
      ) : ['circle', 'oval', 'square', 'triangle', 'rectangle', 'star', 'heart', 'diamond', 'hexagon'].includes(normalized) ? (
        <path
          d={
            normalized === 'circle'
              ? 'M50 18 A32 32 0 1 0 50 82 A32 32 0 1 0 50 18Z'
              : normalized === 'oval'
                ? 'M50 19 C73 19 84 34 84 50 C84 66 73 81 50 81 C27 81 16 66 16 50 C16 34 27 19 50 19Z'
                : normalized === 'square'
                  ? 'M22 22 H78 V78 H22Z'
                  : normalized === 'triangle'
                    ? 'M50 17 L84 79 H16Z'
                    : normalized === 'rectangle'
                      ? 'M14 31 H86 V69 H14Z'
                      : normalized === 'star'
                        ? 'M50 13 L60 39 L88 40 L66 58 L73 86 L50 69 L27 86 L34 58 L12 40 L40 39Z'
                        : normalized === 'heart'
                          ? 'M50 82 C42 72 15 54 17 34 C19 13 44 13 50 31 C58 13 82 13 84 34 C86 54 58 72 50 82Z'
                          : normalized === 'diamond'
                            ? 'M50 13 L85 50 L50 87 L15 50Z'
                            : 'M30 17 H70 L90 50 L70 83 H30 L10 50Z'
          }
          fill={colors.main}
          {...common}
        />
      ) : ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].includes(normalized) ? (
        <>
          <circle cx="50" cy="50" r="34" fill={colors.main} {...common} />
          <text x="50" y="64" textAnchor="middle" fontSize="42" fontWeight="800" fill="#fff">
            {({ one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 } as Record<string, number>)[normalized]}
          </text>
        </>
      ) : ['eyes', 'ears', 'nose', 'mouth', 'head'].includes(normalized) ? (
        <>
          <circle cx="50" cy="51" r="34" fill="#F6C9A7" {...common} />
          {normalized === 'eyes' ? (
            <>
              <ellipse cx="38" cy="48" rx="8" ry="11" fill="#fff" />
              <ellipse cx="62" cy="48" rx="8" ry="11" fill="#fff" />
              <circle cx="40" cy="49" r="4" fill="#2563EB" />
              <circle cx="60" cy="49" r="4" fill="#2563EB" />
            </>
          ) : normalized === 'ears' ? (
            <>
              <circle cx="17" cy="51" r="11" fill="#F6C9A7" {...common} />
              <circle cx="83" cy="51" r="11" fill="#F6C9A7" {...common} />
              <circle cx="50" cy="51" r="22" fill="#F6C9A7" {...common} />
            </>
          ) : normalized === 'nose' ? (
            <>
              <path d="M50 36 L40 61 Q50 70 60 61Z" fill="#E99B7B" {...common} />
              <circle cx="38" cy="43" r="3" fill="#172554" />
              <circle cx="62" cy="43" r="3" fill="#172554" />
            </>
          ) : normalized === 'mouth' ? (
            <>
              <path d="M30 57 Q50 83 70 57 Q50 66 30 57Z" fill="#BE123C" {...common} />
              <path d="M32 57 Q50 63 68 57" fill="none" stroke="#fff" strokeWidth="4" />
            </>
          ) : (
            <>
              <circle cx="39" cy="48" r="4" fill="#172554" />
              <circle cx="61" cy="48" r="4" fill="#172554" />
              <path d="M40 67 Q50 75 60 67" fill="none" {...common} />
            </>
          )}
        </>
      ) : ['hands', 'arms', 'legs', 'feet'].includes(normalized) ? (
        <path
          d={
            normalized === 'hands'
              ? 'M29 77 L25 43 Q25 36 31 36 Q36 36 36 43 L37 23 Q38 16 44 18 Q49 19 48 26 L49 17 Q51 11 57 14 Q62 16 60 24 L62 28 Q69 22 73 29 L76 57 Q77 72 63 80Z'
              : normalized === 'arms'
                ? 'M27 20 Q16 23 19 37 L33 75 Q38 86 49 80 L40 49 L61 49 L52 80 Q64 88 71 75 L82 37 Q84 23 73 20 L59 34 H41Z'
                : normalized === 'legs'
                  ? 'M29 15 H48 L45 70 L37 87 H22 L29 65Z M54 15 H73 L77 65 L84 87 H68 L57 70Z'
                  : 'M29 23 H49 L47 63 Q62 65 70 77 Q74 86 63 87 H22 Q14 83 21 74 L31 62Z'
          }
          fill={colors.main}
          {...common}
        />
      ) : ['mother', 'father', 'sister', 'brother', 'baby', 'grandma', 'grandpa', 'grandmother', 'grandfather', 'friend', 'family', 'teacher'].includes(normalized) ? (
        <>
          <circle cx="50" cy="36" r="17" fill="#F6C9A7" {...common} />
          <path d="M23 86 Q23 55 50 55 Q77 55 77 86Z" fill={colors.main} {...common} />
          <path d="M34 29 Q38 12 55 18 Q67 21 66 32" fill="none" stroke="#713F12" strokeWidth="7" strokeLinecap="round" />
        </>
      ) : ['shirt', 'trousers', 'dress', 'shoes', 'socks', 'hat', 'coat', 'jacket', 'skirt'].includes(normalized) ? (
        <path
          d={
            normalized === 'shirt'
              ? 'M28 25 L42 17 H58 L72 25 L86 42 L73 52 L67 43 V83 H33 V43 L27 52 L14 42Z'
              : normalized === 'trousers'
                ? 'M25 17 H75 L70 83 H54 L50 48 L46 83 H30Z'
                : normalized === 'dress' || normalized === 'skirt'
                  ? 'M39 17 H61 L65 42 L84 83 H16 L35 42Z'
                  : normalized === 'hat'
                    ? 'M25 52 Q27 17 50 17 Q73 17 75 52Z M14 52 H86 V62 H14Z'
                    : normalized === 'shoes'
                      ? 'M17 59 Q38 61 47 43 L58 57 Q67 67 84 68 V82 H17Z'
                      : normalized === 'socks'
                        ? 'M31 17 H61 V59 Q61 70 78 73 V84 H26 V70 Q34 65 31 17Z'
                        : 'M31 17 H69 L81 84 H19Z'
          }
          fill={colors.main}
          {...common}
        />
      ) : ['car', 'bus', 'train', 'bike', 'plane', 'boat', 'teddy', 'teddy bear', 'kite', 'robot'].includes(normalized) ? (
        normalized === 'plane' ? (
          <>
            <path d="M14 52 L42 46 L56 18 L66 18 L60 46 L84 44 L90 52 L84 58 L60 56 L66 82 L56 82 L42 56 Z" fill={colors.main} {...common} />
          </>
        ) : normalized === 'boat' ? (
          <>
            <path d="M18 62 H82 L72 80 H28 Z" fill={colors.main} {...common} />
            <path d="M48 62 V20 L74 52 H48" fill="#FACC15" {...common} />
          </>
        ) : normalized === 'bike' ? (
          <>
            <circle cx="30" cy="66" r="14" fill="none" stroke={colors.accent} strokeWidth="5" />
            <circle cx="70" cy="66" r="14" fill="none" stroke={colors.accent} strokeWidth="5" />
            <path d="M30 66 L46 42 H62 L70 66 M46 42 L54 66 H30" fill="none" stroke={colors.main} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : normalized === 'kite' ? (
          <>
            <path d="M50 10 L82 46 L50 82 L18 46Z" fill={colors.main} stroke={colors.accent} strokeWidth="3" />
            <path d="M50 82 Q65 90 56 97" fill="none" {...common} />
          </>
        ) : (
          <>
            <rect x="20" y="28" width="60" height="46" rx="12" fill={colors.main} {...common} />
            <circle cx="34" cy="75" r="8" fill="#334155" />
            <circle cx="68" cy="75" r="8" fill="#334155" />
            {normalized === 'robot' ? (
              <>
                <circle cx="39" cy="46" r="5" fill="#fff" />
                <circle cx="61" cy="46" r="5" fill="#fff" />
                <path d="M38 61 H62 M50 28 V14" stroke="#fff" strokeWidth="4" />
              </>
            ) : (
              <path d="M30 45 L40 34 H61 L71 45Z" fill="#BAE6FD" />
            )}
          </>
        )
      ) : ['sun', 'moon', 'tree', 'flower', 'river', 'cloud', 'sunny', 'rainy', 'cloudy', 'windy', 'snowy', 'hot'].includes(normalized) ? (
        normalized === 'sun' || normalized === 'sunny' || normalized === 'hot' ? (
          <>
            <circle cx="50" cy="50" r="22" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
            <path d="M50 14 V22 M50 78 V86 M14 50 H22 M78 50 H86 M25 25 L31 31 M69 69 L75 75 M75 25 L69 31 M31 69 L25 75" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : normalized === 'moon' ? (
          <path d="M62 20 A30 30 0 1 0 80 68 A24 24 0 1 1 62 20Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
        ) : normalized === 'tree' ? (
          <>
            <rect x="43" y="58" width="14" height="26" rx="4" fill="#92400E" />
            <circle cx="50" cy="42" r="24" fill="#22C55E" stroke="#166534" strokeWidth="3" />
          </>
        ) : normalized === 'flower' ? (
          <>
            <path d="M50 54 V86" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
            <circle cx="50" cy="26" r="10" fill="#F472B6" />
            <circle cx="66" cy="40" r="10" fill="#F472B6" />
            <circle cx="34" cy="40" r="10" fill="#F472B6" />
            <circle cx="50" cy="40" r="9" fill="#FACC15" />
          </>
        ) : normalized === 'river' ? (
          <>
            <path d="M18 32 Q42 20 50 48 Q58 76 84 68" fill="none" stroke="#0EA5E9" strokeWidth="14" strokeLinecap="round" />
            <path d="M22 33 Q42 23 50 48 Q58 73 80 67" fill="none" stroke="#BAE6FD" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : normalized === 'windy' ? (
          <>
            <path d="M16 40 H64 A10 10 0 1 0 56 26 M16 56 H76 A10 10 0 1 1 68 72 M22 70 H50" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M28 60 H74 A14 14 0 0 0 72 34 A18 18 0 0 0 38 30 A14 14 0 0 0 28 60 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
            {normalized === 'rainy' && <path d="M36 68 L32 80 M50 68 L46 80 M64 68 L60 80" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />}
            {normalized === 'snowy' && <text x="50" y="82" textAnchor="middle" fontSize="20" fill="#38BDF8">* * *</text>}
          </>
        )
      ) : ['happy', 'sad', 'angry', 'scared', 'sleepy', 'surprised'].includes(normalized) ? (
        <>
          <circle cx="50" cy="50" r="32" fill={colors.main} {...common} />
          <circle cx="39" cy="44" r="4" fill="#172554" />
          <circle cx="61" cy="44" r="4" fill="#172554" />
          {normalized === 'happy' ? (
            <path d="M35 58 Q50 74 65 58" fill="none" stroke="#172554" strokeWidth="4" strokeLinecap="round" />
          ) : normalized === 'sad' ? (
            <path d="M35 66 Q50 54 65 66" fill="none" stroke="#172554" strokeWidth="4" strokeLinecap="round" />
          ) : normalized === 'surprised' ? (
            <circle cx="50" cy="64" r="7" fill="#172554" />
          ) : normalized === 'angry' ? (
            <>
              <path d="M32 36 L44 41 M68 36 L56 41" stroke="#172554" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M38 66 Q50 58 62 66" fill="none" stroke="#172554" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : normalized === 'sleepy' ? (
            <path d="M36 62 H64" stroke="#172554" strokeWidth="4" strokeLinecap="round" />
          ) : (
            <ellipse cx="50" cy="64" rx="9" ry="6" fill="#172554" />
          )}
        </>
      ) : ['book', 'pen', 'pencil', 'bag', 'desk', 'house', 'home', 'door', 'window', 'bed', 'table', 'chair', 'cup', 'spoon', 'key', 'clock', 'phone', 'lamp', 'park', 'school', 'zoo', 'shop', 'beach'].includes(normalized) ? (
        normalized === 'book' ? (
          <>
            <rect x="24" y="22" width="52" height="58" rx="8" fill={colors.main} {...common} />
            <path d="M35 22 V80 M44 38 H66 M44 50 H66" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : normalized === 'pen' || normalized === 'pencil' ? (
          <>
            <polygon points="24,76 32,58 68,22 78,32 42,68" fill={normalized === 'pencil' ? '#FACC15' : '#6366F1'} {...common} />
            <polygon points="24,76 32,58 42,68" fill="#FDE68A" {...common} />
          </>
        ) : normalized === 'bag' ? (
          <>
            <rect x="26" y="34" width="48" height="46" rx="10" fill="#EC4899" {...common} />
            <path d="M38 34 V24 Q50 16 62 24 V34" fill="none" stroke="#831843" strokeWidth="4" />
            <rect x="36" y="54" width="28" height="16" rx="4" fill="#FBCFE8" />
          </>
        ) : normalized === 'desk' || normalized === 'table' ? (
          <>
            <rect x="18" y="38" width="64" height="12" rx="4" fill="#D97706" {...common} />
            <path d="M26 50 V78 M74 50 V78" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
          </>
        ) : normalized === 'chair' ? (
          <>
            <path d="M32 22 V56 H68 M32 56 V80 M66 56 V80" fill="none" stroke="#B45309" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : normalized === 'bed' ? (
          <>
            <rect x="18" y="48" width="64" height="24" rx="6" fill="#8B5CF6" {...common} />
            <rect x="22" y="38" width="20" height="12" rx="4" fill="#fff" />
            <path d="M18 32 V80 M82 50 V80" stroke="#4C1D95" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : normalized === 'door' ? (
          <>
            <rect x="30" y="18" width="40" height="64" rx="4" fill="#B45309" {...common} />
            <circle cx="60" cy="52" r="4" fill="#FACC15" />
          </>
        ) : normalized === 'window' ? (
          <>
            <rect x="22" y="22" width="56" height="56" rx="6" fill="#BAE6FD" stroke="#0369A1" strokeWidth="4" />
            <path d="M50 22 V78 M22 50 H78" stroke="#0369A1" strokeWidth="4" />
          </>
        ) : normalized === 'cup' ? (
          <>
            <path d="M26 38 H66 V64 Q66 78 46 78 Q26 78 26 64 Z" fill="#38BDF8" {...common} />
            <path d="M66 44 Q80 44 80 56 Q80 66 66 66" fill="none" stroke="#0369A1" strokeWidth="4" />
          </>
        ) : normalized === 'spoon' ? (
          <>
            <ellipse cx="50" cy="30" rx="13" ry="18" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
            <path d="M50 48 V84" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
          </>
        ) : normalized === 'phone' ? (
          <>
            <rect x="32" y="18" width="36" height="64" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
            <rect x="37" y="26" width="26" height="42" rx="3" fill="#BAE6FD" />
            <circle cx="50" cy="75" r="3" fill="#94A3B8" />
          </>
        ) : normalized === 'lamp' ? (
          <>
            <polygon points="30,44 70,44 60,20 40,20" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
            <path d="M50 44 V78 M36 78 H64" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          </>
        ) : normalized === 'beach' ? (
          <>
            <path d="M12 68 Q50 56 88 68 V84 H12 Z" fill="#FDE047" />
            <path d="M12 58 Q50 50 88 58 V68 Q50 58 12 68 Z" fill="#0EA5E9" />
            <circle cx="72" cy="26" r="10" fill="#F59E0B" />
          </>
        ) : normalized === 'park' || normalized === 'zoo' ? (
          <>
            <rect x="44" y="54" width="12" height="24" fill="#92400E" />
            <circle cx="50" cy="38" r="22" fill="#22C55E" stroke="#166534" strokeWidth="3" />
            <path d="M16 78 H84" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" />
          </>
        ) : normalized === 'house' || normalized === 'home' || normalized === 'school' || normalized === 'shop' ? (
          <>
            <path d="M20 48 L50 20 L80 48 V80 H20 Z" fill={colors.main} {...common} />
            <rect x="42" y="54" width="16" height="26" rx="2" fill="#FEF3C7" stroke={colors.accent} strokeWidth="2.5" />
          </>
        ) : normalized === 'clock' ? (
          <>
            <circle cx="50" cy="50" r="30" fill="#fff" {...common} />
            <path d="M50 32 V50 L62 58" fill="none" stroke="#0D2B6B" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : normalized === 'key' ? (
          <>
            <circle cx="34" cy="50" r="14" fill="none" stroke="#F59E0B" strokeWidth="7" />
            <path d="M48 50 H80 M70 50 V62 M78 50 V60" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x="26" y="24" width="48" height="52" rx="14" fill={colors.main} {...common} />
            <rect x="36" y="36" width="28" height="28" rx="6" fill="#fff" opacity=".85" />
          </>
        )
      ) : ['run', 'walk', 'jump', 'sleep', 'eat', 'read', 'sit', 'stand', 'clap'].includes(normalized) ? (
        <>
          <circle cx="50" cy="23" r="12" fill="#F6C9A7" {...common} />
          <path
            d={
              normalized === 'run' || normalized === 'jump'
                ? 'M50 36 L42 57 L20 48 M42 57 L67 49 L83 27 M42 57 L25 83 M42 57 L67 83'
                : normalized === 'walk'
                  ? 'M50 36 L50 60 L29 80 M50 60 L69 80 M50 43 L29 54 M50 43 L71 52'
                  : 'M50 36 L50 60 L31 82 M50 60 L69 82 M50 43 L30 55 M50 43 L70 55'
            }
            fill="none"
            stroke={colors.accent}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : ['big', 'small', 'fast', 'slow', 'up', 'down', 'hello', 'hi', 'goodbye', 'bye', 'please', 'thank you', 'look', 'listen', 'point', 'open', 'close', 'stop'].includes(normalized) ? (
        normalized === 'up' ? (
          <path d="M50 20 L74 48 H60 V80 H40 V48 H26 Z" fill="#287CF5" {...common} />
        ) : normalized === 'down' ? (
          <path d="M50 80 L74 52 H60 V20 H40 V52 H26 Z" fill="#19C6C5" {...common} />
        ) : normalized === 'big' ? (
          <circle cx="50" cy="50" r="34" fill="#287CF5" {...common} />
        ) : normalized === 'small' ? (
          <circle cx="50" cy="50" r="14" fill="#FFAB45" {...common} />
        ) : normalized === 'fast' ? (
          <path d="M22 36 L52 50 L22 64 M52 36 L82 50 L52 64" fill="none" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        ) : normalized === 'slow' ? (
          <>
            <path d="M26 64 H74 Q74 40 50 40 Q26 40 26 64 Z" fill="#22C55E" stroke="#166534" strokeWidth="3" />
            <circle cx="72" cy="56" r="8" fill="#86EFAC" stroke="#166534" strokeWidth="2.5" />
          </>
        ) : normalized === 'stop' ? (
          <>
            <polygon points="35,16 65,16 84,35 84,65 65,84 35,84 16,65 16,35" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
            <rect x="34" y="45" width="32" height="10" rx="3" fill="#fff" />
          </>
        ) : (
          <>
            <circle cx="50" cy="50" r="30" fill="#287CF5" {...common} />
            <path d="M36 52 Q50 66 64 52" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            <circle cx="40" cy="42" r="3.5" fill="#fff" />
            <circle cx="60" cy="42" r="3.5" fill="#fff" />
          </>
        )
      ) : (
        <>
          <rect x="23" y="23" width="54" height="54" rx="17" fill={colors.main} {...common} />
          <path d="M35 51 Q50 35 65 51 Q50 67 35 51Z" fill="#fff" opacity=".9" />
          <circle cx="50" cy="51" r="5" fill={colors.accent} />
        </>
      )}
    </svg>
  );
}
