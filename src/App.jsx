import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import FlowerCanvas from "./components/FlowerCanvas.jsx";
import FlowerGarden from "./components/FlowerGarden.jsx";
import WindText from "./components/WindText.jsx";
import { romanceAudio } from "./utils/romanceAudio.js";

const TEASE_MESSAGES = [
  "Eits, tombol NO gak bisa diklik 😜",
  "Waduh, tombolnya kabur kena angin!",
  "Yakin mau nolak? Coba klik YES aja deh 🌸",
  "Tombol NO lagi malu-malu, gak mau disentuh~",
  "Udah deh, pencet YES aja ya! 💐",
  "Gak bakal kena, mending langsung YES aja ✨",
];

const QUESTION_LINES = [
  [{ text: "MAU GAK", italic: false }],
  [
    { text: "JALAN BARENG", italic: true },
    { text: "AKU?", italic: false },
  ],
];

const DESTINATION_LINES = [
  [{ text: "YEAY!", italic: false }],
  [{ text: "MAU KE MANA", italic: true }, { text: "KITA?", italic: false }],
];

const DESTINATIONS = [
  {
    id: "pelaminan",
    title: "KE PELAMINAN",
    sub: "Langsung serius gak pake lama 💍",
    featured: true,
    finalLines: [
      [{ text: "GAS KE", italic: false }],
      [{ text: "PELAMINAN!", italic: true }],
    ],
    finalNote:
      "Siap-siap ya, nanti aku jemput pakai baju paling rapi. Sampai ketemu di pelaminan! 💍🌸",
  },
  {
    id: "ngopi",
    title: "NGOPI & JALAN SORE",
    sub: "Santai sambil cerita panjang ☕",
    featured: false,
    finalLines: [
      [{ text: "YUK NGOPI", italic: false }],
      [{ text: "BARENG!", italic: true }],
    ],
    finalNote:
      "Deal ya! Nanti aku cariin tempat kopi paling nyaman buat kita ngobrol sore-sore. ☕🌸",
  },
  {
    id: "nonton",
    title: "NONTON & MAKAN ENAK",
    sub: "Film seru lanjut kulineran 🍿",
    featured: false,
    finalLines: [
      [{ text: "MOVIE DATE", italic: false }],
      [{ text: "BARENG!", italic: true }],
    ],
    finalNote:
      "Sip! Kamu yang pilih filmnya, aku yang siapin semua camilan & makan enaknya. 🍿🌸",
  },
];

