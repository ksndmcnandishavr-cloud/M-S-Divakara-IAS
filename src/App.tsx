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

type Language = 'en' | 'kn' | 'both';

const HeroBackground = ({ onGenerated, lang }: { onGenerated?: (url: string) => void, lang: 'en' | 'kn' | 'both' }) => {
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
                {lang === 'kn' ? 'ಪ್ರತಿಷ್ಠಿತ ದೃಶ್ಯಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...' : lang === 'en' ? 'Generating Prestige Visuals...' : 'Generating Prestige Visuals / ಪ್ರತಿಷ್ಠಿತ ದೃಶ್ಯಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ...'}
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

export default function App() {
  const [lang, setLang] = useState<Language>('both');
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 200]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 500], [1, 1.1]);

  const galleryItems = [
    {
      url: "https://vijayasakshi.com/wp-content/uploads/2023/06/DC-Hospet-Visit.jpg",
      en: "M.S. Divakara, IAS, during an official inspection at Hospet Taluk Office.",
      kn: "ಹೊಸಪೇಟೆ ತಾಲೂಕು ಕಚೇರಿಯಲ್ಲಿ ಅಧಿಕೃತ ಪರಿಶೀಲನೆಯ ಸಂದರ್ಭದಲ್ಲಿ ಎಂ.ಎಸ್. ದಿವಾಕರ್, ಐಎಎಸ್."
    },
    {
      url: "https://karnatakastate.com/wp-content/uploads/2023/02/MS-Divakara-IAS.jpg",
      en: "Official portrait of M.S. Divakara, IAS, Director of KSNDMC.",
      kn: "KSNDMC ನಿರ್ದೇಶಕರಾದ ಎಂ.ಎಸ್. ದಿವಾಕರ್, ಐಎಎಸ್ ಅವರ ಅಧಿಕೃತ ಭಾವಚಿತ್ರ."
    },
    {
      url: "https://www.ksndmc.org/img/Director.jpg",
      en: "Directing operations at the Karnataka State Natural Disaster Monitoring Centre.",
      kn: "ಕರ್ನಾಟಕ ರಾಜ್ಯ ನೈಸರ್ಗಿಕ ವಿಕೋಪ ಉಸ್ತುವಾರಿ ಕೇಂದ್ರದಲ್ಲಿ ಕಾರ್ಯಾಚರಣೆಗಳ ನಿರ್ದೇಶನ."
    },
    {
      url: "https://picsum.photos/seed/ias-conference-2024/800/600",
      en: "Addressing a state-level seminar on climate resilience and disaster preparedness.",
      kn: "ಹವಾಮಾನ ಸ್ಥಿತಿಸ್ಥಾಪಕತ್ವ ಮತ್ತು ವಿಪತ್ತು ಸಿದ್ಧತೆ ಕುರಿತ ರಾಜ್ಯ ಮಟ್ಟದ ವಿಚಾರಗೋಷ್ಠಿಯನ್ನುದ್ದೇಶಿಸಿ ಭಾಷಣ."
    },
    {
      url: "https://picsum.photos/seed/ias-field-visit/800/600",
      en: "Engaging with local communities during a rural development field visit.",
      kn: "ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ ಕ್ಷೇತ್ರ ಭೇಟಿಯ ಸಂದರ್ಭದಲ್ಲಿ ಸ್ಥಳೀಯ ಸಮುದಾಯಗಳೊಂದಿಗೆ ಸಂವಾದ."
    },
    {
      url: "https://picsum.photos/seed/ias-award-ceremony/800/600",
      en: "Receiving recognition for excellence in public administration and district development.",
      kn: "ಸಾರ್ವಜನಿಕ ಆಡಳಿತ ಮತ್ತು ಜಿಲ್ಲಾ ಅಭಿವೃದ್ಧಿಯಲ್ಲಿನ ಶ್ರೇಷ್ಠತೆಗಾಗಿ ಗೌರವ ಸ್ವೀಕಾರ."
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
          { id: 'kn', label: 'ಕನ್ನಡ' },
          { id: 'both', label: 'Both' }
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
      <header className="relative h-[90vh] min-h-[700px] overflow-hidden flex items-center justify-center text-white">
        <motion.div style={{ y: heroY, scale: heroScale }} className="absolute inset-0">
          <HeroBackground lang={lang} />
        </motion.div>
        <div className="absolute inset-0 bg-black/30 z-[5]" />
        
        <motion.div 
          style={{ opacity: heroOpacity }}
          className="relative z-10 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="text-left">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 text-[10px] font-bold tracking-[0.3em] uppercase border border-white/20 rounded-full bg-white/5 backdrop-blur-md"
          >
            <Shield size={12} className="text-blue-400" />
            {lang === 'kn' ? 'ಭಾರತೀಯ ಆಡಳಿತ ಸೇವೆ' : lang === 'en' ? 'Indian Administrative Service' : 'Indian Administrative Service / ಭಾರತೀಯ ಆಡಳಿತ ಸೇವೆ'}
          </motion.div>
          
          <AnimatePresence mode="wait">
            {(lang === 'kn' || lang === 'both') && (
              <motion.h1 
                key="kn-title"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-6xl md:text-8xl font-serif italic mb-4 tracking-tighter leading-tight"
              >
                ಎಂ.ಎಸ್. ದಿವಾಕರ್, <span className="not-italic font-sans font-light text-4xl md:text-6xl opacity-60">IAS</span>
              </motion.h1>
            )}
            {(lang === 'en' || lang === 'both') && (
              <motion.h2 
                key="en-title"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-3xl md:text-4xl font-sans font-light mb-8 tracking-[0.1em] opacity-80"
              >
                M.S. DIVAKARA, <span className="italic font-serif">IAS</span>
              </motion.h2>
            )}
          </AnimatePresence>

          <div className="text-lg md:text-2xl text-white/70 font-light max-w-3xl mx-auto leading-relaxed">
            {lang === 'kn' || lang === 'both' ? (
              <p className="font-serif italic">ನಿರ್ದೇಶಕರು, KSNDMC | ಮಾಜಿ ಜಿಲ್ಲಾಧಿಕಾರಿಗಳು, ವಿಜಯನಗರ ಜಿಲ್ಲೆ</p>
            ) : null}
            {lang === 'en' || lang === 'both' ? (
              <p className={`text-sm md:text-lg tracking-wide ${lang === 'both' ? 'opacity-50 mt-4' : 'opacity-80'}`}>
                Director, KSNDMC | Former Deputy Commissioner, Vijayanagara District
              </p>
            ) : null}
          </div>
        </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative hidden lg:block"
          >
            <div className="relative aspect-[4/5] w-full max-w-md mx-auto overflow-hidden rounded-[3rem] shadow-2xl border border-white/10 group">
              <img 
                src="https://pbs.twimg.com/profile_images/1672152345564884992/p_p_p_p_400x400.jpg" 
                alt="M.S. Divakara" 
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-8 left-8 right-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-[1px] bg-blue-400" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/80">Official Portrait</span>
                </div>
              </div>
            </div>
            
            {/* Decorative elements */}
            <div className="absolute -top-6 -right-6 w-32 h-32 border-t-2 border-r-2 border-blue-500/30 rounded-tr-[3rem]" />
            <div className="absolute -bottom-6 -left-6 w-32 h-32 border-b-2 border-l-2 border-blue-500/30 rounded-bl-[3rem]" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-[-10vh] left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          >
            <span className="text-[10px] uppercase tracking-[0.5em] text-white/30">
              {lang === 'kn' ? 'ಸ್ಕ್ರಾಲ್ ಮಾಡಿ' : lang === 'en' ? 'Scroll' : 'Scroll / ಸ್ಕ್ರಾಲ್'}
            </span>
            <div className="w-[1px] h-12 bg-gradient-to-b from-white/40 to-transparent" />
          </motion.div>
        </motion.div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-32 grid grid-cols-1 lg:grid-cols-12 gap-24">
        {/* Sidebar */}
        <aside className="lg:col-span-4">
          <div className="sticky top-32 space-y-16">
            <motion.div 
              className="glass p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              
              <div className="flex items-center gap-5 mb-10">
                <div className="w-14 h-14 rounded-2xl bg-[#151619] flex items-center justify-center text-white shadow-xl">
                  <User size={28} />
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 mb-1">
                    {lang === 'kn' ? 'ಪ್ರೊಫೈಲ್' : lang === 'en' ? 'Profile' : 'Profile / ಪ್ರೊಫೈಲ್'}
                  </h3>
                  <p className="font-serif italic text-xl">
                    {lang === 'kn' || lang === 'both' ? 'ವೈಯಕ್ತಿಕ ವಿವರಗಳು' : 'Personal Details'}
                  </p>
                </div>
              </div>
              
              <ul className="space-y-8">
                {[
                  { icon: Calendar, labelEn: "Born", labelKn: "ಜನನ", valueEn: "30 April 1978", valueKn: "30 ಏಪ್ರಿಲ್ 1978" },
                  { icon: Award, labelEn: "IAS Batch", labelKn: "ಬ್ಯಾಚ್", valueEn: "2013 (Karnataka Cadre)", valueKn: "2013 (ಕರ್ನಾಟಕ ಕೆಡರ್)" },
                  { icon: MapPin, labelEn: "Current Posting", labelKn: "ಪ್ರಸ್ತುತ ಹುದ್ದೆ", valueEn: "Bengaluru, Karnataka", valueKn: "ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ" }
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-5 group">
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                      <item.icon size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-gray-300 mb-1">
                        {lang === 'kn' ? item.labelKn : lang === 'en' ? item.labelEn : `${item.labelEn} / ${item.labelKn}`}
                      </p>
                      <p className="text-gray-700 font-medium">
                        {lang === 'kn' || lang === 'both' ? item.valueKn : ''}
                        {lang === 'both' && <span className="block text-sm opacity-50 mt-1">{item.valueEn}</span>}
                        {lang === 'en' && item.valueEn}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-16 pt-10 border-t border-gray-100/50">
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-300 mb-6">
                  {lang === 'kn' ? 'ಸಹಿ' : lang === 'en' ? 'Signature' : 'Signature / ಸಹಿ'}
                </p>
                <div className="font-serif italic text-3xl text-gray-400 opacity-40 select-none">
                  M.S. Divakara
                </div>
              </div>
            </motion.div>

          <motion.div 
            className="space-y-8"
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            <h3 className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-300 px-4">
              {lang === 'kn' ? 'ಸಾಮರ್ಥ್ಯಗಳು' : lang === 'en' ? 'Core Competencies' : 'Core Competencies / ಸಾಮರ್ಥ್ಯಗಳು'}
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {[
                { en: "Crisis Management", kn: "ಬಿಕ್ಕಟ್ಟು ನಿರ್ವಹಣೆ" },
                { en: "Disaster Mitigation", kn: "ವಿಪತ್ತು ತಗ್ಗಿಸುವಿಕೆ" },
                { en: "Policy Implementation", kn: "ನೀತಿ ಅನುಷ್ಠಾನ" },
                { en: "Rural Development", kn: "ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ" },
                { en: "Public Administration", kn: "ಸಾರ್ವಜನಿಕ ಆಡಳಿತ" }
              ].map((skill, i) => (
                <motion.div 
                  key={i}
                  variants={fadeIn}
                  className="flex items-center justify-between p-6 glass rounded-[1.5rem] group hover:bg-[#151619] hover:text-white transition-all duration-500 cursor-default"
                >
                  <div className="flex flex-col gap-1">
                    {lang === 'en' || lang === 'both' ? (
                      <span className="text-sm font-bold tracking-wide">{skill.en}</span>
                    ) : null}
                    {lang === 'kn' || lang === 'both' ? (
                      <span className={`text-xs ${lang === 'both' ? 'opacity-40 italic' : 'font-medium'}`}>{skill.kn}</span>
                    ) : null}
                  </div>
                  <Sparkles size={14} className="opacity-0 group-hover:opacity-100 text-blue-400 transition-all" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </aside>

        {/* Content */}
        <div className="lg:col-span-8 space-y-32">
          {/* Overview */}
          <motion.section 
            className="relative"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <div className="absolute -left-12 top-0 w-[2px] h-full bg-gradient-to-b from-blue-600 to-transparent opacity-20 hidden lg:block" />
            
            <h2 className="text-4xl font-serif italic mb-12 flex items-center gap-6">
              <span className="w-16 h-[1px] bg-blue-600"></span>
              {lang === 'kn' ? 'ಪ್ರೊಫೈಲ್ ಅವಲೋಕನ' : lang === 'en' ? 'Overview' : 'ಪ್ರೊಫೈಲ್ ಅವಲೋಕನ / Overview'}
            </h2>
            
            <div className="space-y-8">
              {lang === 'kn' || lang === 'both' ? (
                <p className="text-3xl leading-relaxed text-gray-800 font-serif italic">
                  ಎಂ.ಎಸ್. ದಿವಾಕರ್ ಅವರು ಕರ್ನಾಟಕ ಕೆಡರ್‌ನ 2013 ರ ಬ್ಯಾಚ್‌ನ ಪ್ರತಿಷ್ಠಿತ ಭಾರತೀಯ ಆಡಳಿತ ಸೇವೆ (IAS) ಅಧಿಕಾರಿಯಾಗಿದ್ದಾರೆ. ಅವರ ಪ್ರಾಮಾಣಿಕತೆ, ದಕ್ಷತೆ ಮತ್ತು ಜನಪರ ಧೋರಣೆಗೆ ವ್ಯಾಪಕವಾಗಿ ಗೌರವಿಸಲ್ಪಟ್ಟ ಅವರು ಪ್ರಸ್ತುತ ಕರ್ನಾಟಕ ರಾಜ್ಯ ನೈಸರ್ಗಿಕ ವಿಕೋಪ ಉಸ್ತುವಾರಿ ಕೇಂದ್ರದ (KSNDMC) ನಿರ್ದೇಶಕರಾಗಿ ಸೇವೆ ಸಲ್ಲಿಸುತ್ತಿದ್ದಾರೆ.
                </p>
              ) : null}
              {lang === 'en' || lang === 'both' ? (
                <p className={`text-2xl leading-relaxed text-gray-500 font-light ${lang === 'both' ? 'border-l-2 border-gray-100 pl-8 italic' : ''}`}>
                  M.S. Divakara is a distinguished Indian Administrative Service (IAS) officer of the 2013 batch from the Karnataka cadre. Widely respected for his integrity, efficiency, and people-centric approach, he currently serves as the Director of the Karnataka State Natural Disaster Monitoring Centre (KSNDMC).
                </p>
              ) : null}
            </div>
          </motion.section>

          {/* Quote Section */}
          <motion.section 
            className="py-24 border-y border-gray-100"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <div className="max-w-3xl mx-auto text-center space-y-8">
              <span className="text-6xl font-serif text-blue-600/20 block">"</span>
              <div className="space-y-6">
                {lang === 'kn' || lang === 'both' ? (
                  <p className="text-4xl md:text-5xl font-serif italic text-gray-900 leading-tight">
                    ಸಾರ್ವಜನಿಕ ಸೇವೆಯು ಕೇವಲ ಒಂದು ವೃತ್ತಿಯಲ್ಲ, ಅದು ಸಮಾಜದ ಸಕಾರಾತ್ಮಕ ಬದಲಾವಣೆಗೆ ಒಂದು ಅವಕಾಶ.
                  </p>
                ) : null}
                {lang === 'en' || lang === 'both' ? (
                  <p className={`text-2xl md:text-3xl font-serif italic text-gray-500 leading-tight ${lang === 'both' ? 'opacity-50' : ''}`}>
                    Public service is not just a profession, it is an opportunity for positive change in society.
                  </p>
                ) : null}
              </div>
              <div className="flex items-center justify-center gap-4">
                <div className="h-[1px] w-12 bg-gray-200"></div>
                <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-gray-400">M.S. Divakara, IAS</span>
                <div className="h-[1px] w-12 bg-gray-200"></div>
              </div>
            </div>
          </motion.section>

          {/* Bento Grid Achievements */}
          <section className="space-y-12">
            <h2 className="text-4xl font-serif italic mb-12 flex items-center gap-6">
              <span className="w-16 h-[1px] bg-blue-600"></span>
              {lang === 'kn' ? 'ಪ್ರಮುಖ ಸಾಧನೆಗಳು' : lang === 'en' ? 'Key Milestones' : 'ಪ್ರಮುಖ ಸಾಧನೆಗಳು / Key Milestones'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 glass p-10 rounded-[3rem] flex flex-col justify-between group hover:bg-[#151619] hover:text-white transition-all duration-700">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 group-hover:bg-blue-600 flex items-center justify-center text-blue-600 group-hover:text-white transition-all">
                    <Activity size={24} />
                  </div>
                  <h3 className="text-3xl font-serif italic">
                    {lang === 'kn' || lang === 'both' ? 'ವಿಪತ್ತು ನಿರ್ವಹಣೆ ನಾವೀನ್ಯತೆ' : ''}
                    {lang === 'both' && ' / '}
                    {lang === 'en' || lang === 'both' ? 'Disaster Management Innovation' : ''}
                  </h3>
                  <p className="text-gray-500 group-hover:text-white/60 font-light text-lg">
                    {lang === 'kn' || lang === 'both' ? 'KSNDMC ಯಲ್ಲಿ ಸುಧಾರಿತ ಮುನ್ನೆಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆಗಳ ಅನುಷ್ಠಾನ.' : ''}
                    {lang === 'both' && ' '}
                    {lang === 'en' || lang === 'both' ? 'Implementation of advanced early warning systems at KSNDMC.' : ''}
                  </p>
                </div>
                <div className="mt-12 flex items-center gap-4">
                  <span className="text-5xl font-serif italic text-blue-600/20 group-hover:text-blue-400/20">01</span>
                </div>
              </div>

              <div className="glass p-10 rounded-[3rem] flex flex-col justify-between group hover:bg-blue-600 hover:text-white transition-all duration-700">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gray-50 group-hover:bg-white/20 flex items-center justify-center text-gray-400 group-hover:text-white transition-all">
                    <Shield size={24} />
                  </div>
                  <h3 className="text-2xl font-serif italic">
                    {lang === 'kn' || lang === 'both' ? 'ಜಿಲ್ಲಾ ಆಡಳಿತ' : ''}
                    {lang === 'both' && ' / '}
                    {lang === 'en' || lang === 'both' ? 'District Governance' : ''}
                  </h3>
                  <p className="text-gray-500 group-hover:text-white/80 font-light">
                    {lang === 'kn' || lang === 'both' ? 'ವಿಜಯನಗರ ಜಿಲ್ಲೆಯಲ್ಲಿ ಪಾರದರ್ಶಕ ಆಡಳಿತ.' : ''}
                    {lang === 'both' && ' '}
                    {lang === 'en' || lang === 'both' ? 'Transparent administration in Vijayanagara district.' : ''}
                  </p>
                </div>
                <span className="text-5xl font-serif italic text-gray-100 group-hover:text-white/20">02</span>
              </div>

              <div className="glass p-10 rounded-[3rem] flex flex-col justify-between group hover:bg-[#151619] hover:text-white transition-all duration-700">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gray-50 group-hover:bg-white/20 flex items-center justify-center text-gray-400 group-hover:text-white transition-all">
                    <GraduationCap size={24} />
                  </div>
                  <h3 className="text-2xl font-serif italic">
                    {lang === 'kn' || lang === 'both' ? 'ಶೈಕ್ಷಣಿಕ ಶ್ರೇಷ್ಠತೆ' : ''}
                    {lang === 'both' && ' / '}
                    {lang === 'en' || lang === 'both' ? 'Academic Excellence' : ''}
                  </h3>
                  <p className="text-gray-500 group-hover:text-white/80 font-light">
                    {lang === 'kn' || lang === 'both' ? 'IAS ಪರೀಕ್ಷೆಯಲ್ಲಿ ಅತ್ಯುತ್ತಮ ಸಾಧನೆ.' : ''}
                    {lang === 'both' && ' '}
                    {lang === 'en' || lang === 'both' ? 'Outstanding achievement in IAS examination.' : ''}
                  </p>
                </div>
                <span className="text-5xl font-serif italic text-gray-100 group-hover:text-white/20">03</span>
              </div>

              <div className="md:col-span-2 glass p-10 rounded-[3rem] flex flex-col justify-between group hover:bg-blue-600 hover:text-white transition-all duration-700">
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-gray-50 group-hover:bg-white/20 flex items-center justify-center text-gray-400 group-hover:text-white transition-all">
                    <MapPin size={24} />
                  </div>
                  <h3 className="text-3xl font-serif italic">
                    {lang === 'kn' || lang === 'both' ? 'ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ' : ''}
                    {lang === 'both' && ' / '}
                    {lang === 'en' || lang === 'both' ? 'Rural Empowerment' : ''}
                  </h3>
                  <p className="text-gray-500 group-hover:text-white/80 font-light text-lg">
                    {lang === 'kn' || lang === 'both' ? 'ತಳಮಟ್ಟದ ಮೂಲಸೌಕರ್ಯ ಸುಧಾರಣೆ ಮತ್ತು ಜನಸಂಪರ್ಕ.' : ''}
                    {lang === 'both' && ' '}
                    {lang === 'en' || lang === 'both' ? 'Grassroots infrastructure improvement and public outreach.' : ''}
                  </p>
                </div>
                <span className="text-5xl font-serif italic text-gray-100 group-hover:text-white/20">04</span>
              </div>
            </div>
          </section>
          <motion.section 
            className="space-y-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-serif italic mb-12 flex items-center gap-6">
              <span className="w-16 h-[1px] bg-blue-600"></span>
              {lang === 'kn' ? 'ವೈಶಿಷ್ಟ್ಯದ ಸುದ್ದಿ' : lang === 'en' ? 'Featured News' : 'ವೈಶಿಷ್ಟ್ಯದ ಸುದ್ದಿ / Featured News'}
            </h2>
            
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-600/10 to-transparent blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="relative glass rounded-[3rem] overflow-hidden shadow-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="relative h-80 md:h-full overflow-hidden">
                    <img 
                      src="https://vijayasakshi.com/wp-content/uploads/2023/06/MS-Diwakar-IAS.jpg" 
                      alt="News" 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                  </div>
                  <div className="p-12 flex flex-col justify-center space-y-8">
                    <div className="space-y-4">
                      <span className="inline-block px-4 py-1.5 text-[10px] font-bold tracking-widest uppercase bg-blue-600 text-white rounded-full">
                        Vijaya Sakshi
                      </span>
                      <h3 className="text-3xl font-serif italic leading-tight text-gray-900">
                        {lang === 'kn' || lang === 'both' ? 'ಹೊಸಪೇಟೆ ತಾಲೂಕು ಕಚೇರಿಗೆ ಡಿಸಿ ಭೇಟಿ: ಅಧಿಕಾರಿಗಳಿಗೆ ಚಳಿ ಬಿಡಿಸಿದ ಎಂ.ಎಸ್. ದಿವಾಕರ್' : ''}
                        {lang === 'both' && <span className="block text-xl opacity-50 mt-2">DC visit to Hospet Taluk Office: M.S. Divakara gave cold to the officials</span>}
                        {lang === 'en' && 'DC visit to Hospet Taluk Office: M.S. Divakara gave cold to the officials'}
                      </h3>
                      <p className="text-gray-500 font-light leading-relaxed">
                        {lang === 'kn' || lang === 'both' ? 'ವಿಜಯನಗರ ಜಿಲ್ಲಾಧಿಕಾರಿಗಳಾಗಿ ಎಂ.ಎಸ್. ದಿವಾಕರ್ ಅವರು ತಾಲೂಕು ಕಚೇರಿಗೆ ಅನಿರೀಕ್ಷಿತ ಭೇಟಿ ನೀಡಿ ಸಾರ್ವಜನಿಕರ ಕುಂದುಕೊರತೆಗಳನ್ನು ಆಲಿಸಿದರು.' : ''}
                        {lang === 'both' && <span className="block text-sm italic opacity-60 mt-2">As the Deputy Commissioner of Vijayanagara, M.S. Divakara made a surprise visit to the Taluk office to hear public grievances.</span>}
                        {lang === 'en' && 'As the Deputy Commissioner of Vijayanagara, M.S. Divakara made a surprise visit to the Taluk office to hear public grievances.'}
                      </p>
                    </div>
                    <a 
                      href="https://vijayasakshi.com/dc-visit-to-hospet-taluk-office-ms-diwakar-gave-cold-to-the-officials/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-4 text-xs font-bold uppercase tracking-[0.3em] text-blue-600 hover:text-blue-700 transition-colors group/link"
                    >
                      {lang === 'kn' ? 'ಪೂರ್ಣ ಲೇಖನ ಓದಿ' : lang === 'en' ? 'Read Full Article' : 'Read Full Article / ಪೂರ್ಣ ಲೇಖನ ಓದಿ'}
                      <ChevronRight size={16} className="transition-transform group-hover/link:translate-x-2" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Stats Section */}
          <motion.section 
            className="grid grid-cols-2 md:grid-cols-4 gap-8 py-16"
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
              <div key={i} className="text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-blue-50 mx-auto flex items-center justify-center text-blue-600 mb-4">
                  <stat.icon size={20} />
                </div>
                <div className="text-4xl font-serif italic text-gray-900">{stat.value}</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  {lang === 'kn' ? stat.labelKn : lang === 'en' ? stat.labelEn : `${stat.labelEn} / ${stat.labelKn}`}
                </div>
              </div>
            ))}
          </motion.section>

          {/* Career Journey */}
          <motion.section 
            className="space-y-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-serif italic mb-12 flex items-center gap-6">
              <span className="w-16 h-[1px] bg-blue-600"></span>
              {lang === 'kn' ? 'ವೃತ್ತಿಜೀವನದ ಹಾದಿ' : lang === 'en' ? 'Career Journey' : 'ವೃತ್ತಿಜೀವನದ ಹಾದಿ / Career Journey'}
            </h2>
            
            <div className="space-y-6">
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
                <div key={i} className="glass p-8 rounded-[2rem] flex flex-col md:flex-row gap-8 items-start group hover:bg-[#151619] hover:text-white transition-all duration-700">
                  <div className="text-[10px] font-bold uppercase tracking-[0.4em] text-blue-600 group-hover:text-blue-400 pt-2 shrink-0 w-32">
                    {lang === 'kn' || lang === 'both' ? item.yearKn : ''}
                    {lang === 'both' && <span className="block opacity-40 mt-1">{item.yearEn}</span>}
                    {lang === 'en' && item.yearEn}
                  </div>
                  <div>
                    <h3 className="text-2xl font-serif italic mb-3">
                      {lang === 'kn' || lang === 'both' ? item.roleKn : ''}
                      {lang === 'both' && <span className="block text-lg opacity-50 mt-1">{item.roleEn}</span>}
                      {lang === 'en' && item.roleEn}
                    </h3>
                    <p className="text-gray-500 group-hover:text-white/60 font-light leading-relaxed">
                      {lang === 'kn' || lang === 'both' ? item.descKn : ''}
                      {lang === 'both' && <span className="block text-sm italic opacity-60 mt-2">{item.descEn}</span>}
                      {lang === 'en' && item.descEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Awards & Recognitions */}
          <section className="space-y-12">
            <h2 className="text-4xl font-serif italic mb-12 flex items-center gap-6">
              <span className="w-16 h-[1px] bg-blue-600"></span>
              {lang === 'kn' ? 'ಪ್ರಶಸ್ತಿ ಮತ್ತು ಗೌರವಗಳು' : lang === 'en' ? 'Awards & Recognitions' : 'ಪ್ರಶಸ್ತಿ ಮತ್ತು ಗೌರವಗಳು / Awards & Recognitions'}
            </h2>
            
            <div className="grid grid-cols-1 gap-6">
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
                  className="glass p-10 rounded-[2.5rem] flex items-start gap-8 group hover:bg-[#151619] hover:text-white transition-all duration-700 shadow-xl"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 group-hover:bg-blue-600 flex items-center justify-center text-blue-600 group-hover:text-white shrink-0 transition-all">
                    <Award size={32} />
                  </div>
                  <div>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <h3 className="text-2xl font-serif italic">
                        {lang === 'kn' || lang === 'both' ? award.titleKn : ''}
                        {lang === 'both' && <span className="block text-lg opacity-50 mt-1">{award.titleEn}</span>}
                        {lang === 'en' && award.titleEn}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-blue-600 group-hover:text-blue-400">
                        {lang === 'kn' || lang === 'both' ? award.dateKn : ''}
                        {lang === 'both' && <span className="block opacity-40 mt-1">{award.dateEn}</span>}
                        {lang === 'en' && award.dateEn}
                      </span>
                    </div>
                    <p className="text-gray-500 group-hover:text-white/60 font-light leading-relaxed">
                      {lang === 'kn' || lang === 'both' ? award.descKn : ''}
                      {lang === 'both' && <span className="block text-sm italic opacity-60 mt-2">{award.descEn}</span>}
                      {lang === 'en' && award.descEn}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Photo Gallery */}
          <section className="space-y-12">
            <h2 className="text-4xl font-serif italic mb-12 flex items-center gap-6">
              <span className="w-16 h-[1px] bg-blue-600"></span>
              {lang === 'kn' ? 'ಚಿತ್ರ ಗ್ಯಾಲರಿ' : lang === 'en' ? 'Photo Gallery' : 'ಚಿತ್ರ ಗ್ಯಾಲರಿ / Photo Gallery'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {galleryItems.map((item, index) => (
                <motion.div 
                  key={index}
                  className={`group relative glass rounded-[2.5rem] overflow-hidden cursor-pointer shadow-xl ${
                    index === 0 ? 'md:col-span-2 h-[500px]' : 'h-80'
                  }`}
                  whileHover={{ y: -10 }}
                  onClick={() => setSelectedImageIndex(index)}
                >
                  <img 
                    src={item.url} 
                    alt={item.en} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute bottom-10 left-10 right-10 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                    <p className="text-white font-serif italic text-2xl leading-tight">
                      {lang === 'kn' || lang === 'both' ? item.kn : ''}
                      {lang === 'both' && <span className="block text-lg opacity-60 mt-2">{item.en}</span>}
                      {lang === 'en' && item.en}
                    </p>
                  </div>
                </motion.div>
              ))}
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
                      {lang === 'kn' || lang === 'both' ? (
                        <p className="text-3xl md:text-4xl font-serif italic leading-tight">{galleryItems[selectedImageIndex].kn}</p>
                      ) : null}
                      {lang === 'en' || lang === 'both' ? (
                        <p className="text-lg md:text-xl font-light text-white/60 italic leading-relaxed">
                          {galleryItems[selectedImageIndex].en}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Leadership & Vision */}
          <motion.section 
            className="bg-[#151619] text-white p-16 rounded-[3rem] relative overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.2)]"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="absolute top-0 right-0 p-12 opacity-5 scale-150">
              <Shield size={200} />
            </div>
            <div className="relative z-10">
              <h2 className="text-4xl font-serif italic mb-16 flex items-center gap-6">
                <span className="w-16 h-[1px] bg-blue-500"></span>
                {lang === 'kn' ? 'ನಾಯಕತ್ವ ಮತ್ತು ದೃಷ್ಟಿಕೋನ' : lang === 'en' ? 'Leadership & Vision' : 'ನಾಯಕತ್ವ ಮತ್ತು ದೃಷ್ಟಿಕೋನ / Leadership & Vision'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                <div className="space-y-6">
                  <h4 className="text-blue-400 font-bold uppercase tracking-[0.3em] text-[10px]">
                    {lang === 'kn' ? 'ವಿಧಾನ' : lang === 'en' ? 'Approach' : 'Approach / ವಿಧಾನ'}
                  </h4>
                  <div className="text-2xl font-light leading-relaxed text-white/90">
                    {lang === 'kn' || lang === 'both' ? (
                      <p>ನಾಗರಿಕ ಕೇಂದ್ರಿತ ಆಡಳಿತ ಮತ್ತು ಬಲವಾದ ಸಾಂಸ್ಥಿಕ ಕೌಶಲ್ಯಗಳಿಗೆ ಹೆಸರುವಾಸಿಯಾಗಿದ್ದಾರೆ.</p>
                    ) : null}
                    {lang === 'en' || lang === 'both' ? (
                      <p className={`${lang === 'both' ? 'text-lg opacity-60 italic mt-4' : ''}`}>Known for a citizen-centric governance approach and strong administrative skills.</p>
                    ) : null}
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-blue-400 font-bold uppercase tracking-[0.3em] text-[10px]">
                    {lang === 'kn' ? 'ಗಮನ' : lang === 'en' ? 'Focus' : 'Focus / ಗಮನ'}
                  </h4>
                  <div className="text-2xl font-light leading-relaxed text-white/90">
                    {lang === 'kn' || lang === 'both' ? (
                      <p>ಮೂಲಸೌಕರ್ಯ ಸುಧಾರಣೆ ಮತ್ತು ತಳಮಟ್ಟದ ಆಡಳಿತವನ್ನು ಸಬಲೀಕರಣಗೊಳಿಸಲು ಬದ್ಧರಾಗಿದ್ದಾರೆ.</p>
                    ) : null}
                    {lang === 'en' || lang === 'both' ? (
                      <p className={`${lang === 'both' ? 'text-lg opacity-60 italic mt-4' : ''}`}>Committed to improving infrastructure and empowering grassroots governance.</p>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="mt-20 pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                <div className="max-w-2xl space-y-4">
                  {lang === 'kn' || lang === 'both' ? (
                    <p className="text-white font-serif italic text-xl">
                      "ಭಾರತೀಯ ಆಡಳಿತ ಚೌಕಟ್ಟಿನೊಳಗೆ ಸಮರ್ಪಿತ ಸಾರ್ವಜನಿಕ ಸೇವೆ ಮತ್ತು ಪರಿಣಾಮಕಾರಿ ನಾಯಕತ್ವಕ್ಕೆ ಉದಾಹರಣೆಯಾಗಿದ್ದಾರೆ."
                    </p>
                  ) : null}
                  {lang === 'en' || lang === 'both' ? (
                    <p className={`text-white/40 italic text-lg font-light ${lang === 'both' ? 'opacity-40' : ''}`}>
                      "Exemplifying dedicated public service and effective leadership within the Indian administrative framework."
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-blue-400">
                    <Activity size={20} />
                  </div>
                  <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-blue-400">
                    <Shield size={20} />
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Conclusion */}
          <motion.section 
            className="text-center py-24"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <div className="w-20 h-[1px] bg-blue-600 mx-auto mb-12"></div>
            <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.5em] mb-8">
              {lang === 'kn' ? 'ಅಂತಿಮ ಅಭಿಪ್ರಾಯ' : lang === 'en' ? 'Final Remarks' : 'Final Remarks / ಅಂತಿಮ ಅಭಿಪ್ರಾಯ'}
            </p>
            <div className="max-w-4xl mx-auto space-y-8">
              {lang === 'kn' || lang === 'both' ? (
                <p className="text-3xl md:text-4xl font-serif italic text-gray-800 leading-tight">
                  ಅವರ ಕೊಡುಗೆಗಳು ಕರ್ನಾಟಕದಲ್ಲಿ ಆಡಳಿತ ಮತ್ತು ವಿಪತ್ತು ನಿರ್ವಹಣೆಯ ಮೇಲೆ ಪ್ರಭಾವ ಬೀರುತ್ತಲೇ ಇವೆ, ಸಮರ್ಥ ಮತ್ತು ಮುನ್ನೋಟವುಳ್ಳ ಐಎಎಸ್ ಅಧಿಕಾರಿಯಾಗಿ ಅವರ ಖ್ಯಾತಿಯನ್ನು ಬಲಪಡಿಸುತ್ತವೆ.
                </p>
              ) : null}
              {lang === 'en' || lang === 'both' ? (
                <p className={`text-2xl md:text-3xl font-serif italic text-gray-500 leading-tight ${lang === 'both' ? 'opacity-50' : ''}`}>
                  His contributions continue to impact governance and disaster management in Karnataka, reinforcing his reputation as a capable and forward-thinking IAS officer.
                </p>
              ) : null}
            </div>
          </motion.section>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-[#151619] rounded-2xl flex items-center justify-center text-white font-serif italic text-2xl shadow-2xl">
                D
              </div>
              <div>
                <span className="block font-bold text-xl tracking-tight">M.S. Divakara, IAS</span>
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">
                  {lang === 'kn' ? 'ಅಧಿಕೃತ ಜೀವನಚರಿತ್ರೆ' : lang === 'en' ? 'Official Biography' : 'Official Biography / ಅಧಿಕೃತ ಜೀವನಚರಿತ್ರೆ'}
                </span>
              </div>
            </div>
            <div className="space-y-4">
              {lang === 'kn' || lang === 'both' ? (
                <p className="text-gray-600 font-medium max-w-sm leading-relaxed">
                  ಸಾರ್ವಜನಿಕ ಸೇವೆ, ಆಡಳಿತಾತ್ಮಕ ಶ್ರೇಷ್ಠತೆ ಮತ್ತು ಕರ್ನಾಟಕದ ಸುಸ್ಥಿರ ಅಭಿವೃದ್ಧಿಗೆ ಸಮರ್ಪಿತವಾಗಿದೆ.
                </p>
              ) : null}
              {lang === 'en' || lang === 'both' ? (
                <p className={`text-gray-400 font-light max-w-sm leading-relaxed ${lang === 'both' ? 'text-sm italic opacity-60' : ''}`}>
                  Dedicated to public service, administrative excellence, and the sustainable development of Karnataka.
                </p>
              ) : null}
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-12 md:gap-24">
            <div className="space-y-6">
              <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-300">Navigation</h5>
              <div className="flex flex-col gap-4 text-sm font-medium text-gray-500">
                <a href="#" className="hover:text-blue-600 transition-colors">
                  {lang === 'kn' ? 'ಜೀವನಚರಿತ್ರೆ' : lang === 'en' ? 'Biography' : 'Biography / ಜೀವನಚರಿತ್ರೆ'}
                </a>
                <a href="#" className="hover:text-blue-600 transition-colors">
                  {lang === 'kn' ? 'ಕೆಎಸ್ಎನ್ಡಿಎಂಸಿ' : lang === 'en' ? 'KSNDMC' : 'KSNDMC / ಕೆಎಸ್ಎನ್ಡಿಎಂಸಿ'}
                </a>
              </div>
            </div>
            <div className="space-y-6">
              <h5 className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-300">Connect</h5>
              <div className="flex flex-col gap-4 text-sm font-medium text-gray-500">
                <a href="#" className="hover:text-blue-600 transition-colors">
                  {lang === 'kn' ? 'ಸಂಪರ್ಕಿಸಿ' : lang === 'en' ? 'Contact' : 'Contact / ಸಂಪರ್ಕಿಸಿ'}
                </a>
                <a href="#" className="hover:text-blue-600 transition-colors flex items-center gap-2">
                  {lang === 'kn' ? 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್' : lang === 'en' ? 'Official Portal' : 'Official Portal / ಅಧಿಕೃತ ಪೋರ್ಟಲ್'} <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-24 pt-12 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] text-gray-300 uppercase tracking-[0.4em]">
          <span>&copy; 2026 {lang === 'kn' ? 'ಅಧಿಕೃತ ಜೀವನಚರಿತ್ರೆ ಪುಟ' : lang === 'en' ? 'Official Biography Page' : 'Official Biography Page / ಅಧಿಕೃತ ಜೀವನಚರಿತ್ರೆ ಪುಟ'}.</span>
          <div className="flex gap-8">
            <a href="#" className="hover:text-gray-600 transition-colors">
              {lang === 'kn' ? 'ಗೌಪ್ಯತಾ ನೀತಿ' : lang === 'en' ? 'Privacy Policy' : 'Privacy Policy / ಗೌಪ್ಯತಾ ನೀತಿ'}
            </a>
            <a href="#" className="hover:text-gray-600 transition-colors">
              {lang === 'kn' ? 'ಸೇವಾ ನಿಯಮಗಳು' : lang === 'en' ? 'Terms of Service' : 'Terms of Service / ಸೇವಾ ನಿಯಮಗಳು'}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
