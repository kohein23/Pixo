import React, { useEffect, useRef, useState } from 'react';
import { PixooState, WeatherData, QuoteData } from '../types';
import { Maximize2, Minimize2 } from 'lucide-react';

const PIXEL_ART: Record<string, string[]> = {
  sun: [
    "  o  o  o  ",
    "   yyyyy   ",
    " oyyyyyyyo ",
    " yyyyyyyyy ",
    "yyyybbybbyy",
    "yyyybbybbyy",
    " yyyyryryy ",
    " oyyybbbyo ",
    "   yyyyy   ",
    "  o  o  o  "
  ],
  cloud: [
    "           ",
    "    ggg    ",
    "  ggggggg  ",
    " ggggggggg ",
    "ggggggggggg",
    "ggggggggggg",
    "           "
  ],
  rain: [
    "    ggg    ",
    "  ggggggg  ",
    " ggggggggg ",
    "ggggggggggg",
    "  B   B  B ",
    " B  B   B  ",
    "  B   B    "
  ],
  snow: [
    "    ggg    ",
    "  ggggggg  ",
    " ggggggggg ",
    "ggggggggggg",
    "  w   w  w ",
    " w  w   w  ",
    "  w   w    "
  ]
};

const getArtKey = (code: number | null) => {
  if (code === null || code === undefined) return 'sun';
  if (code <= 1) return 'sun';
  if (code <= 3) return 'cloud';
  if (code >= 50 && code <= 67) return 'rain';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 95) return 'rain'; // thunderstorm
  return 'cloud';
};

const drawArt = (ctx: CanvasRenderingContext2D, key: string, x: number, y: number, scale = 1, animate = false) => {
  let art = PIXEL_ART[key] || PIXEL_ART.sun;
  
  if (animate) {
    const frame = Math.floor(Date.now() / 500) % 2;
    if (key === 'sun' && frame === 0) {
      art = [
        " o   o   o ",
        "   yyyyy   ",
        "  yyyyyyy  ",
        " oyyyyyyyo ",
        " yyybbybby ",
        " yyybbybby ",
        "  yyyryry  ",
        "  oyybbbyo ",
        "   yyyyy   ",
        " o   o   o "
      ];
    } else if (key === 'rain' && frame === 0) {
      art = [
        "    ggg    ",
        "  ggggggg  ",
        " ggggggggg ",
        "ggggggggggg",
        "   B   B   ",
        "  B   B  B ",
        "   B   B   "
      ];
    }
  }

  const colors: Record<string, string> = {
    'y': '#FFD700', 'o': '#FFA500', 'b': '#000000', 'r': '#FF6347', 
    'w': '#FFFFFF', 'B': '#4169E1', 'g': '#A9A9A9'
  };
  for (let r = 0; r < art.length; r++) {
    for (let c = 0; c < art[r].length; c++) {
      const char = art[r][c];
      if (char !== ' ') {
        ctx.fillStyle = colors[char] || '#FFF';
        ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
      }
    }
  }
};

const font3x5: Record<string, number[]> = {
  '0': [7,5,5,5,7], '1': [2,2,2,2,2], '2': [7,1,7,4,7], '3': [7,1,7,1,7], '4': [5,5,7,1,1],
  '5': [7,4,7,1,7], '6': [7,4,7,5,7], '7': [7,1,1,1,1], '8': [7,5,7,5,7], '9': [7,5,7,1,7],
  'A': [7,5,7,5,5], 'B': [6,5,7,5,6], 'C': [7,4,4,4,7], 'D': [6,5,5,5,6], 'E': [7,4,6,4,7],
  'F': [7,4,6,4,4], 'G': [7,4,5,5,7], 'H': [5,5,7,5,5], 'I': [7,2,2,2,7], 'J': [1,1,1,5,7],
  'K': [5,5,6,5,5], 'L': [4,4,4,4,7], 'M': [5,7,5,5,5], 'N': [7,5,5,5,5], 'O': [7,5,5,5,7],
  'P': [7,5,7,4,4], 'Q': [7,5,5,7,3], 'R': [7,5,7,5,5], 'S': [7,4,7,1,7], 'T': [7,2,2,2,2],
  'U': [5,5,5,5,7], 'V': [5,5,5,5,2], 'W': [5,5,7,7,5], 'X': [5,5,2,5,5], 'Y': [5,5,2,2,2],
  'Z': [7,1,2,4,7], '-': [0,0,7,0,0], ':': [0,2,0,2,0], '|': [2,2,2,2,2], '°': [6,5,6,0,0],
  ' ': [0,0,0,0,0], '?': [7,1,2,0,2]
};