export default function App() {
  const [videoLoaded, setVideoLoaded] = useState(false);
  // step: "question" -> "destination" -> "final"
  const [step, setStep] = useState("question");
  const [selectedDest, setSelectedDest] = useState(null);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [noPos, setNoPos] = useState(null);
  const [burstSignal, setBurstSignal] = useState(null);
  const [isMuted, setIsMuted] = useState(false);

  const yesBtnRef = useRef(null);
  const noBtnRef = useRef(null);

  // Start gentle romantic instrumental on first user interaction (browser autoplay-safe)
  useEffect(() => {
    const startOnGesture = () => {
      romanceAudio.startInstrumental();
    };
    window.addEventListener("pointerdown", startOnGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", startOnGesture);
      romanceAudio.stop();
    };
  }, []);

  const handleToggleAudio = () => {
    const muted = romanceAudio.toggleMute();
    setIsMuted(muted);
  };

  const isCelebrating = step !== "question";

  const todayLabel = new Date()
    .toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
    .toUpperCase();

  const dodgeNoButton = (event) => {
    if (isCelebrating) return;
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    const padding = 24;
    const btnWidth = noBtnRef.current?.offsetWidth || 204;
    const btnHeight = noBtnRef.current?.offsetHeight || 66;
    const maxX = Math.max(padding, window.innerWidth - btnWidth - padding);
    const maxY = Math.max(padding, window.innerHeight - btnHeight - padding);

    const currentRect = noBtnRef.current?.getBoundingClientRect();
    const yesRect = yesBtnRef.current?.getBoundingClientRect();

    let nextX = padding;
    let nextY = padding;

    for (let attempt = 0; attempt < 20; attempt++) {
      const candidateX = padding + Math.random() * (maxX - padding);
      const candidateY = padding + Math.random() * (maxY - padding);

      const farFromCurrent = currentRect
        ? Math.hypot(candidateX - currentRect.left, candidateY - currentRect.top) > 150
        : true;

      const farFromYes = yesRect
        ? Math.hypot(candidateX - yesRect.left, candidateY - yesRect.top) > 220
        : true;

      nextX = candidateX;
      nextY = candidateY;
      if (farFromCurrent && farFromYes) break;
    }

    setNoPos({
      x: Math.round(nextX),
      y: Math.round(nextY),
      rotate: Number(((Math.random() - 0.5) * 10).toFixed(1)),
    });
    setDodgeCount((c) => c + 1);
    romanceAudio.playDodgePop();
  };

  const handleYesSubmit = (event) => {
    event.preventDefault();
    if (isCelebrating) return;
    setStep("destination");

    romanceAudio.startInstrumental();
    romanceAudio.playFlowerBloom();

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    setBurstSignal({ x: cx, y: cy, count: 60, id: Date.now() });
  };

  const handleSelectDestination = (dest, event) => {
    setSelectedDest(dest);
    setStep("final");
    romanceAudio.playFlowerBloom();
    const rect = event.currentTarget.getBoundingClientRect();
    setBurstSignal({
      x: rect.left + rect.width / 2,
      y: rect.top,
      count: 65,
      id: Date.now(),
    });
  };

  const triggerMoreFlowers = (event) => {
    romanceAudio.playFlowerBloom();
    const rect = event.currentTarget.getBoundingClientRect();
    setBurstSignal({
      x: rect.left + rect.width / 2,
      y: rect.top,
      count: 50,
      id: Date.now(),
    });
  };

  const yesScale = Math.min(1 + dodgeCount * 0.035, 1.2);

  return (
    <section className="spring-section" aria-label="Mau gak jalan bareng aku?">
      <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="spring-petal-grad" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#ffe3ec" />
            <stop offset="60%" stopColor="#f9b6c8" />
            <stop offset="100%" stopColor="#ee8fa6" />
          </linearGradient>
        </defs>
      </svg>

      {/* Spring Dispatch Sky & Meadow Gradient */}
      <div className="spring-bg-gradient" aria-hidden="true" />

      {/* Spring Dispatch Swaying Flowers Video */}
      <video
        className={`spring-video ${videoLoaded ? "loaded" : ""}`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        onLoadedData={() => setVideoLoaded(true)}
        onCanPlay={() => setVideoLoaded(true)}
      >
        <source
          src="https://pub-dc2abe5caae44240a6d1913566a75e0f.r2.dev/sections/spring/spring.webm"
          type="video/webm"
        />
      </video>

      {/* Subtle Film Grain */}
      <div className="spring-grain" aria-hidden="true" />

      {/* Wind-blown Petals & Celebration Flower Bursts */}
      <FlowerCanvas isCelebrating={isCelebrating} burstSignal={burstSignal} />

      {/* Floating Audio Toggle Pill */}
      <button
        type="button"
        className="audio-toggle"
        onClick={handleToggleAudio}
        aria-label={isMuted ? "Nyalakan musik romantis" : "Matikan musik romantis"}
      >
        <span>{isMuted ? "🔇" : "🎵"}</span>
        <span>{isMuted ? "Musik Off" : "Musik On"}</span>
      </button>

      {/* Floating Content (No Card / No Form Background) */}
      <main className="spring-content">
        <div className="spring-eyebrow">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 2 C 17 6, 18 13, 12 22 C 6 13, 7 6, 12 2 Z"
              fill="url(#spring-petal-grad)"
            />
          </svg>
          <span>SPRING DISPATCH</span>
          <span>•</span>
          <span>{todayLabel}</span>
        </div>

        <AnimatePresence mode="wait">
          {step === "question" && (
            <motion.div
              key="question"
              className="floating-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35 }}
            >
              <WindText lines={QUESTION_LINES} />

              <p className="spring-summary">
                Ada banyak tempat lucu, kopi enak, dan cerita yang pengen aku bagiin
                sama kamu. Jadi... gimana, boleh ya?
              </p>

              <form className="choice-form" onSubmit={handleYesSubmit} noValidate>
                <div className="choice-row">
                  <motion.button
                    ref={yesBtnRef}
                    type="submit"
                    className="glass-btn glass-yes"
                    animate={{ scale: yesScale }}
                    whileHover={{ scale: yesScale * 1.05, y: -2 }}
                    whileTap={{ scale: yesScale * 0.97 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  >
                    <span className="btn-main">YES</span>
                    <span className="btn-sub">Mau banget, yuk!</span>
                  </motion.button>

                  <div className="no-slot">
                    <motion.button
                      ref={noBtnRef}
                      type="button"
                      className={`glass-btn glass-no ${noPos ? "escaped" : ""}`}
                      aria-label="No"
                      animate={
                        noPos
                          ? { x: noPos.x, y: noPos.y, rotate: noPos.rotate }
                          : { x: 0, y: 0, rotate: 0 }
                      }
                      transition={{ type: "spring", stiffness: 420, damping: 26 }}
                      onMouseEnter={dodgeNoButton}
                      onPointerEnter={dodgeNoButton}
                      onPointerDown={dodgeNoButton}
                      onTouchStart={dodgeNoButton}
                      onClick={dodgeNoButton}
                      onFocus={(e) => {
                        e.currentTarget.blur();
                        dodgeNoButton();
                      }}
                    >
                      <span className="btn-main">NO</span>
                      <span className="btn-sub">Enggak dulu</span>
                    </motion.button>
                  </div>
                </div>

                <p className="tease-note" aria-live="polite">
                  {dodgeCount > 0 ? TEASE_MESSAGES[(dodgeCount - 1) % TEASE_MESSAGES.length] : ""}
                </p>
              </form>
            </motion.div>
          )}

          {step === "destination" && (
            <motion.div
              key="destination"
              className="floating-stage"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4 }}
            >
              <WindText lines={DESTINATION_LINES} />

              <p className="spring-summary">
                Makasih udah bilang <strong>YES</strong> 🌸 Sekarang pilih tujuan kita selanjutnya:
              </p>

              <div className="dest-grid">
                {DESTINATIONS.map((dest) => (
                  <motion.button
                    key={dest.id}
                    type="button"
                    className={`glass-btn dest-btn ${dest.featured ? "glass-yes dest-featured" : "glass-no"}`}
                    whileHover={{ scale: 1.04, y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                    onClick={(e) => handleSelectDestination(dest, e)}
                  >
                    <span className="btn-main">{dest.title}</span>
                    <span className="btn-sub">{dest.sub}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "final" && selectedDest && (
            <motion.div
              key="final"
              className="floating-stage"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <WindText lines={selectedDest.finalLines} />

              <p className="spring-summary">{selectedDest.finalNote}</p>

              <div className="celebration-actions">
                <motion.button
                  type="button"
                  className="glass-btn glass-yes btn-more"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={triggerMoreFlowers}
                >
                  <span className="btn-main">TABUR BUNGA LAGI 🌸</span>
                </motion.button>

                <button
                  type="button"
                  className="link-back"
                  onClick={() => setStep("destination")}
                >
                  Ganti tujuan
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {isCelebrating && <FlowerGarden />}
    </section>
  );
}
