export type Language = "Tamil" | "English" | "Hindi" | "Malayalam" | "Telugu";

export type AudioFormat = "mp3";

export interface VoiceDetectionRequest {
  language: Language;
  audioFormat: AudioFormat;
  audioBase64: string;
}

export interface VoiceDetectionResponse {
  status: "success" | "error";
  language?: Language;
  classification?: "AI_GENERATED" | "HUMAN";
  confidenceScore?: number;
  explanation?: string;
  message?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: "info" | "success" | "error" | "warning";
}

export interface FileStatus {
  name: string;
  size: number;
  format: string;
  duration?: number;
}

export interface SystemModule {
  name: string;
  status: "active" | "inactive" | "processing";
}
