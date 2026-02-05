"use client";

import { useState } from "react";
import AudioInput from "@/components/AudioInput";
import AudioPlayer from "@/components/AudioPlayer";
import LanguageSelect from "@/components/LanguageSelect";
import AnalysisResults from "@/components/AnalysisResults";
import SystemActivity from "@/components/SystemActivity";
import LiveLogs from "@/components/LiveLogs";
import TeamFooter from "@/components/TeamFooter";
import {
  Language,
  VoiceDetectionResponse,
  LogEntry,
  SystemModule,
  FileStatus,
} from "@/lib/types";

export default function Home() {
  const [language, setLanguage] = useState<Language>("English");
  const [audioBase64, setAudioBase64] = useState<string>("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileStatus, setFileStatus] = useState<FileStatus | null>(null);
  const [result, setResult] = useState<VoiceDetectionResponse | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [modules, setModules] = useState<SystemModule[]>([
    { name: "Processor", status: "active" },
    { name: "Network", status: "active" },
    { name: "Storage", status: "active" },
    { name: "Memory", status: "active" },
    { name: "Security", status: "active" },
    { name: "Audio", status: "inactive" },
  ]);

  const addLog = (message: string, type: LogEntry["type"] = "info") => {
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, "0")}:${now
      .getMinutes()
      .toString()
      .padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;

    const newLog: LogEntry = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp,
      message,
      type,
    };

    setLogs((prev) => [...prev, newLog]);
  };

  const handleAudioReady = async (
    base64: string,
    url: string,
    fileName: string,
    fileSize: number
  ) => {
    // Revoke previous object URL to prevent memory leaks
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setAudioBase64(base64);
    setAudioUrl(url);

    // Get audio duration
    const audio = new Audio(url);
    const onMetadata = () => {
      setFileStatus({
        name: fileName,
        size: fileSize,
        format: fileName.split(".").pop() || "unknown",
        duration: audio.duration,
      });
      audio.removeEventListener("loadedmetadata", onMetadata);
      audio.src = "";
    };
    audio.addEventListener("loadedmetadata", onMetadata);

    // Update modules
    setModules((prev) =>
      prev.map((m) =>
        m.name === "Audio" ? { ...m, status: "active" } : m
      )
    );

    addLog(`Audio file ready: ${fileName}`, "success");
  };

  const handleAnalyze = async () => {
    if (!audioBase64) {
      addLog("No audio file loaded", "warning");
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    // Update modules to processing
    setModules((prev) =>
      prev.map((m) =>
        ["Processor", "Network", "Audio"].includes(m.name)
          ? { ...m, status: "processing" }
          : m
      )
    );

    addLog(`Starting analysis for ${language} language...`, "info");
    addLog("Encoding audio data...", "info");

    try {
      addLog("Sending request to API...", "info");

      const response = await fetch("/api/detect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language,
          audioFormat: "mp3",
          audioBase64,
        }),
      });

      const data: VoiceDetectionResponse = await response.json();

      if (data.status === "success") {
        setResult(data);
        addLog(
          `Analysis complete: ${data.classification} (${(
            (data.confidenceScore ?? 0) * 100
          ).toFixed(2)}% confidence)`,
          "success"
        );
      } else {
        setResult(data);
        addLog(`Error: ${data.message}`, "error");
      }
    } catch (error) {
      addLog(`Failed to analyze: ${error}`, "error");
      setResult({
        status: "error",
        message: "Failed to connect to API",
      });
    } finally {
      setIsAnalyzing(false);

      // Reset modules to active
      setModules((prev) =>
        prev.map((m) =>
          m.status === "processing" ? { ...m, status: "active" } : m
        )
      );
    }
  };

  return (
    <div className="min-h-screen bg-pixel-cream overflow-x-hidden">
      {/* Live Logs Strip - Header Banner */}
      <LiveLogs logs={logs} />

      <div className="px-3 py-4 sm:p-4 md:p-8">
        <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6 md:space-y-8">
          {/* Header */}
          <div className="text-center space-y-2 sm:space-y-4">
            <h1 className="text-sm sm:text-xl md:text-3xl font-pixel text-pixel-dark leading-relaxed">
              MULTILINGUAL_AUDIO
              <br className="sm:hidden" />
              _DEEPFAKE_DETECTION
            </h1>
            <div className="text-[8px] sm:text-xs md:text-sm font-pixel text-pixel-mid-green">
              [ MADD_SYSTEM_V1.0 ]
            </div>
            <p className="text-xs sm:text-sm md:text-base font-mono text-pixel-dark-green">
              Advanced ML-based Audio Classification System
            </p>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Left Column - Input & Audio Player */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              {/* Language Selector */}
              <LanguageSelect value={language} onChange={setLanguage} />

              {/* Audio Input */}
              <AudioInput onAudioReady={handleAudioReady} onLog={addLog} />

              {/* Audio Player */}
              <AudioPlayer audioUrl={audioUrl} />

              {/* Analyze Button */}
              <button
                onClick={handleAnalyze}
                disabled={!audioBase64 || isAnalyzing}
                className={`w-full px-4 sm:px-8 py-3 sm:py-4 font-pixel text-xs sm:text-sm pixel-button ${
                  !audioBase64 || isAnalyzing
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed border-gray-400"
                    : "bg-pixel-dark text-pixel-cream"
                }`}
                aria-busy={isAnalyzing}
              >
                {isAnalyzing ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="inline-block w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                    ANALYZING...
                  </span>
                ) : "ANALYZE_AUDIO"}
              </button>
            </div>

            {/* Right Column - System Info & Analysis Results */}
            <div className="space-y-4 sm:space-y-6">
              <SystemActivity modules={modules} fileStatus={fileStatus} />
              <AnalysisResults result={result} language={language} />
            </div>
          </div>
        </div>
      </div>

      <div className="px-3 py-4 sm:p-4 md:p-8 safe-bottom">
        <div className="max-w-7xl mx-auto">
          {/* Footer */}
          <TeamFooter />
        </div>
      </div>
    </div>
  );
}

