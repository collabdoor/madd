"use client";

import { VoiceDetectionResponse, Language } from "@/lib/types";

interface AnalysisResultsProps {
  result: VoiceDetectionResponse | null;
  language: Language;
}

export default function AnalysisResults({ result, language }: AnalysisResultsProps) {
  if (!result || result.status === "error") {
    return (
      <div className="bg-pixel-white border-2 border-pixel-dark p-4 sm:p-6" style={{ boxShadow: "4px 4px 0px #212121" }}>
        <h3 className="text-xs sm:text-sm font-pixel mb-3 sm:mb-4 text-pixel-dark">
          ANALYSIS_RESULTS
        </h3>
        {result?.message ? (
          <div className="text-red-500 font-mono text-[10px] sm:text-xs">{result.message}</div>
        ) : (
          <div className="text-pixel-mid-green font-mono text-[10px] sm:text-xs">
            NO_ANALYSIS_YET
          </div>
        )}
      </div>
    );
  }

  const isAI = result.classification === "AI_GENERATED";
  const confidence = (result.confidenceScore ?? 0) * 100;

  return (
    <div className="bg-pixel-white border-2 border-pixel-dark p-4 sm:p-6 space-y-4 sm:space-y-6" style={{ boxShadow: "4px 4px 0px #212121" }}>
      <h3 className="text-xs sm:text-sm font-pixel mb-3 sm:mb-4 text-pixel-dark">
        ANALYSIS_RESULTS
      </h3>

      {/* Classification Badge */}
      <div className="space-y-2">
        <div className="text-xs font-mono text-pixel-dark-green">CLASSIFICATION:</div>
        <div
          className={`inline-block px-4 py-2 border-2 border-pixel-dark ${
            isAI ? "bg-red-100" : "bg-green-100"
          }`}
          style={{ boxShadow: "3px 3px 0px #212121" }}
        >
          <span className="font-pixel text-xs text-pixel-dark">
            {result.classification}
          </span>
        </div>
      </div>

      {/* Confidence Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs font-mono text-pixel-dark-green">CONFIDENCE:</span>
          <span className="text-xs font-mono text-pixel-dark">{confidence.toFixed(2)}%</span>
        </div>
        <div className="w-full h-6 bg-pixel-cream border-2 border-pixel-dark relative overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              isAI ? "bg-red-400" : "bg-green-400"
            }`}
            style={{ width: `${confidence}%` }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-mono text-pixel-dark font-bold">
              {confidence.toFixed(0)}%
            </span>
          </div>
        </div>
      </div>

      {/* Language Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs font-mono text-pixel-dark-green">LANGUAGE:</span>
          <span className="text-xs font-mono text-pixel-dark">{language.toUpperCase()}</span>
        </div>
        <div className="w-full h-4 bg-pixel-cream border-2 border-pixel-dark">
          <div
            className="h-full bg-pixel-mid-green"
            style={{ width: "100%" }}
          ></div>
        </div>
      </div>

      {/* Explanation */}
      {result.explanation && (
        <div className="space-y-2 pt-4 border-t-2 border-pixel-light-green">
          <div className="text-xs font-mono text-pixel-dark-green">EXPLANATION:</div>
          <div className="text-xs font-mono text-pixel-dark leading-relaxed bg-pixel-cream p-3 border border-pixel-mid-green">
            {result.explanation}
          </div>
        </div>
      )}
    </div>
  );
}
