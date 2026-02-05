"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface AudioPlayerProps {
  audioUrl: string | null;
}

export default function AudioPlayer({ audioUrl }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [amplitude, setAmplitude] = useState(0);
  const [clarity, setClarity] = useState(0);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const isContextSetupRef = useRef(false);

  // Resize canvas to match container width for responsiveness
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        if (width > 0) {
          canvas.width = width;
          canvas.height = 120;
        }
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Setup audio context once, update src when audio changes
  useEffect(() => {
    if (!audioUrl || !audioRef.current) return;

    const audio = audioRef.current;
    audio.src = audioUrl;

    // Reset playback state on new audio
    setIsPlaying(false);
    setCurrentTime(0);
    setPitch(0);
    setAmplitude(0);
    setClarity(0);

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    // AudioContext + MediaElementSource can only be created once per <audio> element
    if (!isContextSetupRef.current) {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;

      const source = ctx.createMediaElementSource(audio);
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioContextRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
      isContextSetupRef.current = true;
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [audioUrl]);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        audioContextRef.current.close();
      }
    };
  }, []);

  const drawVisualizer = useCallback(() => {
    if (!analyserRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const timeDomainArray = new Uint8Array(analyserRef.current.fftSize);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyserRef.current!.getByteFrequencyData(dataArray);
      analyserRef.current!.getByteTimeDomainData(timeDomainArray);

      // Amplitude: Average of frequency data
      const avgAmplitude = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setAmplitude(Math.round((avgAmplitude / 255) * 100));

      // Pitch: Detect dominant frequency
      let maxIndex = 0;
      let maxValue = 0;
      for (let i = 0; i < bufferLength; i++) {
        if (dataArray[i] > maxValue) {
          maxValue = dataArray[i];
          maxIndex = i;
        }
      }
      const nyquist = (audioContextRef.current?.sampleRate || 44100) / 2;
      const dominantFreq = (maxIndex * nyquist) / bufferLength;
      setPitch(Math.round(dominantFreq));

      // Clarity: Signal variance
      const mean = timeDomainArray.reduce((a, b) => a + b, 0) / timeDomainArray.length;
      const variance = timeDomainArray.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / timeDomainArray.length;
      setClarity(Math.round(Math.min((variance / 1000) * 100, 100)));

      ctx.fillStyle = "#212121";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;

        const gradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
        gradient.addColorStop(0, "#D3E4CD");
        gradient.addColorStop(1, "#ADC2A9");

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    draw();
  }, []);

  const stopVisualizer = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    setPitch(0);
    setAmplitude(0);
    setClarity(0);

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#212121";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, []);

  const togglePlayPause = async () => {
    if (!audioRef.current) return;

    // Resume AudioContext if suspended (browser autoplay policy)
    if (audioContextRef.current?.state === "suspended") {
      await audioContextRef.current.resume();
    }

    if (isPlaying) {
      audioRef.current.pause();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    } else {
      audioRef.current.play();
      drawVisualizer();
    }
    setIsPlaying(!isPlaying);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    stopVisualizer();
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const time = parseFloat(e.target.value);
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!audioUrl) {
    return (
      <div className="bg-pixel-dark border-2 border-pixel-dark p-4 h-40 sm:h-64 flex items-center justify-center">
        <span className="text-pixel-mid-green font-mono text-[10px] sm:text-xs">
          NO_AUDIO_LOADED
        </span>
      </div>
    );
  }

  return (
    <div className="bg-pixel-dark border-2 border-pixel-dark p-3 sm:p-4 space-y-3 sm:space-y-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-pixel-light-green font-mono text-[10px] sm:text-xs">
          AUDIO_VISUALIZER
        </span>
        <span className="text-pixel-mid-green font-mono text-[10px] sm:text-xs">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      {/* Audio Metrics */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3 mb-3">
        <div className="bg-pixel-dark-green/20 border border-pixel-mid-green p-1.5 sm:p-2">
          <div className="text-[8px] sm:text-[10px] font-mono text-pixel-light-green mb-0.5 sm:mb-1">PITCH</div>
          <div className="text-xs sm:text-sm font-mono text-pixel-cream">{pitch} Hz</div>
        </div>
        <div className="bg-pixel-dark-green/20 border border-pixel-mid-green p-1.5 sm:p-2">
          <div className="text-[8px] sm:text-[10px] font-mono text-pixel-light-green mb-0.5 sm:mb-1">AMPLITUDE</div>
          <div className="text-xs sm:text-sm font-mono text-pixel-cream">{amplitude}%</div>
        </div>
        <div className="bg-pixel-dark-green/20 border border-pixel-mid-green p-1.5 sm:p-2">
          <div className="text-[8px] sm:text-[10px] font-mono text-pixel-light-green mb-0.5 sm:mb-1">CLARITY</div>
          <div className="text-xs sm:text-sm font-mono text-pixel-cream">{clarity}%</div>
        </div>
      </div>

      <div ref={containerRef}>
        <canvas
          ref={canvasRef}
          height={120}
          className="w-full border border-pixel-mid-green"
          aria-label="Audio frequency visualizer"
        />
      </div>

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        preload="metadata"
      />

      <div className="space-y-3">
        <input
          type="range"
          min="0"
          max={duration || 0}
          step="0.1"
          value={currentTime}
          onChange={handleSeek}
          aria-label="Audio seek"
          className="w-full h-2 bg-pixel-mid-green appearance-none cursor-pointer"
          style={{
            background: duration
              ? `linear-gradient(to right, #ADC2A9 0%, #ADC2A9 ${(currentTime / duration) * 100}%, #99A799 ${(currentTime / duration) * 100}%, #99A799 100%)`
              : "#99A799",
          }}
        />

        <div className="flex justify-center gap-4">
          <button
            onClick={togglePlayPause}
            aria-label={isPlaying ? "Pause audio" : "Play audio"}
            className="px-6 py-2 bg-pixel-light-green border-2 border-pixel-dark font-mono text-xs text-pixel-dark pixel-button"
          >
            {isPlaying ? "PAUSE" : "PLAY"}
          </button>
        </div>
      </div>
    </div>
  );
}
