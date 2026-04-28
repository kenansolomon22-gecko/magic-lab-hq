import { useEffect, useRef, useCallback, useState } from "react";
import confetti from "canvas-confetti";
import {
  Beaker, Zap, Coins, Gamepad2, Target, Users,
  ExternalLink, Volume2, VolumeX, X, Radiation,
  Sparkles, Trophy, Clock, Palette,
} from "lucide-react";
import { SiDiscord, SiX } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import heroImg from "@assets/image_1772049246699.png";
import gameNightImg from "@assets/20260227_000823_1772168986351.jpg";
import labImg1 from "@assets/IMG_4537_1772171740972.jpg";
import labImg2 from "@assets/IMG_4534_1772171740972.jpg";
import labImg3 from "@assets/IMG_3517_1772171740973.jpg";
import labImg4 from "@assets/IMG_4532_1772171740973.jpg";
import labImg5 from "@assets/20260227_000810_1772171740974.jpg";
import labImg6 from "@assets/IMG_4530_1772171740974.jpg";
import labImg7 from "@assets/20260227_000556_1772171740976.jpg";
import labImg8 from "@assets/IMG_4529_1772171740977.jpg";
import labImg9 from "@assets/Picsart_26-02-08_00-32-09-789_1772171755959.jpg";

const DISCORD_LINK = "https://discord.gg/dccFG3EUaE";
const X_LINK = "https://x.com/magiclabhq";

function getNextGameNight(): Date {
  const now = new Date();
  const et = new Date(now.toLocaleString("en-US", { timeZone: "America/New_York" }));
  const diff = now.getTime() - et.getTime();

  const target = new Date(et);
  target.setHours(21, 0, 0, 0);

  const dayOfWeek = et.getDay();
  let daysUntilSunday = (7 - dayOfWeek) % 7;
  if (daysUntilSunday === 0 && et >= target) {
    daysUntilSunday = 7;
  }
  target.setDate(target.getDate() + daysUntilSunday);

  return new Date(target.getTime() + diff);
}

