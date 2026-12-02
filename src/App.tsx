import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Move3d, RotateCcw } from 'lucide-react';
import { AstoThreeScene } from './components/AstoThreeScene';
import { AstoActionModal, ModalMode } from './components/AstoActionModal';

const FOOTER_LINKS = [
  { label: 'Studios', href: '#studios' },
  { label: 'Membership', href: '#membership' },
  { label: 'Coaching', href: '#coaching' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Terms', href: '#terms' },
];

export function App() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hasOrbited, setHasOrbited] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [modalMode, setModalMode] = useState<ModalMode>(null);

  // Smooth scroll-triggered entrance via IntersectionObserver
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    observer.observe(node);

    // Fallback ensure visibility on fast initial paint
    const timer = window.setTimeout(() => setIsVisible(true), 120);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const handleResetView = () => {
    setResetSignal((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen w-full bg-[#0A0A0B] text-[#F8FAFC] flex flex-col">
      {/* Full-Width Cinematic 3D CTA & Footer Section */}
      <section
        ref={sectionRef}
        className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#0A0A0B]"
      >
        {/* 1. Dark Moody Gym Video Backdrop */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="https://images.pexels.com/videos/6797051/academy-crossfit-6797051.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200"
            className="h-full w-full object-cover object-center opacity-40 scale-[1.03] saturate-[0.55] contrast-[1.18] brightness-[0.65]"
          >
            <source
              src="https://videos.pexels.com/video-files/6797051/6797051-hd_1920_1080_30fps.mp4"
              type="video/mp4"
            />
          </video>

          {/* Subtle ambient radial crimson & obsidian depth wash */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(217, 4, 41, 0.10) 0%, rgba(10, 10, 11, 0.45) 54%, rgba(10, 10, 11, 0.88) 100%)',
            }}
          />

          {/* Top Gradient Fade seamlessly into #0A0A0B */}
          <div
            className="absolute inset-x-0 top-0 h-40 sm:h-52"
            style={{
              background:
                'linear-gradient(to bottom, #0A0A0B 0%, rgba(10, 10, 11, 0.72) 45%, rgba(10, 10, 11, 0) 100%)',
            }}
          />

          {/* Bottom Gradient Fade seamlessly into #0A0A0B */}
          <div
            className="absolute inset-x-0 bottom-0 h-52 sm:h-64"
            style={{
              background:
                'linear-gradient(to top, #0A0A0B 0%, rgba(10, 10, 11, 0.82) 48%, rgba(10, 10, 11, 0) 100%)',
            }}
          />
        </div>

        {/* 2. Interactive Three.js 3D Scene Layer */}
        <AstoThreeScene
          onFirstInteract={() => setHasOrbited(true)}
          resetSignal={resetSignal}
        />

        {/* 3. Top Minimal Breathing Space & Subtle Orbit Hint */}
        <div className="relative z-20 w-full px-6 sm:px-12 lg:px-20 pt-7 sm:pt-10 flex items-center justify-between pointer-events-none">
          <div
            className={`reveal-glide ${isVisible ? 'is-visible' : ''} flex items-center gap-2.5`}
          >
            <span className="inline-block h-2 w-2 rounded-full bg-[#D90429] shadow-[0_0_12px_#D90429]" />
            <span className="font-sans-geo text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[#F8FAFC]/85">
              ASTO FITNESS
            </span>
          </div>

          {/* Small On-Screen Hint for Orbit Controls */}
          <div
            className={`reveal-glide reveal-delay-1 ${isVisible ? 'is-visible' : ''} flex items-center gap-2 pointer-events-auto`}
          >
            <div className="liquid-glass-pill rounded-full px-3.5 py-1.5 flex items-center gap-2 text-[11px] font-sans-geo tracking-wide text-[#F8FAFC]/75">
              <Move3d className="w-3.5 h-3.5 text-[#D90429] shrink-0" />
              <span className="hidden sm:inline">
                Drag to orbit · Scroll to zoom · Double-click to reset
              </span>
              <span className="sm:hidden">Drag to orbit · Pinch to zoom</span>
            </div>

            {hasOrbited && (
              <button
                type="button"
                onClick={handleResetView}
                title="Reset 3D camera"
                className="liquid-glass-pill rounded-full p-1.5 sm:px-3 sm:py-1.5 flex items-center gap-1.5 text-[11px] font-sans-geo text-[#F8FAFC]/80 hover:text-[#F8FAFC] hover:border-[#D90429]/50 transition-all active:scale-95"
              >
                <RotateCcw className="w-3 h-3 text-[#D90429]" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* 4. Center-Lower Liquid-Glass CTA Overlay (spaciously padded, 3D barbell shines above) */}
        <div className="relative z-20 flex-1 flex flex-col items-center justify-end px-6 sm:px-12 lg:px-20 pt-44 sm:pt-56 pb-10 sm:pb-14 pointer-events-none">
          <div className="liquid-glass-card w-full max-w-3xl rounded-3xl px-7 py-9 sm:px-14 sm:py-12 text-center">
            {/* Bold Editorial Italic Serif Headline */}
            <h1
              className={`reveal-glide reveal-delay-1 ${isVisible ? 'is-visible' : ''} font-editorial italic font-semibold text-[#F8FAFC] text-4xl sm:text-6xl lg:text-[4.25rem] leading-[0.98] tracking-[-0.02em]`}
            >
              Forge Strength.{' '}
              <span className="text-[#F8FAFC]/90">Command Your Form.</span>
            </h1>

            {/* Concise Trial / Membership Subtext */}
            <p
              className={`reveal-glide reveal-delay-2 ${isVisible ? 'is-visible' : ''} font-sans-geo mt-5 sm:mt-6 mx-auto max-w-xl text-sm sm:text-base font-normal leading-relaxed text-[#F8FAFC]/72`}
            >
              Step inside our architectural training sanctuary. Claim a 7-day
              private trial with calibrated Olympic iron and precision recovery
              access.
            </p>

            {/* Tactile Action Row */}
            <div
              className={`reveal-glide reveal-delay-3 ${isVisible ? 'is-visible' : ''} mt-8 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 pointer-events-auto`}
            >
              {/* Primary Crimson-Accented Liquid-Glass Button */}
              <button
                type="button"
                onClick={() => setModalMode('trial')}
                className="btn-crimson-glass group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-xs sm:text-[13px] font-sans-geo font-semibold uppercase tracking-[0.16em] text-[#F8FAFC] hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.975] cursor-pointer"
              >
                <span>Start 7-Day Trial</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </button>

              {/* Secondary Crisp White Button */}
              <button
                type="button"
                onClick={() => setModalMode('membership')}
                className="btn-crisp-white group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-4 text-xs sm:text-[13px] font-sans-geo font-semibold uppercase tracking-[0.16em] text-[#0A0A0B] hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.975] cursor-pointer"
              >
                <span>Explore Membership</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 5. Minimal Bottom Footer Bar with Subtle Divider Lines */}
        <footer
          className={`reveal-glide reveal-delay-4 ${isVisible ? 'is-visible' : ''} relative z-20 w-full px-6 sm:px-12 lg:px-20 pb-7 sm:pb-9 pointer-events-auto`}
        >
          {/* Subtle Divider Line with Delicate Crimson Center Highlight */}
          <div className="relative h-px w-full bg-gradient-to-r from-transparent via-white/14 to-transparent mb-6">
            <div className="absolute inset-x-1/4 top-0 h-px bg-gradient-to-r from-transparent via-[#D90429]/60 to-transparent" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans-geo">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-[#F8FAFC]/55">
              <span className="font-semibold tracking-[0.22em] uppercase text-[#F8FAFC]/85">
                ASTO FITNESS
              </span>
              <span className="hidden sm:inline text-white/20">|</span>
              <span>© {new Date().getFullYear()} ASTO FITNESS. All rights reserved.</span>
            </div>

            <nav
              aria-label="Footer Quick Links"
              className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
            >
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (link.label === 'Membership') {
                      setModalMode('membership');
                    } else if (link.label === 'Studios' || link.label === 'Coaching') {
                      setModalMode('trial');
                    }
                  }}
                  className="text-[#F8FAFC]/55 hover:text-[#F8FAFC] transition-colors duration-200 tracking-wide relative py-0.5 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#D90429] hover:after:w-full after:transition-all after:duration-300"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </footer>
      </section>

      {/* Interactive Trial / Membership Modal */}
      <AstoActionModal mode={modalMode} onClose={() => setModalMode(null)} />
    </div>
  );
}

export default App;
