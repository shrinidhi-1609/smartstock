import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Boxes, ScanBarcode, Languages, TrendingUp, ShieldCheck, Upload,
  ArrowUpRight, Play, Star, CheckCircle2
} from "lucide-react";

/* Image with a guaranteed fallback — if the primary photo URL fails to load
   (network block, dead link, etc.) it swaps to a reliable placeholder instead
   of rendering blank. seed keeps the fallback consistent per image. */
function Photo({ src, seed, alt = "", className = "", style = {} }) {
  const fallback = `https://picsum.photos/seed/${seed}/900/700`;
  const [current, setCurrent] = useState(src);
  return (
    <img
      src={current}
      alt={alt}
      loading="lazy"
      className={className}
      style={style}
      onError={() => { if (current !== fallback) setCurrent(fallback); }}
    />
  );
}

/* ---------- design tokens ---------- */
const T = {
  cream: "#F3EDE1",
  creamSoft: "#FBF8F2",
  card: "#FFFCF6",
  charcoal: "#241D17",
  brown: "#5A4530",
  copper: "#C1602C",
  copperDark: "#9C4A20",
  gold: "#D4A657",
  line: "rgba(36,29,23,0.10)",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,500;0,9..144,600;1,9..144,500&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
`;

const products = [
  { name: "Kids Wear – Denim Set", stock: 66, seed: "ss-kids", img: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=300&q=80" },
  { name: "Cotton Saree", stock: 86, seed: "ss-saree", img: "https://images.unsplash.com/photo-1610189844777-a3b8b90ca80e?auto=format&fit=crop&w=300&q=80" },
  { name: "Basmati Rice 25kg", stock: 42, seed: "ss-rice", img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=300&q=80" },
  { name: "Steel Water Bottle", stock: 128, seed: "ss-bottle", img: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=300&q=80" },
  { name: "LED Bulb 9W", stock: 19, seed: "ss-bulb", img: "https://images.unsplash.com/photo-1550985543-49bee3167284?auto=format&fit=crop&w=300&q=80" },
  { name: "Ceramic Mug Set", stock: 54, seed: "ss-mug", img: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=300&q=80" },
];

const features = [
  {
    icon: Languages,
    title: "AI assistant, in your language",
    body: "Ask about stock, sales or reorders by voice or text — in Tamil, Hindi, Telugu or any of 10 Indian languages. It answers from your live data, not guesswork.",
  },
  {
    icon: ScanBarcode,
    title: "Scan it, it's logged",
    body: "Point a phone camera at a barcode and the product, price and stock level are pulled in automatically — no manual entry, no typos.",
  },
  {
    icon: TrendingUp,
    title: "Know what to reorder, before you run out",
    body: "Forecasting reads your sales history and flags what's about to sell out, so shelves stay full without tying up cash in slow movers.",
  },
  {
    icon: ShieldCheck,
    title: "Every branch, its own view",
    body: "Staff at each branch see only their own stock and sales. Owners see everything, rolled up, across every location.",
  },
  {
    icon: Upload,
    title: "Bulk upload in one drop",
    body: "Hand it a CSV or Excel sheet with thousands of products and it's catalogued in minutes, duplicates cleaned up automatically.",
  },
  {
    icon: Boxes,
    title: "Expiry that doesn't sneak up on you",
    body: "Perishables and dated stock get flagged well before their expiry, so nothing quietly goes to waste in the back room.",
  },
];

const gallery = [
  { img: "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=900&q=80", seed: "ss-g1", label: "Warehouse, organised" },
  { img: "https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=700&q=80", seed: "ss-g2", label: "Scan on the floor" },
  { img: "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=700&q=80", seed: "ss-g3", label: "Aisles, counted" },
  { img: "https://images.unsplash.com/photo-1580913428023-02c2c7db2f68?auto=format&fit=crop&w=700&q=80", seed: "ss-g4", label: "Every shop owner's view" },
];

const HERO_IMG = "https://images.unsplash.com/photo-1601598851547-4302969d0614?auto=format&fit=crop&w=1000&q=80";

function useCountUp(target, start) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf;
    const duration = 1400;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target]);
  return val;
}

function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setInView(true),
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

function Stat({ value, suffix, label }) {
  const [ref, inView] = useInView();
  const count = useCountUp(value, inView);
  return (
    <div ref={ref} className="flex flex-col gap-1">
      <span
        style={{ fontFamily: "'JetBrains Mono', monospace", color: T.copperDark }}
        className="text-4xl md:text-5xl font-semibold tracking-tight"
      >
        {count.toLocaleString("en-IN")}{suffix}
      </span>
      <span style={{ color: T.brown }} className="text-sm">{label}</span>
    </div>
  );
}

export default function SmartStockLanding() {
  const navigate = useNavigate();
  const [navSolid, setNavSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setNavSolid(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{ background: T.cream, color: T.charcoal, fontFamily: "'Inter', sans-serif" }} className="min-h-screen w-full">
      <style>{`
        ${FONTS}
        .ss-serif { font-family: 'Fraunces', serif; }
        .ss-serif-italic { font-family: 'Fraunces', serif; font-style: italic; font-weight: 500; }
        @keyframes ss-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .ss-marquee-track { animation: ss-marquee 32s linear infinite; }
        .ss-marquee-track:hover { animation-play-state: paused; }
        @keyframes ss-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .ss-rise { animation: ss-rise 0.7s cubic-bezier(.22,1,.36,1) both; }
        .ss-card { transition: transform .35s cubic-bezier(.22,1,.36,1), box-shadow .35s; }
        .ss-card:hover { transform: translateY(-6px); box-shadow: 0 18px 40px -14px rgba(36,29,23,0.25); }
        @media (prefers-reduced-motion: reduce) {
          .ss-marquee-track { animation: none; }
          .ss-rise { animation: none; }
        }
      `}</style>

      {/* NAV */}
      <nav
        className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 py-4 transition-all duration-300"
        style={{
          background: navSolid ? T.creamSoft : "transparent",
          borderBottom: navSolid ? `1px solid ${T.line}` : "1px solid transparent",
          backdropFilter: navSolid ? "blur(8px)" : "none",
        }}
      >
        <div className="flex items-center gap-2">
          <div style={{ background: T.copper }} className="w-8 h-8 rounded-lg flex items-center justify-center">
            <Boxes size={18} color={T.creamSoft} />
          </div>
          <span className="ss-serif text-lg font-semibold tracking-tight">SmartStock</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm" style={{ color: T.brown }}>
          <a href="#features" className="hover:opacity-70">Features</a>
          <a href="#showcase" className="hover:opacity-70">Inside a shop</a>
          <a href="#stats" className="hover:opacity-70">Numbers</a>
        </div>
        <div className="flex items-center gap-3">
          <button
            style={{ color: T.charcoal }}
            className="text-sm font-medium px-4 py-2 rounded-full hover:opacity-70 transition hidden sm:inline-flex"
            onClick={() => navigate("/login")}
          >
            Log in
          </button>
          <button
            style={{ background: T.charcoal, color: T.creamSoft }}
            className="text-sm font-medium px-5 py-2.5 rounded-full hover:opacity-90 transition"
            onClick={() => navigate("/register")}
          >
            Register
          </button>
        </div>
      </nav>

      {/* HERO */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0">
          <Photo
            src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1600&q=80"
            seed="ss-hero-bg"
            alt=""
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, rgba(243,237,225,0.35) 0%, ${T.cream} 88%), linear-gradient(90deg, ${T.cream} 8%, rgba(243,237,225,0.55) 45%, rgba(243,237,225,0.25) 100%)`,
            }}
          />
        </div>

        <div className="relative px-6 md:px-12 pt-14 md:pt-20 pb-10 max-w-6xl mx-auto grid md:grid-cols-[1.1fr_0.9fr] gap-10 md:gap-8 items-center">
        <div>
          <div className="ss-rise flex items-center gap-2 text-xs font-medium tracking-wide uppercase mb-6" style={{ color: T.copperDark }}>
            <span className="w-6 h-px" style={{ background: T.copperDark }} />
            Built for small &amp; growing businesses
          </div>
          <h1 className="ss-rise ss-serif text-[2.4rem] leading-[1.08] md:text-6xl md:leading-[1.05] font-medium" style={{ animationDelay: "0.08s" }}>
            Every shelf, <span className="ss-serif-italic" style={{ color: T.copperDark }}>counted.</span><br />
            Every sale, understood.
          </h1>
          <p className="ss-rise mt-6 text-lg max-w-xl" style={{ color: T.brown, animationDelay: "0.16s" }}>
            SmartStock turns a back room full of guesswork into a business you can see clearly —
            stock, sales and reorders, tracked the moment they happen, explained in plain language.
          </p>
          <div className="ss-rise flex flex-wrap items-center gap-4 mt-9" style={{ animationDelay: "0.24s" }}>
            <button
              style={{ background: T.copper, color: T.creamSoft }}
              className="flex items-center gap-2 px-6 py-3.5 rounded-full font-medium hover:opacity-90 transition"
              onClick={() => navigate("/register")}
            >
              Start tracking, free <ArrowUpRight size={18} />
            </button>
            <button className="flex items-center gap-2 px-6 py-3.5 rounded-full font-medium border transition hover:bg-white/40" style={{ borderColor: T.line, color: T.charcoal }}>
              <Play size={16} /> See it work
            </button>
          </div>
        </div>

        <div className="ss-rise relative" style={{ animationDelay: "0.2s" }}>
          <div className="rounded-[2rem] overflow-hidden h-[380px] md:h-[460px] relative shadow-2xl">
            <Photo
              src={HERO_IMG}
              seed="ss-hero"
              alt="Shop owner checking stock on a tablet"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(36,29,23,0.35), transparent 55%)" }} />
          </div>
          {/* floating stat chip */}
          <div
            className="absolute -bottom-6 -left-6 rounded-2xl px-5 py-4 flex items-center gap-3 shadow-xl"
            style={{ background: T.card, border: `1px solid ${T.line}` }}
          >
            <div style={{ background: T.cream }} className="w-10 h-10 rounded-xl flex items-center justify-center">
              <TrendingUp size={18} color={T.copperDark} />
            </div>
            <div>
              <p style={{ fontFamily: "'JetBrains Mono', monospace" }} className="text-lg font-semibold leading-none">₹9,35,925</p>
              <p className="text-xs mt-1" style={{ color: T.brown }}>tracked in real time</p>
            </div>
          </div>
        </div>
        </div>
      </header>

      {/* SIGNATURE: LIVE STOCK LEDGER MARQUEE */}
      <div className="relative py-8 md:py-10" style={{ background: T.charcoal }}>
        <div className="flex items-center gap-2 px-6 md:px-12 mb-5">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#7BC47F" }} />
          <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.creamSoft }} className="text-xs tracking-wide uppercase opacity-80">
            Live from the shop floor
          </span>
        </div>
        <div className="overflow-hidden">
          <div className="flex gap-4 ss-marquee-track w-max px-6">
            {[...products, ...products].map((p, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-2xl pr-5 pl-2.5 py-2.5 shrink-0"
                style={{ background: "rgba(251,248,242,0.06)", border: "1px solid rgba(251,248,242,0.12)" }}
              >
                <Photo src={p.img} seed={p.seed} className="w-12 h-12 rounded-xl object-cover" />
                <div className="flex flex-col">
                  <span style={{ color: T.creamSoft }} className="text-sm font-medium whitespace-nowrap">{p.name}</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.gold }} className="text-xs">
                    {p.stock} in stock
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <section id="features" className="px-6 md:px-12 py-20 md:py-28 max-w-6xl mx-auto">
        <div className="max-w-2xl mb-14">
          <span className="text-xs font-medium tracking-wide uppercase" style={{ color: T.copperDark }}>What it does</span>
          <h2 className="ss-serif text-3xl md:text-5xl font-medium mt-3 leading-tight">
            Everything a busy shop needs, nothing it doesn't.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {features.map((f, i) => (
            <div
              key={i}
              className="ss-card rounded-3xl p-7"
              style={{ background: T.card, border: `1px solid ${T.line}` }}
            >
              <div style={{ background: T.cream }} className="w-11 h-11 rounded-xl flex items-center justify-center mb-5">
                <f.icon size={20} color={T.copperDark} />
              </div>
              <h3 className="font-semibold text-[1.05rem] mb-2">{f.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: T.brown }}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SHOWCASE GALLERY */}
      <section id="showcase" className="px-6 md:px-12 pb-20 md:pb-28 max-w-6xl mx-auto">
        <div className="max-w-2xl mb-10">
          <span className="text-xs font-medium tracking-wide uppercase" style={{ color: T.copperDark }}>On the ground</span>
          <h2 className="ss-serif text-3xl md:text-5xl font-medium mt-3 leading-tight">
            Real shops. Real shelves. Real stock.
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="ss-card relative rounded-3xl overflow-hidden h-[420px] md:row-span-2">
            <Photo src={gallery[0].img} seed={gallery[0].seed} className="w-full h-full object-cover" />
            <div className="absolute bottom-0 left-0 right-0 p-6" style={{ background: "linear-gradient(to top, rgba(36,29,23,0.75), transparent)" }}>
              <span className="ss-serif-italic text-white text-xl">{gallery[0].label}</span>
            </div>
          </div>
          {gallery.slice(1).map((g, i) => (
            <div key={i} className="ss-card relative rounded-3xl overflow-hidden h-[200px]">
              <Photo src={g.img} seed={g.seed} className="w-full h-full object-cover" />
              <div className="absolute bottom-0 left-0 right-0 p-4" style={{ background: "linear-gradient(to top, rgba(36,29,23,0.7), transparent)" }}>
                <span className="text-white text-sm font-medium">{g.label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section id="stats" className="px-6 md:px-12 py-16 md:py-20" style={{ background: T.charcoal, color: T.creamSoft }}>
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
          <Stat value={2400} suffix="+" label="products tracked daily" />
          <Stat value={98} suffix="%" label="fewer stock-outs reported" />
          <Stat value={10} suffix="" label="Indian languages supported" />
          <Stat value={35} suffix="hrs" label="saved per month, per shop" />
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="px-6 md:px-12 py-20 md:py-28 max-w-4xl mx-auto text-center">
        <div className="flex justify-center gap-1 mb-6">
          {[...Array(5)].map((_, i) => <Star key={i} size={18} fill={T.gold} color={T.gold} />)}
        </div>
        <p className="ss-serif-italic text-2xl md:text-3xl leading-snug">
          "I used to close the shop late just to count stock by hand.
          Now I ask SmartStock in Tamil and it just tells me."
        </p>
        <p className="mt-6 text-sm font-medium" style={{ color: T.brown }}>Owner, general store · Coimbatore</p>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 md:px-12 pb-24">
        <div
          className="max-w-6xl mx-auto rounded-[2.5rem] px-8 md:px-16 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8"
          style={{ background: T.card, border: `1px solid ${T.line}` }}
        >
          <div className="max-w-lg">
            <h2 className="ss-serif text-3xl md:text-4xl font-medium leading-tight">
              Your stock, finally in order.
            </h2>
            <ul className="mt-6 space-y-2 text-sm" style={{ color: T.brown }}>
              {["Free to start, no card needed", "Set up in under 10 minutes", "Works for one shop or fifty"].map((t, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle2 size={16} color={T.copperDark} /> {t}
                </li>
              ))}
            </ul>
          </div>
          <button
            style={{ background: T.copper, color: T.creamSoft }}
            className="flex items-center gap-2 px-7 py-4 rounded-full font-medium hover:opacity-90 transition shrink-0"
            onClick={() => navigate("/register")}
          >
            Create free account <ArrowUpRight size={18} />
          </button>
        </div>
      </section>

      <footer className="px-6 md:px-12 py-8 flex items-center justify-between text-xs" style={{ color: T.brown, borderTop: `1px solid ${T.line}` }}>
        <span>© {new Date().getFullYear()} SmartStock</span>
        <span className="ss-serif italic">Private stock, public confidence.</span>
      </footer>
    </div>
  );
}