import fs from 'fs';

let content = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

// Update lucide-react imports
content = content.replace(
  "import { Clock, Type, Activity, Sun, Cloud, Type as TypeIcon, Image as ImageIcon } from 'lucide-react';",
  "import { Clock, Type, Activity, Sun, Cloud, Type as TypeIcon, Image as ImageIcon, Bot, Mic, Loader2 } from 'lucide-react';\nimport { useState } from 'react';"
);

// Add EMO mode to the modes array
content = content.replace(
  "{ id: 'photo', label: 'Photo', icon: <ImageIcon size={18} /> },",
  "{ id: 'photo', label: 'Photo', icon: <ImageIcon size={18} /> },\n    { id: 'emo', label: 'EMO', icon: <Bot size={18} /> },"
);

// We need to add an EMO controls section. Let's find where visualizer mode ends.
// Let's add it right after photo mode settings.
let replacement = `
      {/* EMO Mode */}
      {state.mode === 'emo' && (
        <EmoControls state={state} setState={setState} />
      )}
`;

content = content.replace(
  "{/* Font Size (Shared for Clock and Text) */}",
  replacement + "\n      {/* Font Size (Shared for Clock and Text) */}"
);

// Now append the EmoControls component at the end of the file.
let emoControlsCode = `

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
`;

content = content + emoControlsCode;

fs.writeFileSync('src/components/Dashboard.tsx', content);
