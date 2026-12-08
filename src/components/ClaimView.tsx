import React from 'react';
import { setPendingClaimCode } from '../utils/proClaim';

// Page the webinar QR code opens (/claim?code=...). Uzbek, Latin script.
export const ClaimView: React.FC = () => {
  const code = new URLSearchParams(window.location.search).get('code')?.trim() || '';

  const start = () => {
    setPendingClaimCode(code);
    window.location.assign('/');
  };

  return (
    <div className="min-h-screen min-h-dvh bg-[var(--c-bg)] text-white flex flex-col font-sans">
      <header className="px-6 pt-8 md:px-10">
        <a href="/" className="wordmark text-[13px]">
          Caliber
        </a>
      </header>

      <main className="flex-1 flex items-center px-6 py-12 md:px-10">
        <div className="w-full max-w-md mx-auto md:mx-0 md:ml-[12vw]">
          {code ? (
            <>
              <p className="text-[14px] text-slate-400 mb-4">Caliber Pro</p>
              <h1 className="font-display text-[40px] md:text-[52px] leading-[1.05] font-semibold text-white">
                Tabriklaymiz!
              </h1>
              <p className="mt-5 text-[17px] text-slate-200 leading-relaxed">
                Webinarni oxirigacha ko&apos;rganingiz uchun sovg&apos;a: Caliber Pro obunasi siz uchun bepul.
              </p>

              <div className="mt-8 py-6 border-y border-[var(--c-line)] flex items-baseline gap-5">
                <span className="font-display text-[56px] leading-none font-semibold text-white tabular-nums">$0</span>
                <span className="font-display text-[24px] text-slate-500 line-through decoration-slate-500 decoration-2 tabular-nums">
                  $27
                </span>
                <span className="text-[14px] text-slate-300 leading-snug">3 oy davomida to&apos;liq Pro imkoniyatlari</span>
              </div>

              <button
                onClick={start}
                className="mt-8 w-full py-3.5 glass-btn-primary font-semibold rounded-lg text-[16px] cursor-pointer"
              >
                Pro&apos;ni bepul olish
              </button>
              <p className="mt-4 text-[14px] text-slate-400 leading-relaxed">
                Davom etish uchun Caliber hisobingizga kiring yoki ro&apos;yxatdan o&apos;ting. Pro hisobingizga avtomatik qo&apos;shiladi.
              </p>
            </>
          ) : (
            <>
              <p className="text-[14px] text-slate-400 mb-4">Caliber Pro</p>
              <h1 className="font-display text-[28px] md:text-[34px] leading-tight font-semibold text-white">
                Havola yaroqsiz yoki muddati tugagan.
              </h1>
              <a
                href="/"
                className="mt-6 inline-block text-[15px] font-medium text-white underline underline-offset-[6px] decoration-[var(--c-line-strong)] hover:decoration-[var(--c-accent)]"
              >
                Caliber&apos;ga o&apos;tish
              </a>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
