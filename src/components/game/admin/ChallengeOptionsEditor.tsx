import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { AdminChallengeOptionInput } from '../../../utils/adminApi';

interface ChallengeOptionsEditorProps {
  options: AdminChallengeOptionInput[];
  radioGroupName: string;
  onChange: (next: AdminChallengeOptionInput[]) => void;
}

export const ChallengeOptionsEditor: React.FC<ChallengeOptionsEditorProps> = ({
  options,
  radioGroupName,
  onChange,
}) => {
  const handleSelectCorrect = (index: number) => {
    onChange(
      options.map((opt, idx) => ({
        ...opt,
        isCorrect: idx === index,
      }))
    );
  };

  const handleTextChange = (index: number, value: string) => {
    onChange(
      options.map((opt, idx) => (idx === index ? { ...opt, optionText: value } : opt))
    );
  };

  const handleAddOption = () => {
    if (options.length >= 6) return;
    onChange([...options, { optionText: '', isCorrect: false }]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    const removedWasCorrect = options[index]?.isCorrect;
    const filtered = options.filter((_, idx) => idx !== index);
    if (removedWasCorrect && filtered.length > 0 && !filtered.some((o) => o.isCorrect)) {
      filtered[0] = { ...filtered[0], isCorrect: true };
    }
    onChange(filtered);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#1d2433]/80">
          Answer Options (2–6 options, mark exactly one correct)
        </span>
        <button
          type="button"
          onClick={handleAddOption}
          disabled={options.length >= 6}
          className="inline-flex items-center gap-1 rounded-xl border border-[#1d2433]/15 bg-[#fbf4e4] px-2.5 py-1 text-xs font-extrabold text-[#1d2433] hover:bg-[#e8a317] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Option ({options.length}/6)</span>
        </button>
      </div>

      <div className="space-y-2">
        {options.map((opt, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2 ${
              opt.isCorrect
                ? 'border-[#2f8f4e] bg-[#2f8f4e]/8'
                : 'border-[#1d2433]/25 bg-white'
            }`}
          >
            <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1d2433] shrink-0 cursor-pointer">
              <input
                type="radio"
                name={radioGroupName}
                checked={opt.isCorrect}
                onChange={() => handleSelectCorrect(idx)}
                className="w-4 h-4 accent-[#2f8f4e] cursor-pointer"
                aria-label={`Mark option ${idx + 1} as correct`}
              />
              <span className="hidden sm:inline">
                {opt.isCorrect ? 'Correct' : `Opt ${idx + 1}`}
              </span>
            </label>

            <input
              type="text"
              maxLength={200}
              value={opt.optionText}
              onChange={(e) => handleTextChange(idx, e.target.value)}
              placeholder={`Answer choice ${idx + 1}...`}
              aria-label={`Option ${idx + 1} text`}
              className="flex-1 min-w-0 rounded-lg border border-[#1d2433]/25 bg-white px-2.5 py-1.5 text-sm font-semibold text-[#1d2433] focus:outline-none focus:ring-2 focus:ring-[#0f7c8c]"
            />

            <button
              type="button"
              onClick={() => handleRemoveOption(idx)}
              disabled={options.length <= 2}
              title={
                options.length <= 2
                  ? 'Minimum 2 options required'
                  : `Remove option ${idx + 1}`
              }
              aria-label={`Remove option ${idx + 1}`}
              className="p-1.5 rounded-lg border border-[#1d2433]/25 bg-[#fbf4e4] hover:bg-[#e2552d]/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#e2552d]" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
