"use client";

import { Language } from "@/lib/types";

interface LanguageSelectProps {
  value: Language;
  onChange: (language: Language) => void;
}

export default function LanguageSelect({ value, onChange }: LanguageSelectProps) {
  const languages: Language[] = ["Tamil", "English", "Hindi", "Malayalam", "Telugu"];

  return (
    <div className="mb-4 sm:mb-6">
      <label className="block text-xs sm:text-sm font-pixel mb-2 sm:mb-3 text-pixel-dark">
        SELECT_LANGUAGE
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as Language)}
          className="w-full px-4 py-3 bg-pixel-white border-2 border-pixel-dark text-pixel-dark font-mono text-sm appearance-none cursor-pointer hover:bg-pixel-cream transition-colors"
          style={{ boxShadow: "3px 3px 0px #212121" }}
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang.toUpperCase()}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
          <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-pixel-dark"></div>
        </div>
      </div>
    </div>
  );
}
