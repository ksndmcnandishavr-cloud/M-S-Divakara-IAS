/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef, ChangeEvent } from 'react';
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
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const hasGenerated = useRef(false);

  const generateImage = async (forceKeySelection = false) => {
    if (hasGenerated.current && !forceKeySelection) return;
    
    if (forceKeySelection && (window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
    }

    hasGenerated.current = true;
    setLoading(true);
    setErrorStatus(null);
    try {
      // Prioritize user-selected API key (process.env.API_KEY) over shared key
      const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY!;
      const ai = new GoogleGenAI({ apiKey });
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
    } catch (error: any) {
      const isQuotaError = error.message?.includes("RESOURCE_EXHAUSTED") || error.message?.includes("429");
      
      if (!isQuotaError) {
        console.error('Failed to generate hero image:', error);
      }

      if (isQuotaError) {
        setErrorStatus("QUOTA_EXCEEDED");
      } else {
        setErrorStatus("FAILED");
      }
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
            {/* Sophisticated Multi-layered Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-[#f8f7f4]" />
            <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/20 to-black/60 opacity-60" />
            <div className="absolute inset-0 bg-[#b89b72]/5 mix-blend-overlay" />

            {/* Quota Exceeded Message */}
            {errorStatus === "QUOTA_EXCEEDED" && (
              <div className="absolute top-32 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4">
                <div className="px-6 py-3 bg-amber-500/10 backdrop-blur-md border border-amber-500/20 text-amber-500 text-[10px] font-bold uppercase tracking-widest">
                  {lang === 'kn' ? 'AI ಕೋಟಾ ಮುಗಿದಿದೆ - ಸ್ಟಾಕ್ ಚಿತ್ರವನ್ನು ಬಳಸಲಾಗುತ್ತಿದೆ' : 'AI Quota Exceeded - Using Stock Fallback'}
                </div>
                <button 
                  onClick={() => generateImage(true)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-[8px] font-bold uppercase tracking-widest transition-all border border-white/10"
                >
                  {lang === 'kn' ? 'ನಿಮ್ಮ ಸ್ವಂತ ಕೀಲಿಯನ್ನು ಬಳಸಿ' : 'Use Your Own API Key'}
                </button>
              </div>
            )}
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
      en: "Official portrait as Director of KSNDMC, overseeing state-wide disaster monitoring.",
      kn: "KSNDMC ನಿರ್ದೇಶಕರಾಗಿ ರಾಜ್ಯಾದ್ಯಂತ ವಿಪತ್ತು ಉಸ್ತುವಾರಿಯ ಅಧಿಕೃತ ಭಾವಚಿತ್ರ."
    },
    {
      url: "https://vijayasakshi.com/wp-content/uploads/2023/06/DC-Hospet-Visit.jpg",
      en: "Inspection at Hospet Taluk Office during his tenure as DC of Vijayanagara District.",
      kn: "ವಿಜಯನಗರ ಜಿಲ್ಲಾಧಿಕಾರಿಯಾಗಿದ್ದ ಅವಧಿಯಲ್ಲಿ ಹೊಸಪೇಟೆ ತಾಲೂಕು ಕಚೇರಿಯಲ್ಲಿ ಪರಿಶೀಲನೆ."
    },
    {
      url: "https://pbs.twimg.com/profile_images/1672152345564884992/p_p_p_p_400x400.jpg",
      en: "Addressing a public gathering on administrative reforms and citizen services.",
      kn: "ಆಡಳಿತಾತ್ಮಕ ಸುಧಾರಣೆಗಳು ಮತ್ತು ನಾಗರಿಕ ಸೇವೆಗಳ ಕುರಿತು ಸಾರ್ವಜನಿಕ ಸಭೆಯನ್ನು ಉದ್ದೇಶಿಸಿ ಭಾಷಣ."
    },
    {
      url: "https://picsum.photos/seed/ksndmc-tech/800/600",
      en: "Reviewing real-time weather monitoring systems at the KSNDMC control room.",
      kn: "KSNDMC ನಿಯಂತ್ರಣ ಕೊಠಡಿಯಲ್ಲಿ ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ಉಸ್ತುವಾರಿ ವ್ಯವಸ್ಥೆಗಳ ಪರಿಶೀಲನೆ."
    },
    {
      url: "https://picsum.photos/seed/vijayanagara-dev/800/600",
      en: "Reviewing developmental projects in the newly formed Vijayanagara District.",
      kn: "ಹೊಸದಾಗಿ ರೂಪುಗೊಂಡ ವಿಜಯನಗರ ಜಿಲ್ಲೆಯಲ್ಲಿ ಅಭಿವೃದ್ಧಿ ಯೋಜನೆಗಳ ಪರಿಶೀಲನೆ."
    },
    {
      url: "https://picsum.photos/seed/ias-community/800/600",
      en: "Interacting with local communities to understand grassroots challenges.",
      kn: "ತಳಮಟ್ಟದ ಸವಾಲುಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಸ್ಥಳೀಯ ಸಮುದಾಯಗಳೊಂದಿಗೆ ಸಂವಾದ."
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

  const CommunityGallery = ({ lang }: { lang: Language }) => {
    const [communityImages, setCommunityImages] = useState<{ url: string; caption: string }[]>([]);
    const [uploading, setUploading] = useState(false);

    const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setUploading(true);
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        setCommunityImages(prev => [{ url, caption: "Community Contribution" }, ...prev]);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    };

    return (
      <section className="space-y-16">
        <div className="flex items-center gap-8">
          <span className="mono-label accent-text">08 / Community</span>
          <div className="h-px flex-1 bg-[#1a1a1a]/10" />
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-4">
            <h2 className="display-title">
              {lang === 'kn' ? 'ಸಮುದಾಯ ಗ್ಯಾಲರಿ' : 'Community Gallery'}
            </h2>
            <p className="text-xl text-gray-500 font-light max-w-xl">
              {lang === 'kn' ? 'ಎಂ.ಎಸ್. ದಿವಾಕರ್ ಅವರೊಂದಿಗಿನ ನಿಮ್ಮ ನೆನಪುಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.' : 'Share your moments and memories related to M.S. Divakara\'s public service.'}
            </p>
          </div>

          <label className="group flex items-center gap-6 px-10 py-5 border border-[#1a1a1a] bg-[#1a1a1a] text-white hover:bg-white hover:text-[#1a1a1a] transition-all duration-700 cursor-pointer">
            <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
            <ImageIcon size={16} className="accent-text group-hover:text-[#1a1a1a]" />
            <span className="mono-label">
              {uploading ? (lang === 'kn' ? 'ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : 'Uploading...') : (lang === 'kn' ? 'ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ' : 'Upload Photo')}
            </span>
          </label>
        </div>

        <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
          {communityImages.length > 0 ? (
            communityImages.map((img, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="break-inside-avoid relative group overflow-hidden border border-[#1a1a1a]/5 bg-white p-2"
              >
                <img src={img.url} alt={img.caption} className="w-full h-auto grayscale group-hover:grayscale-0 transition-all duration-1000" />
                <div className="absolute inset-x-2 bottom-2 p-6 bg-white/90 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                  <p className="text-[#1a1a1a] text-[10px] font-bold uppercase tracking-widest">{img.caption}</p>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-32 bg-white border border-[#1a1a1a]/5 flex flex-col items-center justify-center space-y-6 opacity-20">
              <ImageIcon size={48} />
              <p className="mono-label">No community photos yet. Be the first to share.</p>
            </div>
          )}
        </div>
      </section>
    );
  };

  const AIConcierge = ({ lang }: { lang: Language }) => {
    const [activeTab, setActiveTab] = useState<'art' | 'edit' | 'chat'>('art');
    const [prompt, setPrompt] = useState('');
    const [resolution, setResolution] = useState<'1K' | '2K' | '4K'>('1K');
    const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16'>('1:1');
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [uploadImage, setUploadImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [hasKey, setHasKey] = useState(false);

    useEffect(() => {
      const checkKey = async () => {
        if ((window as any).aistudio?.hasSelectedApiKey) {
          const selected = await (window as any).aistudio.hasSelectedApiKey();
          setHasKey(selected);
        }
      };
      checkKey();
    }, []);

    const handleSelectKey = async () => {
      if ((window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
        setHasKey(true);
      }
    };

    const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    };

    const generateArt = async () => {
      if (!prompt) return;
      setLoading(true);
      try {
        // Prioritize user-selected API key (process.env.API_KEY) over shared key
        const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY!;
        const ai = new GoogleGenAI({ apiKey });
        
        let response;
        if (activeTab === 'edit' && uploadImage) {
          const base64Data = uploadImage.split(',')[1];
          response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
              parts: [
                { inlineData: { data: base64Data, mimeType: 'image/png' } },
                { text: prompt }
              ],
            },
          });
        } else {
          response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-image-preview',
            contents: {
              parts: [{ text: prompt }],
            },
            config: {
              imageConfig: {
                aspectRatio,
                imageSize: resolution as any,
              },
            },
          });
        }

        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            const base64 = part.inlineData.data;
            setGeneratedImage(`data:image/png;base64,${base64}`);
            break;
          }
        }
      } catch (error: any) {
        const isQuotaError = error.message?.includes("RESOURCE_EXHAUSTED") || error.message?.includes("429");
        
        if (!isQuotaError) {
          console.error('AI generation failed:', error);
        }

        if (error.message?.includes("Requested entity was not found") || isQuotaError) {
          setHasKey(false);
        }
      } finally {
        setLoading(false);
      }
    };

    return (
      <section className="space-y-16">
        <div className="flex items-center gap-8">
          <span className="mono-label accent-text">07 / AI Concierge</span>
          <div className="h-px flex-1 bg-[#1a1a1a]/10" />
        </div>

        <div className="bg-white border border-[#1a1a1a]/10 overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.1)] relative">
          {/* Studio Accent */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#b89b72]/5 blur-3xl rounded-full -mr-16 -mt-16" />
          
          {/* Tabs */}
          <div className="flex border-b border-[#1a1a1a]/10 bg-gray-50/50">
            {[
              { id: 'art', label: 'Art Studio' },
              { id: 'edit', label: 'Image Lab' },
              { id: 'chat', label: 'Concierge' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-10 py-6 text-[10px] font-bold uppercase tracking-[0.3em] transition-all border-r border-[#1a1a1a]/10 relative ${
                  activeTab === tab.id ? 'bg-white text-[#1a1a1a]' : 'text-gray-400 hover:text-[#1a1a1a] hover:bg-white/50'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-[#b89b72]" />
                )}
              </button>
            ))}
          </div>

          <div className="p-12 space-y-12">
            {activeTab !== 'chat' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-5 space-y-8">
                  {activeTab === 'edit' && (
                    <div className="space-y-4">
                      <label className="mono-label">Upload Base Image</label>
                      <div className="relative aspect-video bg-gray-50 border border-dashed border-[#1a1a1a]/20 flex items-center justify-center overflow-hidden group">
                        {uploadImage ? (
                          <img src={uploadImage} alt="Upload" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-center space-y-2 opacity-40">
                            <ImageIcon size={24} className="mx-auto" />
                            <p className="text-[8px] uppercase tracking-widest">Click to upload</p>
                          </div>
                        )}
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} accept="image/*" />
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <label className="mono-label">{activeTab === 'edit' ? 'Edit Instructions' : 'Prompt'}</label>
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      placeholder={activeTab === 'edit' ? "e.g., 'Make it look like an oil painting' or 'Add a sunset background'..." : "Describe the art you want to create..."}
                      className="w-full h-32 p-4 border border-[#1a1a1a]/10 focus:border-[#b89b72] outline-none transition-all resize-none font-light"
                    />
                  </div>

                  {activeTab === 'art' && (
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <label className="mono-label">Resolution</label>
                        <select
                          value={resolution}
                          onChange={(e) => setResolution(e.target.value as any)}
                          className="w-full p-4 border border-[#1a1a1a]/10 focus:border-[#b89b72] outline-none transition-all bg-white font-bold text-[10px] uppercase tracking-widest"
                        >
                          <option value="1K">1K Resolution</option>
                          <option value="2K">2K Resolution</option>
                          <option value="4K">4K Resolution</option>
                        </select>
                      </div>
                      <div className="space-y-4">
                        <label className="mono-label">Aspect Ratio</label>
                        <select
                          value={aspectRatio}
                          onChange={(e) => setAspectRatio(e.target.value as any)}
                          className="w-full p-4 border border-[#1a1a1a]/10 focus:border-[#b89b72] outline-none transition-all bg-white font-bold text-[10px] uppercase tracking-widest"
                        >
                          <option value="1:1">1:1 Square</option>
                          <option value="16:9">16:9 Landscape</option>
                          <option value="9:16">9:16 Portrait</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {!hasKey ? (
                    <div className="p-6 bg-amber-50 border border-amber-200 space-y-4">
                      <p className="text-xs text-amber-800 leading-relaxed">
                        High-quality AI features require a paid API key. Please select your key to continue.
                      </p>
                      <button
                        onClick={handleSelectKey}
                        className="w-full py-4 bg-amber-600 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-amber-700 transition-all flex items-center justify-center gap-2"
                      >
                        <Shield size={14} />
                        Select API Key
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={generateArt}
                      disabled={loading || !prompt || (activeTab === 'edit' && !uploadImage)}
                      className="w-full py-6 bg-[#1a1a1a] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#b89b72] transition-all disabled:opacity-50 disabled:hover:bg-[#1a1a1a] flex items-center justify-center gap-3"
                    >
                      {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                      {loading ? 'Processing...' : (activeTab === 'edit' ? 'Apply AI Edit' : 'Generate AI Art')}
                    </button>
                  )}
                </div>

                <div className="lg:col-span-7">
                  <div className="aspect-square bg-gray-50 border border-[#1a1a1a]/5 flex items-center justify-center relative overflow-hidden group">
                    {generatedImage ? (
                      <>
                        <img 
                          src={generatedImage} 
                          alt="AI Generated" 
                          className="w-full h-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                        {/* Resolution Badge */}
                        <div className="absolute top-6 left-6 px-4 py-2 bg-white/90 backdrop-blur-md border border-[#1a1a1a]/10 shadow-lg">
                          <p className="mono-label accent-text !text-[8px]">{resolution} Masterpiece</p>
                        </div>
                        
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = generatedImage;
                              link.download = `ai-art-${Date.now()}.png`;
                              link.click();
                            }}
                            className="px-6 py-3 bg-white text-[#1a1a1a] text-[10px] font-bold uppercase tracking-widest hover:bg-[#b89b72] hover:text-white transition-all"
                          >
                            Download Artwork
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="text-center space-y-4 opacity-20">
                        <ImageIcon size={48} className="mx-auto" />
                        <p className="mono-label">Your creation will appear here</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-96 flex items-center justify-center text-center">
                <div className="space-y-4 opacity-40">
                  <Activity size={48} className="mx-auto" />
                  <p className="mono-label">AI Assistant coming soon</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    );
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
    <div className="min-h-screen bg-[#f8f7f4] text-[#1a1a1a] font-sans selection:bg-[#b89b72]/20 selection:text-[#1a1a1a]">
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-[#b89b72] z-[1000] origin-left"
        style={{ scaleX: scrollYProgress }}
      />
      <div className="grain" />

      {/* Floating Action Button for AI Concierge */}
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          const el = document.getElementById('ai-concierge');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        className="fixed bottom-8 right-8 z-50 p-6 bg-[#1a1a1a] text-white rounded-full shadow-2xl hover:bg-[#b89b72] transition-all group"
      >
        <Sparkles size={24} className="group-hover:rotate-12 transition-transform" />
        <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 px-4 py-2 bg-[#1a1a1a] text-white text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          AI Concierge
        </span>
      </motion.button>
      
      {/* Structural Grid Lines */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute left-[10%] top-0 bottom-0 w-px grid-line opacity-50" />
        <div className="absolute left-[50%] top-0 bottom-0 w-px grid-line opacity-50" />
        <div className="absolute left-[90%] top-0 bottom-0 w-px grid-line opacity-50" />
      </div>

      {/* Language Switcher - Minimalist Vertical Rail */}
      <div className="fixed left-6 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-8 items-center">
        <div className="mono-label [writing-mode:vertical-rl] rotate-180">Language</div>
        <div className="w-px h-12 grid-line" />
        <div className="flex flex-col gap-4">
          {[
            { id: 'en', label: 'EN' },
            { id: 'kn', label: 'KN' }
          ].map((option) => (
            <button
              key={option.id}
              onClick={() => setLang(option.id as Language)}
              className={`w-10 h-10 flex items-center justify-center text-[10px] font-bold transition-all border ${
                lang === option.id 
                  ? 'bg-[#1a1a1a] text-white border-[#1a1a1a]' 
                  : 'text-gray-400 border-gray-200 hover:border-[#b89b72] hover:text-[#b89b72]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <header className="relative h-screen min-h-[800px] overflow-hidden flex items-center border-b grid-line">
        <motion.div style={{ y: heroY, scale: heroScale }} className="absolute inset-0 grayscale opacity-30">
          <HeroBackground lang={lang} />
        </motion.div>
        
        <motion.div 
          style={{ opacity: heroOpacity }}
          className="relative z-10 max-w-7xl mx-auto px-6 w-full pt-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5 }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-end">
            <div className="lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="mono-label mb-12 flex items-center gap-4"
              >
                <span className="w-8 h-px bg-[#b89b72]" />
                {lang === 'kn' ? 'ಭಾರತೀಯ ಆಡಳಿತ ಸೇವೆ' : 'Indian Administrative Service'}
              </motion.div>
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={lang}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="display-title mb-8">
                    {lang === 'kn' ? (
                      <>ಎಂ.ಎಸ್. <br /><span className="accent-text">ದಿವಾಕರ್</span></>
                    ) : (
                      <>M.S. <br /><span className="accent-text">DIVAKARA</span></>
                    )}
                  </h1>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="lg:col-span-4 pb-12">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 1 }}
                className="space-y-8"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8, duration: 1 }}
                  className="w-48 h-64 overflow-hidden border border-[#1a1a1a]/10 grayscale hover:grayscale-0 transition-all duration-1000 group"
                >
                  <img 
                    src="https://vijayasakshi.com/wp-content/uploads/2023/06/MS-Diwakar-IAS.jpg" 
                    alt="M.S. Divakara, IAS" 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
                <div className="mono-label">Current Designation</div>
                <p className="text-xl font-serif italic leading-relaxed text-gray-600">
                  {lang === 'kn' 
                    ? 'ಕರ್ನಾಟಕ ರಾಜ್ಯ ನೈಸರ್ಗಿಕ ವಿಕೋಪ ಉಸ್ತುವಾರಿ ಕೇಂದ್ರದ (KSNDMC) ನಿರ್ದೇಶಕರು.' 
                    : 'Director of Karnataka State Natural Disaster Monitoring Centre (KSNDMC).'}
                </p>
                <div className="w-12 h-px bg-[#b89b72]" />
              </motion.div>
            </div>
          </div>
        </motion.div>

        <div className="absolute bottom-12 right-12 flex items-center gap-6">
          <div className="mono-label">Scroll to Explore</div>
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-px h-24 bg-[#0a0a0a]/20"
          />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-32 grid grid-cols-1 lg:grid-cols-12 gap-24 border-x grid-line bg-white">
        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-24">
          <motion.div 
            className="swiss-card relative overflow-hidden"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <div className="flex items-center gap-6 mb-12">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-24 h-24 overflow-hidden border border-[#1a1a1a]/10 grayscale hover:grayscale-0 transition-all duration-700"
              >
                <img 
                  src="https://vijayasakshi.com/wp-content/uploads/2023/06/MS-Diwakar-IAS.jpg" 
                  alt="M.S. Divakara, IAS" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              <div>
                <div className="mono-label mb-1">
                  {lang === 'kn' ? 'ಪ್ರೊಫೈಲ್' : 'Profile'}
                </div>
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
                  <div className="w-10 h-10 border border-[#1a1a1a]/10 flex items-center justify-center text-[#1a1a1a]/30 group-hover:bg-[#b89b72] group-hover:text-white transition-all duration-700">
                    <item.icon size={18} />
                  </div>
                  <div className="space-y-1">
                    <div className="mono-label">
                      {lang === 'kn' ? item.labelKn : item.labelEn}
                    </div>
                    <p className="text-[#1a1a1a] font-medium text-lg tracking-tight">
                      {lang === 'kn' ? item.valueKn : item.valueEn}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-16 pt-12 border-t grid-line">
              <div className="mono-label mb-8">
                {lang === 'kn' ? 'ಅಧಿಕೃತ ಮುದ್ರೆ' : 'Official Seal'}
              </div>
              <div className="flex items-center gap-4 opacity-20 grayscale">
                <Shield size={32} />
                <div className="h-8 w-[1px] bg-[#1a1a1a]" />
                <div className="font-display italic text-lg leading-tight">
                  Government <br /> of Karnataka
                </div>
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
            <div className="mono-label px-6">
              {lang === 'kn' ? 'ಸಾಮರ್ಥ್ಯಗಳು' : 'Expertise'}
            </div>
            <div className="grid grid-cols-1 gap-px bg-[#1a1a1a]/10 border border-[#1a1a1a]/10">
              {[
                { en: "Crisis Management", kn: "ಬಿಕ್ಕಟ್ಟು ನಿರ್ವಹಣೆ" },
                { en: "Disaster Mitigation", kn: "ವಿಪತ್ತು ತಗ್ಗಿಸುವಿಕೆ" },
                { en: "Policy Implementation", kn: "ನೀತಿ ಅನುಷ್ಠಾನ" },
                { en: "Public Administration", kn: "ಸಾರ್ವಜನಿಕ ಆಡಳಿತ" }
              ].map((skill, i) => (
                <motion.div 
                  key={i}
                  variants={fadeIn}
                  className="flex items-center justify-between p-6 bg-white group hover:bg-[#1a1a1a] hover:text-white transition-all duration-700 cursor-default"
                >
                  <span className="text-xs font-bold tracking-widest uppercase opacity-70 group-hover:opacity-100">
                    {lang === 'en' ? skill.en : skill.kn}
                  </span>
                  <Sparkles size={12} className="accent-text group-hover:text-white opacity-0 group-hover:opacity-100 transition-all" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </aside>

        {/* Content */}
        <div className="lg:col-span-8 space-y-40">
          {/* Overview */}
          <motion.section 
            className="relative"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          >
            <div className="space-y-12">
              <div className="flex items-center gap-8">
                <span className="mono-label accent-text">01 / Biography</span>
                <div className="h-px flex-1 bg-[#1a1a1a]/10" />
              </div>
              
              <h2 className="display-title">
                {lang === 'kn' ? 'ಜೀವನ ಚಿತ್ರಣ' : 'The Journey'}
              </h2>
              
              <div className="space-y-10">
                {lang === 'kn' ? (
                  <p className="text-4xl leading-[1.3] text-[#1a1a1a] font-serif italic">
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

          <div className="section-divider" />

          {/* Quote Section */}
          <motion.section 
            className="relative py-24"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5 }}
          >
            <div className="max-w-3xl mx-auto text-center space-y-12">
              <div className="mono-label">Guiding Philosophy</div>
              <div className="space-y-8">
                {lang === 'kn' ? (
                  <p className="text-5xl md:text-6xl font-display italic text-[#1a1a1a] leading-[1.1] tracking-tighter">
                    ಸಾರ್ವಜನಿಕ ಸೇವೆಯು ಕೇವಲ ಒಂದು ವೃತ್ತಿಯಲ್ಲ, ಅದು ಸಮಾಜದ ಸಕಾರಾತ್ಮಕ ಬದಲಾವಣೆಗೆ ಒಂದು ಅವಕಾಶ.
                  </p>
                ) : (
                  <p className="text-3xl md:text-4xl font-display italic text-gray-600 leading-[1.2] tracking-tight">
                    Public service is not just a profession, it is an opportunity for positive change in society.
                  </p>
                )}
              </div>
              <div className="flex items-center justify-center gap-6">
                <div className="h-[1px] w-12 bg-[#b89b72]/30"></div>
                <div className="mono-label accent-text">M.S. Divakara</div>
                <div className="h-[1px] w-12 bg-[#b89b72]/30"></div>
              </div>
            </div>
          </motion.section>

          <div className="section-divider" />

          {/* Bento Grid Achievements */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="mono-label accent-text">02 / Milestones</span>
              <div className="h-px flex-1 bg-[#1a1a1a]/10" />
            </div>
            
            <h2 className="display-title">
              {lang === 'kn' ? 'ಪ್ರಮುಖ ಮೈಲಿಗಲ್ಲುಗಳು' : 'Key Achievements'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-px bg-[#1a1a1a]/10 border border-[#1a1a1a]/10">
              <motion.div 
                whileInView={{ opacity: [0, 1], y: [20, 0] }}
                viewport={{ once: true }}
                className="md:col-span-8 p-12 bg-white group transition-all duration-700 hover:bg-[#1a1a1a] hover:text-white"
              >
                <div className="space-y-8">
                  <div className="w-12 h-12 bg-[#b89b72] flex items-center justify-center text-white">
                    <Activity size={24} />
                  </div>
                  <h3 className="text-4xl font-display italic leading-tight">
                    {lang === 'kn' ? 'ವಿಪತ್ತು ನಿರ್ವಹಣೆ ನಾವೀನ್ಯತೆ' : 'Disaster Management'}
                  </h3>
                  <p className="opacity-60 font-light text-xl leading-relaxed max-w-xl">
                    {lang === 'kn' ? 'KSNDMC ಯಲ್ಲಿ ಸುಧಾರಿತ ಮುನ್ನೆಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆಗಳ ಅನುಷ್ಠಾನ ಮತ್ತು ತಂತ್ರಜ್ಞಾನ ಆಧಾರಿತ ಉಸ್ತುವಾರಿ.' : 'Implementation of advanced early warning systems and technology-driven monitoring at KSNDMC.'}
                  </p>
                </div>
              </motion.div>

              <motion.div 
                whileInView={{ opacity: [0, 1], y: [20, 0] }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="md:col-span-4 p-12 bg-white group transition-all duration-700 hover:bg-[#1a1a1a] hover:text-white"
              >
                <div className="space-y-8">
                  <div className="w-12 h-12 bg-[#b89b72] flex items-center justify-center text-white">
                    <Shield size={24} />
                  </div>
                  <h3 className="text-3xl font-display italic leading-tight">
                    {lang === 'kn' ? 'ಜಿಲ್ಲಾ ಆಡಳಿತ' : 'Governance'}
                  </h3>
                  <p className="opacity-60 font-light text-lg leading-relaxed">
                    {lang === 'kn' ? 'ವಿಜಯನಗರ ಜಿಲ್ಲೆಯಲ್ಲಿ ಪಾರದರ್ಶಕ ಆಡಳಿತ.' : 'Transparent administration in Vijayanagara.'}
                  </p>
                </div>
              </motion.div>

              <motion.div 
                whileInView={{ opacity: [0, 1], y: [20, 0] }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="md:col-span-4 p-12 bg-white group transition-all duration-700 hover:bg-[#1a1a1a] hover:text-white"
              >
                <div className="space-y-8">
                  <div className="w-12 h-12 bg-[#b89b72] flex items-center justify-center text-white">
                    <GraduationCap size={24} />
                  </div>
                  <h3 className="text-3xl font-display italic leading-tight">
                    {lang === 'kn' ? 'ಶೈಕ್ಷಣಿಕ ಶ್ರೇಷ್ಠತೆ' : 'Excellence'}
                  </h3>
                  <p className="opacity-60 font-light text-lg leading-relaxed">
                    {lang === 'kn' ? 'IAS ಪರೀಕ್ಷೆಯಲ್ಲಿ ಅತ್ಯುತ್ತಮ ಸಾಧನೆ.' : 'Outstanding achievement in IAS examination.'}
                  </p>
                </div>
              </motion.div>

              <motion.div 
                whileInView={{ opacity: [0, 1], y: [20, 0] }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="md:col-span-8 p-12 bg-white group transition-all duration-700 hover:bg-[#1a1a1a] hover:text-white"
              >
                <div className="space-y-8">
                  <div className="w-12 h-12 bg-[#b89b72] flex items-center justify-center text-white">
                    <MapPin size={24} />
                  </div>
                  <h3 className="text-4xl font-display italic leading-tight">
                    {lang === 'kn' ? 'ಗ್ರಾಮೀಣಾಭಿವೃದ್ಧಿ' : 'Rural Empowerment'}
                  </h3>
                  <p className="opacity-60 font-light text-xl leading-relaxed max-w-xl">
                    {lang === 'kn' ? 'ತಳಮಟ್ಟದ ಮೂಲಸೌಕರ್ಯ ಸುಧಾರಣೆ ಮತ್ತು ಜನಸಂಪರ್ಕ.' : 'Grassroots infrastructure improvement and public outreach.'}
                  </p>
                </div>
              </motion.div>
            </div>
          </section>

          <div className="section-divider" />

          {/* Featured News */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="mono-label accent-text">03 / Press</span>
              <div className="h-px flex-1 bg-[#1a1a1a]/10" />
            </div>
            
            <motion.div 
              whileInView={{ opacity: [0, 1], scale: [0.98, 1] }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="group relative overflow-hidden bg-[#1a1a1a] text-white aspect-[16/9] flex items-end p-16"
            >
              <img 
                src="https://vijayasakshi.com/wp-content/uploads/2023/06/MS-Diwakar-IAS.jpg" 
                alt="News" 
                className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-transparent to-transparent" />
              
              <div className="relative z-10 space-y-8 max-w-2xl">
                <div className="flex items-center gap-4">
                  <span className="px-4 py-1 bg-[#b89b72] text-[10px] font-bold uppercase tracking-widest">Featured</span>
                  <span className="text-white/40 text-xs font-mono">VIJAYA SAKSHI</span>
                </div>
                <h3 className="text-5xl font-display italic leading-tight">
                  {lang === 'kn' ? 'ಹೊಸಪೇಟೆ ತಾಲೂಕು ಕಚೇರಿಗೆ ಡಿಸಿ ಭೇಟಿ: ಅಧಿಕಾರಿಗಳಿಗೆ ಚಳಿ ಬಿಡಿಸಿದ ಎಂ.ಎಸ್. ದಿವಾಕರ್' : 'DC visit to Hospet Taluk Office: M.S. Divakara gave cold to the officials'}
                </h3>
                <a 
                  href="https://vijayasakshi.com/dc-visit-to-hospet-taluk-office-ms-diwakar-gave-cold-to-the-officials/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 text-[#b89b72] font-bold uppercase tracking-widest text-[10px] group-hover:gap-6 transition-all"
                >
                  {lang === 'kn' ? 'ಪೂರ್ಣ ವರದಿ ಓದಿ' : 'Read Full Article'}
                  <ArrowRight size={16} />
                </a>
              </div>
            </motion.div>
          </section>

          <div className="section-divider" />

          {/* Stats Section */}
          <motion.section 
            className="grid grid-cols-2 md:grid-cols-4 gap-12 py-20 border-y grid-line"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          >
            {[
              { labelEn: "Years of Service", labelKn: "ಸೇವೆಯ ವರ್ಷಗಳು", value: "12+", icon: Calendar },
              { labelEn: "Districts Served", labelKn: "ಸೇವೆ ಸಲ್ಲಿಸಿದ ಜಿಲ್ಲೆಗಳು", value: "05+", icon: MapPin },
              { labelEn: "Major Projects", labelKn: "ಪ್ರಮುಖ ಯೋಜನೆಗಳು", value: "20+", icon: Activity },
              { labelEn: "Awards", labelKn: "ಪ್ರಶಸ್ತಿಗಳು", value: "08+", icon: Award }
            ].map((stat, i) => (
              <div key={i} className="text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#b89b72]/10 mx-auto flex items-center justify-center accent-text mb-2">
                  <stat.icon size={24} />
                </div>
                <div className="text-5xl font-display italic text-[#1a1a1a]">{stat.value}</div>
                <div className="mono-label">
                  {lang === 'kn' ? stat.labelKn : stat.labelEn}
                </div>
              </div>
            ))}
          </motion.section>

          <div className="section-divider" />

          {/* Career Journey */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="mono-label accent-text">04 / Career</span>
              <div className="h-px flex-1 bg-[#1a1a1a]/10" />
            </div>
            
            <h2 className="display-title">
              {lang === 'kn' ? 'ವೃತ್ತಿಜೀವನದ ಹಾದಿ' : 'Career Journey'}
            </h2>
            
            <div className="grid grid-cols-1 gap-px bg-[#1a1a1a]/10 border border-[#1a1a1a]/10">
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
                  roleKn: "ಜಿಲ್ಲಾಧಿಕಾರಿಗಳು, ವಿಯನಗರ",
                  descEn: "Spearheaded district administration and developmental projects in the newly formed district.",
                  descKn: "ಹೊಸದಾಗಿ ರೂಪುಗೊಂಡ ಜಿಲ್ಲೆಯಲ್ಲಿ ಜಿಲ್ಲಾ ಆಡಳಿತ ಮತ್ತು ಅಭಿವೃದ್ಧಿ ಯೋಜನೆಗಳ ನೇತೃತ್ವ."
                }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  whileInView={{ opacity: [0, 1], x: [-20, 0] }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="p-12 bg-white flex flex-col md:flex-row gap-12 items-start group hover:bg-[#1a1a1a] hover:text-white transition-all duration-700"
                >
                  <div className="mono-label pt-2 shrink-0 w-40 accent-text">
                    {lang === 'kn' ? item.yearKn : item.yearEn}
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-3xl font-display italic">
                      {lang === 'kn' ? item.roleKn : item.roleEn}
                    </h3>
                    <p className="opacity-60 font-light text-xl leading-relaxed max-w-2xl">
                      {lang === 'kn' ? item.descKn : item.descEn}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <div className="section-divider" />

          {/* Awards & Recognitions */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="mono-label accent-text">05 / Honors</span>
              <div className="h-px flex-1 bg-[#1a1a1a]/10" />
            </div>
            
            <h2 className="display-title">
              {lang === 'kn' ? 'ಪ್ರಶಸ್ತಿ ಮತ್ತು ಗೌರವಗಳು' : 'Recognition'}
            </h2>
            
            <div className="grid grid-cols-1 gap-px bg-[#1a1a1a]/10 border border-[#1a1a1a]/10">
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
                  whileInView={{ opacity: [0, 1], y: [20, 0] }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="p-12 bg-white flex items-start gap-12 group hover:bg-[#1a1a1a] hover:text-white transition-all duration-700"
                >
                  <div className="w-16 h-16 border border-[#1a1a1a]/10 flex items-center justify-center text-[#1a1a1a]/30 group-hover:bg-[#b89b72] group-hover:text-white transition-all duration-700">
                    <Award size={24} />
                  </div>
                  <div className="space-y-6 flex-1">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <h3 className="text-3xl font-display italic">
                        {lang === 'kn' ? award.titleKn : award.titleEn}
                      </h3>
                      <div className="mono-label accent-text">
                        {lang === 'kn' ? award.dateKn : award.dateEn}
                      </div>
                    </div>
                    <p className="opacity-60 font-light text-xl leading-relaxed max-w-3xl">
                      {lang === 'kn' ? award.descKn : award.descEn}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <div className="section-divider" />

          {/* Photo Gallery */}
          <section className="space-y-16">
            <div className="flex items-center gap-8">
              <span className="mono-label accent-text">06 / Archive</span>
              <div className="h-px flex-1 bg-[#1a1a1a]/10" />
            </div>
            
            <div className="flex items-center justify-between">
              <h2 className="display-title">
                {lang === 'kn' ? 'ಚಿತ್ರ ಸಂಪುಟ' : 'Visual Archive'}
              </h2>
              <div className="flex gap-px bg-[#1a1a1a]/10 border border-[#1a1a1a]/10">
                <button 
                  onClick={prevImage}
                  className="w-12 h-12 bg-white flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={nextImage}
                  className="w-12 h-12 bg-white flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[#1a1a1a]/10 border border-[#1a1a1a]/10">
              {galleryItems.map((item, index) => (
                <motion.div 
                  key={index}
                  whileInView={{ opacity: [0, 1], scale: [0.95, 1] }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="relative overflow-hidden group cursor-pointer bg-white aspect-square"
                  onClick={() => setSelectedImageIndex(index)}
                >
                  <img 
                    src={item.url} 
                    alt={item.en} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[#1a1a1a]/80 opacity-0 group-hover:opacity-100 transition-opacity duration-700 flex items-end p-8">
                    <div className="text-white space-y-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                      <div className="mono-label accent-text text-[8px]">Official Record</div>
                      <p className="text-lg font-display italic leading-tight">
                        {lang === 'kn' ? item.kn : item.en}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="flex justify-center pt-12">
              <motion.a 
                href="https://www.google.com/search?q=M.S.+Divakara+IAS+images&tbm=isch"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-6 px-10 py-5 border border-[#1a1a1a]/10 hover:bg-[#1a1a1a] hover:text-white transition-all duration-700"
                whileHover={{ scale: 1.02 }}
                whileInView={{ opacity: [0, 1] }}
                viewport={{ once: true }}
              >
                <ExternalLink size={16} className="accent-text" />
                <span className="mono-label">
                  {lang === 'kn' ? 'ಹೆಚ್ಚಿನ ಚಿತ್ರಗಳಿಗಾಗಿ ಗೂಗಲ್ ಸರ್ಚ್' : 'Explore Full Archive on Google'}
                </span>
              </motion.a>
            </div>
          </section>

          <div className="section-divider" />

          {/* AI Concierge */}
          <div id="ai-concierge">
            <AIConcierge lang={lang} />
          </div>

          <div className="section-divider" />

          {/* Community Gallery */}
          <CommunityGallery lang={lang} />

          <div className="section-divider" />

          {/* Leadership & Vision */}
          <motion.section 
            className="relative py-32 overflow-hidden rounded-[5rem] bg-[#1a1a1a] text-white"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
          >
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-[#b89b72]/10 rounded-full blur-[150px] translate-x-1/2 -translate-y-1/2" />
            
            <div className="relative z-10 px-20 space-y-20">
              <div className="flex items-center gap-8">
                <span className="mono-label accent-text">07 / Vision</span>
                <h2 className="text-5xl font-display italic tracking-tight">
                  {lang === 'kn' ? 'ನಾಯಕತ್ವ ಮತ್ತು ದೃಷ್ಟಿಕೋನ' : 'Vision & Legacy'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-24">
                <div className="space-y-8">
                  <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center accent-text">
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
                  <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center accent-text">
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

          <div className="section-divider" />

          {/* Conclusion */}
          <motion.section 
            className="text-center py-40 space-y-16"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5 }}
          >
            <div className="mono-label accent-text">Final Word</div>
            
            <div className="max-w-4xl mx-auto">
              {lang === 'kn' ? (
                <p className="text-5xl md:text-6xl font-display italic text-[#1a1a1a] leading-[1.1] tracking-tighter">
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
      <footer className="border-t grid-line bg-white py-32">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-24">
          <div className="md:col-span-6 space-y-12">
            <div className="mono-label accent-text">Legacy & Vision</div>
            <h2 className="display-title">
              {lang === 'kn' ? 'ಸಾರ್ವಜನಿಕ ಸೇವೆಯಲ್ಲಿ ಶ್ರೇಷ್ಠತೆ' : 'Excellence in Public Service'}
            </h2>
            <p className="text-xl text-gray-500 font-light leading-relaxed max-w-xl">
              {lang === 'kn' ? 'ಎಂ.ಎಸ್. ದಿವಾಕರ್ ಅವರ ಜೀವನ ಮತ್ತು ಸಾಧನೆಗಳು ಸಾರ್ವಜನಿಕ ಸೇವೆಯಲ್ಲಿ ಪ್ರಾಮಾಣಿಕತೆ ಮತ್ತು ದಕ್ಷತೆಯ ಮಹತ್ವವನ್ನು ಸಾರುತ್ತವೆ.' : 'The life and achievements of M.S. Divakara highlight the importance of integrity and efficiency in public service.'}
            </p>
          </div>
          
          <div className="md:col-span-6 flex flex-col justify-between items-end">
            <div className="flex gap-12">
              <div className="space-y-6">
                <div className="mono-label">Navigation</div>
                <ul className="space-y-4 text-sm font-bold uppercase tracking-widest">
                  <li className="hover:text-[#b89b72] cursor-pointer transition-colors">Biography</li>
                  <li className="hover:text-[#b89b72] cursor-pointer transition-colors">Milestones</li>
                  <li className="hover:text-[#b89b72] cursor-pointer transition-colors">Archive</li>
                </ul>
              </div>
              <div className="space-y-6">
                <div className="mono-label">Connect</div>
                <ul className="space-y-4 text-sm font-bold uppercase tracking-widest">
                  <li className="hover:text-[#b89b72] cursor-pointer transition-colors">Official Portal</li>
                  <li className="hover:text-[#b89b72] cursor-pointer transition-colors">KSNDMC</li>
                </ul>
              </div>
            </div>
            
            <div className="pt-24 flex items-center gap-8">
              <div className="mono-label opacity-40">© 2026 Official Biography</div>
              <div className="h-px w-24 bg-[#1a1a1a]/10" />
              <div className="mono-label accent-text">M.S. Divakara, IAS</div>
            </div>
          </div>
        </div>
      </footer>

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImageIndex !== null && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#1a1a1a] flex items-center justify-center p-6 md:p-20"
          >
            <motion.button 
              onClick={() => setSelectedImageIndex(null)}
              className="absolute top-10 right-10 z-[110] w-12 h-12 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center rounded-full transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X size={24} />
            </motion.button>

            <button 
              onClick={prevImage}
              className="absolute left-10 top-1/2 -translate-y-1/2 z-[110] w-16 h-16 bg-white/5 hover:bg-white/10 text-white flex items-center justify-center rounded-full transition-colors hidden md:flex"
            >
              <ChevronLeft size={32} />
            </button>

            <button 
              onClick={nextImage}
              className="absolute right-10 top-1/2 -translate-y-1/2 z-[110] w-16 h-16 bg-white/5 hover:bg-white/10 text-white flex items-center justify-center rounded-full transition-colors hidden md:flex"
            >
              <ChevronRight size={32} />
            </button>

            <div className="relative w-full max-w-6xl aspect-video md:aspect-auto md:h-[80vh] flex flex-col md:flex-row gap-12 items-center">
              <motion.div 
                key={selectedImageIndex}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 h-full flex items-center justify-center"
              >
                <img 
                  src={galleryItems[selectedImageIndex].url} 
                  alt={galleryItems[selectedImageIndex].en}
                  className="max-w-full max-h-full object-contain shadow-2xl"
                  referrerPolicy="no-referrer"
                />
              </motion.div>

              <motion.div 
                key={`text-${selectedImageIndex}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="w-full md:w-96 space-y-8 text-white"
              >
                <div className="space-y-4">
                  <div className="mono-label accent-text">Official Archive</div>
                  <h3 className="text-4xl font-display italic leading-tight">
                    {lang === 'kn' ? galleryItems[selectedImageIndex].kn : galleryItems[selectedImageIndex].en}
                  </h3>
                </div>
                
                <div className="pt-8 border-t border-white/10 flex items-center justify-between">
                  <div className="mono-label opacity-40">
                    {selectedImageIndex + 1} / {galleryItems.length}
                  </div>
                  <div className="flex gap-4">
                    <button onClick={prevImage} className="md:hidden p-2 hover:text-[#b89b72] transition-colors">
                      <ChevronLeft size={24} />
                    </button>
                    <button onClick={nextImage} className="md:hidden p-2 hover:text-[#b89b72] transition-colors">
                      <ChevronRight size={24} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
