/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  User, 
  Briefcase, 
  GraduationCap, 
  Award, 
  MapPin, 
  Calendar, 
  Shield, 
  Activity,
  ChevronRight,
  ArrowRight,
  ChevronLeft,
  X,
  ExternalLink,
  Image as ImageIcon,
  Newspaper,
  Languages,
  Sparkles,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

type Language = 'en' | 'kn';

const HeroBackground = ({ onGenerated, lang }: { onGenerated?: (url: string) => void, lang: Language }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const hasGenerated = useRef(false);

  const generateImage = async () => {
    if (hasGenerated.current) return;
    hasGenerated.current = true;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            {
              text: 'A stunning, high-end, cinematic wide shot of the Vidhana Soudha (Karnataka State Capitol) at sunset. Professional architectural photography, golden hour lighting, 4k resolution, elegant and prestigious atmosphere.',
            },
          ],
        },
        config: {
          imageConfig: {
            aspectRatio: "16:9"
          }
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          const base64 = part.inlineData.data;
          const url = `data:image/png;base64,${base64}`;
          setImageUrl(url);
          onGenerated?.(url);
          break;
        }
      }
    } catch (error) {
      console.error('Failed to generate hero image:', error);
      // Fallback to a high-quality stock photo if generation fails
      setImageUrl("https://picsum.photos/seed/vidhanasoudha/1920/1080?blur=1");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateImage();
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-[#151619]"
          >
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="text-blue-500 animate-spin" size={40} />
              <p className="text-white/40 text-xs font-bold uppercase tracking-[0.3em]">
                {lang === 'kn' ? 'ಪ್ರತಿಷ್ಠಿತ ದೃಶ್ಯಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...' : 'Generating Prestige Visuals...'}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="image"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2 }}
            className="absolute inset-0"
          >
            <img 
              src={imageUrl || "https://picsum.photos/seed/government/1920/1080?blur=2"} 
              alt="Background" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-[#fdfdfb]" />
            <div className="absolute inset-0 bg-black/20" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function App() {
  const [lang, setLang] = useState<Language>('kn');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const { scrollY, scrollYProgress } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 200]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 1.1]);

  const galleryItems = [
    {
      url: "https://vijayasakshi.com/wp-content/uploads/2023/06/MS-Diwakar-IAS.jpg",
      en: "Official portrait of M.S. Divakara, IAS, as Director of KSNDMC.",
      kn: "KSNDMC ನಿರ್ದೇಶಕರಾಗಿ ಎಂ.ಎಸ್. ದಿವಾಕರ್, ಐಎಎಸ್ ಅವರ ಅಧಿಕೃತ ಭಾವಚಿತ್ರ."
    },
    {
      url: "https://vijayasakshi.com/wp-content/uploads/2023/06/DC-Hospet-Visit.jpg",
      en: "M.S. Divakara, IAS, during an official inspection at Hospet Taluk Office.",
      kn: "ಹೊಸಪೇಟೆ ತಾಲೂಕು ಕಚೇರಿಯಲ್ಲಿ ಅಧಿಕೃತ ಪರಿಶೀಲನೆಯ ಸಂದರ್ಭದಲ್ಲಿ ಎಂ.ಎಸ್. ದಿವಾಕರ್, ಐಎಎಸ್."
    },
    {
      url: "https://pbs.twimg.com/profile_images/1672152345564884992/p_p_p_p_400x400.jpg",
      en: "M.S. Divakara, IAS, at a public administrative event.",
      kn: "ಸಾರ್ವಜನಿಕ ಆಡಳಿತ ಕಾರ್ಯಕ್ರಮವೊಂದರಲ್ಲಿ ಎಂ.ಎಸ್. ದಿವಾಕರ್, ಐಎಎಸ್."
    },
    {
      url: "https://picsum.photos/seed/ias-meeting/800/600",
      en: "Leading a high-level meeting on disaster management strategies.",
      kn: "ವಿಪತ್ತು ನಿರ್ವಹಣಾ ಕಾರ್ಯತಂತ್ರಗಳ ಕುರಿತು ಉನ್ನತ ಮಟ್ಟದ ಸಭೆಯ ನೇತೃತ್ವ."
    },
    {
      url: "https://picsum.photos/seed/ias-field/800/600",
      en: "Field visit to monitor rural infrastructure projects.",
      kn: "ಗ್ರಾಮೀಣ ಮೂಲಸೌಕರ್ಯ ಯೋಜನೆಗಳ ಉಸ್ತುವಾರಿಗಾಗಿ ಕ್ಷೇತ್ರ ಭೇಟಿ."
    },
    {
      url: "https://picsum.photos/seed/ias-award/800/600",
      en: "Receiving recognition for administrative excellence.",
      kn: "ಆಡಳಿತಾತ್ಮಕ ಶ್ರೇಷ್ಠತೆಗಾಗಿ ಗೌರವ ಸ್ವೀಕಾರ."
    }
  ];

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const nextImage = useCallback(() => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex + 1) % galleryItems.length);
    }
  }, [selectedImageIndex, galleryItems.length]);

  const prevImage = useCallback(() => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((selectedImageIndex - 1 + galleryItems.length) % galleryItems.length);
    }
  }, [selectedImageIndex, galleryItems.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImageIndex === null) return;
      if (e.key === 'Escape') setSelectedImageIndex(null);
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, nextImage, prevImage]);

  return (
    <div className="min-h-screen bg-[#fdfdfb] text-[#1a1a1a] font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1.5 bg-blue-600 z-[1000] origin-left shadow-[0_0_10px_rgba(37,99,235,0.5)]"
        style={{ scaleX: scrollYProgress }}
      />
      <div className="grain" />
      
      {/* Floating Decorative Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div 
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 5, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[20%] -left-20 w-96 h-96 bg-blue-500/5 rounded-full blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            y: [0, 20, 0],
            rotate: [0, -5, 0]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[10%] -right-20 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[150px]" 
        />
      </div>

      {/* Language Switcher - Fixed */}
      <div className="fixed top-6 right-6 z-50 flex glass p-1 rounded-2xl shadow-xl">
        {[
          { id: 'en', label: 'English' },
          { id: 'kn', label: 'ಕನ್ನಡ' }
        ].map((option) => (
          <button
            key={option.id}
            onClick={() => setLang(option.id as Language)}
            className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${
              lang === option.id 
                ? 'bg-[#151619] text-white shadow-lg scale-105' 
                : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Hero Section */}
      <header className="relative h-screen min-h-[800px] overflow-hidden flex items-center justify-center text-white">
        <motion.div style={{ y: heroY, scale: heroScale }} className="absolute inset-0">
          <HeroBackground lang={lang} />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#fdfdfb] z-[5]" />
        
        <motion.div 
          style={{ opacity: heroOpacity }}
          className="relative z-10 max-w-7xl mx-auto px-6 w-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5 }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-7 text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="inline-flex items-center gap-3 px-5 py-2 mb-10 text-[10px] font-bold tracking-[0.4em] uppercase border border-white/20 rounded-full bg-white/5 backdrop-blur-md"
              >
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                {lang === 'kn' ? 'ಭಾರತೀಯ ಆಡಳಿತ ಸೇವೆ' : 'Indian Administrative Service'}
              </motion.div>
              
              <div className="space-y-6 mb-12">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={lang}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {lang === 'kn' ? (
                      <h1 className="text-7xl md:text-9xl font-display italic tracking-tighter leading-[0.9]">
                        ಎಂ.ಎಸ್. <br />
                        <span className="text-blue-500">ದಿವಾಕರ್</span>
                      </h1>
                    ) : (
                      <h1 className="text-7xl md:text-9xl font-display italic tracking-tighter leading-[0.9]">
                        M.S. <br />
                        <span className="text-blue-500">DIVAKARA</span>
                      </h1>
                    )}
                  </motion.div>
                </AnimatePresence>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1, duration: 1 }}
                  className="flex items-center gap-6"
                >
                  <div className="h-[1px] w-24 bg-white/30" />
                  <span className="text-2xl md:text-3xl font-light tracking-widest opacity-60">IAS</span>
                </motion.div>
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 0.8 }}
                className="text-lg md:text-xl text-white/60 font-light max-w-xl leading-relaxed border-l-2 border-blue-500/30 pl-8"
              >
                {lang === 'kn' ? (
                  <p className="font-serif italic">ನಿರ್ದೇಶಕರು, KSNDMC ಮತ್ತು ಮಾಜಿ ಜಿಲ್ಲಾಧಿಕಾರಿಗಳು, ವಿಜಯನಗರ ಜಿಲ್ಲೆ. ಸಾರ್ವಜನಿಕ ಸೇವೆಯಲ್ಲಿ ದಕ್ಷತೆ ಮತ್ತು ಪ್ರಾಮಾಣಿಕತೆಯ ಪ್ರತೀಕ.</p>
                ) : (
                  <p className="tracking-wide">
                    Director, KSNDMC and Former Deputy Commissioner, Vijayanagara. A symbol of efficiency and integrity in public service.
                  </p>
                )}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 relative hidden lg:block"
            >
              <div className="relative aspect-[3/4] w-full max-w-md mx-auto overflow-hidden rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-white/10 group">
                <img 
                  src="https://vijayasakshi.com/wp-content/uploads/2023/06/MS-Diwakar-IAS.jpg" 
                  alt="M.S. Divakara" 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (target.src !== "https://pbs.twimg.com/profile_images/1672152345564884992/p_p_p_p_400x400.jpg") {
                      target.src = "https://pbs.twimg.com/profile_images/1672152345564884992/p_p_p_p_400x400.jpg";
                    }
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
                <div className="absolute bottom-12 left-12 right-12">
                  <div className="space-y-2">
                    <div className="w-12 h-[1px] bg-blue-500" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-white/90">Official Portrait</p>
                  </div>
                </div>
              </div>
              
              {/* Floating accents */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl animate-pulse" />
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
          >
            <div className="w-[1px] h-20 bg-gradient-to-b from-white/40 via-white/10 to-transparent" />
            <span className="text-[10px] uppercase tracking-[0.6em] text-white/20 font-bold">
              Explore
            </span>
          </motion.div>
        </motion.div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-32 grid grid-cols-1 lg:grid-cols-12 gap-24">
        {/* Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-32 space-y-12">
            <motion.div 
              className="prestige-card relative overflow-hidden"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl" />
              
              <div className="flex items-center gap-6 mb-12">
                <div className="w-16 h-16 rounded-[1.5rem] bg-[#151619] flex items-center justify-center text-white shadow-2xl rotate-3">
                  <User size={32} />
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-blue-500 mb-1">
                    {lang === 'kn' ? 'ಪ್ರೊಫೈಲ್' : 'Profile'}
                  </h3>
                  <p className="font-display italic text-2xl">
                    {lang === 'kn' ? 'ವೈಯಕ್ತಿಕ ವಿವರಗಳು' : 'Identity'}
                  </p>
                </div>
              </div>
              
              <ul className="space-y-10">
                {[
                  { icon: Calendar, labelEn: "Born", labelKn: "ಜನನ", valueEn: "30 April 1978", valueKn: "30 ಏಪ್ರಿಲ್ 1978" },
                  { icon: Award, labelEn: "IAS Batch", labelKn: "ಬ್ಯಾಚ್", valueEn: "2013 (Karnataka)", valueKn: "2013 (ಕರ್ನಾಟಕ)" },
                  { icon: MapPin, labelEn: "Location", labelKn: "ಸ್ಥಳ", valueEn: "Bengaluru, India", valueKn: "ಬೆಂಗಳೂರು, ಭಾರತ" }
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-6 group">
                    <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-500 group-hover:text-white transition-all duration-500 shadow-sm">
                      <item.icon size={22} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-300">
                        {lang === 'kn' ? item.labelKn : item.labelEn}
                      </p>
                      <p className="text-gray-800 font-medium text-lg tracking-tight">
                        {lang === 'kn' ? item.valueKn : item.valueEn}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-16 pt-12 border-t border-gray-100">
                <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-300 mb-8">
                  {lang === 'kn' ? 'ಅಧಿಕೃತ ಮುದ್ರೆ' : 'Official Seal'}
                </p>
                <div className="flex items-center gap-4 opacity-20 grayscale">
                  <Shield size={40} />
                  <div className="h-10 w-[1px] bg-gray-300" />
                  <div className="font-display italic text-xl leading-tight">
                    Government <br /> of Karnataka
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="space-y-6"
              variants={stagger}
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
            >
              <h3 className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-300 px-6">
                {lang === 'kn' ? 'ಸಾಮರ್ಥ್ಯಗಳು' : 'Expertise'}
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { en: "Crisis Management", kn: "ಬಿಕ್ಕಟ್ಟು ನಿರ್ವಹಣೆ" },
                  { en: "Disaster Mitigation", kn: "ವಿಪತ್ತು ತಗ್ಗಿಸುವಿಕೆ" },
                  { en: "Policy Implementation", kn: "ನೀತಿ ಅನುಷ್ಠಾನ" },
                  { en: "Public Administration", kn: "ಸಾರ್ವಜನಿಕ ಆಡಳಿತ" }
                ].map((skill, i) => (
                  <motion.div 
                    key={i}
                    variants={fadeIn}
                    className="flex items-center justify-between p-7 glass rounded-[2rem] group hover:bg-[#151619] hover:text-white transition-all duration-700 cursor-default"
                  >
                    <span className="text-sm font-bold tracking-widest uppercase opacity-70 group-hover:opacity-100">
                      {lang === 'en' ? skill.en : skill.kn}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center group-hover:bg-blue-500 transition-all">
                      <Sparkles size={14} className="text-blue-500 group-hover:text-white" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </aside>

        {/* Content */}
        <div className="lg:col-span-8 space-y-40">
          {/* Overview */}
          <motion.section 
            className="relative"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1 }}
          >
            <div className="absolute -left-16 top-0 w-[1px] h-full bg-gradient-to-b from-blue-600 via-gray-200 to-transparent hidden lg:block" />
            
            <div className="space-y-12">
              <div className="flex items-center gap-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-500">01</span>
                <h2 className="text-5xl font-display italic tracking-tight">
                  {lang === 'kn' ? 'ಜೀವನ ಚಿತ್ರಣ' : 'The Journey'}
                </h2>
              </div>
              
              <div className="space-y-10">
                {lang === 'kn' ? (
                  <p className="text-4xl leading-[1.3] text-gray-800 font-serif italic">
                    ಎಂ.ಎಸ್. ದಿವಾಕರ್ ಅವರು ಕರ್ನಾಟಕ ಕೆಡರ್‌ನ 2013 ರ ಬ್ಯಾಚ್‌ನ ಪ್ರತಿಷ್ಠಿತ ಭಾರತೀಯ ಆಡಳಿತ ಸೇವೆ (IAS) ಅಧಿಕಾರಿಯಾಗಿದ್ದಾರೆ. ಅವರ ಪ್ರಾಮಾಣಿಕತೆ, ದಕ್ಷತೆ ಮತ್ತು ಜನಪರ ಧೋರಣೆಗೆ ವ್ಯಾಪಕವಾಗಿ ಗೌರವಿಸಲ್ಪಟ್ಟ ಅವರು ಪ್ರಸ್ತುತ ಕರ್ನಾಟಕ ರಾಜ್ಯ ನೈಸರ್ಗಿಕ ವಿಕೋಪ ಉಸ್ತುವಾರಿ ಕೇಂದ್ರದ (KSNDMC) ನಿರ್ದೇಶಕರಾಗಿ ಸೇವೆ ಸಲ್ಲಿಸುತ್ತಿದ್ದಾರೆ.
                  </p>
                ) : (
                  <p className="text-3xl leading-[1.4] text-gray-500 font-light tracking-tight">
                    M.S. Divakara is a distinguished Indian Administrative Service (IAS) officer of the 2013 batch from the Karnataka cadre. Widely respected for his integrity, efficiency, and people-centric approach, he currently serves as the Director of the Karnataka State Natural Disaster Monitoring Centre (KSNDMC).
                  </p>
                )}
              </div>
            </div>
          </motion.section>

          {/* Quote Section */}
          <motion.section 
            className="relative py-32"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <div className="absolute inset-0 bg-blue-500/5 rounded-[4rem] -rotate-1" />
            <div className="relative max-w-3xl mx-auto text-center space-y-12 px-10">
              <div className="text-7xl font-display text-blue-600/20 leading-none">"</div>
              <div className="space-y-8">
                {lang === 'kn' ? (
                  <p className="text-5xl md:text-6xl font-display italic text-gray-900 leading-[1.1] tracking-tighter">
                    ಸಾರ್ವಜನಿಕ ಸೇವೆಯು ಕೇವಲ ಒಂದು ವೃತ್ತಿಯಲ್ಲ, ಅದು ಸಮಾಜದ ಸಕಾರಾತ್ಮಕ ಬದಲಾವಣೆಗೆ ಒಂದು ಅವಕಾಶ.
                  </p>
                ) : (
                  <p className="text-3xl md:text-4xl font-display italic text-gray-600 leading-[1.2] tracking-tight">
                    Public service is not just a profession, it is an opportunity for positive change in society.
                  </p>
                )}
              </div>
              <div className="flex items-center justify-center gap-6">
                <div className="h-[1px] w-16 bg-blue-500/30"></div>
                <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-blue-500">M.S. Divakara</span>
                <div className="h-[1px] w-16 bg-blue-500/30"></div>
              </div>
            </div>
          </motion.section>

          {/* Bento Grid Achievements */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-500">02</span>
              <h2 className="text-5xl font-display italic tracking-tight">
                {lang === 'kn' ? 'ಪ್ರಮುಖ ಮೈಲಿಗಲ್ಲುಗಳು' : 'Milestones'}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <motion.div 
                whileHover={{ y: -10 }}
                className="md:col-span-8 prestige-card bg-[#151619] text-white flex flex-col justify-between group overflow-hidden relative"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] translate-x-1/2 -translate-y-1/2" />
                <div className="space-y-6 relative z-10">
                  <div className="w-16 h-16 rounded-3xl bg-blue-600 flex items-center justify-center text-white shadow-2xl">
                    <Activity size={32} />
                  </div>
                  <h3 className="text-4xl font-display italic leading-tight">
                    {lang === 'kn' ? 'ವಿಪತ್ತು ನಿರ್ವಹಣೆ ನಾವೀನ್ಯತೆ' : 'Disaster Management'}
                  </h3>
                  <p className="text-white/50 font-light text-xl leading-relaxed max-w-xl">
                    {lang === 'kn' ? 'KSNDMC ಯಲ್ಲಿ ಸುಧಾರಿತ ಮುನ್ನೆಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆಗಳ ಅನುಷ್ಠಾನ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ ಆಧಾರಿತ ಉಸ್ತುವಾರಿ.' : 'Implementation of advanced early warning systems and technology-driven monitoring at KSNDMC.'}
                  </p>
                </div>
                <div className="mt-16 flex items-center justify-between relative z-10">
                  <span className="text-7xl font-display italic text-white/5">01</span>
                  <div className="flex gap-2">
                    {[1, 2, 3].map(i => <div key={i} className="w-2 h-2 rounded-full bg-blue-500/30" />)}
                  </div>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ y: -10 }}
                className="md:col-span-4 prestige-card flex flex-col justify-between group border-blue-500/10"
              >
                <div className="space-y-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <Shield size={28} />
                  </div>
                  <h3 className="text-2xl font-display italic">
                    {lang === 'kn' ? 'ಜಿಲ್ಲಾ ಆಡಳಿತ' : 'Governance'}
                  </h3>
                  <p className="text-gray-500 font-light leading-relaxed">
                    {lang === 'kn' ? 'ವಿಜಯನಗರ ಜಿಲ್ಲೆಯಲ್ಲಿ ಪಾರದರ್ಶಕ ಆಡಳಿತ.' : 'Transparent administration in Vijayanagara.'}
                  </p>
                </div>
                <span className="text-6xl font-display italic text-gray-100">02</span>
              </motion.div>

              <motion.div 
                whileHover={{ y: -10 }}
                className="md:col-span-4 prestige-card flex flex-col justify-between group"
              >
                <div className="space-y-6">
                  <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400">
                    <GraduationCap size={28} />
                  </div>
                  <h3 className="text-2xl font-display italic">
                    {lang === 'kn' ? 'ಶೈಕ್ಷಣಿಕ ಶ್ರೇಷ್ಠತೆ' : 'Excellence'}
                  </h3>
                  <p className="text-gray-500 font-light leading-relaxed">
                    {lang === 'kn' ? 'IAS ಪರೀಕ್ಷೆಯಲ್ಲಿ ಅತ್ಯುತ್ತಮ ಸಾಧನೆ.' : 'Outstanding achievement in IAS examination.'}
                  </p>
                </div>
                <span className="text-6xl font-display italic text-gray-100">03</span>
              </motion.div>

              <motion.div 
                whileHover={{ y: -10 }}
                className="md:col-span-8 prestige-card bg-blue-600 text-white flex flex-col justify-between group"
              >
                <div className="space-y-6">
                  <div className="w-16 h-16 rounded-3xl bg-white/20 flex items-center justify-center text-white">
                    <MapPin size={32} />
                  </div>
                  <h3 className="text-4xl font-display italic leading-tight">
                    {lang === 'kn' ? 'ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ' : 'Rural Empowerment'}
                  </h3>
                  <p className="text-white/80 font-light text-xl leading-relaxed">
                    {lang === 'kn' ? 'ತಳಮಟ್ಟದ ಮೂಲಸೌಕರ್ಯ ಸುಧಾರಣೆ ಮತ್ತು ಜನಸಂಪರ್ಕ.' : 'Grassroots infrastructure improvement and public outreach.'}
                  </p>
                </div>
                <div className="mt-16 flex items-center justify-between">
                  <span className="text-7xl font-display italic text-white/10">04</span>
                  <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center">
                    <ChevronRight size={20} />
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
          {/* Featured News */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-500">03</span>
              <h2 className="text-5xl font-display italic tracking-tight">
                {lang === 'kn' ? 'ಸುದ್ದಿ ಮತ್ತು ವರದಿಗಳು' : 'In the Press'}
              </h2>
            </div>
            
            <motion.div 
              whileHover={{ scale: 1.01 }}
              className="group relative overflow-hidden rounded-[4rem] bg-gray-900 text-white aspect-[16/9] flex items-end p-16"
            >
              <img 
                src="https://vijayasakshi.com/wp-content/uploads/2023/06/MS-Diwakar-IAS.jpg" 
                alt="News" 
                className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-110 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              
              <div className="relative z-10 space-y-8 max-w-2xl">
                <div className="flex items-center gap-4">
                  <span className="px-4 py-1 rounded-full bg-blue-600 text-[10px] font-bold uppercase tracking-widest">Featured</span>
                  <span className="text-white/40 text-xs font-mono">VIJAYA SAKSHI</span>
                </div>
                <h3 className="text-5xl font-display italic leading-tight">
                  {lang === 'kn' ? 'ಹೊಸಪೇಟೆ ತಾಲೂಕು ಕಚೇರಿಗೆ ಡಿಸಿ ಭೇಟಿ: ಅಧಿಕಾರಿಗಳಿಗೆ ಚಳಿ ಬಿಡಿಸಿದ ಎಂ.ಎಸ್. ದಿವಾಕರ್' : 'DC visit to Hospet Taluk Office: M.S. Divakara gave cold to the officials'}
                </h3>
                <a 
                  href="https://vijayasakshi.com/dc-visit-to-hospet-taluk-office-ms-diwakar-gave-cold-to-the-officials/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 text-blue-400 font-bold uppercase tracking-widest text-[10px] group-hover:gap-6 transition-all"
                >
                  {lang === 'kn' ? 'ಪೂರ್ಣ ವರದಿ ಓದಿ' : 'Read Full Article'}
                  <ArrowRight size={16} />
                </a>
              </div>
            </motion.div>
          </section>

          {/* Stats Section */}
          <motion.section 
            className="grid grid-cols-2 md:grid-cols-4 gap-12 py-20 border-y border-gray-100"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {[
              { labelEn: "Years of Service", labelKn: "ಸೇವೆಯ ವರ್ಷಗಳು", value: "12+", icon: Calendar },
              { labelEn: "Districts Served", labelKn: "ಸೇವೆ ಸಲ್ಲಿಸಿದ ಜಿಲ್ಲೆಗಳು", value: "05+", icon: MapPin },
              { labelEn: "Major Projects", labelKn: "ಪ್ರಮುಖ ಯೋಜನೆಗಳು", value: "20+", icon: Activity },
              { labelEn: "Awards", labelKn: "ಪ್ರಶಸ್ತಿಗಳು", value: "08+", icon: Award }
            ].map((stat, i) => (
              <div key={i} className="text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 mx-auto flex items-center justify-center text-blue-600 mb-2">
                  <stat.icon size={24} />
                </div>
                <div className="text-5xl font-display italic text-gray-900">{stat.value}</div>
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 leading-relaxed">
                  {lang === 'kn' ? stat.labelKn : stat.labelEn}
                </div>
              </div>
            ))}
          </motion.section>

          {/* Career Journey */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-500">04</span>
              <h2 className="text-5xl font-display italic tracking-tight">
                {lang === 'kn' ? 'ವೃತ್ತಿಜೀವನದ ಹಾದಿ' : 'Career Journey'}
              </h2>
            </div>
            
            <div className="space-y-8">
              {[
                {
                  yearEn: "2024 - Present",
                  yearKn: "2024 - ಪ್ರಸ್ತುತ",
                  roleEn: "Director, KSNDMC",
                  roleKn: "ನಿರ್ದೇಶಕರು, KSNDMC",
                  descEn: "Leading Karnataka's disaster monitoring and early warning systems.",
                  descKn: "ಕರ್ನಾಟಕದ ವಿಪತ್ತು ಉಸ್ತುವಾರಿ ಮತ್ತು ಮುನ್ನೆಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆಗಳ ನೇತೃತ್ವ."
                },
                {
                  yearEn: "2023 - 2024",
                  yearKn: "2023 - 2024",
                  roleEn: "Deputy Commissioner, Vijayanagara",
                  roleKn: "ಜಿಲ್ಲಾಧಿಕಾರಿಗಳು, ವಿಜಯನಗರ",
                  descEn: "Spearheaded district administration and developmental projects in the newly formed district.",
                  descKn: "ಹೊಸದಾಗಿ ರೂಪುಗೊಂಡ ಜಿಲ್ಲೆಯಲ್ಲಿ ಜಿಲ್ಲಾ ಆಡಳಿತ ಮತ್ತು ಅಭಿವೃದ್ಧಿ ಯೋಜನೆಗಳ ನೇತೃತ್ವ."
                }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ x: 10 }}
                  className="prestige-card p-12 flex flex-col md:flex-row gap-12 items-start group"
                >
                  <div className="text-[10px] font-bold uppercase tracking-[0.5em] text-blue-600 pt-2 shrink-0 w-40">
                    {lang === 'kn' ? item.yearKn : item.yearEn}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-3xl font-display italic">
                      {lang === 'kn' ? item.roleKn : item.roleEn}
                    </h3>
                    <p className="text-gray-500 font-light text-xl leading-relaxed max-w-2xl">
                      {lang === 'kn' ? item.descKn : item.descEn}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Awards & Recognitions */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-500">05</span>
              <h2 className="text-5xl font-display italic tracking-tight">
                {lang === 'kn' ? 'ಪ್ರಶಸ್ತಿ ಮತ್ತು ಗೌರವಗಳು' : 'Honors'}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 gap-8">
              {[
                {
                  titleEn: "Excellence in Public Administration",
                  titleKn: "ಸಾರ್ವಜನಿಕ ಆಡಳಿತದಲ್ಲಿ ಶ್ರೇಷ್ಠತೆ",
                  dateEn: "2024",
                  dateKn: "೨೦೨೪",
                  descEn: "Recognized for outstanding leadership in district governance and public service delivery.",
                  descKn: "ಜಿಲ್ಲಾ ಆಡಳಿತ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸೇವೆ ಒದಗಿಸುವಲ್ಲಿ ಅತ್ಯುತ್ತಮ ನಾಯಕತ್ವಕ್ಕಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ."
                },
                {
                  titleEn: "Disaster Management Leadership Award",
                  titleKn: "ವಿಪತ್ತು ನಿರ್ವಹಣೆ ನಾಯಕತ್ವ ಪ್ರಶಸ್ತಿ",
                  dateEn: "2024",
                  dateKn: "೨೦೨೪",
                  descEn: "Honored for proactive measures and innovative systems implemented at KSNDMC.",
                  descKn: "KSNDMC ಯಲ್ಲಿ ಜಾರಿಗೆ ತಂದ ಪೂರ್ವಭಾವಿ ಕ್ರಮಗಳು ಮತ್ತು ನವೀನ ವ್ಯವಸ್ಥೆಗಳಿಗಾಗಿ ಗೌರವಿಸಲಾಗಿದೆ."
                }
              ].map((award, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -10 }}
                  className="prestige-card p-12 flex items-start gap-12 group"
                >
                  <div className="w-20 h-20 rounded-3xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                    <Award size={40} />
                  </div>
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <h3 className="text-3xl font-display italic">
                        {lang === 'kn' ? award.titleKn : award.titleEn}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-blue-500">
                        {lang === 'kn' ? award.dateKn : award.dateEn}
                      </span>
                    </div>
                    <p className="text-gray-500 font-light text-xl leading-relaxed max-w-3xl">
                      {lang === 'kn' ? award.descKn : award.descEn}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Photo Gallery */}
          <section className="space-y-16">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-500">06</span>
                <h2 className="text-5xl font-display italic tracking-tight">
                  {lang === 'kn' ? 'ಚಿತ್ರ ಸಂಪುಟ' : 'Visual Archive'}
                </h2>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={prevImage}
                  className="w-14 h-14 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                  <ChevronLeft size={24} />
                </button>
                <button 
                  onClick={nextImage}
                  className="w-14 h-14 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                >
                  <ChevronRight size={24} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {galleryItems.slice(0, 3).map((item, index) => (
                <motion.div 
                  key={index}
                  whileHover={{ y: -10 }}
                  className={`relative rounded-[4rem] overflow-hidden group cursor-pointer ${
                    index === 0 ? 'md:col-span-8 aspect-video' : 'md:col-span-4 aspect-[4/5]'
                  }`}
                  onClick={() => setSelectedImageIndex(index)}
                >
                  <img 
                    src={item.url} 
                    alt={item.en} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-12">
                    <div className="text-white space-y-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Official Record</p>
                      <p className="text-2xl font-display italic">
                        {lang === 'kn' ? item.kn : item.en}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex justify-center">
              <motion.a 
                href="https://www.google.com/search?q=M.S.+Divakara+IAS+images&tbm=isch"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-6 px-10 py-5 rounded-full border border-gray-200 hover:bg-gray-50 transition-all duration-500"
                whileHover={{ scale: 1.02 }}
              >
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white">
                  <ExternalLink size={16} />
                </div>
                <span className="text-sm font-bold uppercase tracking-[0.3em] text-gray-500">
                  {lang === 'kn' ? 'ಹೆಚ್ಚಿನ ಚಿತ್ರಗಳಿಗಾಗಿ ಗೂಗಲ್ ಸರ್ಚ್' : 'Explore Full Archive on Google'}
                </span>
              </motion.a>
            </div>
          </section>

          {/* Image Modal / Carousel */}
          <AnimatePresence>
            {selectedImageIndex !== null && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050505]/95 backdrop-blur-2xl p-4 md:p-12"
                onClick={() => setSelectedImageIndex(null)}
              >
                <button 
                  onClick={() => setSelectedImageIndex(null)}
                  className="absolute top-8 right-8 p-4 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all z-[110]"
                >
                  <X size={32} />
                </button>

                <button 
                  onClick={(e) => { e.stopPropagation(); prevImage(); }}
                  className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-6 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all z-[110] group"
                >
                  <ChevronLeft size={40} className="group-hover:-translate-x-1 transition-transform" />
                </button>

                <button 
                  onClick={(e) => { e.stopPropagation(); nextImage(); }}
                  className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-6 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all z-[110] group"
                >
                  <ChevronRight size={40} className="group-hover:translate-x-1 transition-transform" />
                </button>

                <motion.div 
                  key={selectedImageIndex}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ type: "spring", damping: 30, stiffness: 200 }}
                  className="relative max-w-6xl w-full flex flex-col items-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative w-full aspect-[4/3] md:aspect-video rounded-[3rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10">
                    <img 
                      src={galleryItems[selectedImageIndex].url} 
                      alt={galleryItems[selectedImageIndex].en}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  
                  <div className="mt-12 text-center max-w-3xl px-6">
                    <div className="flex items-center justify-center gap-4 text-blue-400 mb-6">
                      <div className="h-[1px] w-12 bg-blue-400/30"></div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.4em]">
                        {selectedImageIndex + 1} / {galleryItems.length}
                      </span>
                      <div className="h-[1px] w-12 bg-blue-400/30"></div>
                    </div>
                    <div className="space-y-4 text-white">
                      {lang === 'kn' ? (
                        <p className="text-3xl md:text-4xl font-display italic leading-tight">{galleryItems[selectedImageIndex].kn}</p>
                      ) : (
                        <p className="text-xl md:text-2xl font-display italic text-white/60 leading-relaxed">
                          {galleryItems[selectedImageIndex].en}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Leadership & Vision */}
          <motion.section 
            className="relative py-32 overflow-hidden rounded-[5rem] bg-[#151619] text-white"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[150px] translate-x-1/2 -translate-y-1/2" />
            
            <div className="relative z-10 px-20 space-y-20">
              <div className="flex items-center gap-8">
                <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-400">07</span>
                <h2 className="text-5xl font-display italic tracking-tight">
                  {lang === 'kn' ? 'ನಾಯಕತ್ವ ಮತ್ತು ದೃಷ್ಟಿಕೋನ' : 'Vision & Legacy'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-24">
                <div className="space-y-8">
                  <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center text-blue-400">
                    <Shield size={32} />
                  </div>
                  <h3 className="text-3xl font-display italic">
                    {lang === 'kn' ? 'ನಾಗರಿಕ ಕೇಂದ್ರಿತ ಆಡಳಿತ' : 'Citizen-Centric Governance'}
                  </h3>
                  <p className="text-white/50 font-light text-xl leading-relaxed">
                    {lang === 'kn' ? 'ನಾಗರಿಕ ಕೇಂದ್ರಿತ ಆಡಳಿತ ಮತ್ತು ಬಲವಾದ ಸಾಂಸ್ಥಿಕ ಕೌಶಲ್ಯಗಳಿಗೆ ಹೆಸರುವಾಸಿಯಾಗಿದ್ದಾರೆ.' : 'Known for a citizen-centric governance approach and strong administrative skills.'}
                  </p>
                </div>

                <div className="space-y-8">
                  <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center text-blue-400">
                    <Activity size={32} />
                  </div>
                  <h3 className="text-3xl font-display italic">
                    {lang === 'kn' ? 'ಮೂಲಸೌಕರ್ಯ ಮತ್ತು ಸಬಲೀಕರಣ' : 'Infrastructure & Empowerment'}
                  </h3>
                  <p className="text-white/50 font-light text-xl leading-relaxed">
                    {lang === 'kn' ? 'ಮೂಲಸೌಕರ್ಯ ಸುಧಾರಣೆ ಮತ್ತು ತಳಮಟ್ಟದ ಆಡಳಿತವನ್ನು ಸಬಲೀಕರಣಗೊಳಿಸಲು ಬದ್ಧರಾಗಿದ್ದಾರೆ.' : 'Committed to improving infrastructure and empowering grassroots governance.'}
                  </p>
                </div>
              </div>

              <div className="pt-20 border-t border-white/5">
                <div className="max-w-3xl">
                  <p className="text-4xl font-display italic text-white/80 leading-tight">
                    {lang === 'kn' ? (
                      '"ಭಾರತೀಯ ಆಡಳಿತ ಚೌಕಟ್ಟಿನೊಳಗೆ ಸಮರ್ಪಿತ ಸಾರ್ವಜನಿಕ ಸೇವೆ ಮತ್ತು ಪರಿಣಾಮಕಾರಿ ನಾಯಕತ್ವಕ್ಕೆ ಉದಾಹರಣೆಯಾಗಿದ್ದಾರೆ."'
                    ) : (
                      '"Exemplifying dedicated public service and effective leadership within the Indian administrative framework."'
                    )}
                  </p>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Conclusion */}
          <motion.section 
            className="text-center py-40 space-y-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center gap-6">
              <div className="h-[1px] w-20 bg-blue-600/20"></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-blue-500">Final Word</span>
              <div className="h-[1px] w-20 bg-blue-600/20"></div>
            </div>
            
            <div className="max-w-4xl mx-auto">
              {lang === 'kn' ? (
                <p className="text-5xl md:text-6xl font-display italic text-gray-900 leading-[1.1] tracking-tighter">
                  ಅವರ ಕೊಡುಗೆಗಳು ಕರ್ನಾಟಕದಲ್ಲಿ ಆಡಳಿತ ಮತ್ತು ವಿಪತ್ತು ನಿರ್ವಹಣೆಯ ಮೇಲೆ ಪ್ರಭಾವ ಬೀರುತ್ತಲೇ ಇವೆ.
                </p>
              ) : (
                <p className="text-3xl md:text-4xl font-display italic text-gray-500 leading-tight tracking-tight">
                  His contributions continue to impact governance and disaster management in Karnataka, reinforcing his reputation as a forward-thinking leader.
                </p>
              )}
            </div>
          </motion.section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-40 bg-[#fafafa]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-24">
            <div className="md:col-span-6 space-y-12">
              <div className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-[#151619] rounded-[2rem] flex items-center justify-center text-white font-display italic text-4xl shadow-2xl">
                    D
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-3xl font-display italic tracking-tight">M.S. Divakara, IAS</h2>
                    <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-400">Director, KSNDMC</p>
                  </div>
                </div>
                <p className="text-gray-500 font-light text-xl leading-relaxed max-w-md">
                  Dedicated to public service, administrative excellence, and the sustainable development of Karnataka.
                </p>
              </div>
            </div>
            
            <div className="md:col-span-3 space-y-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-400">Navigation</p>
              <ul className="space-y-4 text-xl font-light">
                <li><a href="#" className="hover:text-blue-600 transition-colors">Biography</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Achievements</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">News Archive</a></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-400">Connect</p>
              <ul className="space-y-4 text-xl font-light">
                <li><a href="#" className="hover:text-blue-600 transition-colors">Twitter / X</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">LinkedIn</a></li>
                <li><a href="#" className="hover:text-blue-600 transition-colors">Official Portal</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-40 pt-16 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-10">
            <p className="text-[10px] font-mono text-gray-300 uppercase tracking-[0.4em]">© 2026 Official Digital Biography • All Rights Reserved</p>
            <div className="flex items-center gap-6">
              <div className="flex gap-2">
                {[1, 2, 3].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-blue-500/20" />)}
              </div>
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-[0.4em]">System Operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
