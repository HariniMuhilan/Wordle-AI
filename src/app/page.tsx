import WordleGame from "@/components/WordleGame";

export default function Home() {
  return (
    <div className="relative w-full max-w-[430px] h-[100dvh] sm:h-[880px] sm:max-h-[92vh] sm:rounded-[44px] sm:border-[10px] sm:border-[#18132e] sm:shadow-[0_0_60px_rgba(168,85,247,0.22)] bg-[#070510] flex flex-col overflow-hidden transition-all duration-300">
      
      {/* Premium Smartphone Top Notch / Status Bar Mock (Visible on sm and up) */}
      <div className="hidden sm:flex shrink-0 h-9 items-center justify-between px-6 bg-[#04020a]/40 backdrop-blur-xs select-none text-[10px] font-bold text-slate-400 tracking-wider border-b border-white/[0.02]">
        <span>9:41</span>
        {/* Mock Dynamic Island / Notch */}
        <div className="w-[110px] h-4.5 rounded-full bg-[#04020a] border border-white/[0.04] absolute left-1/2 -translate-x-1/2 top-2 flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-[#100c24] border border-white/[0.08] absolute left-3"></div>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Signal Icon */}
          <svg className="w-3.5 h-3.5 fill-current text-slate-400" viewBox="0 0 24 24">
            <path d="M12 3c-1.2 0-2.4.4-3.4 1.2L2.5 10c-.9.7-1 2-.3 2.9.7.9 2 1 2.9.3L12 8.5l6.9 4.7c.9.7 2.2.6 2.9-.3.7-.9.6-2.2-.3-2.9l-6.1-5.8C14.4 3.4 13.2 3 12 3z" />
          </svg>
          {/* Wifi Icon */}
          <svg className="w-3.5 h-3.5 fill-current text-slate-400" viewBox="0 0 24 24">
            <path d="M12 21a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0-6a5.9 5.9 0 0 0-4.2-1.8 1 1 0 1 0 0 2 3.9 3.9 0 0 1 5.6 0 1 1 0 1 0 1.4-1.4A5.9 5.9 0 0 0 12 15zm0-6a9.9 9.9 0 0 0-7 2.9 1 1 0 0 0 1.4 1.4A7.9 7.9 0 0 1 12 11a7.9 7.9 0 0 1 5.6 2.3 1 1 0 0 0 1.4-1.4A9.9 9.9 0 0 0 12 9zm0-6a13.9 13.9 0 0 0-9.9 4.1 1 1 0 1 0 1.4 1.4A11.9 11.9 0 0 1 12 5a11.9 11.9 0 0 1 8.5 3.5 1 1 0 1 0 1.4-1.4A13.9 13.9 0 0 0 12 3z" />
          </svg>
          {/* Battery Icon */}
          <div className="w-5.5 h-2.5 rounded-[3px] border border-slate-500 p-[1px] flex items-center">
            <div className="h-full w-[80%] bg-slate-400 rounded-[1.5px]"></div>
          </div>
        </div>
      </div>

      {/* Main App Viewport */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        <WordleGame />
      </div>

      {/* Premium Smartphone Bottom Home Indicator Mock (Visible on sm and up) */}
      <div className="hidden sm:flex shrink-0 h-5 items-center justify-center bg-[#04020a]/40 backdrop-blur-xs select-none border-t border-white/[0.01]">
        <div className="w-[120px] h-1 rounded-full bg-slate-500/35"></div>
      </div>
    </div>
  );
}
