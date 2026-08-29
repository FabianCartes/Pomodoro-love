import React, { useEffect, useRef } from 'react';

export const ChromaKeyVideo = ({ src, className }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let isMounted = true;
    let animationFrameId;

    // 1. Force strict muted & inline properties for WebKit/Safari & iOS/Mac policies
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');

    // 2. Safe video play handler
    const playVideo = () => {
      if (!video || !isMounted) return;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn("Video playback deferred:", err?.message || err);
        });
      }
    };

    // 3. 2D Context with read optimization hint
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // 4. Indestructible render loop (never terminates on pause or resize error)
    const renderLoop = () => {
      if (!isMounted) return;

      try {
        // Draw if video has valid metadata and ready frames
        if (
          video &&
          !video.paused &&
          !video.ended &&
          video.readyState >= 1 &&
          video.videoWidth > 0 &&
          video.videoHeight > 0
        ) {
          const MAX_WIDTH = 480;
          let targetWidth = video.videoWidth;
          let targetHeight = video.videoHeight;

          if (targetWidth > MAX_WIDTH) {
            const ratio = MAX_WIDTH / targetWidth;
            targetWidth = MAX_WIDTH;
            targetHeight = Math.floor(targetHeight * ratio);
          }

          if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
            canvas.width = targetWidth;
            canvas.height = targetHeight;
          }

          if (canvas.width > 0 && canvas.height > 0) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = frame.data;
            const len = data.length;

            for (let i = 0; i < len; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];

              const maxRB = r > b ? r : b;
              const greenDominance = g - maxRB;

              if (greenDominance > 30 && g > 80) {
                if (greenDominance > 55) {
                  data[i + 3] = 0;
                } else {
                  const alphaFactor = 1 - (greenDominance - 30) / 25;
                  data[i + 3] = Math.floor(data[i + 3] * Math.max(0, Math.min(1, alphaFactor)));
                  data[i + 1] = maxRB;
                }
              } else if (g > maxRB && g > 70) {
                data[i + 1] = Math.min(g, maxRB + 8);
              }
            }

            ctx.putImageData(frame, 0, 0);
          }
        } else if (video && video.paused && !video.ended) {
          playVideo();
        }
      } catch (err) {
        console.warn("ChromaKey frame render warning:", err?.message || err);
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    // 5. Proactive event listeners across all stages of video loading
    video.addEventListener('loadedmetadata', playVideo);
    video.addEventListener('loadeddata', playVideo);
    video.addEventListener('canplay', playVideo);
    video.addEventListener('canplaythrough', playVideo);
    video.addEventListener('play', playVideo);

    const handleVisibilityOrResize = () => {
      playVideo();
    };

    window.addEventListener('resize', handleVisibilityOrResize);
    document.addEventListener('visibilitychange', handleVisibilityOrResize);
    window.addEventListener('click', playVideo, { once: true });
    window.addEventListener('touchstart', playVideo, { once: true });

    // Initial trigger
    playVideo();
    animationFrameId = requestAnimationFrame(renderLoop);

    return () => {
      isMounted = false;
      cancelAnimationFrame(animationFrameId);
      video.removeEventListener('loadedmetadata', playVideo);
      video.removeEventListener('loadeddata', playVideo);
      video.removeEventListener('canplay', playVideo);
      video.removeEventListener('canplaythrough', playVideo);
      video.removeEventListener('play', playVideo);
      window.removeEventListener('resize', handleVisibilityOrResize);
      document.removeEventListener('visibilitychange', handleVisibilityOrResize);
      window.removeEventListener('click', playVideo);
      window.removeEventListener('touchstart', playVideo);
    };
  }, [src]);

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      {/* 
        Video element: Placed directly in the layout container (opacity: 0.001)
        so browser viewport intersection observer guarantees 100% active GPU decoding from frame 0
        without ever triggering offscreen video throttling.
      */}
      <video
        ref={videoRef}
        src={src}
        autoPlay
        loop
        muted
        playsInline
        webkit-playsinline="true"
        preload="auto"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0.001,
          pointerEvents: 'none',
          zIndex: 0
        }}
      />
      {/* Visible Processed Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full object-contain drop-shadow-2xl pointer-events-none relative z-10"
      />
    </div>
  );
};
