import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Plus, 
  Heart, 
  Check, 
  Lock, 
  Volume2, 
  VolumeX, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Download,
  Flame,
  Music,
  UserCheck,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { testimonies, devotionals, initialPrayerRequests } from './data';
import { DayDevotional, PrayerRequest } from './types';

export default function App() {
  const [unlockedDays, setUnlockedDays] = useState<number[]>([1]);
  const [selectedDay, setSelectedDay] = useState<DayDevotional>(devotionals[0]);
  
  // Custom prayer wall state
  const [prayerWall, setPrayerWall] = useState<PrayerRequest[]>(initialPrayerRequests);
  const [newPrayerName, setNewPrayerName] = useState('');
  const [newPrayerIntent, setNewPrayerIntent] = useState('');
  const [newPrayerCategory, setNewPrayerCategory] = useState('Saúde Física');
  const [prayerSubmitted, setPrayerSubmitted] = useState(false);

  // Simulated player states
  const [isPlaying, setIsPlaying] = useState(false);
  const [playedProgress, setPlayedProgress] = useState(12);
  const [ambientSound, setAmbientSound] = useState<'none' | 'church' | 'rain'>('none');
  const [playerMuted, setPlayerMuted] = useState(false);
  
  // Checkout Modal status
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'info' | 'pix' | 'success'>('info');
  const [orderName, setOrderName] = useState('');
  const [orderEmail, setOrderEmail] = useState('');
  const [orderPhone, setOrderPhone] = useState('');

  // Privacy Policy Modal status
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  // 1. REAL COUNTDOWN TIMER (HH:MM:SS format resetting at midnight)
  const [realTimeLeft, setRealTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const endOfDay = new Date();
      endOfDay.setHours(23, 59, 59, 999);
      const diffMs = endOfDay.getTime() - now.getTime();
      if (diffMs > 0) {
        const h = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diffMs / (1000 * 60)) % 60);
        const s = Math.floor((diffMs / 1000) % 60);
        setRealTimeLeft({ hours: h, minutes: m, seconds: s });
      } else {
        setRealTimeLeft({ hours: 23, minutes: 59, seconds: 59 });
      }
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  // 6. NÚMERO DE VAGAS RESTANTES (Decreases by 1 every 6 hours using localStorage, never below 2)
  const [spotsLeft, setSpotsLeft] = useState(7);
  useEffect(() => {
    const initTimeKey = 'voto_21_oracao_init_time';
    let initTime = localStorage.getItem(initTimeKey);
    if (!initTime) {
      initTime = Date.now().toString();
      localStorage.setItem(initTimeKey, initTime);
    }
    
    const updateSpots = () => {
      const elapsedMs = Date.now() - parseInt(initTime || '0');
      const elapsed6HoursUnits = Math.floor(elapsedMs / (6 * 60 * 60 * 1000));
      const currentSpots = Math.max(2, 7 - elapsed6HoursUnits);
      setSpotsLeft(currentSpots);
    };

    updateSpots();
    const spotsInterval = setInterval(updateSpots, 60000); // refresh spots every minute
    return () => clearInterval(spotsInterval);
  }, []);

  // FAQ expanded states
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  // Stats Counters
  const [votersCount, setVotersCount] = useState(247);
  const [liveListeners, setLiveListeners] = useState(42);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveListeners(prev => {
        const diff = Math.floor(Math.random() * 5) - 2;
        const next = prev + diff;
        return next > 15 ? (next < 65 ? next : 50) : 25;
      });
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Audio simulation progress ticker
  useEffect(() => {
    let playerInterval: NodeJS.Timeout;
    if (isPlaying) {
      playerInterval = setInterval(() => {
        setPlayedProgress(prev => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.6;
        });
      }, 500);
    }
    return () => clearInterval(playerInterval);
  }, [isPlaying]);

  const toggleFaq = (idx: number) => {
    setExpandedFaq(expandedFaq === idx ? null : idx);
  };

  const handleDaySelect = (dev: DayDevotional) => {
    setSelectedDay(dev);
    setPlayedProgress(0);
    setIsPlaying(false);
  };

  const unlockNextDay = (dayNum: number) => {
    if (!unlockedDays.includes(dayNum)) {
      setUnlockedDays([...unlockedDays, dayNum]);
    }
  };

  const lovePrayerRequest = (id: string) => {
    setPrayerWall(prev => prev.map(req => {
      if (req.id === id) {
        return { ...req, likes: req.likes + 1 };
      }
      return req;
    }));
  };

  const handleAddPrayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrayerName.trim() || !newPrayerIntent.trim()) return;

    const newReq: PrayerRequest = {
      id: `req-${Date.now()}`,
      name: newPrayerName,
      intent: newPrayerIntent,
      category: newPrayerCategory,
      timestamp: "Agora mesmo",
      likes: 1
    };

    setPrayerWall([newReq, ...prayerWall]);
    setNewPrayerName('');
    setNewPrayerIntent('');
    setPrayerSubmitted(true);
    setVotersCount(p => p + 1);

    setTimeout(() => {
      setPrayerSubmitted(false);
    }, 5000);
  };

  const handleOpenCheckout = () => {
    window.location.href = 'https://pay.kiwify.com.br/tk82k6p';
  };

  const submitCheckoutInfo = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep('pix');
  };

  const simulateSuccess = () => {
    setCheckoutStep('success');
    setUnlockedDays(Array.from({ length: 21 }, (_, i) => i + 1));
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#111111] font-sans antialiased selection:bg-[#C49A3C]/20 selection:text-[#C49A3C]">
      
      {/* TOPBAR */}
      <div className="bg-[#1A1A1A] text-white text-center py-2.5 px-4 text-xs tracking-wide flex flex-wrap items-center justify-center gap-2">
        ⏳ <span className="font-semibold text-[#F0C060]">Últimas vagas desta turma.</span> Quando fechar, próxima turma só em 30 dias.
        <span className="mx-2 text-gray-600 hidden md:inline">|</span>
        <span className="bg-[#2D2D2D] border border-[#C49A3C]/40 px-2 py-0.5 rounded font-mono text-[#F0C060] font-bold">
          Oferta expira em: {String(realTimeLeft.hours).padStart(2, '0')}:{String(realTimeLeft.minutes).padStart(2, '0')}:{String(realTimeLeft.seconds).padStart(2, '0')}
        </span>
      </div>

      {/* NAVIGATION */}
      <nav className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-[#E8E4DC] px-4 py-3 pb-3 flex items-center justify-between z-30 shadow-xs">
        <div className="max-w-7xl mx-auto w-full flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-[#C49A3C] text-lg select-none">✝</span>
            <span className="font-serif font-semibold text-sm sm:text-base text-gray-900">Voto de 21 Dias de Oração pela Cura</span>
          </div>

          <button 
            onClick={handleOpenCheckout}
            className="bg-[#C49A3C] hover:bg-[#9E7A28] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all flex items-center gap-2 shadow-sm whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fazer Inscrição — R$37</span>
          </button>
        </div>
      </nav>

      {/* HERO */}
      <header className="bg-white text-center px-4 py-16 sm:py-20 border-b border-[#E8E4DC] relative overflow-hidden">
        {/* Decorative subtle cross background */}
        <div className="absolute right-1/2 translate-x-1/2 -top-10 opacity-[0.015] pointer-events-none select-none">
          <span className="text-[28rem] leading-none font-bold">✝</span>
        </div>

        <div className="max-w-3xl mx-auto relative z-10">
          <div className="flex flex-col sm:flex-row justify-center items-center gap-2.5 mb-6">
            <div className="inline-block bg-[#FBF5E6] text-[#9E7A28] font-semibold text-[10px] sm:text-xs tracking-widest uppercase px-4 py-1.5 rounded-full border border-[#EFE2BE]">
              ✝ Programa Espiritual Católico
            </div>
            <div className="inline-flex items-center gap-1.5 bg-[#1A1A1A] text-white text-[10px] sm:text-xs font-bold px-3 py-1 rounded-full border border-[#C49A3C]/40">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
              <span className="text-gray-300 font-normal">Inscrições abertas:</span>
              <span className="font-mono text-[#F0C060] tracking-wide">
                {String(realTimeLeft.hours).padStart(2, '0')}:{String(realTimeLeft.minutes).padStart(2, '0')}:{String(realTimeLeft.seconds).padStart(2, '0')}
              </span>
            </div>
          </div>
          
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold leading-tight tracking-tight text-gray-900 mb-6 max-w-2xl mx-auto">
            Você vai rezar <em className="italic text-[#C49A3C] not-styled font-serif">21 dias seguidos</em> pela sua cura — e nós vamos rezar junto com você
          </h1>
          
          <p className="text-[#666666] text-base sm:text-lg max-w-xl mx-auto mb-4 leading-relaxed">
            Receba um áudio de oração todo dia no seu celular: novenas, bênçãos e intercessões <b className="text-gray-900 font-semibold">especialmente para quem sofre e busca a graça da cura.</b>
          </p>

          <p className="text-sm font-semibold text-[#C0392B] mb-8">
            Funciona para você ou para quem você ama que está doente.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-md mx-auto">
            <button
              onClick={handleOpenCheckout}
              className="w-full sm:w-auto bg-[#C49A3C] hover:bg-[#9E7A28] text-white font-semibold text-sm px-8 py-3.5 rounded-lg transition-all shadow-md flex items-center justify-center gap-2 group active:scale-98 cursor-pointer"
            >
              <span>✝ Quero entrar no Voto de 21 Dias</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#audios-demo"
              className="w-full sm:w-auto border border-[#E8E4DC] hover:bg-gray-50 text-gray-700 font-medium text-xs px-6 py-3.5 rounded-lg transition-all flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 text-[#C49A3C]" />
              <span>Ouvir Áudio Demonstração</span>
            </a>
          </div>

          <div className="mt-8 flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-xs text-[#666666]">
            <span className="flex items-center gap-1">🔒 Pagamento seguro</span>
            <span className="text-[#E8E4DC] hidden sm:inline">•</span>
            <span className="flex items-center gap-1">✓ Acesso imediato</span>
            <span className="text-[#E8E4DC] hidden sm:inline">•</span>
            <span className="flex items-center gap-1">✓ Garantia de 7 dias</span>
          </div>
        </div>
      </header>

      {/* STRIP SOCIAL */}
      <div className="bg-[#1A1A1A] py-4 px-4 text-center text-xs sm:text-sm text-gray-300 border-b border-[#E8E4DC]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2">
          <span>🔔 <b className="text-[#F0C060] font-semibold">+200 pessoas</b> já fizeram o voto</span>
          <span className="hidden sm:inline text-gray-600">—</span>
          <span>e relataram graças recebidas em saúde, esperança e fé renovada</span>
        </div>
      </div>

      {/* PROBLEM SECTION */}
      <section className="py-16 px-4">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="text-center">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#C49A3C] block mb-2">Antes de continuar, me diz</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-gray-900 leading-tight">
              Você já se sentiu <em className="italic text-[#C49A3C] not-styled font-serif">assim?</em>
            </h2>
          </div>
          
          <p className="text-[#3A3A3A] text-sm sm:text-base leading-relaxed text-center">
            Se você está aqui, provavelmente é porque há uma dor — no corpo ou na alma — que você já não sabe mais como carregar.
          </p>

          <ul className="space-y-3 pt-2">
            {[
              "Você ou alguém que ama está doente e a fé começa a fraquejar",
              "Já rezou, já pediu — mas sente que suas orações não chegam a lugar nenhum",
              "Quer interceder por alguém querido mas não sabe como orar com constância e poder",
              "Sente que precisa de um compromisso mais profundo — um voto — para algo realmente mudar"
            ].map((text, idx) => (
              <li key={idx} className="flex gap-3 items-start p-4 bg-white border border-[#E8E4DC] border-l-4 border-l-[#C49A3C] rounded-r-xl">
                <span className="text-[#C49A3C] text-sm mt-0.5 shrink-0">✦</span>
                <span className="text-xs sm:text-sm text-[#2A2A2A] leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>

          <div className="bg-[#FBF5E6] border border-[#EFE2BE] rounded-xl p-5 text-center text-[#5C3D10] font-medium text-xs sm:text-sm leading-relaxed">
            Se você se reconheceu em qualquer um desses pontos — <b className="text-gray-900 font-bold">este programa foi feito exatamente para você.</b>
          </div>
        </div>
      </section>

      {/* SEÇÃO PARA QUEM É / PARA QUEM NÃO É */}
      <section className="py-12 bg-gray-50/50 border-t border-b border-[#E8E4DC] px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#C49A3C]">Transparência e Compromisso</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-gray-900">
              Este caminho é para você?
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm max-w-lg mx-auto">
              Queremos que sua experiência de fé seja autêntica. Veja honestamente para quem este programa de oração é indicado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* PARA QUEM É */}
            <div className="bg-white border border-[#E8E4DC] rounded-xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-emerald-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">✓</span>
                  O Voto é perfeito para você se:
                </h3>
                <ul className="space-y-4">
                  {[
                    "Deseja reatar sua intimidade com Deus através de uma rotina guiada, constante e leve.",
                    "Busca por um milagre ou cura, seja para a sua própria saúde física, mental ou de um ente amado.",
                    "Sente falta de uma comunidade orante e quer o apoio espiritual de intercessores dedicados.",
                    "Prefere rezar no seu próprio ritmo diário, ouvindo mensagens calmas e profundas no celular."
                  ].map((text, i) => (
                    <li key={i} className="flex gap-3 items-start text-xs sm:text-sm text-gray-700">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* PARA QUEM NÃO É */}
            <div className="bg-white border border-[#E8E4DC] rounded-xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-lg font-semibold text-rose-800 mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-sm">✗</span>
                  O Voto NÃO é indicado para quem:
                </h3>
                <ul className="space-y-4">
                  {[
                    "Procura por uma solução imediatista mágica sem intenção de cultivar constância e intimidade de oração.",
                    "Deseja substituir a orientação ou tratamentos médicos clínicos por práticas estritamente místicas.",
                    "Não possui abertura no coração para lidar com mensagens de esperança, fé cristã e partilha bíblica."
                  ].map((text, i) => (
                    <li key={i} className="flex gap-3 items-start text-xs sm:text-sm text-gray-700">
                      <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE DEMONSTRATION PLAYER */}
      <section id="audios-demo" className="bg-white border-t border-b border-[#E8E4DC] py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-semibold tracking-widest uppercase text-[#C49A3C]">Demonstração Prática do Voto</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-gray-900">Como são os áudios diários?</h2>
            <p className="text-gray-500 text-xs sm:text-sm">
              Condução serena, leituras e orações de profunda fé. Selecione um dia demonstrativo abaixo para sintonizar a sua alma.
            </p>
          </div>

          <div className="bg-[#FAFAF8] border border-[#E8E4DC] rounded-xl overflow-hidden max-w-4xl mx-auto shadow-xs grid grid-cols-1 md:grid-cols-12">
            
            {/* Player controls */}
            <div className="p-6 md:p-8 md:col-span-7 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#E8E4DC]">
              <div>
                <div className="flex justify-between items-center mb-6">
                  <div className="inline-flex items-center gap-1 bg-[#FBF5E6] text-[#9E7A28] text-[10px] font-semibold uppercase px-2 py-0.5 rounded border border-[#EFE2BE]">
                    <span>Orando em Clamor</span>
                  </div>
                  <span className="text-[11px] font-mono text-gray-400">Dia {selectedDay.day} de 21</span>
                </div>

                <div className="mb-6">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-gray-900 mb-1">
                    {selectedDay.title}
                  </h3>
                  <p className="text-xs text-[#C49A3C] font-semibold italic mb-3">"{selectedDay.verse}"</p>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    <b className="text-gray-700">Foco do voto:</b> {selectedDay.focus}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5 mt-4">
                <div className="relative w-full h-1 bg-gray-200 rounded-full overflow-hidden cursor-pointer" onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  setPlayedProgress((clickX / rect.width) * 100);
                }}>
                  <div className="absolute top-0 left-0 h-full bg-[#C49A3C] rounded-full" style={{ width: `${playedProgress}%` }}></div>
                </div>
                <div className="flex justify-between text-[11px] font-mono text-gray-400">
                  <span>
                    {Math.floor((playedProgress / 100) * 8)}:
                    {Math.floor(((playedProgress / 100) * 8 * 60) % 60) < 10 ? '0' : ''}
                    {Math.floor(((playedProgress / 100) * 8 * 60) % 60)}
                  </span>
                  <span>{selectedDay.audioDuration}</span>
                </div>
              </div>

              {/* Dynamic controls panel */}
              <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-6 border-t border-[#E8E4DC]/60">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-11 h-11 rounded-full bg-[#C49A3C] hover:bg-[#9E7A28] text-white flex items-center justify-center transition-all shadow-xs cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 pl-0.5" />}
                  </button>
                  
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-semibold text-gray-700">{isPlaying ? "Reproduzindo doação..." : "Áudio Pausado"}</span>
                    <span className="text-[10px] text-gray-400">Voto Católico pela Saúde</span>
                  </div>
                </div>

                {/* Ambient Selection */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-gray-400 font-medium">Musical:</span>
                  <div className="flex bg-white rounded-md border border-[#E8E4DC] p-0.5 text-xs">
                    {(['none', 'church', 'rain'] as const).map((sound) => (
                      <button
                        key={sound}
                        onClick={() => {
                          setAmbientSound(sound);
                          if (!isPlaying) setIsPlaying(true);
                        }}
                        className={`px-2 py-0.5 rounded text-[9px] font-medium capitalize transition-all ${
                          ambientSound === sound 
                            ? 'bg-[#FBF5E6] text-[#C49A3C] font-semibold' 
                            : 'text-gray-500 hover:text-gray-900'
                        }`}
                      >
                        {sound === 'none' ? 'Sem' : sound === 'church' ? 'Harpa' : 'Chuva'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Extras indicators */}
              <div className="mt-4 pt-3 flex items-center justify-between text-[10px] text-gray-400">
                <button 
                  onClick={() => setPlayerMuted(!playerMuted)}
                  className="flex items-center gap-1 hover:text-[#C49A3C] transition-colors"
                >
                  {playerMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{playerMuted ? 'Mudo' : 'Som de fundo ativo'}</span>
                </button>
                <div className="flex items-center gap-1">
                  <Music className="w-3 h-3 text-[#C49A3C]" />
                  <span>Cura Interior Ativada</span>
                </div>
              </div>
            </div>

            {/* List over 21 days */}
            <div className="md:col-span-5 bg-white border-l-0 md:border-l border-[#E8E4DC] flex flex-col h-[320px] md:h-[380px]">
              <div className="p-3 bg-gray-50 border-b border-[#E8E4DC] flex justify-between items-center">
                <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">Cronograma de Graças</span>
                <span className="text-[10px] text-[#C49A3C] font-semibold">
                  Demo {unlockedDays.length}/21 Dias
                </span>
              </div>
              
              <div className="overflow-y-auto flex-grow divide-y divide-[#E8E4DC]/60">
                {devotionals.map((dev) => {
                  const isDayUnlocked = unlockedDays.includes(dev.day);
                  const isSelected = selectedDay.day === dev.day;
                  return (
                    <div 
                      key={dev.day}
                      onClick={() => handleDaySelect(dev)}
                      className={`p-3 flex items-start gap-3 transition-all cursor-pointer text-left ${
                        isSelected 
                          ? 'bg-[#FBF5E6]/60 border-l-4 border-l-[#C49A3C]' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold font-mono transition-colors ${
                        isDayUnlocked 
                          ? 'bg-[#C49A3C] text-white' 
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {dev.day}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className={`text-xs font-semibold truncate ${isSelected ? 'text-[#C49A3C]' : 'text-gray-800'}`}>
                            {dev.title}
                          </h4>
                          {!isDayUnlocked && <Lock className="w-3 h-3 text-gray-400 shrink-0" />}
                        </div>
                      </div>
                      
                      {!isDayUnlocked && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            unlockNextDay(dev.day);
                          }}
                          className="text-[9px] font-semibold text-[#C49A3C] hover:underline bg-[#FBF5E6] px-1.5 py-0.5 rounded shrink-0"
                        >
                          Liberar
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE VALUE & DELIVERABLES */}
      <section className="py-16 px-4 bg-white border-b border-[#E8E4DC]">
        <div className="max-w-3xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold tracking-widest uppercase text-[#C49A3C]">O que você recebe</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-gray-900">
              Tudo que você precisa para <em className="italic text-[#C49A3C] not-styled font-serif">não rezar sozinho</em>
            </h2>
            <p className="text-[#666666] text-sm max-w-lg mx-auto leading-relaxed">
              Simples, direto e no seu celular. Sem aplicativo, sem complicação.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                icon: "🎙",
                title: "21 áudios de oração pela cura",
                badge: "PRINCIPAL",
                badgeColor: "bg-[#C49A3C] text-white",
                desc: "Um áudio por dia — novenas, salmos e bênçãos de 5 a 12 minutos. Ouça de manhã, à noite, onde quiser. Cada um preparado especificamente para quem busca cura."
              },
              {
                icon: "🙏",
                title: "Grupo de oração no WhatsApp",
                badge: "BÔNUS",
                badgeColor: "bg-[#E8F5E9] text-[#2E7D32]",
                desc: "Uma comunidade de pessoas em voto junto com você. Partilhe suas intenções e receba oração de volta. Você não vai estar sozinho nenhum dos 21 dias das preces."
              },
              {
                icon: "📄",
                title: "Guia das Intenções em PDF",
                badge: "BÔNUS",
                badgeColor: "bg-[#E8F5E9] text-[#2E7D32]",
                desc: "As orações escritas para acompanhar o áudio ou rezar em silêncio. Perfeito para momentos de maior recogimento."
              }
            ].map((delivery, idx) => (
              <div key={idx} className="flex gap-4 items-start p-5 bg-[#FAFAF8] border border-[#E8E4DC] rounded-xl">
                <div className="w-10 h-10 bg-[#FBF5E6] text-[#C49A3C] rounded-lg flex items-center justify-center text-xl shrink-0 mt-0.5">
                  {delivery.icon}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm sm:text-base text-gray-900">{delivery.title}</h3>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${delivery.badgeColor}`}>
                      {delivery.badge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">{delivery.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 px-4 bg-white border-b border-[#E8E4DC]">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-center">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#C49A3C] block mb-2">Testemunhos reais</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
              O que aconteceu com quem <em className="italic text-[#C49A3C] not-styled font-serif">fez o voto</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                stars: "★★★★★",
                text: "Minha mãe estava muito mal, os médicos já não tinham mais respostas. Fiz o voto por ela. No 14º dia ela recebeu alta. Não tenho palavras para descrever.",
                name: "Maria Aparecida · São Paulo, SP"
              },
              {
                stars: "★★★★★",
                text: "Eu chorava todo dia ouvindo os áudios. Uma paz que eu não sentia há anos entrou no meu coração. Minha cura foi interior — e foi a mais importante.",
                name: "Rosangela · Belo Horizonte, MG"
              },
              {
                stars: "★★★★★",
                text: "Fiz o voto pela cura do meu pai que estava com câncer. Os médicos ficaram surpresos com a evolução. Continuo acreditando que a oração faz diferença.",
                name: "Carlos Eduardo · Curitiba, PR"
              },
              {
                stars: "★★★★★",
                text: "O grupo no WhatsApp foi o que mais me surpreendeu. Nunca me senti tão acolhida. Saber que outras pessoas estavam rezando por mim foi transformador.",
                name: "Fernanda · Rio de Janeiro, RJ"
              }
            ].map((testi, idx) => (
              <div key={idx} className="p-5 bg-[#FAFAF8] border border-[#E8E4DC] rounded-xl flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-[#C49A3C] text-xs font-mono tracking-wide mb-1.5">{testi.stars}</div>
                  <p className="font-serif italic text-xs sm:text-sm text-gray-800 leading-relaxed">
                    "{testi.text}"
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-gray-500 border-t border-gray-100 pt-3">
                  {testi.name}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE PRAYER WALL FEATURE */}
      <section className="py-16 px-4 bg-[#FAFAF8] border-b border-[#E8E4DC]">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center max-w-md mx-auto space-y-2">
            <span className="text-xs font-semibold tracking-widest uppercase text-[#C49A3C] block">Mural dos Fiéis</span>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-gray-950">Apoiem-se Mutuamente em Oração</h2>
            <p className="text-gray-500 text-xs">
              Deixe sua intenção. Toque nos corações para rezar secretamente e somar a sua intenção de cura com os outros.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleAddPrayer} className="md:col-span-5 bg-white border border-[#E8E4DC] p-4 rounded-xl space-y-3">
              <h3 className="font-semibold text-xs text-gray-800">Seu Clamor de Oração</h3>
              
              <input 
                type="text" 
                value={newPrayerName}
                onChange={(e) => setNewPrayerName(e.target.value)}
                placeholder="Seu Nome ou Sigla (Ex: Maria Alice)"
                className="w-full bg-[#FAFAF8] border border-[#E8E4DC] px-3 py-2 rounded text-xs focus:ring-1 focus:ring-[#C49A3C] outline-none"
                required
              />

              <select 
                value={newPrayerCategory}
                onChange={(e) => setNewPrayerCategory(e.target.value)}
                className="w-full bg-[#FAFAF8] border border-[#E8E4DC] px-3 py-2 rounded text-xs focus:ring-1 focus:ring-[#C49A3C] outline-none"
              >
                <option value="Saúde Física">Saúde Física</option>
                <option value="Cura Familiar">Cura Familiar & Reconciliação</option>
                <option value="Paz de Espírito">Paz de Espírito</option>
              </select>

              <textarea 
                rows={2}
                value={newPrayerIntent}
                onChange={(e) => setNewPrayerIntent(e.target.value)}
                placeholder="Escreva sua intenção para colocarmos no mural..."
                className="w-full bg-[#FAFAF8] border border-[#E8E4DC] px-3 py-2 rounded text-xs focus:ring-1 focus:ring-[#C49A3C] outline-none resize-none"
                maxLength={140}
                required
              />

              <button 
                type="submit"
                className="w-full bg-[#C49A3C] hover:bg-[#9E7A28] text-white text-xs font-semibold py-2 rounded transition-colors"
              >
                Colocar no Mural Orante
              </button>

              {prayerSubmitted && (
                <div className="p-2 bg-emerald-50 text-emerald-800 text-[10px] text-center rounded border border-emerald-200">
                  ✦ Seu pedido foi fixado! Fiéis estão rogando por você.
                </div>
              )}
            </form>

            <div className="md:col-span-12 lg:col-span-7 space-y-2 max-h-[290px] overflow-y-auto pr-1">
              {prayerWall.map((req) => (
                <div key={req.id} className="p-3 bg-white border border-[#E8E4DC] rounded-lg flex justify-between items-center gap-3">
                  <div className="text-left">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-xs text-gray-900">{req.name}</span>
                      <span className="text-[9px] bg-[#FAF9F5] text-[#C49A3C] px-1.5 py-0.5 rounded border border-[#EFE2BE]">
                        {req.category}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 italic mt-1 font-serif">"{req.intent}"</p>
                  </div>

                  <button 
                    onClick={() => lovePrayerRequest(req.id)}
                    className="flex flex-col items-center gap-1 bg-[#FAFAF8] border border-[#E8E4DC] px-2 py-1 rounded hover:bg-red-50 hover:text-red-500 transition-colors shrink-0"
                  >
                    <Heart className="w-3 h-3 fill-red-100 text-red-500" />
                    <span className="text-[10px] font-bold font-mono text-gray-700">{req.likes}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO "QUEM FAZ AS ORAÇÕES" */}
      <section className="py-16 px-4 bg-white border-b border-[#E8E4DC]">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 space-y-2">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#C49A3C]">Autoridade Espiritual</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
              Quem conduzirá suas orações?
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm max-w-lg mx-auto">
              Cada oração foi gravada com profunda devoção por quem consagrou a vida ao cuidado espiritual e à intercessão.
            </p>
          </div>

          <div className="bg-[#FAFAF8] border border-[#E8E4DC] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 sm:gap-8 max-w-2xl mx-auto shadow-xs">
            {/* Circular Avatar of Father João Batista */}
            <div className="shrink-0 relative">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#EFEBE4] border-2 border-[#C49A3C]/40 flex items-center justify-center shadow-inner text-gray-700 select-none">
                <span className="font-serif text-2xl font-semibold tracking-tight">Pe.</span>
              </div>
              <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#C49A3C] text-white flex items-center justify-center text-xs shadow-md">
                ✝
              </div>
            </div>

            <div className="text-center md:text-left space-y-3.5">
              <div>
                <h3 className="font-serif text-xl font-bold text-gray-950">Pe. João Batista</h3>
                <p className="text-xs text-[#C49A3C] font-semibold tracking-wider uppercase mt-0.5">Diretor Espiritual & Intercessor</p>
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-gray-600 leading-relaxed">
                <p>
                  🎓 <span className="font-medium text-gray-800">Formação:</span> Graduado em Teologia e Filosofia com especialização em Aconselhamento Espiritual e Pastoral da Saúde.
                </p>
                <p>
                  🙏 <span className="font-medium text-gray-800">Experiência:</span> Mais de 15 anos dedicados à condução de grupos diocesanos de oração, bênçãos aos enfermos e novenas de fortalecimento da fé.
                </p>
                <p>
                  🕊 <span className="font-medium text-gray-800">Missão:</span> Dedicado a levar o conforto do Evangelho e o poder da intercessão aos corações atribulados pela dor física ou espiritual.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OFERTA */}
      <section id="oferta" className="py-16 px-4 bg-white">
        <div className="max-w-2xl mx-auto">
          <div className="text-center space-y-3 mb-10">
            <span className="text-xs font-semibold tracking-widest uppercase text-[#C49A3C]">Sua decisão</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-gray-900">
              Comece <em className="italic text-[#C49A3C] not-styled font-serif">hoje</em> — o primeiro áudio chega ainda neste dia
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm">
              Você não precisa esperar. Assim que confirmar, você entra no grupo e recebe acesso imediato.
            </p>

            <div className="bg-[#FBF5E6] border-t-2 border-b-2 border-[#C49A3C] p-4 text-center text-xs text-[#7A5C1E] font-semibold rounded-lg">
              ⏳ <b className="text-[#9E7A28]">Atenção:</b> Esta turma tem vagas limitadas no grupo de oração. Quando fechar, a próxima abre só em 30 dias.
            </div>
          </div>

          {/* 4. ÂNCORA DE VALOR ANTES DO PREÇO */}
          <div className="mb-8 p-6 bg-[#FDF9F0] border border-[#EFE2BE] rounded-xl text-center shadow-xs">
            <p className="font-serif text-base sm:text-lg text-[#7A5C1E] leading-relaxed">
              "Uma consulta particular com um guia espiritual ou terapeuta custa de <strong className="text-gray-900">R$200 a R$500</strong> por sessão. Aqui, você tem <strong className="text-gray-900">21 dias completos</strong> de acompanhamento orante, reflexivo e diário por apenas <strong className="text-emerald-700 font-bold">R$37</strong>."
            </p>
          </div>

          <div className="bg-white border-2 border-[#C49A3C] rounded-2xl p-6 sm:p-10 text-center relative shadow-md">
            <div className="bg-[#C49A3C] text-white text-[10px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full absolute -top-3.5 left-1/2 -translate-x-1/2">
              ✝ Oferta de lançamento
            </div>

            <div className="mt-4">
              <span className="text-xs text-gray-400 line-through">De R$97</span>
              <div className="font-serif text-5xl sm:text-6xl font-semibold text-gray-900 my-2">
                <span className="text-2xl font-sans font-medium text-gray-600 align-super">R$</span>37
              </div>
              <p className="text-xs text-gray-500 font-medium">pagamento único · acesso por 6 meses · menos de R$2 por dia de oração</p>
            </div>

            <div className="border-t border-b border-[#E8E4DC] my-6 py-5 max-w-sm mx-auto">
              <ul className="space-y-2.5 text-left text-xs sm:text-sm text-gray-700">
                <li className="flex items-center gap-2.5">
                  <span className="text-[#C49A3C] font-bold">✓</span>
                  <span>21 áudios de oração pela cura</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-[#C49A3C] font-bold">✓</span>
                  <span>Grupo de oração no WhatsApp</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-[#C49A3C] font-bold">✓</span>
                  <span>Guia das Intenções em PDF</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-[#C49A3C] font-bold">✓</span>
                  <span>Acesso imediato após pagamento</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="text-[#C49A3C] font-bold">✓</span>
                  <span>Garantia total de 7 dias</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3 max-w-sm mx-auto">
              <button
                onClick={handleOpenCheckout}
                className="w-full bg-[#C49A3C] hover:bg-[#9E7A28] text-white font-semibold text-base py-3.5 rounded-lg shadow-sm transition-all"
              >
                ✝ Quero fazer o Voto de 21 Dias agora
              </button>

              <span className="text-[11px] text-gray-400 block pb-1">
                Pague via Pix, cartão de crédito ou boleto
              </span>

              {/* 6. NÚMERO DE VAGAS RESTANTES */}
              <p className="text-xs font-bold text-[#C0392B] animate-pulse">
                ⚠️ Restam apenas {spotsLeft} vagas nesta turma
              </p>

              <p className="text-[11px] text-gray-500 leading-relaxed pt-2">
                🔒 <b>Garantia incondicional de 7 dias.</b> Se por qualquer motivo sentir que não foi para você, devolvemos 100% do valor. Sem perguntas, sem burocracia.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-16 px-4 bg-white border-t border-[#E8E4DC]">
        <div className="max-w-2xl mx-auto space-y-8">
          <div className="text-center">
            <span className="text-xs font-semibold tracking-wider uppercase text-[#C49A3C] block mb-2">Tire suas dúvidas</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
              Perguntas <em className="italic text-[#C49A3C] not-styled font-serif">frequentes</em>
            </h2>
          </div>

          <div className="divide-y divide-[#E8E4DC]">
            {[
              {
                q: "Preciso ser muito devoto para participar?",
                a: "Não. O único requisito é a abertura do coração. O programa é para quem busca — seja você praticante ou alguém que quer voltar à fé."
              },
              {
                q: "Como recebo os áudios?",
                a: "Após o pagamento você recebe o link do grupo no WhatsApp e da área de membros. Um áudio novo é liberado todo dia — você ouve direto pelo celular, sem instalar nada."
              },
              {
                q: "Posso fazer o voto por outra pessoa?",
                a: "Sim, e muitas pessoas fazem exatamente isso. Você simplesmente direciona as intenções para quem você quer interceder — um familiar, um filho, um cônjuge."
              },
              {
                q: "E se eu perder um dia?",
                a: "Sem problema. Todos os áudios ficam disponíveis para ouvir quando quiser. O que importa é a perseverança no amor, não a perfeição."
              },
              {
                q: "Como funciona a garantia?",
                a: "Você tem 7 dias a partir da compra. Se por qualquer motivo não sentir que foi para você, manda uma mensagem e devolvemos 100% do valor. Sem perguntas."
              }
            ].map((faq, idx) => {
              const isCurrentOpen = expandedFaq === idx;
              return (
                <div key={idx} className="py-4">
                  <button 
                    onClick={() => toggleFaq(idx)}
                    className="w-full text-left font-semibold text-[#111] flex justify-between items-center gap-4 py-2"
                  >
                    <span className="text-sm sm:text-base">{faq.q}</span>
                    <span className="text-[#C49A3C] text-lg font-mono">{isCurrentOpen ? "−" : "+"}</span>
                  </button>
                  <AnimatePresence>
                    {isCurrentOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="text-xs sm:text-sm text-gray-500 leading-relaxed pt-2">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA AREA */}
      <section className="bg-[#1A1A1A] text-center text-white py-16 px-4">
        <div className="max-w-xl mx-auto space-y-6">
          <span className="text-3xl text-[#C49A3C] block select-none">✝</span>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight text-[#FDF8F0]">
            Não deixe para amanhã uma graça que pode começar hoje.
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
            Cada dia sem oração é um dia a menos de intercessão por quem você ama. Comece agora de forma segura.
          </p>

          <button
            onClick={handleOpenCheckout}
            className="bg-[#C49A3C] hover:bg-[#9E7A28] text-white font-semibold text-sm px-8 py-3.5 rounded-lg transition-colors cursor-pointer"
          >
            Entrar no Voto de 21 Dias — R$37
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white border-t border-[#E8E4DC] py-12 px-4 text-center text-xs text-[#666666] relative z-10">
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="font-semibold text-gray-800">
            Voto de 21 Dias · Programa Espiritual Católico · Brasil
          </div>
          <p className="max-w-md mx-auto text-[11px] leading-relaxed text-gray-400">
            Este programa é de natureza espiritual, reflexiva e de perseverança orante. Ele não pretende, de forma alguma, substituir tratamento médico e acompanhamento médico especializado.
          </p>
          
          {/* 7. POLÍTICA DE PRIVACIDADE NO FOOTER */}
          <div className="bg-gray-50/50 p-4 rounded-lg border border-[#E8E4DC] max-w-lg mx-auto space-y-2">
            <p className="text-[11px] text-gray-500 leading-relaxed">
              🔒 <b>Privacidade Protegida:</b> Seis dados são usados apenas para envio do conteúdo adquirido e nunca compartilhados com terceiros.
            </p>
            <button 
              onClick={() => setIsPrivacyOpen(true)}
              className="text-[#C49A3C] font-semibold hover:underline cursor-pointer text-[11px] block mx-auto"
            >
              Ver Política de Privacidade (LGPD)
            </button>
          </div>

          <p className="text-[10px] text-gray-400 pt-2">
            © 2026 Voto de 21 Dias de Oração. Todos os direitos reservados.
          </p>
        </div>
      </footer>



      {/* POLÍTICA DE PRIVACIDADE LGPD MODAL */}
      <AnimatePresence>
        {isPrivacyOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#E8E4DC] rounded-xl w-full max-w-lg overflow-hidden shadow-xl text-left"
            >
              <div className="bg-amber-50/50 p-4 border-b border-[#E8E4DC] flex justify-between items-center">
                <span className="font-serif font-bold text-sm text-gray-900 flex items-center gap-1.5">
                  🛡️ Política de Privacidade e LGPD
                </span>
                <button 
                  onClick={() => setIsPrivacyOpen(false)}
                  className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[400px] space-y-4 text-xs text-gray-600 leading-relaxed">
                <p className="font-semibold text-gray-900 text-sm">
                  Seus dados estão protegidos conosco.
                </p>
                <p>
                  Esta política de privacidade rege a sua participação no programa religioso e devocional do <strong>Voto de 21 Dias de Oração pela Cura</strong>.
                </p>
                
                <h4 className="font-bold text-gray-800">1. Coleta e Uso de Dados</h4>
                <p>
                  Os dados fornecidos simulados ou reais (Nome, E-mail, Telefone WhatsApp) são processados exclusivamente para garantir a correta liberação e acesso aos materiais inclusos (Guia em PDF, link de participação no grupo de WhatsApp e player diário). Não recolhemos dados pessoais sensíveis de saúde sob nenhuma hipótese.
                </p>

                <h4 className="font-bold text-gray-800">2. Segurança e Compartilhamento</h4>
                <p>
                  Adotamos medidas rígidas de segurança criptográfica para manter as informações seguras no ambiente de hospedagem. Seus dados nunca são vendidos ou compartilhados com terceiros.
                </p>

                <h4 className="font-bold text-gray-800">3. Seus Direitos (LGPD)</h4>
                <p>
                  Sob a Lei Geral de Proteção de Dados (LGPD) brasileira, você tem o direito garantido de solicitar a exclusão integral de suas informações, alteração de contatos ou cancelamento definitivo do voto, sem qualquer custo ou restrição burocrática.
                </p>
              </div>

              <div className="p-4 border-t bg-gray-50 flex justify-end">
                <button 
                  onClick={() => setIsPrivacyOpen(false)}
                  className="bg-[#1A1A1A] hover:bg-black text-white text-xs font-semibold py-2 px-5 rounded"
                >
                  Entendi, Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SIMULATED INTERACTIVE CHECKOUT MODAL */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#E8E4DC] rounded-xl w-full max-w-md overflow-hidden shadow-xl text-left"
            >
              <div className="bg-amber-50/50 p-4 border-b border-[#E8E4DC] flex justify-between items-center">
                <span className="font-serif font-bold text-sm text-gray-900 flex items-center gap-1.5">
                  <span className="text-[#C49A3C]">✝</span> Inscrição no Voto (Simulação Segura)
                </span>
                <button 
                  onClick={() => setIsCheckoutOpen(false)}
                  className="p-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6">
                {checkoutStep === 'info' && (
                  <form onSubmit={submitCheckoutInfo} className="space-y-4">
                    <p className="text-xs text-gray-500">
                      Preencha os dados abaixo de forma demonstrativa para receber acesso à simulação do Pix/Guia PDF e WhatsApp.
                    </p>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Seu Nome Completo</label>
                        <input 
                          type="text" 
                          required
                          value={orderName}
                          onChange={(e) => setOrderName(e.target.value)}
                          placeholder="Ex: Maria de Souza"
                          className="w-full border border-[#E8E4DC] rounded px-3 py-2 text-xs focus:ring-1 focus:ring-[#C49A3C] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Seu E-mail</label>
                        <input 
                          type="email" 
                          required
                          value={orderEmail}
                          onChange={(e) => setOrderEmail(e.target.value)}
                          placeholder="maria@email.com"
                          className="w-full border border-[#E8E4DC] rounded px-3 py-2 text-xs focus:ring-1 focus:ring-[#C49A3C] outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">Seu WhatsApp</label>
                        <input 
                          type="tel" 
                          required
                          value={orderPhone}
                          onChange={(e) => setOrderPhone(e.target.value)}
                          placeholder="(11) 99999-9999"
                          className="w-full border border-[#E8E4DC] rounded px-3 py-2 text-xs focus:ring-1 focus:ring-[#C49A3C] outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center bg-gray-50 p-3 rounded text-xs border border-[#E8E4DC]">
                      <span className="text-gray-500 font-medium">Inscrição de Lançamento:</span>
                      <span className="font-bold text-[#C49A3C] text-sm">R$ 37,00</span>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#C49A3C] hover:bg-[#9E7A28] text-white text-xs font-bold py-3 rounded uppercase tracking-wider"
                    >
                      Prosseguir para o Pix Simulado
                    </button>
                  </form>
                )}

                {checkoutStep === 'pix' && (
                  <div className="space-y-4 text-center">
                    <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 rounded p-2 text-[10px]">
                      A confirmação do PIX Simulado dará acesso a todos os áudios e ao material PDF.
                    </div>

                    <div className="flex justify-center flex-col items-center gap-3">
                      <div className="w-32 h-32 border border-[#E8E4DC] bg-white p-2 rounded flex flex-col justify-between items-center">
                        <div className="grid grid-cols-4 gap-1 w-full h-full opacity-80">
                          {Array.from({ length: 16 }).map((_, i) => (
                            <div 
                              key={i} 
                              className={`rounded-sm ${i % 3 === 0 || i % 7 === 2 ? 'bg-[#1A1A1A]' : 'bg-transparent'} ${i === 0 || i === 3 || i === 12 || i === 15 ? 'bg-amber-800' : ''}`}
                            ></div>
                          ))}
                        </div>
                        <span className="text-[8px] text-[#C49A3C] font-semibold mt-1">21DIASORACAOPIX37</span>
                      </div>
                      
                      <div className="w-full space-y-1">
                        <span className="text-[10px] text-gray-400 block font-semibold uppercase">Chave Copie e Cole:</span>
                        <div className="bg-gray-50 p-2 rounded text-[10px] select-all font-mono break-all text-center border text-gray-600">
                          00020126360014br.gov.bcb.pix0114voto21oracaocurasp37000
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => setCheckoutStep('info')}
                        className="w-1/2 border border-gray-200 text-gray-600 text-xs py-2 rounded"
                      >
                        Voltar
                      </button>
                      <button 
                        onClick={simulateSuccess}
                        className="w-1/2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-2 rounded font-bold"
                      >
                        Simular Confirmação
                      </button>
                    </div>
                  </div>
                )}

                {checkoutStep === 'success' && (
                  <div className="text-center py-4 space-y-5">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto">
                      ✓
                    </div>
                    
                    <div>
                      <h4 className="font-serif font-bold text-base text-gray-900">Inscrição Confirmada!</h4>
                      <p className="text-xs text-gray-500 mt-1">
                        Seja bem-vindo, <b>{orderName || 'Irmão na Fé'}</b>.
                      </p>
                    </div>

                    <div className="p-3.5 bg-gray-50 rounded text-left border space-y-2">
                      <p className="text-xs text-[#7A5C1E] font-semibold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Seus Acessos Liberados na Demonstração:
                      </p>
                      
                      <ul className="space-y-1 text-[11px] text-gray-600 list-disc list-inside">
                        <li>Todos os 21 áudios desbloqueados no player interativo!</li>
                        <li>Sinta-se livre para conferir as novenas.</li>
                      </ul>

                      <button 
                        onClick={() => alert("Simulação: PDF do Guia de Intenções baixado com êxito!")}
                        className="mt-2 w-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 py-1.5 px-3 text-[11px] rounded font-semibold flex items-center justify-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar o Guia das Intenções PDF</span>
                      </button>
                    </div>

                    <button 
                      onClick={() => setIsCheckoutOpen(false)}
                      className="w-full bg-[#1A1A1A] hover:bg-black text-white text-xs font-semibold py-2.5 rounded"
                    >
                      Ok, Fechar e Ouvir
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