const drawText3x5 = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, scale = 1) => {
  ctx.fillStyle = color;
  let currX = x;
  for (let i = 0; i < text.length; i++) {
    const char = text[i].toUpperCase();
    const rows = font3x5[char] || font3x5['?'];
    let width = 3;
    if (char === ':' || char === '1' || char === '|' || char === ' ') width = 1;
    
    for (let r = 0; r < 5; r++) {
      const val = rows[r];
      if (val & 4) ctx.fillRect(currX, y + r * scale, scale, scale);
      if (val & 2) ctx.fillRect(currX + scale, y + r * scale, scale, scale);
      if (val & 1) ctx.fillRect(currX + 2 * scale, y + r * scale, scale, scale);
    }
    currX += (width + 1) * scale;
  }
};

const measureText3x5 = (text: string, scale = 1) => {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i].toUpperCase();
    let w = 3;
    if (char === ':' || char === '1' || char === '|' || char === ' ' || char === '.') w = 1;
    width += (w + 1) * scale;
  }
  return width;
};

interface Props {
  state: PixooState;
  weather: WeatherData;
  quote?: QuoteData;
  onQuoteClick?: () => void;
  isFullscreen: boolean;
  setIsFullscreen: (val: boolean) => void;
  isExitingViaButtonRef: React.MutableRefObject<boolean>;
}

