"use client";

import * as React from "react";
import {
  Camera,
  Check,
  RefreshCw,
  RotateCcw,
  Upload,
  VideoOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalContent } from "@/components/ui/modal";
import { compressImageToDataUrl } from "@/lib/utils";
import { validateImageFile } from "@/lib/validation";

export function CameraCaptureDialog({
  open,
  onOpenChange,
  onConfirmImage,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmImage: (imageDataUrl: string) => void;
}) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = React.useState<"environment" | "user">(
    "environment",
  );
  const [cameraState, setCameraState] = React.useState<
    "idle" | "starting" | "live" | "preview" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = React.useState<string | null>(null);

  const stopStream = React.useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = React.useCallback(
    async (requestedMode: "environment" | "user") => {
      stopStream();
      setErrorMessage(null);
      setCameraState("starting");

      if (typeof window === "undefined") return;

      if (!window.isSecureContext) {
        setCameraState("error");
        setErrorMessage(
          "Live camera access requires a secure context (HTTPS or localhost). Use manual image upload below instead.",
        );
        return;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraState("error");
        setErrorMessage(
          "This browser does not expose camera access via MediaDevices API. Use manual image upload below.",
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedMode },
            width: { ideal: 1280 },
            height: { ideal: 1280 },
          },
          audio: false,
        });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraState("live");
      } catch (err) {
        stopStream();
        setCameraState("error");
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          setErrorMessage(
            "Camera permission was denied. Allow camera access in your browser settings, or upload a photo manually below.",
          );
        } else if (err instanceof DOMException && err.name === "NotFoundError") {
          setErrorMessage(
            "No camera device was detected on this device. Upload a photo manually below.",
          );
        } else {
          setErrorMessage(
            "Could not start the camera stream. Try again or upload a photo manually below.",
          );
        }
      }
    },
    [stopStream],
  );

  React.useEffect(() => {
    if (open) {
      setCapturedUrl(null);
      void startCamera(facingMode);
    } else {
      stopStream();
      setCameraState("idle");
      setCapturedUrl(null);
      setErrorMessage(null);
    }
    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleSwitchCamera() {
    const next = facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    void startCamera(next);
  }

  function handleCapture() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const maxDim = 1200;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = Math.max(1, Math.round(video.videoHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    stopStream();
    setCapturedUrl(dataUrl);
    setCameraState("preview");
  }

  function handleRetake() {
    setCapturedUrl(null);
    void startCamera(facingMode);
  }

  async function handleFallbackUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const check = validateImageFile(file);
    if (!check.valid) {
      setErrorMessage(check.error);
      return;
    }

    try {
      const compressed = await compressImageToDataUrl(file, 1200, 0.84);
      stopStream();
      setCapturedUrl(compressed.dataUrl);
      setErrorMessage(null);
      setCameraState("preview");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not read image file.",
      );
    }
  }

  function handleConfirm() {
    if (!capturedUrl) return;
    onConfirmImage(capturedUrl);
    onOpenChange(false);
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title="Capture Item"
        description="Photograph shoes, clothing, or accessories to review and save to your To Buy wishlist."
        maxWidth="max-w-xl"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={(e) => void handleFallbackUpload(e)}
          className="hidden"
        />

        <div className="space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-line bg-ink">
            {cameraState === "preview" && capturedUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={capturedUrl}
                alt="Captured item preview"
                className="h-full w-full object-contain bg-ink"
              />
            ) : (
              <video
                ref={videoRef}
                playsInline
                muted
                className={`h-full w-full object-cover ${
                  cameraState === "live" ? "block" : "hidden"
                }`}
              />
            )}

            {cameraState === "starting" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-canvas/80">
                <Camera className="mb-2 h-7 w-7 animate-pulse" strokeWidth={1.5} />
                <p className="text-sm">Requesting camera access...</p>
              </div>
            ) : null}

            {cameraState === "error" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-canvas px-6 text-center text-ink">
                <VideoOff className="mb-3 h-8 w-8 text-ink-subtle" strokeWidth={1.5} />
                <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
                  {errorMessage}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <Button variant="outline" onClick={() => void startCamera(facingMode)}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry Camera
                  </Button>
                  <Button onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-3.5 w-3.5" />
                    Upload Photo Instead
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          {errorMessage && cameraState !== "error" ? (
            <p className="text-xs text-rust">{errorMessage}</p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {cameraState === "preview" ? (
              <>
                <Button variant="outline" onClick={handleRetake}>
                  <RotateCcw className="h-4 w-4" />
                  Retake
                </Button>
                <Button onClick={handleConfirm}>
                  <Check className="h-4 w-4" />
                  Use This Photo
                </Button>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSwitchCamera}
                    disabled={cameraState !== "live"}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Switch Camera
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload File
                  </Button>
                </div>
                <Button
                  onClick={handleCapture}
                  disabled={cameraState !== "live"}
                >
                  <Camera className="h-4 w-4" />
                  Capture Photo
                </Button>
              </>
            )}
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
