import { X, BookOpen, CheckCircle2, Music } from 'lucide-react';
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
  const doneCount = MINI_STORIES.filter((s) => completedStoryIds.includes(s.id)).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isTr ? 'Hikâye Kütüphanesi' : 'Story Library'}
    >
      <div className="bg-white rounded-3xl border border-[#DCE6F5] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="p-5 sm:p-6 border-b border-[#DCE6F5] flex items-center justify-between gap-4">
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

        <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {MINI_STORIES.map((story) => {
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
        </div>
      </div>
    </div>
  );
}
