"use client";

import { useState, useRef, useEffect } from "react";
import { Mp3Encoder } from "@breezystack/lamejs";

type TabType = "upload" | "base64" | "record";

interface AudioInputProps {
  onAudioReady: (base64: string, audioUrl: string, fileName: string, fileSize: number) => void;
  onLog: (message: string, type: "info" | "success" | "error" | "warning") => void;
}

export default function AudioInput({ onAudioReady, onLog }: AudioInputProps) {
  const [activeTab, setActiveTab] = useState<TabType>("upload");
  const [base64Input, setBase64Input] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const pcmDataRef = useRef<Float32Array[]>([]);

  // Cleanup recording + timer on unmount
  useEffect(() => {
    return () => {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close();
      }
    };
  }, []);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleFileSelect = async (file: File) => {
    try {
      onLog(`Loading file: ${file.name}`, "info");
      
      const base64 = await fileToBase64(file);
      const audioUrl = URL.createObjectURL(file);
      
      onAudioReady(base64, audioUrl, file.name, file.size);
      setUploadedFileName(file.name);
      onLog(`File loaded successfully: ${file.name}`, "success");
    } catch (error) {
      onLog(`Error loading file: ${error}`, "error");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleBase64Submit = () => {
    try {
      if (!base64Input.trim()) {
        onLog("Please enter a base64 string", "warning");
        return;
      }

      onLog("Processing base64 string...", "info");
      
      // Clean the base64 string
      let cleanBase64 = base64Input.trim();
      if (cleanBase64.includes(",")) {
        cleanBase64 = cleanBase64.split(",")[1];
      }

      // Create a blob from base64
      const binaryString = atob(cleanBase64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "audio/mp3" });
      const audioUrl = URL.createObjectURL(blob);

      onAudioReady(cleanBase64, audioUrl, "base64-audio.mp3", blob.size);
      setUploadedFileName("base64-audio.mp3");
      onLog("Base64 audio loaded successfully", "success");
    } catch (error) {
      onLog(`Error processing base64: ${error}`, "error");
    }
  };

  const startRecording = async () => {
    try {
      onLog("Requesting microphone access...", "info");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      pcmDataRef.current = [];

      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        pcmDataRef.current.push(new Float32Array(inputData));
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      setIsRecording(true);
      setRecordingTime(0);
      onLog("Recording started", "success");

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      onLog(`Microphone access denied: ${error}`, "error");
    }
  };

  const stopRecording = async () => {
    if (!isRecording) return;

    setIsRecording(false);
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
    onLog("Recording stopped, converting to MP3...", "info");
    setIsConverting(true);

    try {
      const audioContext = audioContextRef.current;
      const sampleRate = audioContext?.sampleRate || 44100;

      // Stop stream and close context
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (audioContext && audioContext.state !== "closed") {
        await audioContext.close();
        audioContextRef.current = null;
      }

      // Merge all PCM chunks into one buffer
      const pcmChunks = pcmDataRef.current;
      pcmDataRef.current = [];
      const totalLength = pcmChunks.reduce((acc, chunk) => acc + chunk.length, 0);

      if (totalLength === 0) {
        onLog("No audio data captured", "error");
        setIsConverting(false);
        return;
      }

      const pcmData = new Float32Array(totalLength);
      let offset = 0;
      for (const chunk of pcmChunks) {
        pcmData.set(chunk, offset);
        offset += chunk.length;
      }

      // Convert float32 PCM to int16
      const int16Samples = new Int16Array(pcmData.length);
      for (let i = 0; i < pcmData.length; i++) {
        const s = Math.max(-1, Math.min(1, pcmData[i]));
        int16Samples[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }

      // Encode to MP3
      const mp3Encoder = new Mp3Encoder(1, sampleRate, 128);
      const sampleBlockSize = 1152;
      const mp3Data: BlobPart[] = [];

      for (let i = 0; i < int16Samples.length; i += sampleBlockSize) {
        const chunk = int16Samples.subarray(i, i + sampleBlockSize);
        const mp3buf = mp3Encoder.encodeBuffer(chunk);
        if (mp3buf.length > 0) mp3Data.push(new Uint8Array(mp3buf));
      }

      const endBuf = mp3Encoder.flush();
      if (endBuf.length > 0) mp3Data.push(new Uint8Array(endBuf));

      const mp3Blob = new Blob(mp3Data, { type: "audio/mp3" });
      const audioUrl = URL.createObjectURL(mp3Blob);

      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(mp3Blob);
      });

      onAudioReady(base64, audioUrl, "recorded-audio.mp3", mp3Blob.size);
      setUploadedFileName("recorded-audio.mp3");
      onLog("Recording converted to MP3 and saved successfully", "success");
    } catch (error) {
      onLog(`Error converting recording: ${error}`, "error");
    } finally {
      setIsConverting(false);
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-pixel-white border-2 border-pixel-dark p-3 sm:p-4" style={{ boxShadow: "4px 4px 0px #212121" }}>
      {/* Tabs */}
      <div className="flex gap-1 sm:gap-2 mb-4 sm:mb-6 border-b-2 border-pixel-dark pb-2">
        <button
          onClick={() => setActiveTab("upload")}
          className={`flex-1 sm:flex-none px-2 sm:px-4 py-2 font-mono text-[10px] sm:text-xs border-2 border-pixel-dark transition-colors ${
            activeTab === "upload"
              ? "bg-pixel-dark text-pixel-cream"
              : "bg-pixel-cream text-pixel-dark hover:bg-pixel-light-green"
          }`}
        >
          UPLOAD
        </button>
        <button
          onClick={() => setActiveTab("base64")}
          className={`flex-1 sm:flex-none px-2 sm:px-4 py-2 font-mono text-[10px] sm:text-xs border-2 border-pixel-dark transition-colors ${
            activeTab === "base64"
              ? "bg-pixel-dark text-pixel-cream"
              : "bg-pixel-cream text-pixel-dark hover:bg-pixel-light-green"
          }`}
        >
          BASE64
        </button>
        <button
          onClick={() => setActiveTab("record")}
          className={`flex-1 sm:flex-none px-2 sm:px-4 py-2 font-mono text-[10px] sm:text-xs border-2 border-pixel-dark transition-colors ${
            activeTab === "record"
              ? "bg-pixel-dark text-pixel-cream"
              : "bg-pixel-cream text-pixel-dark hover:bg-pixel-light-green"
          }`}
        >
          RECORD
        </button>
      </div>

      {/* Tab Content */}
      <div className={uploadedFileName ? "" : "min-h-50"}>
        {activeTab === "upload" && (
          uploadedFileName ? (
            <div className="flex items-center gap-3 border-2 border-pixel-mid-green bg-pixel-cream p-3 rounded-lg">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="font-mono text-xs sm:text-sm text-pixel-dark">📁</span>
                <span className="font-mono text-[10px] sm:text-xs text-pixel-dark truncate">{uploadedFileName}</span>
              </div>
              <button
                onClick={() => {
                  setUploadedFileName(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="px-3 py-1.5 font-mono text-[10px] sm:text-xs border-2 border-pixel-dark bg-pixel-cream text-pixel-dark hover:bg-pixel-light-green transition-colors whitespace-nowrap"
              >
                CHANGE
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-4 border-dashed rounded-lg p-4 sm:p-8 text-center cursor-pointer transition-colors ${
                isDragging
                  ? "border-pixel-dark bg-pixel-light-green"
                  : "border-pixel-mid-green bg-pixel-cream hover:bg-pixel-light-green"
              }`}
            >
              <div className="space-y-3 sm:space-y-4">
                <pre className="text-pixel-dark text-[10px] sm:text-xs leading-tight hidden sm:block">
{`  _____ _ _      
 |  ___(_) | ___ 
 | |_  | | |/ _ \\
 |  _| | | |  __/
 |_|   |_|_|\\___|`}
                </pre>
                <div className="font-mono text-xs sm:text-sm text-pixel-dark">
                  DRAG_AND_DROP_AUDIO_FILE
                </div>
                <div className="font-mono text-[10px] sm:text-xs text-pixel-dark-green">
                  OR_CLICK_TO_BROWSE
                </div>
                <div className="font-mono text-[10px] sm:text-xs text-pixel-mid-green">
                  Supported: MP3, WAV, WEBM, OGG
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          )
        )}

          {activeTab === "base64" && (
          <div className="space-y-4">
            <textarea
              value={base64Input}
              onChange={(e) => setBase64Input(e.target.value)}
              placeholder="Paste base64 encoded audio string here..."
              className="w-full h-32 sm:h-40 p-3 sm:p-4 font-mono text-[10px] sm:text-xs bg-pixel-cream border-2 border-pixel-mid-green text-pixel-dark resize-none focus:outline-none focus:border-pixel-dark"
            />
            <button
              onClick={handleBase64Submit}
              className="w-full px-6 py-3 bg-pixel-dark text-pixel-cream font-mono text-sm pixel-button"
            >
              LOAD_BASE64_AUDIO
            </button>
          </div>
        )}

        {activeTab === "record" && (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <pre className={`text-[10px] sm:text-xs leading-tight hidden sm:block ${
                isRecording ? "text-red-500" : "text-pixel-dark"
              }`}>
{isRecording ? `  _____ _____ _____ 
 |  _  |   __|     |
 |     |   __|   --|
 |__|__|_____|_____|
    RECORDING...` : `  _____     
 |     |___ 
 | | | | . |
 |_|_|_|____|`}
              </pre>
              
              {isRecording && (
                <div className="font-pixel text-xl sm:text-2xl text-red-500">
                  {formatRecordingTime(recordingTime)}
                </div>
              )}

              <div className="font-mono text-xs sm:text-sm text-pixel-dark">
                {isConverting ? "CONVERTING_TO_MP3..." : isRecording ? "RECORDING_IN_PROGRESS" : "READY_TO_RECORD"}
              </div>
            </div>

            {isConverting ? (
              <div className="w-full px-6 py-3 font-mono text-sm text-center bg-pixel-mid-green text-pixel-dark border-2 border-pixel-dark flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-pixel-dark border-t-transparent rounded-full animate-spin" />
                CONVERTING_TO_MP3...
              </div>
            ) : (
              <button
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-full px-6 py-3 font-mono text-sm pixel-button ${
                  isRecording
                    ? "bg-red-500 text-white border-red-700"
                    : "bg-pixel-dark text-pixel-cream"
                }`}
              >
                {isRecording ? "STOP_RECORDING" : "START_RECORDING"}
              </button>
            )}

            <div className="font-mono text-xs text-pixel-mid-green text-center">
              Recording will be saved as WebM format
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
