import { useState, useEffect, useRef } from 'react';
import { PixooState, WeatherData, QuoteData } from './types';
import PixooSimulator from './components/PixooSimulator';
import Dashboard from './components/Dashboard';
import { db } from './firebase';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';

export default function App() {
  // Screen Wake Lock API
  const wakeLockRef = useRef<any>(null);
  
  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
          
          wakeLockRef.current.addEventListener('release', () => {
            console.log('Wake Lock was released');
          });
          console.log('Wake Lock is active');
        }
      } catch (err) {
        console.warn('Wake Lock error:', err);
      }
    };
    
    requestWakeLock();
    
    const handleVisibilityChange = () => {
      if (wakeLockRef.current !== null && document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      if (wakeLockRef.current !== null) {
        wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const [state, setState] = useState<PixooState>({
    mode: 'clock',
    text: 'HELLO AI',
    color: '#34C759',
    marquee: false,
    brightness: 80,
    fontSize: 16,
    clockStyle: 'simple',
    use24HourFormat: false,
    showWeather: true,
    showDate: true,
    showTime: true,
    showQuotes: true,
    pixelSharpness: 100,
    photoUrl: null,
    photoZoom: 1,
    photoOffsetX: 0,
    photoOffsetY: 0,
    photoShowClock: false,
    emoEmotion: 'idle',
  });

  // Sync state from Firestore
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'devices', 'pixoo-demo'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.mode) {
          setState(prev => ({ ...prev, ...data }));
        }
      }
    });
    return () => unsub();
  }, []);

  const timeoutRef = useRef<NodeJS.Timeout>();

  const handleSetState = (newState: PixooState) => {
    setState(newState);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setDoc(doc(db, 'devices', 'pixoo-demo'), newState, { merge: true }).catch(console.error);
    }, 500);
  };

  const [weather, setWeather] = useState<WeatherData>({
    temp: null,
    code: null,
    high: null,
    low: null,
    daily: null,
    loading: false,
    error: null,
  });

  const [quote, setQuote] = useState<QuoteData>({
    text: "LOADING...",
    loading: false,
  });

  const fetchQuote = async () => {
    setQuote(prev => ({ ...prev, loading: true }));
    try {
      const res = await fetch('https://dummyjson.com/quotes?limit=150');
      const data = await res.json();
      const shortQuotes = data.quotes.filter((q: any) => q.quote.length <= 60);
      if (shortQuotes.length > 0) {
        const randomQ = shortQuotes[Math.floor(Math.random() * shortQuotes.length)];
        setQuote({ text: randomQ.quote.toUpperCase(), loading: false });
      } else {
        setQuote({ text: "NEVER GIVE UP", loading: false });
      }
    } catch (err) {
      setQuote({ text: "NEVER GIVE UP", loading: false });
    }
  };

  // Fetch Quotes
  useEffect(() => {
    if (!state.showQuotes || state.mode !== 'visualizer') return;

    if (quote.text === "LOADING...") {
      fetchQuote();
    }

    const intervalId = setInterval(fetchQuote, 2 * 60 * 1000); // 2 minutes
    return () => clearInterval(intervalId);
  }, [state.showQuotes, state.mode, quote.text]);

  useEffect(() => {
    if ((state.showWeather || state.mode === 'visualizer') && weather.temp === null && !weather.loading) {
      setWeather(prev => ({ ...prev, loading: true, error: null }));
      
      if (!navigator.geolocation) {
        setWeather({ temp: null, code: null, high: null, low: null, daily: null, loading: false, error: 'Geolocation not supported' });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`);
            const data = await res.json();
            
            if (data?.current_weather && data?.daily) {
              setWeather({
                temp: data.current_weather.temperature,
                code: data.current_weather.weathercode,
                high: data.daily.temperature_2m_max[0],
                low: data.daily.temperature_2m_min[0],
                daily: data.daily,
                loading: false,
                error: null,
              });
            } else {
              setWeather({ temp: null, code: null, high: null, low: null, daily: null, loading: false, error: 'Data error' });
            }
          } catch (err) {
            setWeather({ temp: null, code: null, high: null, low: null, daily: null, loading: false, error: 'Fetch failed' });
          }
        },
        (error) => {
          setWeather({ temp: null, code: null, high: null, low: null, daily: null, loading: false, error: 'Location denied' });
        }
      );
    }
  }, [state.showWeather, state.mode]);

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex items-center justify-center p-4 sm:p-8 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center justify-items-center">
        
        {/* Left Column: Simulator */}
        <div className="w-full flex flex-col gap-6 order-2 lg:order-1">
          <PixooSimulator state={state} weather={weather} quote={quote} onQuoteClick={fetchQuote} />
        </div>

        {/* Right Column: Controls */}
        <div className="w-full order-1 lg:order-2 flex flex-col gap-8 max-w-md">
          <div className="text-center lg:text-left space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 to-zinc-500">
              Pixoo Simulator
            </h1>
            <p className="text-zinc-500 text-sm font-medium tracking-wide uppercase">64x64 Retro LED Matrix</p>
          </div>
          <Dashboard state={state} setState={handleSetState} weather={weather} />
        </div>

      </div>
    </div>
  );
}
