export type DisplayMode = 'clock' | 'text' | 'visualizer' | 'photo' | 'emo';
export type EmoEmotion = 'idle' | 'happy' | 'surprised' | 'curious' | 'sleepy' | 'sad' | 'thinking' | 'talking';
export type ClockStyle = 'simple' | 'retro';

export interface WeatherData {
  temp: number | null;
  code: number | null; // WMO code
  high: number | null;
  low: number | null;
  daily: {
    time: string[];
    weathercode: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  } | null;
  loading: boolean;
  error: string | null;
}

export interface PixooState {
  mode: DisplayMode;
  text: string;
  color: string;
  marquee: boolean;
  brightness: number;
  fontSize: number;
  clockStyle: ClockStyle;
  use24HourFormat: boolean;
  showWeather: boolean;
  showDate: boolean;
  showTime: boolean;
  showQuotes: boolean;
  pixelSharpness: number;
  photoUrl: string | null;
  photoZoom: number;
  photoOffsetX: number;
  photoOffsetY: number;
  photoShowClock: boolean;
  emoEmotion: EmoEmotion;
}

export interface QuoteData {
  text: string;
  loading: boolean;
}
