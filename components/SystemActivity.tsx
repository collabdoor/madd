"use client";

import { SystemModule, FileStatus } from "@/lib/types";

interface SystemActivityProps {
  modules: SystemModule[];
  fileStatus: FileStatus | null;
}

export default function SystemActivity({ modules, fileStatus }: SystemActivityProps) {
  const getStatusColor = (status: SystemModule["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-500 blink-led";
      case "processing":
        return "bg-yellow-400 animate-pulse";
      default:
        return "bg-gray-500";
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
  };

  const formatDuration = (seconds: number | undefined) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      {/* System Modules */}
      <div className="bg-pixel-white border-2 border-pixel-dark p-3 sm:p-4" style={{ boxShadow: "4px 4px 0px #212121" }}>
        <h3 className="text-xs sm:text-sm font-pixel mb-3 sm:mb-4 text-pixel-dark">
          ACTIVE_MODULES
        </h3>
        <div className="space-y-3">
          {modules.map((module) => (
            <div key={module.name} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full border border-pixel-dark ${getStatusColor(
                    module.status
                  )}`}
                ></div>
                <span className="font-mono text-xs text-pixel-dark">
                  {module.name.toUpperCase()}
                </span>
              </div>
              <span className="font-mono text-xs text-pixel-dark-green">
                {module.status.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* File Status */}
      <div className="bg-pixel-white border-2 border-pixel-dark p-3 sm:p-4" style={{ boxShadow: "4px 4px 0px #212121" }}>
        <h3 className="text-xs sm:text-sm font-pixel mb-3 sm:mb-4 text-pixel-dark">
          FILE_STATUS
        </h3>
        {fileStatus ? (
          <div className="space-y-2 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-pixel-dark-green">NAME:</span>
              <span className="text-pixel-dark truncate ml-2 max-w-28 sm:max-w-50">
                {fileStatus.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-pixel-dark-green">SIZE:</span>
              <span className="text-pixel-dark">{formatBytes(fileStatus.size)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-pixel-dark-green">FORMAT:</span>
              <span className="text-pixel-dark">{fileStatus.format.toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-pixel-dark-green">DURATION:</span>
              <span className="text-pixel-dark">{formatDuration(fileStatus.duration)}</span>
            </div>
          </div>
        ) : (
          <div className="font-mono text-xs text-pixel-mid-green">
            NO_FILE_LOADED
          </div>
        )}
      </div>
    </div>
  );
}
