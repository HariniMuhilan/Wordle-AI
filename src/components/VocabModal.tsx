import React, { useState, useEffect } from 'react';

interface Definition {
  definition: string;
  example?: string;
}

interface Meaning {
  partOfSpeech: string;
  definitions: Definition[];
}

interface Phonetic {
  text?: string;
  audio?: string;
}

interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics: Phonetic[];
  meanings: Meaning[];
}

interface VocabModalProps {
  isOpen: boolean;
  onClose: () => void;
  word: string | null;
}

export default function VocabModal({ isOpen, onClose, word }: VocabModalProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DictionaryEntry | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !word) return;

    const fetchDefinition = async () => {
      setLoading(true);
      setError(null);
      setData(null);

      try {
        const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word.toLowerCase()}`);
        if (!res.ok) {
          throw new Error('Definition not found');
        }
        const json = await res.json();
        if (json && json.length > 0) {
          setData(json[0]);
        } else {
          throw new Error('Invalid response structure');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch definition');
      } finally {
        setLoading(false);
      }
    };

    fetchDefinition();
  }, [isOpen, word]);

  if (!isOpen || !word) return null;

  const phoneticText = data?.phonetic || data?.phonetics?.find(p => p.text)?.text;
  const audioUrl = data?.phonetics?.find(p => p.audio && p.audio.length > 0)?.audio;

  const playAudio = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play().catch(e => console.error("Error playing audio:", e));
    }
  };

  return (
    <div className="absolute inset-0 bg-[#040209]/80 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none">
      <div 
        className="w-full max-w-sm bg-[#0c0a1b]/95 border border-white/[0.06] rounded-3xl shadow-2xl p-5 relative overflow-hidden flex flex-col gap-4 text-slate-100 max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Word Title & Phonetic */}
        <div className="border-b border-white/[0.05] pb-2.5 flex flex-col gap-1 pr-6 shrink-0">
          <span className="text-[9px] font-black text-neon-teal uppercase tracking-widest">
            VOCABULARY CARD
          </span>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-black tracking-wide uppercase text-white">
              {word}
            </h2>
            {audioUrl && (
              <button 
                onClick={playAudio}
                className="w-7 h-7 rounded-full bg-white/[0.04] hover:bg-white/[0.08] hover:text-neon-teal flex items-center justify-center transition-colors active:scale-90 cursor-pointer border border-white/[0.03]"
                title="Listen pronunciation"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                  <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.063.922-2.063 2.063v4.875c0 1.141.922 2.062 2.063 2.062h1.932l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06zM17.78 9.22a.75.75 0 10-1.06 1.06L18.44 12l-1.72 1.72a.75.75 0 001.06 1.06l1.72-1.72 1.72 1.72a.75.75 0 101.06-1.06L20.56 12l1.72-1.72a.75.75 0 00-1.06-1.06l-1.72 1.72-1.72-1.72z" />
                </svg>
              </button>
            )}
          </div>
          {phoneticText && (
            <span className="text-[10px] font-mono font-bold text-slate-400">
              {phoneticText}
            </span>
          )}
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col justify-center min-h-[120px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-2.5">
              <div className="w-6 h-6 rounded-full border-2 border-white/[0.04] border-t-neon-teal animate-spin"></div>
              <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">
                FETCHING DATA...
              </span>
            </div>
          ) : error ? (
            <div className="flex flex-col gap-3">
              <div className="text-slate-400 bg-white/[0.01] border border-white/[0.03] p-3 rounded-2xl flex flex-col gap-1.5">
                <p className="text-[11px] font-bold">
                  Definition not found in API.
                </p>
                <p className="text-[10px] leading-relaxed text-slate-500">
                  This can occur if the word is highly obscure or dictionary services are unavailable.
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black uppercase tracking-wider text-slate-500">GENERAL CONTEXT</span>
                <p className="text-xs text-slate-400 italic">
                  A valid five-letter English word used in the Wordle dictionary list.
                </p>
              </div>
            </div>
          ) : data ? (
            <div className="flex flex-col gap-4">
              {data.meanings.slice(0, 2).map((meaning, mIdx) => (
                <div key={mIdx} className="flex flex-col gap-2">
                  {/* Part of Speech */}
                  <span className="text-[9px] font-black uppercase tracking-widest text-neon-teal bg-neon-teal/10 border border-neon-teal/20 px-2 py-0.5 rounded-md w-fit">
                    {meaning.partOfSpeech}
                  </span>
                  
                  {/* Definition list */}
                  <ul className="flex flex-col gap-2.5 pl-1">
                    {meaning.definitions.slice(0, 2).map((def, dIdx) => (
                      <li key={dIdx} className="flex flex-col gap-1">
                        <p className="text-xs text-slate-300 leading-relaxed">
                          <span className="text-slate-500 font-mono mr-1">{dIdx + 1}.</span>
                          {def.definition}
                        </p>
                        {def.example && (
                          <p className="text-[11px] leading-relaxed text-emerald-400 bg-emerald-500/5 border-l-2 border-emerald-500/30 pl-2.5 py-0.5 italic">
                            &ldquo;{def.example}&rdquo;
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-slate-500 italic text-xs">
              Select a played word to load dictionary definition.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-white/[0.05] pt-3 flex shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] text-slate-300 hover:text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer border border-white/[0.03]"
          >
            Close Card
          </button>
        </div>
      </div>
    </div>
  );
}