function GameNightCountdownInline() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const target = getNextGameNight();
      const ms = target.getTime() - now.getTime();
      if (ms <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const totalSec = Math.floor(ms / 1000);
      setTimeLeft({
        days: Math.floor(totalSec / 86400),
        hours: Math.floor((totalSec % 86400) / 3600),
        minutes: Math.floor((totalSec % 3600) / 60),
        seconds: totalSec % 60,
      });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hrs", value: timeLeft.hours },
    { label: "Min", value: timeLeft.minutes },
    { label: "Sec", value: timeLeft.seconds },
  ];

  return (
    <div className="flex justify-center gap-2.5">
      {units.map((u) => (
        <div key={u.label} className="flex flex-col items-center" data-testid={`countdown-${u.label.toLowerCase()}`}>
          <div
            className="text-xl sm:text-2xl font-bold tabular-nums w-12 sm:w-14 py-1.5 rounded-lg border"
            style={{
              color: "#d946ef",
              background: "rgba(0,0,0,0.4)",
              borderColor: "rgba(168,85,247,0.15)",
            }}
          >
            {String(u.value).padStart(2, "0")}
          </div>
          <span className="text-[10px] mt-1 font-medium" style={{ color: "rgba(196,181,253,0.45)" }}>
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}

interface BountyData {
  id: number;
  title: string;
  prize: string;
  split: string;
  deadline: string;
  description: string;
  imageUrl: string;
  color: string;
  sortOrder: number;
}

interface AnnouncementData {
  id: number;
  text: string;
  color: string;
  sortOrder: number;
}

const fallbackBounties: BountyData[] = [
  {
    id: 1,
    title: "Magic Lab Commercial Bounty",
    prize: "1,000 $ME",
    split: "1st: 750 $ME | 2nd: 250 $ME",
    deadline: "March 9 | 1PM ET",
    description: "15-30s Super Bowl-style ad introducing Magic Lab. Real advertisement, not random edit. Show what Magic Lab is about and why people should join.",
    imageUrl: "https://pbs.twimg.com/media/HCBejUTXgAE7Rv9.jpg",
    color: "#d946ef",
    sortOrder: 0,
  },
  {
    id: 2,
    title: "Validator Airdrop Community Results",
    prize: "500 $ME",
    split: "1st: 250 $ME | 2nd: 150 $ME | 3rd: 100 $ME",
    deadline: "Sunday | 5PM ET",
    description: "Share your $ME airdrop/staking story & thoughts on the validator model. Be genuine, share numbers, share reactions.",
    imageUrl: "https://pbs.twimg.com/media/HCBhSnwXEAAGkrh.jpg",
    color: "#c084fc",
    sortOrder: 1,
  },
  {
    id: 3,
    title: "Meme Lab #18 -- Magic Eden in 2036",
    prize: "750 $ME",
    split: "1st: 350 $ME | 2nd: 250 $ME | 3rd: 100 $ME | 4th: 50 $ME",
    deadline: "March 1 | after Game Night",
    description: "What does Magic Eden look like in 10 years? Make it a meme. The wilder the better.",
    imageUrl: "https://pbs.twimg.com/media/HB3h2PJWMAEsWfH.jpg",
    color: "#f0abfc",
    sortOrder: 2,
  },
];

const fallbackAnnouncements: AnnouncementData[] = [
  { id: 1, text: "Meme Lab #18 is LIVE -- Magic Eden in 2036. 750 $ME up for grabs! Top 4 entries win.", color: "#d946ef", sortOrder: 0 },
  { id: 2, text: "Commercial Bounty posted! 1,000 $ME for a 15-30s Super Bowl-style ad. Deadline March 9.", color: "#c084fc", sortOrder: 1 },
  { id: 3, text: "Validator Airdrop Stories -- share your staking experience for 500 $ME. Top 3 win.", color: "#f0abfc", sortOrder: 2 },
  { id: 4, text: "Game Night every Sunday 9PM ET -- Jackbox + prizes! Join the voice channel.", color: "#a855f7", sortOrder: 3 },
  { id: 5, text: "50,000+ $ME distributed to creators so far. Your content = real money.", color: "#e879f9", sortOrder: 4 },
];

const galleryImages = [
  labImg1, labImg2, labImg3, labImg4, labImg5,
  labImg6, labImg7, labImg8, labImg9,
];

const staticTickerTexts = [
  "GAME NIGHT EVERY SUNDAY 9PM ET",
  "50,000+ $ME DISTRIBUTED TO CREATORS",
  "FOLLOW @MAGICLABHQ ON X",
];

function FallingToken({ delay, left, duration }: { delay: number; left: number; duration: number }) {
  return (
    <div
      className="fixed pointer-events-none z-50 select-none animate-fall"
      style={{
        left: `${left}vw`,
        top: "-50px",
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`,
        opacity: 0.7,
        fontSize: "1.5rem",
      }}
    >
      <span style={{ textShadow: "0 0 8px rgba(217,70,239,0.6)" }}>$ME</span>
    </div>
  );
}

function MarqueeTicker({ bounties }: { bounties: BountyData[] }) {
  const bountyTexts = bounties.map((b) => {
    const parts = [b.title.toUpperCase()];
    if (b.prize) parts.push(b.prize.toUpperCase());
    if (b.deadline) parts.push("DEADLINE: " + b.deadline.toUpperCase());
    return parts.join(" -- ");
  });

  const countText = bounties.length > 0 ? `${bounties.length} LIVE BOUNT${bounties.length === 1 ? "Y" : "IES"} RIGHT NOW` : "CHECK DISCORD FOR BOUNTIES";
  const tickerTexts = [countText, ...bountyTexts, ...staticTickerTexts];
  const allTexts = tickerTexts.join("   |   ");
  const repeated = `${allTexts}   |   ${allTexts}   |   ${allTexts}`;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 overflow-hidden whitespace-nowrap py-2.5"
      style={{
        background: "linear-gradient(90deg, #1a0a2e, #2d1052, #1a0a2e)",
        borderTop: "1px solid rgba(217,70,239,0.2)",
        color: "rgba(240,171,252,0.8)",
      }}
      data-testid="bounty-ticker"
    >
      <div className="inline-flex animate-marquee font-mono font-medium text-xs md:text-sm tracking-wide">
        <span className="flex-shrink-0">{repeated}</span>
      </div>
    </div>
  );
}

function BountyModal({
  bounty,
  onClose,
  onClaim,
}: {
  bounty: BountyData;
  onClose: () => void;
  onClaim: () => void;
}) {
  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[999] px-4 py-8 overflow-y-auto"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)" }}
      onClick={onClose}
      data-testid="modal-bounty"
    >
      <div
        className="max-w-lg w-full rounded-2xl p-6 sm:p-8 animate-modal-pop border"
        style={{
          background: "linear-gradient(160deg, #1a0a2e, #0d0518)",
          borderColor: "rgba(217,70,239,0.3)",
          boxShadow: "0 0 80px rgba(217,70,239,0.1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end mb-2">
          <Button size="icon" variant="ghost" onClick={onClose} className="text-white/40" data-testid="button-modal-close">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="text-center">
          <Target className="w-8 h-8 mx-auto mb-3" style={{ color: bounty.color }} />

          <h2 className="text-2xl sm:text-3xl font-bold mb-4" style={{ color: "rgba(240,171,252,0.95)" }}>
            {bounty.title}
          </h2>
        </div>

        <img
          src={bounty.imageUrl}
          alt={bounty.title}
          className="w-full rounded-xl mb-5 object-cover"
          style={{ maxHeight: "180px" }}
          data-testid="img-bounty-modal"
        />

        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold" style={{ color: bounty.color }} data-testid="text-bounty-prize">
              {bounty.prize}
            </div>
            <div className="text-xs mt-1" style={{ color: "rgba(196,181,253,0.5)" }}>{bounty.split}</div>
          </div>
          <div className="w-px h-12 bg-white/10" />
          <div className="flex items-center gap-2 text-sm" style={{ color: "rgba(196,181,253,0.6)" }}>
            <Clock className="w-3.5 h-3.5" />
            {bounty.deadline}
          </div>
        </div>

        <p className="text-sm leading-relaxed mb-6 text-left" style={{ color: "rgba(233,213,255,0.7)" }}>
          {bounty.description}
        </p>

        <button
          onClick={onClaim}
          className="w-full py-3.5 text-base font-bold rounded-xl transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2"
          style={{
            background: "linear-gradient(135deg, #7c3aed, #a855f7)",
            color: "#fff",
          }}
          data-testid="button-claim-bounty"
        >
          <SiDiscord className="w-4 h-4" />
          Submit via Discord
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const [tokens, setTokens] = useState<Array<{ id: number; delay: number; left: number; duration: number }>>([]);
  const [isShaking, setIsShaking] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [selectedBounty, setSelectedBounty] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const winAudioRef = useRef<HTMLAudioElement | null>(null);
  const tokenIdRef = useRef(0);
  const { toast } = useToast();

  const { data: discordData } = useQuery<{ count: number | null }>({
    queryKey: ["/api/discord-members"],
    refetchInterval: 60000,
  });

  const { data: meData } = useQuery<{ amount: number | null }>({
    queryKey: ["/api/me-paid"],
    refetchInterval: 86400000,
  });

  const { data: dbBounties } = useQuery<BountyData[]>({
    queryKey: ["/api/bounties"],
  });

  const { data: dbAnnouncements } = useQuery<AnnouncementData[]>({
    queryKey: ["/api/announcements"],
  });

  const allBounties = dbBounties && dbBounties.length > 0 ? dbBounties : fallbackBounties;
  const activeBounties = allBounties.slice(0, 3);
  const activeAnnouncements = dbAnnouncements && dbAnnouncements.length > 0 ? dbAnnouncements : fallbackAnnouncements;

  const confettiBurst = useCallback((count = 120) => {
    confetti({
      particleCount: count,
      spread: 140,
      origin: { y: 0.5 },
      colors: ["#d946ef", "#a855f7", "#f0abfc", "#c084fc", "#e879f9"],
    });
  }, []);

  const rainME = useCallback(() => {
    const newTokens: typeof tokens = [];
    for (let i = 0; i < 30; i++) {
      newTokens.push({
        id: tokenIdRef.current++,
        delay: i * 0.07,
        left: Math.random() * 100,
        duration: Math.random() * 4 + 3,
      });
    }
    setTokens((prev) => [...prev, ...newTokens]);
    setTimeout(() => {
      setTokens((prev) => prev.filter((t) => !newTokens.find((n) => n.id === t.id)));
    }, 10000);
  }, []);

  const nukeEverything = useCallback(
    () => {
      confettiBurst(350);
      rainME();
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 600);
      if (audioRef.current && !isMuted) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    },
    [confettiBurst, rainME, isMuted]
  );

  const openBountyModal = useCallback((index: number) => {
    setSelectedBounty(index);
  }, []);

  const claimBounty = useCallback(() => {
    window.open(DISCORD_LINK, "_blank");
    setSelectedBounty(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === " ") { e.preventDefault(); nukeEverything(); }
      if (e.key.toLowerCase() === "b") openBountyModal(Math.floor(Math.random() * activeBounties.length));
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [nukeEverything, openBountyModal]);

  return (
    <div
      className={`min-h-screen relative overflow-x-hidden ${isShaking ? "animate-shake" : ""}`}
      style={{ background: "#09010f" }}
    >
      <audio ref={audioRef} src="https://assets.mixkit.co/sfx/preview/mixkit-cartoon-explosion-1692.mp3" preload="auto" />
      <audio ref={winAudioRef} src="https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.mp3" preload="auto" />

      <div className="fixed inset-0 pointer-events-none z-50">
        {tokens.map((t) => (
          <FallingToken key={t.id} delay={t.delay} left={t.left} duration={t.duration} />
        ))}
      </div>

      <div className="fixed top-4 right-4 z-40">
        <Button size="icon" variant="ghost" onClick={() => setIsMuted(!isMuted)} className="text-white/30" data-testid="button-mute-toggle">
          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </Button>
      </div>

      {selectedBounty !== null && activeBounties[selectedBounty] && (
        <BountyModal bounty={activeBounties[selectedBounty]} onClose={() => setSelectedBounty(null)} onClaim={claimBounty} />
      )}

      <section className="relative overflow-hidden" data-testid="hero-section">
        <div className="relative">
          <img
            src={heroImg}
            alt="Magic Lab Scientists"
            className="w-full h-[420px] sm:h-[500px] md:h-[560px] object-cover object-top"
            data-testid="img-hero"
          />
          <div className="absolute inset-0" style={{
            background: "linear-gradient(to bottom, rgba(9,1,15,0.3) 0%, rgba(9,1,15,0.5) 40%, rgba(9,1,15,0.85) 70%, #09010f 100%)",
          }} />
          <div className="absolute inset-0" style={{
            background: "linear-gradient(to right, rgba(9,1,15,0.4) 0%, transparent 30%, transparent 70%, rgba(9,1,15,0.4) 100%)",
          }} />
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight select-none"
            style={{
              color: "rgba(240,171,252,0.9)",
              textShadow: "0 2px 40px rgba(168,85,247,0.4), 0 0 80px rgba(217,70,239,0.15)",
              letterSpacing: "-0.02em",
            }}
            data-testid="text-hero-title"
          >
            Magic Lab HQ
          </h1>

          <p
            className="text-base sm:text-lg md:text-xl mt-3 max-w-lg mx-auto font-medium"
            style={{ color: "rgba(233,213,255,0.6)" }}
            data-testid="text-hero-subtitle"
          >
            The official creator hub for Magic Eden
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3 px-4">
            <button
              onClick={nukeEverything}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-bold rounded-lg transition-all duration-200 active:scale-95 cursor-pointer border"
              style={{
                background: "rgba(217,70,239,0.15)",
                borderColor: "rgba(217,70,239,0.3)",
                color: "rgba(240,171,252,0.9)",
              }}
              data-testid="button-nuke"
            >
              <Radiation className="w-4 h-4" />
              Nuke the Lab
            </button>

            <a
              href={DISCORD_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-bold rounded-lg transition-all duration-200 active:scale-95 border"
              style={{
                background: "rgba(124,58,237,0.2)",
                borderColor: "rgba(124,58,237,0.35)",
                color: "rgba(196,132,252,0.9)",
              }}
              data-testid="link-discord-hero"
            >
              <SiDiscord className="w-4 h-4" />
              Join Discord
              <ExternalLink className="w-3.5 h-3.5 opacity-50" />
            </a>

            <a
              href={X_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-bold rounded-lg transition-all duration-200 active:scale-95 border"
              style={{
                background: "rgba(168,85,247,0.15)",
                borderColor: "rgba(168,85,247,0.3)",
                color: "rgba(196,132,252,0.9)",
              }}
              data-testid="link-x-hero"
            >
              <SiX className="w-3.5 h-3.5" />
              @magiclabhq
              <ExternalLink className="w-3.5 h-3.5 opacity-50" />
            </a>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16" data-testid="info-section">
        <div
          className="rounded-xl p-6 sm:p-8 border"
          style={{
            background: "rgba(15,5,28,0.6)",
            backdropFilter: "blur(16px)",
            borderColor: "rgba(168,85,247,0.12)",
          }}
        >
          <h2
            className="text-xl sm:text-2xl md:text-3xl text-center mb-8 font-bold"
            style={{ color: "rgba(240,171,252,0.85)" }}
            data-testid="text-what-is-title"
          >
            What is Magic Lab?
          </h2>

          <div className="grid md:grid-cols-2 gap-4 md:gap-5 text-sm sm:text-base leading-relaxed">
            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <Beaker className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#d946ef" }} />
                <p style={{ color: "rgba(233,213,255,0.75)" }}>
                  Official <strong style={{ color: "#e879f9" }}>creator hub</strong> for Magic Eden ($ME token ecosystem)
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Coins className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#c084fc" }} />
                <p style={{ color: "rgba(233,213,255,0.75)" }}>
                  Get paid real <strong style={{ color: "#c084fc" }}>$ME + Packs</strong> for memes, videos, art, tweets, education
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Trophy className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#f0abfc" }} />
                <p style={{ color: "rgba(233,213,255,0.75)" }}>
                  Already <strong style={{ color: "#f0abfc" }}>50K+ $ME</strong> distributed -- your content = real money
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <Gamepad2 className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#a855f7" }} />
                <p style={{ color: "rgba(233,213,255,0.75)" }}>
                  Weekly <strong style={{ color: "#a855f7" }}>Game Nights</strong> (Sundays 9PM ET), Movie Nights (Thursdays)
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Target className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#d946ef" }} />
                <p style={{ color: "rgba(233,213,255,0.75)" }}>
                  Bounties posted in <strong style={{ color: "#d946ef" }}>#bounties</strong> -- submit and earn raffle tickets + prizes
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#e879f9" }} />
                <p style={{ color: "rgba(233,213,255,0.75)" }}>
                  <strong style={{ color: "#e879f9" }}>{discordData?.count ? `${discordData.count}+` : "600+"} Mages</strong> in Discord and growing
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-3 mt-8">
            <a
              href={DISCORD_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg transition-all duration-200 active:scale-95 border font-bold text-sm"
              style={{
                background: "rgba(124,58,237,0.15)",
                borderColor: "rgba(124,58,237,0.25)",
                color: "rgba(196,132,252,0.9)",
              }}
              data-testid="link-discord-main"
            >
              <SiDiscord className="w-4 h-4" />
              Join Discord
            </a>
            <a
              href={X_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg transition-all duration-200 active:scale-95 border font-bold text-sm"
              style={{
                background: "rgba(168,85,247,0.1)",
                borderColor: "rgba(168,85,247,0.2)",
                color: "rgba(196,132,252,0.9)",
              }}
              data-testid="link-x-main"
            >
              <SiX className="w-3.5 h-3.5" />
              @magiclabhq
            </a>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-14" data-testid="bounties-section">
        <h2
          className="text-xl sm:text-2xl md:text-3xl text-center mb-8 font-bold"
          style={{ color: "rgba(240,171,252,0.85)" }}
          data-testid="text-bounties-title"
        >
          Live Bounties
        </h2>

        <div className={`grid gap-4 sm:gap-5 ${activeBounties.length >= 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
          {activeBounties.map((bounty, i) => (
            <div
              key={bounty.id}
              onClick={() => openBountyModal(i)}
              className="rounded-xl border overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] group flex flex-col"
              style={{
                background: "rgba(15,5,28,0.5)",
                borderColor: "rgba(168,85,247,0.12)",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = `${bounty.color}40`; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(168,85,247,0.12)"; }}
              data-testid={`card-bounty-${i}`}
            >
              <div className="relative overflow-hidden">
                <img src={bounty.imageUrl} alt={bounty.title} className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105" data-testid={`img-bounty-${i}`} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(9,1,15,0.9) 0%, rgba(9,1,15,0.3) 50%, transparent 100%)" }} />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 flex-shrink-0" style={{ color: bounty.color }} />
                    <h3 className="text-sm font-bold truncate" style={{ color: "rgba(240,171,252,0.95)" }}>{bounty.title}</h3>
                  </div>
                </div>
              </div>
              <div className="p-4 space-y-2.5 flex-1 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] uppercase tracking-wider font-medium mb-0.5" style={{ color: "rgba(196,181,253,0.4)" }}>Prize</div>
                    <div className="text-base font-bold" style={{ color: bounty.color }} data-testid={`text-bounty-prize-${i}`}>{bounty.prize}</div>
                  </div>
                  <div className="w-px h-9" style={{ background: "rgba(168,85,247,0.12)" }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] uppercase tracking-wider font-medium mb-0.5" style={{ color: "rgba(196,181,253,0.4)" }}>Deadline</div>
                    <div className="flex items-center gap-1 text-xs font-medium" style={{ color: "rgba(233,213,255,0.7)" }}>
                      <Clock className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{bounty.deadline}</span>
                    </div>
                  </div>
                </div>

                {bounty.split && bounty.split !== bounty.prize && bounty.split !== "See Discord" && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider font-medium mb-0.5" style={{ color: "rgba(196,181,253,0.4)" }}>Split</div>
                    <div className="text-[11px] font-medium" style={{ color: "rgba(233,213,255,0.6)" }} data-testid={`text-bounty-split-${i}`}>{bounty.split}</div>
                  </div>
                )}

                <div className="flex-1">
                  <div className="text-[10px] uppercase tracking-wider font-medium mb-0.5" style={{ color: "rgba(196,181,253,0.4)" }}>Details</div>
                  <p className="text-[11px] leading-relaxed line-clamp-4" style={{ color: "rgba(233,213,255,0.55)" }}>
                    {bounty.description}
                  </p>
                </div>

                <div className="flex items-center justify-end pt-1">
                  <span className="text-[10px] font-semibold" style={{ color: bounty.color }}>View full details &rarr;</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-6">
          <a
            href={DISCORD_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium transition-colors hover:underline"
            style={{ color: "rgba(196,181,253,0.6)" }}
            data-testid="link-more-bounties"
          >
            <SiDiscord className="w-3.5 h-3.5" />
            More bounties available in Discord under <span style={{ color: "#d946ef" }}>#bounties</span>
            <ExternalLink className="w-3 h-3 opacity-50" />
          </a>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-14" data-testid="dashboard-section">
        <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
          <div
            className="rounded-xl border overflow-hidden relative"
            style={{ borderColor: "rgba(168,85,247,0.12)" }}
            data-testid="gamenight-card"
          >
            <img
              src={gameNightImg}
              alt="Game Night"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0" style={{ background: "rgba(9,1,15,0.75)" }} />
            <div className="relative p-6 sm:p-8 text-center">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Gamepad2 className="w-4 h-4" style={{ color: "#a855f7" }} />
                <h2 className="text-base sm:text-lg font-bold" style={{ color: "rgba(240,171,252,0.9)" }}>
                  Next Game Night
                </h2>
              </div>
              <p className="text-xs mb-4" style={{ color: "rgba(196,181,253,0.5)" }}>
                Every Sunday at 9PM ET
              </p>
              <GameNightCountdownInline />
              <a
                href={DISCORD_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-5 px-5 py-2 text-xs font-bold rounded-lg transition-all active:scale-95 border"
                style={{
                  background: "rgba(124,58,237,0.15)",
                  borderColor: "rgba(124,58,237,0.25)",
                  color: "rgba(196,132,252,0.9)",
                }}
                data-testid="link-gamenight-discord"
              >
                <SiDiscord className="w-3.5 h-3.5" />
                Join Game Night
              </a>
            </div>
          </div>

          <div
            className="rounded-xl border p-6 sm:p-8"
            style={{
              background: "rgba(15,5,28,0.5)",
              backdropFilter: "blur(16px)",
              borderColor: "rgba(168,85,247,0.12)",
            }}
            data-testid="announcements-card"
          >
            <div className="flex items-center gap-2 mb-5">
              <Sparkles className="w-4 h-4" style={{ color: "#d946ef" }} />
              <h2 className="text-base sm:text-lg font-bold" style={{ color: "rgba(240,171,252,0.9)" }}>
                Announcements
              </h2>
            </div>
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(168,85,247,0.2) transparent" }}>
              {activeAnnouncements.map((item, i) => (
                <div
                  key={item.id}
                  className="flex gap-3 items-start p-3 rounded-lg border"
                  style={{
                    background: "rgba(0,0,0,0.2)",
                    borderColor: "rgba(168,85,247,0.08)",
                  }}
                  data-testid={`announcement-${i}`}
                >
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5" style={{ background: item.color }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs leading-relaxed line-clamp-3" style={{ color: "rgba(233,213,255,0.75)" }}>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 md:py-12" data-testid="steps-section">
        <h2
          className="text-xl sm:text-2xl md:text-3xl text-center mb-8 font-bold"
          style={{ color: "rgba(240,171,252,0.85)" }}
          data-testid="text-steps-title"
        >
          How It Works
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { n: "1", title: "Join Discord", desc: "Enter the lab", icon: Target, color: "#d946ef" },
            { n: "2", title: "Check #bounties", desc: "Find open tasks", icon: Coins, color: "#c084fc" },
            { n: "3", title: "Create content", desc: "Memes, videos, art", icon: Palette, color: "#a855f7" },
            { n: "4", title: "Submit & earn", desc: "$ME tokens", icon: Zap, color: "#e879f9" },
          ].map((step) => (
            <div
              key={step.n}
              className="p-4 rounded-xl border text-center"
              style={{
                background: "rgba(15,5,28,0.4)",
                borderColor: "rgba(168,85,247,0.1)",
              }}
              data-testid={`card-step-${step.n}`}
            >
              <step.icon className="w-5 h-5 mx-auto mb-2.5" style={{ color: step.color }} />
              <div className="text-lg font-bold mb-0.5" style={{ color: step.color }}>{step.n}</div>
              <p className="text-xs font-semibold" style={{ color: "rgba(240,171,252,0.8)" }}>{step.title}</p>
              <p className="text-[11px] mt-0.5" style={{ color: "rgba(196,181,253,0.4)" }}>{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8 overflow-hidden" data-testid="gallery-section">
        <h2
          className="text-xl sm:text-2xl md:text-3xl text-center mb-2 font-bold"
          style={{ color: "rgba(240,171,252,0.85)" }}
          data-testid="text-gallery-title"
        >
          From the Lab
        </h2>
        <p className="text-xs text-center mb-6" style={{ color: "rgba(196,181,253,0.4)" }}>
          Winning submissions from past bounties and meme labs
        </p>

        <div className="flex gap-4 animate-gallery-scroll">
          {[...galleryImages, ...galleryImages, ...galleryImages].map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Winning submission ${(i % galleryImages.length) + 1}`}
              className="h-36 sm:h-44 rounded-lg flex-shrink-0 object-cover"
              style={{ opacity: 0.85, border: "1px solid rgba(168,85,247,0.1)" }}
              data-testid={`img-gallery-${i}`}
            />
          ))}
        </div>
      </section>

      <section className="text-center py-12 md:py-16 px-4" data-testid="cta-section">
        <div className="flex justify-center gap-3 flex-wrap">
          <a
            href={DISCORD_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-bold rounded-lg transition-all duration-200 active:scale-95 border"
            style={{
              background: "rgba(124,58,237,0.12)",
              borderColor: "rgba(124,58,237,0.25)",
              color: "rgba(196,132,252,0.9)",
            }}
            data-testid="link-discord-cta"
          >
            <SiDiscord className="w-4 h-4" />
            Join the Lab
            <ExternalLink className="w-3.5 h-3.5 opacity-50" />
          </a>
          <a
            href={X_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-bold rounded-lg transition-all duration-200 active:scale-95 border"
            style={{
              background: "rgba(168,85,247,0.08)",
              borderColor: "rgba(168,85,247,0.2)",
              color: "rgba(196,132,252,0.9)",
            }}
            data-testid="link-x-cta"
          >
            <SiX className="w-3.5 h-3.5" />
            Follow @magiclabhq
            <ExternalLink className="w-3.5 h-3.5 opacity-50" />
          </a>
        </div>
      </section>

      <div className="h-20" />

      <div
        className="fixed bottom-10 left-1/2 -translate-x-1/2 rounded-lg border flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium z-40 px-4 sm:px-6 py-2.5"
        style={{
          background: "rgba(9,1,15,0.9)",
          backdropFilter: "blur(16px)",
          borderColor: "rgba(168,85,247,0.12)",
        }}
        data-testid="stats-bar"
      >
        <div style={{ color: "rgba(196,181,253,0.6)" }}>
          Mages: <span style={{ color: "#d946ef" }} data-testid="text-mages-count">{discordData?.count != null ? discordData.count.toLocaleString() : "..."}</span>
        </div>
        <div className="w-px h-4" style={{ background: "rgba(168,85,247,0.15)" }} />
        <div style={{ color: "rgba(196,181,253,0.6)" }}>
          $ME Paid: <span style={{ color: "#c084fc" }} data-testid="text-me-paid">{meData?.amount != null ? meData.amount.toLocaleString() + "+" : "..."}</span>
        </div>
      </div>

      <MarqueeTicker bounties={allBounties} />
    </div>
  );
}
