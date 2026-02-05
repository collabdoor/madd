"use client";

import { LogEntry } from "@/lib/types";

interface LiveLogsProps {
  logs: LogEntry[];
}

export default function LiveLogs({ logs }: LiveLogsProps) {
  const tickerText = logs.length === 0
    ? "[SYSTEM] Waiting for input..."
    : logs.map(log => `[${log.timestamp}] ${log.message}`).join(" \u2022 ");

  const segments = [tickerText, tickerText, tickerText];

  const pixelsPerSecond = 50;
  const charWidth = 7;
  const totalWidth = tickerText.length * charWidth;
  const duration = Math.max(10, totalWidth / pixelsPerSecond);

  return (
    <div
      style={{ backgroundColor: "#000000", width: "100%", overflow: "hidden", borderTop: "2px solid #212121", borderBottom: "2px solid #212121" }}
      className="h-8 sm:h-10 flex items-center safe-top"
      role="log"
      aria-live="polite"
      aria-label="System activity log"
    >
      <div
        style={{ display: "inline-block", whiteSpace: "nowrap", animation: `scroll-left ${duration}s linear infinite` }}
        className="font-mono text-xs sm:text-sm"
      >
        {segments.map((text, i) => (
          <span key={i}>
            {i > 0 && (
              <>
                <span style={{ color: "#ffffff" }}>&nbsp;</span>
                <span
                  style={{
                    color: "#00ff00",
                    fontSize: "0.4em",
                    textShadow: "0 0 4px #00ff00, 0 0 8px #00ff00",
                    verticalAlign: "middle",
                    animation: "glow-pulse 2s ease-in-out infinite",
                  }}
                >
                  ●
                </span>
                <span style={{ color: "#ffffff" }}>&nbsp;</span>
              </>
            )}
            <span style={{ color: "#ffffff" }}>{text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
