import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';

interface LandingViewProps {
  onEnterCode: (code: string) => void;
  availableCodes: string[];
}

export default function LandingView({ onEnterCode, availableCodes }: LandingViewProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setError('Please enter a code');
      return;
    }
    if (availableCodes.includes(cleanCode)) {
      setError('');
      onEnterCode(cleanCode);
    } else {
      setError(`Code not found. Try testing with: ${availableCodes.join(', ')}`);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-6 text-center pt-24 pb-16 overflow-hidden bg-[#faf9f6]">
      {/* Soft atmospheric background blur */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-100/30 rounded-full blur-[100px] pointer-events-none -z-10"></div>

      <div className="max-w-4xl mx-auto space-y-8 z-10">
        {/* Animated Label */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200/50 text-amber-800 animate-fade-in shadow-sm">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          <span className="font-sans text-xs font-semibold uppercase tracking-widest">Modern Romance</span>
        </div>

        {/* Main Headline */}
        <h2 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold leading-tight text-gray-900 tracking-tight">
          Choose Your <span className="italic text-amber-600 font-serif font-normal">Perfect Moments</span>
        </h2>

        {/* Subtext */}
        <p className="font-sans text-base md:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Swipe through your wedding photos, select your favorites, and build your dream album with our intuitive studio experience.
        </p>

        {/* Input Card */}
        <div className="pt-4 max-w-md mx-auto">
          <form 
            onSubmit={handleSubmit}
            className="bg-white/90 backdrop-blur-xl p-8 md:p-10 rounded-2xl shadow-xl border border-white/50 space-y-6"
          >
            <div className="text-left space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                Enter your album code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g., ADR123"
                className="w-full bg-transparent border-0 border-b border-gray-200 py-3 font-serif text-2xl text-center text-gray-800 focus:outline-none focus:border-amber-500 placeholder:text-gray-300 transition-colors uppercase"
              />
              {error && (
                <p className="text-xs text-red-500 font-medium mt-1">{error}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-amber-600 text-white py-4 rounded-full font-sans text-sm font-bold tracking-widest uppercase hover:bg-amber-700 transition-all shadow-lg shadow-amber-600/25 flex items-center justify-center gap-2 active:scale-[0.98]"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-gray-400">
              Lost your code?{' '}
              <a href="#" className="underline text-amber-600 hover:text-amber-700">
                Contact your photographer
              </a>
            </p>
          </form>
        </div>
      </div>

      {/* Decorative Masonry Glimpse */}
      <div className="mt-16 w-full grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-6xl px-4">
        <div className="aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden shadow-md rotate-[-2deg] hover:rotate-0 transition-transform duration-500">
          <img
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9XpPt4SJc0NDbT8xiNHGyGB9kfpwW879T94CsM5YT8ms8xI-kkgYrVH_MWaJNEqtKrL_2S1EUCx4Im14hpqNU8RZ-wk7v_IEqcqtpbc2dvqxvGMRfQp93m7AC0aAj5pPxyVLMdmDve7NDxKWnJC47TMTYNOntH8jaUy86hsPXu-2Zu1LICGcXSwXUho12CIPvm3Pf3dmdtuhDJMr0ivUIrXZe_x9EY-fbpvWqMpTnmECwx-9Z8JI85g"
            alt="Bride's lace wedding dress detail"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden shadow-md translate-y-6 rotate-[1deg] hover:rotate-0 transition-transform duration-500">
          <img
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuACa2uYhRXb2J2mf-dcmF7zrkXHxBWkSGFtLWDCAvqY5c9OFZNpf6WkbRPBAu35mgt4-01Pp1gS9pusSNC0pY2fiv-LJa0W9EsRDAz_GLPWwAK2DThdnmj6e7rGSBfnA9kuYPN1OBRUpvHe1dmJDBKV-0sna-3im03gH2_8qCufM0e3gMlAJBymtDUtD8rqmGKGVgBW5S8HmUX9ejQx9fS5Dm3UHj6jtKQ0plIi03VV3RfPiGN5D9qrrA"
            alt="Romantic couple walking in meadow at sunset"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="hidden md:block aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden shadow-md -translate-y-4 rotate-[-1deg] hover:rotate-0 transition-transform duration-500">
          <img
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBJ29SUFNCTs4dBLkIZcV7yD7cfWHE6qwZYB4LDbNs4_zX3ezFGxd_mKXRKE_p0unNd1OiXliCQymaQff2iEiOhhG9JhtNfMCvGROgYkTFjid3s6lfIZAg12ck4kR9abKmIO2cuOPviIHmCLVcod-VpxUhJh0jXBPvLQ7PQyJghMT4jGd8rxR4A9kgo3IDxWuvz_AwrpLgLEAgNfcSxtJr4Fr4fXDK_ccSMDKRwc9YPH560bnKjPloGmg"
            alt="Groom adjusting cufflinks"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="hidden md:block aspect-[4/5] bg-gray-100 rounded-xl overflow-hidden shadow-md translate-y-8 rotate-[2deg] hover:rotate-0 transition-transform duration-500">
          <img
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuB8soo6lzRfANjO-zz3fEZxUpr4epWTdr01vCHXhM7-ZMKrtpdkOYh1VmHnt6darHK26HPybHFOoLg9uuJ1FL0kS6QDQs1CHxB7qPoqkqRGYT9Da2TqOJQd1eZdwVNDCM9uvgRxmtaOQyiW6-Ne0O-aPmS_wUB70aWr1_bzq7N3lZq48pXUzifi8L2bSr3r01-fO8sMezFIIeJzLFtes--_5ZL9u3xzB5EzfCUmbzqcUZ-sO4QQC81mow"
            alt="Elegant table reception arrangement"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </div>
  );
}
