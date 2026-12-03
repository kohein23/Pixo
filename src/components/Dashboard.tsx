import React from "react";
import { PixooState, DisplayMode, WeatherData } from '../types';
import { Clock, Type, Activity, Sun, Cloud, Type as TypeIcon, Image as ImageIcon, Bot, Mic, Loader2 } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';

interface Props {
  state: PixooState;
  setState: (state: PixooState) => void;
  weather: WeatherData;
}

export default function Dashboard({ state, setState, weather }: Props) {
  const modes: { id: DisplayMode; label: string; icon: ReactNode }[] = [
    { id: 'clock', label: 'Clock', icon: <Clock size={18} /> },
    { id: 'text', label: 'Text', icon: <Type size={18} /> },
    { id: 'visualizer', label: 'Visuals', icon: <Activity size={18} /> },
    { id: 'photo', label: 'Photo', icon: <ImageIcon size={18} /> },
    { id: 'emo', label: 'EMO', icon: <Bot size={18} /> },
  ];

  const colors = ['#FF3B30', '#34C759', '#007AFF', '#FF9500', '#AF52DE', '#FFFFFF'];

  return (
    <div className="flex flex-col gap-8 bg-zinc-900/40 p-6 sm:p-8 rounded-[2rem] border border-zinc-800/50 backdrop-blur-xl w-full max-w-md mx-auto shadow-2xl">
      
      {/* Mode Switcher */}
      <div className="space-y-4">
        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Display Mode</label>
        <div className="grid grid-cols-3 gap-3">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => setState({ ...state, mode: m.id })}
              className={`flex flex-col items-center gap-2 py-4 px-2 rounded-2xl border transition-all duration-300 ${
                state.mode === m.id 
                  ? 'bg-zinc-800 border-zinc-600 text-zinc-100 shadow-md transform scale-[1.02]' 
                  : 'bg-zinc-950/50 border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'
              }`}
            >
              {m.icon}
              <span className="text-xs font-medium">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Clock Settings */}
      {(state.mode === 'clock' || state.mode === 'visualizer') && (
        <div className="space-y-6 transition-opacity duration-300">
          {state.mode === 'clock' && (
            <div className="space-y-3">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Clock Style</label>
              <div className="grid grid-cols-2 gap-3">
                {(['simple', 'retro'] as const).map(style => (
                  <button
                    key={style}
                    onClick={() => setState({ ...state, clockStyle: style })}
                    className={`py-2 px-4 rounded-xl border text-sm font-medium transition-all ${
                      state.clockStyle === style 
                        ? 'bg-zinc-800 border-zinc-600 text-zinc-100' 
                        : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {style.charAt(0).toUpperCase() + style.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            <label 
              className="flex items-center gap-4 cursor-pointer group"
              onClick={(e) => {
                e.preventDefault();
                setState({ ...state, use24HourFormat: !state.use24HourFormat });
              }}
            >
              <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${state.use24HourFormat ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
                <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${state.use24HourFormat ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
              <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">24-Hour Format</span>
            </label>

            {state.mode === 'visualizer' && (
              <>
                <label 
                  className="flex items-center gap-4 cursor-pointer group"
                  onClick={(e) => {
                    e.preventDefault();
                    setState({ ...state, showTime: !state.showTime });
                  }}
                >
                  <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${state.showTime ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${state.showTime ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                  <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Show Time</span>
                </label>

                <label 
                  className="flex items-center gap-4 cursor-pointer group"
                  onClick={(e) => {
                    e.preventDefault();
                    setState({ ...state, showDate: !state.showDate });
                  }}
                >
                  <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${state.showDate ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${state.showDate ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                  <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Show Date</span>
                </label>

                <label 
                  className="flex items-center gap-4 cursor-pointer group"
                  onClick={(e) => {
                    e.preventDefault();
                    setState({ ...state, showQuotes: !state.showQuotes });
                  }}
                >
                  <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${state.showQuotes ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${state.showQuotes ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                  <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Show Quotes</span>
                </label>
              </>
            )}

            <label 
              className="flex items-center gap-4 cursor-pointer group"
              onClick={(e) => {
                e.preventDefault();
                setState({ ...state, showWeather: !state.showWeather });
              }}
            >
              <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${state.showWeather ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
                <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${state.showWeather ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
              <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors flex items-center gap-2">
                <Cloud size={14} /> Show Weather 
                {weather.loading && <span className="text-xs text-indigo-400 animate-pulse ml-2">Locating...</span>}
                {weather.error && <span className="text-xs text-red-400 ml-2">{weather.error}</span>}
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Text Settings */}
      {state.mode === 'text' && (
        <div className="space-y-6 transition-opacity duration-300">
          <div className="space-y-3">
             <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Custom Message</label>
             <input 
               type="text" 
               value={state.text}
               onChange={(e) => setState({ ...state, text: e.target.value })}
               maxLength={50}
               className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3.5 text-sm text-zinc-100 placeholder:text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-shadow"
               placeholder="Enter text..."
             />
          </div>
          
          <div className="space-y-5">
            {/* Font size moved below */}
          </div>

          <label 
            className="flex items-center gap-4 cursor-pointer group"
            onClick={(e) => {
              e.preventDefault();
              setState({ ...state, marquee: !state.marquee });
            }}
          >
            <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${state.marquee ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${state.marquee ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Scrolling Marquee</span>
          </label>
        </div>
      )}

      {/* Photo Settings */}
      {state.mode === 'photo' && (
        <div className="space-y-6 transition-opacity duration-300">
          <div className="space-y-3">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Upload Image</label>
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const img = new Image();
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    img.src = ev.target?.result as string;
                    img.onload = () => {
                      const canvas = document.createElement('canvas');
                      const MAX_SIZE = 800;
                      let width = img.width;
                      let height = img.height;
                      
                      if (width > height) {
                        if (width > MAX_SIZE) {
                          height *= MAX_SIZE / width;
                          width = MAX_SIZE;
                        }
                      } else {
                        if (height > MAX_SIZE) {
                          width *= MAX_SIZE / height;
                          height = MAX_SIZE;
                        }
                      }
                      
                      canvas.width = width;
                      canvas.height = height;
                      const ctx = canvas.getContext('2d');
                      if (ctx) {
                        ctx.drawImage(img, 0, 0, width, height);
                        const resizedUrl = canvas.toDataURL('image/jpeg', 0.8);
                        setState({ ...state, photoUrl: resizedUrl });
                      }
                    };
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 transition-all cursor-pointer"
            />
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Zoom</label>
              <span className="text-xs text-zinc-600 font-mono">{state.photoZoom.toFixed(1)}x</span>
            </div>
            <input 
              type="range" 
              min="0.5" 
              max="3" 
              step="0.1"
              value={state.photoZoom}
              onChange={(e) => setState({ ...state, photoZoom: Number(e.target.value) })}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Offset X</label>
              <input 
                type="range" 
                min="-100" 
                max="100" 
                value={state.photoOffsetX}
                onChange={(e) => setState({ ...state, photoOffsetX: Number(e.target.value) })}
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Offset Y</label>
              <input 
                type="range" 
                min="-100" 
                max="100" 
                value={state.photoOffsetY}
                onChange={(e) => setState({ ...state, photoOffsetY: Number(e.target.value) })}
                className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>

          <label 
            className="flex items-center gap-4 cursor-pointer group"
            onClick={(e) => {
              e.preventDefault();
              setState({ ...state, photoShowClock: !state.photoShowClock });
            }}
          >
            <div className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 ease-in-out ${state.photoShowClock ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ease-in-out ${state.photoShowClock ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            <span className="text-sm font-medium text-zinc-400 group-hover:text-zinc-200 transition-colors">Show Clock</span>
          </label>
        </div>
      )}

      
      {/* EMO Mode */}
      {state.mode === 'emo' && (
        <EmoControls state={state} setState={setState} />
      )}

      {/* Font Size (Shared for Clock and Text) */}
      {(state.mode === 'clock' || state.mode === 'text') && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
              <TypeIcon size={14} /> Font Size
            </label>
            <span className="text-xs text-zinc-600 font-mono">{state.fontSize}px</span>
          </div>
          <input 
            type="range" 
            min="8" 
            max="32" 
            value={state.fontSize}
            onChange={(e) => setState({ ...state, fontSize: Number(e.target.value) })}
            className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 transition-all hover:accent-indigo-400"
          />
        </div>
      )}

      <div className="h-px bg-zinc-800/50 w-full" />
        
      {/* Settings */}
      <div className="space-y-8">
        
        {/* Brightness & Sharpness */}
        <div className="space-y-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Sun size={14} /> Brightness
              </label>
              <span className="text-xs text-zinc-600 font-mono">{state.brightness}%</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={state.brightness}
              onChange={(e) => setState({ ...state, brightness: Number(e.target.value) })}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 transition-all hover:accent-indigo-400"
            />
          </div>

          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Activity size={14} /> Pixel Sharpness
              </label>
              <span className="text-xs text-zinc-600 font-mono">{state.pixelSharpness}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={state.pixelSharpness}
              onChange={(e) => setState({ ...state, pixelSharpness: Number(e.target.value) })}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 transition-all hover:accent-indigo-400"
            />
          </div>
        </div>

        {/* Color Theme */}
        <div className="space-y-4">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Theme Color</label>
          <div className="flex gap-4 items-center">
            <div className="relative group">
              <div className="absolute inset-0 bg-white/20 rounded-xl blur group-hover:blur-md transition-all"></div>
              <input 
                type="color" 
                value={state.color}
                onChange={(e) => setState({ ...state, color: e.target.value })}
                className="relative w-12 h-12 rounded-xl cursor-pointer border border-white/10 bg-zinc-900 p-0.5"
              />
            </div>
            <div className="w-px h-8 bg-zinc-800 mx-2" />
            <div className="flex gap-3">
               {colors.map((color) => (
                 <button
                   key={color}
                   onClick={() => setState({ ...state, color })}
                   className={`w-8 h-8 rounded-full border-2 transition-all duration-300 ${
                     state.color.toUpperCase() === color.toUpperCase() 
                       ? 'border-white scale-110 shadow-[0_0_15px_rgba(255,255,255,0.3)]' 
                       : 'border-transparent hover:scale-110 shadow-sm'
                   }`}
                   style={{ backgroundColor: color }}
                   aria-label={`Select color ${color}`}
                 />
               ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}


function EmoControls({ state, setState }: { state: PixooState, setState: (state: PixooState) => void }) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    setLoading(true);
    setState({ ...state, emoEmotion: 'thinking' });

    try {
      const res = await fetch('/api/emo/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          face: 'neutral',
          env: 'normal'
        })
      });

      if (res.ok) {
        const data = await res.json();
        setState({ ...state, emoEmotion: data.emotion || 'idle' });
        
        // Simple TTS
        if (data.speech && window.speechSynthesis) {
          const utterance = new SpeechSynthesisUtterance(data.speech);
          // Try to set a Myanmar or English voice if needed, default is fine
          utterance.onstart = () => {
             setState({ ...state, emoEmotion: 'talking' });
          };
          utterance.onend = () => {
             setState({ ...state, emoEmotion: data.emotion || 'idle' });
          };
          window.speechSynthesis.speak(utterance);
        }
      }
    } catch (err) {
      console.error('EMO error:', err);
      setState({ ...state, emoEmotion: 'sad' });
    } finally {
      setLoading(false);
      setInputText('');
    }
  };

  return (
    <div className="space-y-4">
      <label className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Talk to EMO</label>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input 
          type="text" 
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          placeholder="Say something to EMO..."
          className="flex-1 bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500 transition-colors"
        />
        <button 
          type="submit" 
          disabled={loading}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white p-3 rounded-xl transition-colors flex items-center justify-center"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Mic size={18} />}
        </button>
      </form>
      <p className="text-[10px] text-zinc-500">He will reply with voice and expressions!</p>
    </div>
  );
}
