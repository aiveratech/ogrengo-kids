import { useMemo, useState } from 'react';
import { X, BookOpen, CheckCircle2, Music, Search } from 'lucide-react';
import { MINI_STORIES, type MiniStory } from '../data/miniStories';
import { TEACHERS } from '../data/assets';
import type { UILanguage } from '../types';
import { WordIllustration } from './WordIllustration';

interface StoryLibraryModalProps {
  uiLang: UILanguage;
  completedStoryIds: string[];
  onSelectStory: (story: MiniStory) => void;
  onClose: () => void;
}

export function StoryLibraryModal({
  uiLang,
  completedStoryIds,
  onSelectStory,
  onClose,
}: StoryLibraryModalProps) {
  const isTr = uiLang === 'tr';
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [query, setQuery] = useState('');

  const doneCount = MINI_STORIES.filter((s) => completedStoryIds.includes(s.id)).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MINI_STORIES.filter((s) => {
      const done = completedStoryIds.includes(s.id);
      if (filter === 'todo' && done) return false;
      if (filter === 'done' && !done) return false;
      if (!q) return true;
      return (
        s.titleTr.toLowerCase().includes(q) ||
        s.titleEn.toLowerCase().includes(q) ||
        s.scenes.some((sc) => sc.words.some((w) => w.toLowerCase().includes(q)))
      );
    });
  }, [completedStoryIds, filter, query]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isTr ? 'Hikâye Kütüphanesi' : 'Story Library'}
    >
      <div className="bg-white rounded-3xl border border-[#DCE6F5] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="p-5 sm:p-6 border-b border-[#DCE6F5] space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#52678E] tabular-nums">
                {isTr
                  ? `${doneCount} / ${MINI_STORIES.length} hikâye tamamlandı · sesli sahne ve ritmik şarkı`
                  : `${doneCount} / ${MINI_STORIES.length} stories completed · read-aloud & chant`}
              </p>
              <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                {isTr ? 'Mini Hikâye ve Şarkı Kütüphanesi' : 'Mini Story & Chant Library'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] flex items-center justify-center text-[#52678E] hover:text-[#0D2B6B] cursor-pointer shrink-0"
              aria-label={isTr ? 'Kapat' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#52678E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isTr ? 'Hikâye veya kelime ara...' : 'Search stories or words...'}
                className="w-full min-h-[40px] pl-10 pr-4 rounded-xl bg-[#F4F8FD] border border-[#DCE6F5] text-sm outline-none focus:border-[#287CF5]"
              />
            </div>

            <div className="inline-flex p-1 bg-[#F4F8FD] rounded-xl gap-1 self-start sm:self-auto">
              {[
                { id: 'all' as const, label: isTr ? `Tümü (${MINI_STORIES.length})` : `All (${MINI_STORIES.length})` },
                { id: 'todo' as const, label: isTr ? `Okunacak (${MINI_STORIES.length - doneCount})` : `To Read (${MINI_STORIES.length - doneCount})` },
                { id: 'done' as const, label: isTr ? `Tamamlanan (${doneCount})` : `Done (${doneCount})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap tabular-nums ${
                    filter === t.id ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((story) => {
            const done = completedStoryIds.includes(story.id);
            const narrator = TEACHERS[story.narrator];
            const coverWord = story.scenes[0]?.words[0] ?? 'sun';
            const coverBg = story.scenes[0]?.bgTone ?? '#F4F8FD';
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => onSelectStory(story)}
                className="group text-left bg-[#F4F8FD] hover:bg-white rounded-3xl border border-[#DCE6F5] hover:border-[#287CF5]/60 p-4 flex items-center gap-4 cursor-pointer transition-all duration-150 hover:-translate-y-0.5"
              >
                <div
                  className="w-20 h-20 rounded-2xl border border-[#DCE6F5] flex items-center justify-center shrink-0"
                  style={{ backgroundColor: coverBg }}
                >
                  <WordIllustration word={coverWord} size="small" className="w-16 h-16" context={story.id} />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-[#52678E]">
                    <span>{narrator.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{story.scenes.length} {isTr ? 'sahne' : 'scenes'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">+{story.xpReward} XP</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0D2B6B] truncate">
                    {isTr ? story.titleTr : story.titleEn}
                  </h3>
                  <div className="flex items-center gap-3 text-xs font-semibold pt-0.5">
                    {done ? (
                      <span className="text-[#15803D] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isTr ? 'Tamamlandı' : 'Completed'}
                      </span>
                    ) : (
                      <span className="text-[#287CF5] inline-flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" />
                        {isTr ? 'Oku ve Dinle' : 'Read & Listen'}
                      </span>
                    )}
                    <span className="text-[#52678E] inline-flex items-center gap-1">
                      <Music className="w-3.5 h-3.5 text-[#19C6C5]" />
                      {isTr ? 'Şarkı dahil' : 'With chant'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="md:col-span-2 py-8 text-center text-sm text-[#52678E]">
              {isTr ? 'Aramana uygun hikâye bulunamadı.' : 'No matching stories found.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