export default function PixooSimulator({ 
  state, 
  weather, 
  quote, 
  onQuoteClick, 
  isFullscreen, 
  setIsFullscreen,
  isExitingViaButtonRef 
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  const weatherRef = useRef(weather);
  const quoteRef = useRef(quote);
  const onQuoteClickRef = useRef(onQuoteClick);
  const photoImageRef = useRef<HTMLImageElement | null>(null);

  // Keep ref in sync to avoid restarting the animation loop
  useEffect(() => {
    stateRef.current = state;
    weatherRef.current = weather;
    quoteRef.current = quote;
    onQuoteClickRef.current = onQuoteClick;
    
    if (state.photoUrl) {
      if (photoImageRef.current?.src !== state.photoUrl) {
        const img = new Image();
        img.src = state.photoUrl;
        img.onload = () => {
          photoImageRef.current = img;
        };
      }
    } else {
      photoImageRef.current = null;
    }
  }, [state, weather, quote, onQuoteClick]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFull = !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
      setIsFullscreen(isFull);
      if (isFull) {
        document.body.classList.add('is-fullscreen');
      } else {
        document.body.classList.remove('is-fullscreen');
      }
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.body.classList.remove('is-fullscreen');
    };
  }, [setIsFullscreen]);

  const toggleFullscreen = async () => {
    const isCurrentlyFull = isFullscreen || !!(document.fullscreenElement || (document as any).webkitFullscreenElement);
    if (!isCurrentlyFull) {
      // Enter fullscreen: navigationUI: 'hide' instructs mobile browser to hide notification bar and nav bar
      const elem = containerRef.current || document.documentElement;
      try {
        if (elem.requestFullscreen) {
          await elem.requestFullscreen({ navigationUI: 'hide' });
        } else if ((elem as any).webkitRequestFullscreen) {
          await (elem as any).webkitRequestFullscreen();
        } else if ((elem as any).mozRequestFullScreen) {
          await (elem as any).mozRequestFullScreen();
        } else if ((elem as any).msRequestFullscreen) {
          await (elem as any).msRequestFullscreen();
        }
      } catch (err) {
        console.warn('Native requestFullscreen failed, using CSS fullscreen:', err);
      }
      setIsFullscreen(true);
      document.body.classList.add('is-fullscreen');
      window.history.pushState({ isFullscreen: true }, '');
    } else {
      // Exit fullscreen
      isExitingViaButtonRef.current = true;
      try {
        if (document.fullscreenElement || (document as any).webkitFullscreenElement) {
          if (document.exitFullscreen) {
            await document.exitFullscreen();
          } else if ((document as any).webkitExitFullscreen) {
            await (document as any).webkitExitFullscreen();
          }
        }
      } catch (err) {
        console.warn('Native exitFullscreen failed:', err);
      }
      setIsFullscreen(false);
      document.body.classList.remove('is-fullscreen');
      if (window.history.state?.isFullscreen) {
        window.history.back();
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
    if (!ctx) return;

    // Use an offscreen canvas for easy pixel-perfect drawing
    const offCanvas = document.createElement('canvas');
    offCanvas.width = 64;
    offCanvas.height = 64;
    const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return;

    let animationId: number;
    let currentGridResY = -1;
    let currentGridResX = -1;

    const drawWeather = (ctx: CanvasRenderingContext2D, w: WeatherData, color: string, x: number, y: number) => {
      ctx.fillStyle = color;
      if (w.loading) {
        ctx.font = '7px monospace';
        ctx.fillText('...', x, y);
        return;
      }
      if (w.error || w.temp === null || w.code === null) {
        ctx.font = '7px monospace';
        ctx.fillText('--', x, y);
        return;
      }
      
      ctx.font = '8px monospace';
      ctx.fillText(`${Math.round(w.temp)}°`, x + 6, y);
      
      const iconX = x - 12;
      const iconY = y - 3;
      
      if (w.code === 0) { // sun
        ctx.fillRect(iconX + 2, iconY, 2, 6);
        ctx.fillRect(iconX, iconY + 2, 6, 2);
      } else if (w.code > 50) { // rain
        ctx.fillRect(iconX + 1, iconY + 1, 5, 3);
        ctx.fillRect(iconX + 2, iconY + 5, 1, 2);
        ctx.fillRect(iconX + 4, iconY + 5, 1, 2);
      } else { // cloud
        ctx.fillRect(iconX + 1, iconY + 1, 5, 3);
        ctx.fillRect(iconX, iconY + 2, 7, 2);
      }
    };

    const render = () => {
      let canvasW = 1920;
      let canvasH = 1080;
      let targetRatio = 16 / 9;

      if (isFullscreen && containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        targetRatio = rect.width / rect.height;
        canvasH = 1080;
        canvasW = Math.round(1080 * targetRatio);
      }

      if (canvas.width !== canvasW) canvas.width = canvasW;
      if (canvas.height !== canvasH) canvas.height = canvasH;

      const currentState = stateRef.current;
      const currentWeather = weatherRef.current;
      const currentQuote = quoteRef.current;
      
      let gridResY = 64;
      if (currentState.pixelSharpness <= 50) {
        gridResY = Math.max(16, Math.floor(16 + (currentState.pixelSharpness / 50) * 48));
      } else {
        gridResY = Math.floor(64 + ((currentState.pixelSharpness - 50) / 50) * 64);
      }
      const gridResX = Math.round(gridResY * targetRatio);

      if (currentGridResY !== gridResY || currentGridResX !== gridResX) {
        offCanvas.width = gridResX;
        offCanvas.height = gridResY;
        currentGridResY = gridResY;
        currentGridResX = gridResX;
      }

      const scaleF = gridResY / 64;
      const logicalW = 64 * targetRatio; // dynamic
      const logicalH = 64;

      offCtx.save();
      offCtx.scale(scaleF, scaleF);
      
      // 1. Draw to off-screen canvas
      offCtx.fillStyle = 'black';
      offCtx.fillRect(0, 0, logicalW, logicalH);
      
      if (currentState.mode === 'clock') {
        offCtx.fillStyle = currentState.color;
        offCtx.textAlign = 'center';
        offCtx.textBaseline = 'middle';
        
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { 
          hour12: !currentState.use24HourFormat, 
          hour: '2-digit', 
          minute: '2-digit', 
          ...(currentState.clockStyle === 'simple' && { second: '2-digit' }) 
        });
        
        if (currentState.clockStyle === 'retro') {
          const centerX = logicalW / 2;
          const centerY = currentState.showWeather ? 24 : 32;
          const radius = currentState.showWeather ? 18 : 24;

          // Draw dial
          offCtx.strokeStyle = currentState.color;
          offCtx.lineWidth = 1;
          offCtx.beginPath();
          offCtx.arc(centerX, centerY, radius, 0, Math.PI * 2);
          offCtx.stroke();
          
          // Draw ticks
          for (let i = 0; i < 12; i++) {
            const angle = (Math.PI / 6) * i;
            const isQuarter = i % 3 === 0;
            const innerRadius = radius - (isQuarter ? 4 : 2);
            offCtx.beginPath();
            offCtx.moveTo(centerX + Math.cos(angle) * innerRadius, centerY + Math.sin(angle) * innerRadius);
            offCtx.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
            offCtx.stroke();
          }
          
          const hours = now.getHours() % 12;
          const minutes = now.getMinutes();
          const seconds = now.getSeconds();

          // Hour hand
          const hourAngle = (Math.PI * 2) * ((hours + minutes / 60) / 12) - Math.PI / 2;
          offCtx.beginPath();
          offCtx.moveTo(centerX, centerY);
          offCtx.lineTo(centerX + Math.cos(hourAngle) * (radius * 0.5), centerY + Math.sin(hourAngle) * (radius * 0.5));
          offCtx.stroke();

          // Minute hand
          const minAngle = (Math.PI * 2) * (minutes / 60) - Math.PI / 2;
          offCtx.beginPath();
          offCtx.moveTo(centerX, centerY);
          offCtx.lineTo(centerX + Math.cos(minAngle) * (radius * 0.75), centerY + Math.sin(minAngle) * (radius * 0.75));
          offCtx.stroke();

          // Second hand
          const secAngle = (Math.PI * 2) * (seconds / 60) - Math.PI / 2;
          offCtx.strokeStyle = '#FF3B30';
          offCtx.beginPath();
          offCtx.moveTo(centerX, centerY);
          offCtx.lineTo(centerX + Math.cos(secAngle) * (radius * 0.85), centerY + Math.sin(secAngle) * (radius * 0.85));
          offCtx.stroke();
          
          if (currentState.showWeather) {
            drawWeather(offCtx, currentWeather, currentState.color, logicalW / 2, 52);
          }
        } else {
          offCtx.font = `bold ${currentState.fontSize}px monospace`;
          offCtx.fillText(timeStr, logicalW / 2, 22);
          
          const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          offCtx.font = `${Math.max(6, currentState.fontSize - 6)}px monospace`;
          offCtx.fillText(dateStr, logicalW / 2, 22 + currentState.fontSize);
          
          if (currentState.showWeather) {
            drawWeather(offCtx, currentWeather, currentState.color, logicalW / 2, 22 + currentState.fontSize + 12);
          }
        }
      } 
      else if (currentState.mode === 'text') {
        offCtx.fillStyle = currentState.color;
        offCtx.textBaseline = 'middle';
        offCtx.font = `bold ${currentState.fontSize}px monospace`;
        
        if (currentState.marquee) {
          const width = offCtx.measureText(currentState.text).width;
          const x = logicalW - ((Date.now() * 0.05) % (width + logicalW * 2));
          offCtx.textAlign = 'left';
          offCtx.fillText(currentState.text, x, 32);
        } else {
          offCtx.textAlign = 'center';
          offCtx.fillText(currentState.text, logicalW / 2, 32);
        }
      }
      else if (currentState.mode === 'visualizer') {
        const now = new Date();
        const pad = (n: number) => n.toString().padStart(2, '0');
        
        // --- TOP ROW ---
        if (currentState.showDate) {
          const rawDateStr = `${pad(now.getDate())} - ${pad(now.getMonth() + 1)}`;
          const dateStr = rawDateStr.replace(/1(?=[0-9])/g, '1 ').replace(/([0-9])(?=1)/g, '$1 ');
          const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
          const dayStr = days[now.getDay()];
          drawText3x5(offCtx, dateStr, 2, 2, '#999', 1);
          
          const dW = measureText3x5(dayStr, 1);
          drawText3x5(offCtx, dayStr, logicalW - dW - 2, 2, '#E082E0', 1); // Pinkish
        }

        if (currentState.showTime) {
          let h = now.getHours();
          let ampm = '';
          if (!currentState.use24HourFormat) {
            ampm = h >= 12 ? ' PM' : ' AM';
            h = h % 12;
            if (h === 0) h = 12;
          }
          const colon = Date.now() % 1000 < 500 ? ':' : ' ';
          const rawTimeStr = `${pad(h)} ${colon} ${pad(now.getMinutes())}`;
          const timeStr = rawTimeStr.replace(/1(?=[0-9])/g, '1 ').replace(/([0-9])(?=1)/g, '$1 ') + ampm;
          const tW = measureText3x5(timeStr, 1);
          drawText3x5(offCtx, timeStr, (logicalW - tW) / 2, 2, currentState.color, 1);
        }

        // Dotted line
        offCtx.fillStyle = '#333';
        for (let i = 0; i < logicalW; i += 2) offCtx.fillRect(i, 9, 1, 1);

        if (currentState.showWeather) {
          const bounceY = Math.round(Math.sin(Date.now() / 300) * 1.5);
          
          // --- MAIN WEATHER ---
          const cx = logicalW / 2;
          drawArt(offCtx, getArtKey(currentWeather.code), cx - 18, 12 + bounceY, 2, true);
  
          // Right temp
          if (currentWeather.temp !== null) {
            drawText3x5(offCtx, `${Math.round(currentWeather.temp)}°`, cx + 8, 14 + bounceY, '#FFF', 2);
            
            const h = currentWeather.high !== null ? Math.round(currentWeather.high) : '--';
            const l = currentWeather.low !== null ? Math.round(currentWeather.low) : '--';
            drawText3x5(offCtx, `${h}°`, cx + 6, 28 + bounceY, '#FFD700', 1);
            drawText3x5(offCtx, '|', cx + 18, 28 + bounceY, '#777', 1);
            drawText3x5(offCtx, `${l}°`, cx + 22, 28 + bounceY, '#00BFFF', 1);
          } else {
            drawText3x5(offCtx, '...', cx + 12, 20 + bounceY, '#FFF', 2);
          }
        }
  
        // Dotted line
        offCtx.fillStyle = '#333';
        for (let i = 0; i < logicalW; i += 2) offCtx.fillRect(i, 36, 1, 1);

        if (currentState.showQuotes) {
          const quoteText = currentQuote?.text || "NEVER GIVE UP";
          const quoteScale = 1;
          
          // Word wrap
          const words = quoteText.split(' ');
          const lines = [];
          let currentLine = words[0] || '';
          
          for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const w = measureText3x5(currentLine + " " + word, quoteScale);
            if (w < logicalW - 4) {
              currentLine += " " + word;
            } else {
              lines.push(currentLine);
              currentLine = word;
            }
          }
          if (currentLine) lines.push(currentLine);
          
          const maxLines = 4;
          const displayLines = lines.slice(0, maxLines);
          
          const totalHeight = displayLines.length * 6 * quoteScale;
          const startY = 36 + (logicalH - 36 - totalHeight) / 2;
          
          displayLines.forEach((line, idx) => {
            const lw = measureText3x5(line, quoteScale);
            drawText3x5(offCtx, line, (logicalW - lw) / 2, startY + idx * (6 * quoteScale), currentState.color, quoteScale);
          });
        }
      }

      else if (currentState.mode === 'photo') {
        const img = photoImageRef.current;
        if (img) {
          const zoom = currentState.photoZoom || 1;
          const offsetX = currentState.photoOffsetX || 0;
          const offsetY = currentState.photoOffsetY || 0;
          
          const imgAspect = img.width / img.height;
          const canvasAspect = logicalW / logicalH;
          
          let drawW = logicalW;
          let drawH = logicalH;
          
          if (imgAspect > canvasAspect) {
            drawH = logicalW / imgAspect;
          } else {
            drawW = logicalH * imgAspect;
          }
          
          drawW *= zoom;
          drawH *= zoom;
          
          const drawX = (logicalW - drawW) / 2 + offsetX;
          const drawY = (logicalH - drawH) / 2 + offsetY;
          
          offCtx.drawImage(img, drawX, drawY, drawW, drawH);
        } else {
          offCtx.fillStyle = '#333';
          offCtx.textAlign = 'center';
          offCtx.textBaseline = 'middle';
          offCtx.font = '10px sans-serif';
          offCtx.fillText("NO PHOTO", logicalW / 2, logicalH / 2);
        }
        
        if (currentState.photoShowClock) {
          const now = new Date();
          const pad = (n: number) => n.toString().padStart(2, '0');
          let h = now.getHours();
          let ampm = '';
          if (!currentState.use24HourFormat) {
            ampm = h >= 12 ? ' PM' : ' AM';
            h = h % 12;
            if (h === 0) h = 12;
          }
          const colon = Date.now() % 1000 < 500 ? ':' : ' ';
          const timeStr = `${pad(h)} ${colon} ${pad(now.getMinutes())}${ampm}`;
          
          // Let's use scale 1 for better fit, maybe 2 if enough space
          const scale = 2;
          const tW = measureText3x5(timeStr, scale);
          
          // Background for better visibility
          offCtx.fillStyle = 'rgba(0, 0, 0, 0.4)';
          offCtx.fillRect((logicalW - tW) / 2 - 4, logicalH - 18, tW + 8, 14);
          
          drawText3x5(offCtx, timeStr, (logicalW - tW) / 2, logicalH - 16, currentState.color, scale);
        }
      }      else if (currentState.mode === 'emo') {
        const emotion = currentState.emoEmotion || 'idle';
        offCtx.fillStyle = currentState.color || '#34C759';
        
        const centerX = logicalW / 2;
        const centerY = logicalH / 2;
        const time = Date.now();
        
        // Blink logic
        const isBlinking = (time % 4000) < 150; 
        
        let eyeWidth = 14;
        let eyeHeight = 22;
        let eyeSpacing = 28;
        let leftEyeY = centerY;
        let rightEyeY = centerY;
        let leftEyeX = centerX - eyeSpacing / 2;
        let rightEyeX = centerX + eyeSpacing / 2;
        
        // Modify shape based on emotion
        if (emotion === 'happy') {
            offCtx.lineWidth = 4;
            offCtx.strokeStyle = currentState.color || '#34C759';
            offCtx.beginPath();
            offCtx.arc(leftEyeX, centerY + 5, 8, Math.PI, 0);
            offCtx.stroke();
            offCtx.beginPath();
            offCtx.arc(rightEyeX, centerY + 5, 8, Math.PI, 0);
            offCtx.stroke();
            eyeHeight = 0; 
        } else if (emotion === 'sad') {
            leftEyeY = centerY + 4;
            rightEyeY = centerY + 4;
            eyeHeight = 16;
        } else if (emotion === 'surprised') {
            eyeWidth = 18;
            eyeHeight = 24;
            leftEyeY = centerY - 4;
            rightEyeY = centerY - 4;
        } else if (emotion === 'sleepy') {
            eyeHeight = 4;
            leftEyeY = centerY + 8;
            rightEyeY = centerY + 8;
        } else if (emotion === 'curious') {
            eyeWidth = 14;
            eyeHeight = 22;
            rightEyeY = centerY - 6;
            offCtx.fillRect(rightEyeX - 10, rightEyeY - 14, 20, 28);
        } else if (emotion === 'thinking') {
            leftEyeY = centerY - 6;
            leftEyeX = centerX - eyeSpacing/2 - 4;
            rightEyeY = centerY - 6;
            rightEyeX = centerX + eyeSpacing/2 - 4;
        } else if (emotion === 'talking') {
            const bounce = Math.sin(time / 100) * 3;
            leftEyeY = centerY + bounce;
            rightEyeY = centerY + bounce;
        }
        
        if (eyeHeight > 0 && emotion !== 'happy') {
            if (isBlinking && emotion !== 'sleepy' && emotion !== 'surprised') {
               eyeHeight = 2;
            }
            offCtx.fillRect(leftEyeX - eyeWidth/2, leftEyeY - eyeHeight/2, eyeWidth, eyeHeight);
            if (emotion !== 'curious') { 
               offCtx.fillRect(rightEyeX - eyeWidth/2, rightEyeY - eyeHeight/2, eyeWidth, eyeHeight);
            }
        }
        
        // EMO cheek blushes
        if (emotion === 'happy' || emotion === 'shy') {
            offCtx.fillStyle = 'rgba(255, 100, 100, 0.5)';
            offCtx.fillRect(leftEyeX - 12, centerY + 10, 8, 4);
            offCtx.fillRect(rightEyeX + 4, centerY + 10, 8, 4);
        }


      }
      offCtx.restore();

      if (currentState.pixelSharpness === 100) {
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvasW, canvasH);
        ctx.globalAlpha = currentState.brightness / 100;
        ctx.drawImage(offCanvas, 0, 0, canvasW, canvasH);
        ctx.globalAlpha = 1.0;
      } else {
        // 2. Read pixels from offscreen canvas
        const imgData = offCtx.getImageData(0, 0, gridResX, gridResY);
        const data = imgData.data;

        // 3. Draw to physical LED grid
        ctx.fillStyle = '#000000'; // Screen background
        ctx.fillRect(0, 0, canvasW, canvasH);

        const brightness = currentState.brightness / 100;
        const cellSize = canvasH / gridResY;
        const ledSize = Math.max(1, cellSize * 0.75); // Simulates LED gap
        const offset = (cellSize - ledSize) / 2;

        for (let y = 0; y < gridResY; y++) {
          for (let x = 0; x < gridResX; x++) {
            const i = (y * gridResX + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const a = data[i + 3];

            const px = x * cellSize;
            const py = y * cellSize;

            // LED ON
            if (a > 10) {
              const dimFactor = (a / 255) * brightness; // Simulates sub-pixel antialiasing via brightness
              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${dimFactor})`;
              ctx.fillRect(px + offset, py + offset, ledSize, ledSize);
            } 
            // LED OFF
            else {
              ctx.fillStyle = 'rgba(20, 20, 25, 0.4)'; // Faint off-LED color
              ctx.fillRect(px + offset, py + offset, ledSize, ledSize);
            }
          }
        }
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [isFullscreen]);

  return (
    <div 
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex items-center justify-center w-screen h-screen h-[100dvh] bg-black m-0 p-0 overflow-hidden select-none'
          : 'relative p-5 sm:p-7 pb-10 sm:pb-14 bg-[#1a1a1c] rounded-[2.5rem] border-[8px] border-[#0a0a0b] ring-1 ring-[#2a2a2c] w-full max-w-4xl mx-auto transition-shadow duration-500 group'
      }
      style={{ boxShadow: isFullscreen ? 'none' : `0 25px 50px -12px rgba(0,0,0,0.8), 0 0 60px ${state.color}15` }}
    >
      {/* Screen reflection/glass overlay */}
      {!isFullscreen && (
        <div className="absolute top-5 left-5 right-5 bottom-10 sm:top-7 sm:left-7 sm:right-7 sm:bottom-14 pointer-events-none rounded-xl shadow-[inset_0_0_50px_rgba(0,0,0,1)] z-10 border border-white/5">
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-xl"></div>
        </div>
      )}
      
      {/* LED Grid Canvas */}
      <canvas 
        ref={canvasRef} 
        onClick={() => {
          if (stateRef.current.mode === 'visualizer' && stateRef.current.showQuotes && onQuoteClickRef.current) {
            onQuoteClickRef.current();
          }
        }}
        className={`bg-black block ${state.mode === 'visualizer' && state.showQuotes ? 'cursor-pointer' : ''} ${isFullscreen ? 'w-full h-full object-contain' : 'w-full aspect-video rounded-xl'}`}
      />
      
      {/* Power Indicator */}
      {!isFullscreen && (
        <div className="absolute bottom-4 right-8 w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_theme(colors.emerald.500)]"></div>
      )}
      
      {/* Brand Logo placeholder */}
      {!isFullscreen && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-widest text-zinc-700 select-none">
          PIXOO
        </div>
      )}

      {/* Fullscreen Button */}
      {!isFullscreen && (
        <button
          onClick={toggleFullscreen}
          className="absolute top-8 right-8 z-20 p-2.5 bg-black/50 hover:bg-black/80 active:scale-95 rounded-full text-zinc-400 hover:text-white backdrop-blur-sm border border-white/10 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
          title="Full Screen"
          aria-label="Enter Full Screen"
        >
          <Maximize2 size={16} />
        </button>
      )}

      {/* Exit Fullscreen Button */}
      {isFullscreen && (
        <button
          onClick={toggleFullscreen}
          className="absolute top-4 right-4 z-50 p-2.5 bg-black/60 hover:bg-black/90 active:scale-95 rounded-full text-zinc-400 hover:text-white backdrop-blur-md border border-white/10 transition-all opacity-40 hover:opacity-100 focus:opacity-100"
          title="Exit Full Screen"
          aria-label="Exit Full Screen"
        >
          <Minimize2 size={18} />
        </button>
      )}
    </div>
  );
}
