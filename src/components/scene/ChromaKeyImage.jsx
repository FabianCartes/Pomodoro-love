import React, { useEffect, useRef } from 'react';

export const ChromaKeyImage = ({ src, className }) => {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const img = new Image();
    img.src = src;

    img.onload = () => {
      try {
        if (img.width === 0 || img.height === 0) return;

        // Limit canvas processing to max 480px width for 18x faster processing
        const MAX_WIDTH = 480;
        let targetWidth = img.width;
        let targetHeight = img.height;

        if (targetWidth > MAX_WIDTH) {
          const ratio = MAX_WIDTH / targetWidth;
          targetWidth = MAX_WIDTH;
          targetHeight = Math.floor(targetHeight * ratio);
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        
        const frame = ctx.getImageData(0, 0, targetWidth, targetHeight);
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
      } catch (err) {
        console.warn("ChromaKeyImage render warning:", err?.message || err);
      }
    };

    imageRef.current = img;

    return () => {
      img.onload = null;
    };
  }, [src]);

  return (
    <div className={`relative flex items-center justify-center ${className || ''}`}>
      <canvas ref={canvasRef} className="w-full h-full object-contain drop-shadow-2xl pointer-events-none" />
    </div>
  );
};
