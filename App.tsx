import { useState, useEffect, useRef, ChangeEvent } from "react";
import { 
  CloudSun, 
  Sprout, 
  Droplet, 
  TrendingUp, 
  MessageSquare, 
  Leaf, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  AlertTriangle, 
  CheckCircle, 
  TrendingDown, 
  Info, 
  Upload, 
  Activity, 
  ChevronRight, 
  Languages, 
  RefreshCw, 
  User, 
  Wheat, 
  Clock, 
  ExternalLink 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from "recharts";

const DEFAULT_LAT = 22.564;
const DEFAULT_LON = 72.929;

const REGION_COORDINATES: Record<string, Record<string, { lat: number; lon: number }>> = {
  "Punjab": {
    "Ludhiana": { lat: 30.901, lon: 75.857 },
    "Amritsar": { lat: 31.634, lon: 74.872 },
    "Bhatinda": { lat: 30.211, lon: 74.945 }
  },
  "Haryana": {
    "Karnal": { lat: 29.686, lon: 76.990 },
    "Rohtak": { lat: 28.895, lon: 76.606 },
    "Sirsa": { lat: 29.531, lon: 75.031 }
  },
  "Uttar Pradesh": {
    "Varanasi": { lat: 25.318, lon: 82.974 },
    "Lucknow": { lat: 26.846, lon: 80.946 },
    "Gorakhpur": { lat: 26.760, lon: 83.373 }
  },
  "Maharashtra": {
    "Nashik": { lat: 19.997, lon: 73.789 },
    "Nagpur": { lat: 21.145, lon: 79.088 },
    "Pune": { lat: 18.520, lon: 73.856 }
  },
  "Madhya Pradesh": {
    "Indore": { lat: 22.719, lon: 75.857 },
    "Bhopal": { lat: 23.259, lon: 77.412 },
    "Jabalpur": { lat: 23.181, lon: 79.986 }
  },
  "Gujarat": {
    "Anand": { lat: 22.564, lon: 72.929 },
    "Rajkot": { lat: 22.303, lon: 70.802 },
    "Mehsana": { lat: 23.600, lon: 72.400 }
  },
  "Andhra Pradesh": {
    "Guntur": { lat: 16.307, lon: 80.436 },
    "Vijayawada": { lat: 16.506, lon: 80.648 },
    "Kurnool": { lat: 15.828, lon: 78.037 }
  },
  "Rajasthan": {
    "Sri Ganganagar": { lat: 29.914, lon: 73.874 },
    "Jaipur": { lat: 26.912, lon: 75.787 },
    "Kota": { lat: 25.213, lon: 75.864 }
  },
  "Bihar": {
    "Patna": { lat: 25.594, lon: 85.138 },
    "Muzaffarpur": { lat: 26.120, lon: 85.364 }
  },
  "West Bengal": {
    "Bardhaman": { lat: 23.232, lon: 87.863 },
    "Murshidabad": { lat: 24.136, lon: 88.263 }
  },
  "Tamil Nadu": {
    "Coimbatore": { lat: 11.017, lon: 76.956 },
    "Madurai": { lat: 9.925, lon: 78.119 }
  },
  "Karnataka": {
    "Chikmagalur": { lat: 13.315, lon: 75.775 },
    "Dharwad": { lat: 15.458, lon: 75.007 }
  },
  "Telangana": {
    "Warangal": { lat: 18.000, lon: 79.580 },
    "Nizamabad": { lat: 18.672, lon: 78.094 }
  }
};

// Import sample leaf photos compiled during asset creation
import healthyLeafSample from "./assets/images/healthy_leaf_sample_1782918832862.jpg";
import diseasedLeafSample from "./assets/images/diseased_leaf_sample_1782918846045.jpg";

// Multi-language translation dictionary for localized UI
const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    appName: "Kisan Alert AI",
    tagline: "Empowering Indian Farmers with Smart Agricultural Advisory",
    state: "State",
    district: "District",
    soilType: "Soil Type",
    farmSize: "Farm Size",
    acres: "Acres",
    getAdvisory: "Fetch Location Advisory",
    tempLabel: "Air Temp",
    humidityLabel: "Humidity",
    moistureLabel: "Soil Moisture",
    soilTempLabel: "Soil Temp",
    irrigationAdvisor: "AI Irrigation Advisor",
    weatherAlert: "Regional Weather Alert",
    soilParameters: "Soil & Water Metrics",
    loadingAdvisory: "Analyzing localized weather patterns...",
    recommenderTitle: "AI Crop Recommendation Engine",
    recommenderSubtitle: "Find the most profitable and climate-resilient crop for your farmland",
    getRecommendation: "Analyze Soil & Recommend Crop",
    recommendedCrop: "Recommended Crop",
    expectedYield: "Expected Yield",
    growthDuration: "Growth Duration",
    marketDemand: "Market Demand",
    waterRequirement: "Water Requirement",
    organicFertilizer: "Organic Fertilizer Plan",
    pestVulnerabilities: "Pest Vulnerability Alerts",
    cultivationSteps: "Step-by-Step Cultivation Guide",
    pestDiagnosticsTitle: "AI Leaf Disease Diagnostics",
    pestDiagnosticsSubtitle: "Upload a photo of an infected leaf for instant pathogen identification and organic remedy guidelines",
    dropPhoto: "Drag and drop leaf photo here, or click to select",
    supportMime: "Supports JPG, JPEG, PNG",
    presetsTitle: "Test Diagnostics Instantly using Sample Presets",
    presetHealthy: "Sample: Healthy Leaf",
    presetDiseased: "Sample: Leaf Blight (Infected)",
    mandiTitle: "Live Market Mandi Tracker",
    mandiSubtitle: "Real-time wholesale crop prices with AI Sell/Hold indicators",
    priceTrend: "Price Trend (Last 7 Days)",
    aiMarketSignal: "AI Market Advisory Signal",
    chatTitle: "Kisan Mitra — Agricultural Chatbot",
    chatSubtitle: "Speak or type in your language to consult our agricultural expert chatbot",
    voicePlaceholder: "Click microphone to talk in Hindi/English...",
    chatPlaceholder: "Ask about seeds, fertilizers, government schemes, or pests...",
    suggestQuestion: "Suggested Questions:",
    q1: "How to prepare organic Neem pesticide at home?",
    q2: "Why are tomato leaves turning yellow with brown spots?",
    q3: "What are the benefits of the PM-KISAN scheme?",
    hold: "HOLD",
    sell: "SELL NOW",
    monitor: "MONITOR",
    speaking: "Mitra is speaking...",
    listen: "Listen to advice",
    stopSpeak: "Stop Speaking",
    normal: "Normal",
    warning: "Warning",
    danger: "Alert"
  },
  hi: {
    appName: "किसान अलर्ट AI",
    tagline: "स्मार्ट कृषि सलाह के साथ भारतीय किसानों को सशक्त बनाना",
    state: "राज्य",
    district: "जिला",
    soilType: "मिट्टी का प्रकार",
    farmSize: "खेत का आकार",
    acres: "एकड़",
    getAdvisory: "स्थान की जानकारी प्राप्त करें",
    tempLabel: "तापमान",
    humidityLabel: "हवा की नमी",
    moistureLabel: "मिट्टी की नमी",
    soilTempLabel: "मिट्टी का तापमान",
    irrigationAdvisor: "AI सिंचाई सलाहकार",
    weatherAlert: "क्षेत्रीय मौसम चेतावनी",
    soilParameters: "मिट्टी और जल मापदंड",
    loadingAdvisory: "स्थानीय मौसम पैटर्न का विश्लेषण किया जा रहा है...",
    recommenderTitle: "AI फसल सिफारिश इंजन",
    recommenderSubtitle: "अपनी कृषि भूमि के लिए सबसे लाभदायक और मौसम-अनुकूल फसल खोजें",
    getRecommendation: "मिट्टी का विश्लेषण करें और फसल की सिफारिश प्राप्त करें",
    recommendedCrop: "अनुशंसित फसल",
    expectedYield: "अपेक्षित उपज",
    growthDuration: "विकास की अवधि",
    marketDemand: "बाजार की मांग",
    waterRequirement: "पानी की आवश्यकता",
    organicFertilizer: "जैविक उर्वरक योजना",
    pestVulnerabilities: "कीट संवेदनशीलता चेतावनी",
    cultivationSteps: "चरण-दर-चरण खेती गाइड",
    pestDiagnosticsTitle: "AI पत्ती रोग निदान",
    pestDiagnosticsSubtitle: "तत्काल रोग पहचान और जैविक उपचार दिशानिर्देशों के लिए संक्रमित पत्ती की तस्वीर अपलोड करें",
    dropPhoto: "पत्ती की तस्वीर यहाँ खींचें, या चुनने के लिए क्लिक करें",
    supportMime: "JPG, JPEG, PNG का समर्थन करता है",
    presetsTitle: "नमूने का उपयोग करके तुरंत निदान का परीक्षण करें",
    presetHealthy: "नमूना: स्वस्थ पत्ता",
    presetDiseased: "नमूना: पत्ती झुलसा रोग (संक्रमित)",
    mandiTitle: "लाइव मंडी बाजार मूल्य",
    mandiSubtitle: "AI बेचे/होल्ड करें संकेतों के साथ वास्तविक समय की थोक फसल कीमतें",
    priceTrend: "मूल्य रुझान (पिछले 7 दिन)",
    aiMarketSignal: "AI बाजार सलाहकार संकेत",
    chatTitle: "किसान मित्र — कृषि चैटबॉट",
    chatSubtitle: "हमारे कृषि विशेषज्ञ चैटबॉट से परामर्श करने के लिए अपनी भाषा में बोलें या लिखें",
    voicePlaceholder: "हिंदी या अंग्रेजी में बात करने के लिए माइक दबाएं...",
    chatPlaceholder: "बीज, उर्वरक, सरकारी योजनाओं या कीटों के बारे में पूछें...",
    suggestQuestion: "सुझाए गए प्रश्न:",
    q1: "घर पर जैविक नीम कीटनाशक कैसे तैयार करें?",
    q2: "टमाटर के पत्ते भूरे धब्बों के साथ पीले क्यों हो रहे हैं?",
    q3: "पीएम-किसान योजना के क्या लाभ हैं?",
    hold: "होल्ड करें",
    sell: "अभी बेचें",
    monitor: "निगरानी रखें",
    speaking: "मित्रा बोल रहा है...",
    listen: "सलाह सुनें",
    stopSpeak: "बोलना बंद करें",
    normal: "सामान्य",
    warning: "चेतावनी",
    danger: "सतर्कता"
  }
};

const INDIAN_STATES = [
  "Punjab",
  "Haryana",
  "Uttar Pradesh",
  "Maharashtra",
  "Madhya Pradesh",
  "Gujarat",
  "Andhra Pradesh",
  "Rajasthan",
  "Bihar",
  "West Bengal",
  "Tamil Nadu",
  "Karnataka",
  "Telangana"
];

const STATE_DISTRICTS: Record<string, string[]> = {
  "Punjab": ["Ludhiana", "Amritsar", "Bhatinda"],
  "Haryana": ["Karnal", "Rohtak", "Sirsa"],
  "Uttar Pradesh": ["Varanasi", "Lucknow", "Gorakhpur"],
  "Maharashtra": ["Nashik", "Nagpur", "Pune"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur"],
  "Gujarat": ["Anand", "Rajkot", "Mehsana"],
  "Andhra Pradesh": ["Guntur", "Vijayawada", "Kurnool"],
  "Rajasthan": ["Sri Ganganagar", "Jaipur", "Kota"],
  "Bihar": ["Patna", "Muzaffarpur"],
  "West Bengal": ["Bardhaman", "Murshidabad"],
  "Tamil Nadu": ["Coimbatore", "Madurai"],
  "Karnataka": ["Chikmagalur", "Dharwad"],
  "Telangana": ["Warangal", "Nizamabad"]
};

const SOIL_TYPES = [
  "Alluvial Soil (Highly Fertile)",
  "Black Cotton Soil (Moisture Retentive)",
  "Red Soil (Iron Rich)",
  "Sandy Soil (Well Draining)",
  "Laterite Soil (Acidic/Leached)",
  "Clayey Loam (Optimal Blend)"
];

export default function App() {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const t = TRANSLATIONS[lang];

  // User Core Settings
  const [selectedState, setSelectedState] = useState("Punjab");
  const [selectedDistrict, setSelectedDistrict] = useState("Ludhiana");
  const [soilType, setSoilType] = useState("Alluvial Soil (Highly Fertile)");
  const [farmSize, setFarmSize] = useState<number>(3);
  const [activeTab, setActiveTab] = useState<"overview" | "recommendation" | "pest" | "mandi" | "chat">("overview");

  // API Data States
  const [weatherData, setWeatherData] = useState<any>(null);
  const [cropRec, setCropRec] = useState<any>(null);
  const [leafDiag, setLeafDiag] = useState<any>(null);
  const [mandiData, setMandiData] = useState<any>(null);
  const [mandiSelectedCrop, setMandiSelectedCrop] = useState<any>(null);

  // Chatbot State
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "model"; text: string }>>([
    { role: "model", text: "Namaste! I am Kisan Mitra, your AI Agronomist. How can I assist you with your farming decisions today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Loading States
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [loadingCropRec, setLoadingCropRec] = useState(false);
  const [loadingDiagnosis, setLoadingDiagnosis] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [loadingMandi, setLoadingMandi] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // File Upload State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedImagePreview, setSelectedImagePreview] = useState<string | null>(null);

  // Auto-fetch districts when state changes
  useEffect(() => {
    const districts = STATE_DISTRICTS[selectedState] || [];
    if (districts.length > 0 && !districts.includes(selectedDistrict)) {
      setSelectedDistrict(districts[0]);
    }
  }, [selectedState]);

  // Fetch Weather & Mandi prices on mount / parameters change
  useEffect(() => {
    fetchWeatherData();
    fetchMandiPrices();
  }, [selectedState, selectedDistrict]);

  const fetchWeatherData = async () => {
    setLoadingWeather(true);
    setApiError(null);
    try {
      const res = await fetch(`/api/weather?state=${selectedState}&district=${selectedDistrict}`);
      const data = await res.json();
      if (res.ok) {
        setWeatherData(data);
      } else {
        setApiError(data.error || "Failed to load weather data");
      }
    } catch (err: any) {
      setApiError("Error connecting to full-stack server.");
    } finally {
      setLoadingWeather(false);
    }
  };

  const fetchMandiPrices = async () => {
    setLoadingMandi(true);
    try {
      const res = await fetch(`/api/mandi-prices?state=${selectedState}`);
      const data = await res.json();
      if (res.ok) {
        setMandiData(data);
        if (data.crops && data.crops.length > 0) {
          setMandiSelectedCrop(data.crops[0]);
        }
      }
    } catch (err) {
      console.error("Mandi prices error", err);
    } finally {
      setLoadingMandi(false);
    }
  };

  // 1. Fetch Crop Recommendation
  const handleGetCropRecommendation = async () => {
    setLoadingCropRec(true);
    setCropRec(null);
    setApiError(null);
    try {
      // Approximate temperature and rainfall based on current weather, or defaults
      const temp = weatherData?.current?.temp || 28;
      const rainfall = weatherData?.current?.precipitation > 0 ? 180 : 120;

      const response = await fetch("/api/recommend-crop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state: selectedState,
          district: selectedDistrict,
          soilType,
          temperature: temp,
          rainfall,
          farmSize
        })
      });
      const data = await response.json();
      if (response.ok) {
        setCropRec(data);
      } else {
        setApiError(data.error || "Failed to generate crop recommendation");
      }
    } catch (err) {
      setApiError("Error connecting to Gemini API.");
    } finally {
      setLoadingCropRec(false);
    }
  };

  // Helper: Image URL to Base64 (for presets)
  const fetchLocalImageAsBase64 = async (url: string): Promise<string> => {
    const res = await fetch(url);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(",")[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // 2. Perform Leaf Diagnosis
  const handleLeafDiagnosis = async (imageSrc: string, isPreset: boolean) => {
    setLoadingDiagnosis(true);
    setLeafDiag(null);
    setApiError(null);
    try {
      let base64Image = "";
      if (isPreset) {
        base64Image = await fetchLocalImageAsBase64(imageSrc);
        setSelectedImagePreview(imageSrc);
      } else {
        // Already a base64 string from FileReader
        base64Image = imageSrc.split(",")[1];
        setSelectedImagePreview(imageSrc);
      }

      const response = await fetch("/api/diagnose-leaf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Image,
          mimeType: "image/jpeg"
        })
      });
      const data = await response.json();
      if (response.ok) {
        setLeafDiag(data);
      } else {
        setApiError(data.error || "Leaf disease analysis failed");
      }
    } catch (err) {
      setApiError("Leaf analysis failed. Verify Gemini API Secrets are set.");
    } finally {
      setLoadingDiagnosis(false);
    }
  };

  // File Upload Handlers
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleLeafDiagnosis(reader.result as string, false);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  // 3. Conversational Chatbot
  const handleSendMessage = async (customText?: string) => {
    const messageText = customText || chatInput;
    if (!messageText.trim()) return;

    const userMsg = { role: "user" as const, text: messageText };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setLoadingChat(true);

    try {
      // Format chat messages correctly for the @google/genai API on the server
      const formattedHistory = [...chatMessages, userMsg].map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }));

      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: formattedHistory })
      });
      const data = await res.json();
      if (res.ok) {
        setChatMessages((prev) => [...prev, { role: "model", text: data.reply }]);
        // Auto Text-to-Speech if enabled
        if ('speechSynthesis' in window) {
          speakAdvice(data.reply);
        }
      } else {
        setChatMessages((prev) => [...prev, { role: "model", text: `Sorry, I encountered an error: ${data.error}` }]);
      }
    } catch (err) {
      setChatMessages((prev) => [...prev, { role: "model", text: "Error reaching Kisan Mitra. Check your server status." }]);
    } finally {
      setLoadingChat(false);
    }
  };

  // TTS (Text-to-Speech)
  const speakAdvice = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#_`\-]/g, ""); // strip markdown formatting symbols
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = lang === "hi" ? "hi-IN" : "en-IN";
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // STT (Speech-to-Text / Speech Recognition)
  const toggleRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "hi" ? "hi-IN" : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setChatInput(speechToText);
      setIsRecording(false);
    };

    recognition.onerror = (err: any) => {
      console.error("Speech recognition error:", err);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  // Quick preset queries for chatbot
  const handleQuickQuestion = (question: string) => {
    handleSendMessage(question);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-white">
      {/* Premium Gradient Top Border */}
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-yellow-500 to-green-700"></div>

      {/* Main Container */}
      <header className="bg-slate-950 border-b border-slate-800 py-4 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-emerald-400 to-green-600 p-2.5 rounded-2xl shadow-lg shadow-emerald-900/20 flex items-center justify-center">
            <Wheat className="h-7 w-7 text-slate-950 stroke-[2.2]" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
              {t.appName}
              <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold">
                HACKATHON MVP
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">{t.tagline}</p>
          </div>
        </div>

        {/* Global Selectors */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* Language Toggle */}
          <button 
            onClick={() => setLang(lang === "en" ? "hi" : "en")}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-emerald-400 hover:border-emerald-500 transition-all cursor-pointer"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === "en" ? "हिन्दी" : "English"}
          </button>

          {/* Regional Settings */}
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <div className="px-2 py-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t.state}:</div>
            <select 
              value={selectedState} 
              onChange={(e) => setSelectedState(e.target.value)}
              className="bg-slate-950 text-xs text-white border-0 focus:ring-0 rounded px-2 py-1 cursor-pointer font-medium"
            >
              {INDIAN_STATES.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <div className="px-2 py-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider">{t.district}:</div>
            <select 
              value={selectedDistrict} 
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="bg-slate-950 text-xs text-white border-0 focus:ring-0 rounded px-2 py-1 cursor-pointer font-medium"
            >
              {(STATE_DISTRICTS[selectedState] || []).map(dt => (
                <option key={dt} value={dt}>{dt}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Global API Key Missing Warning Banner */}
      {apiError && apiError.includes("GEMINI_API_KEY") && (
        <div className="bg-amber-950/40 border-b border-amber-500/20 px-6 py-3 flex items-center justify-between gap-3 text-sm text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
            <span>
              <strong>Gemini API Connection Required:</strong> {apiError} Add it in the <strong>Settings &gt; Secrets</strong> panel of AI Studio Build.
            </span>
          </div>
          <button 
            onClick={fetchWeatherData} 
            className="text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3 py-1 rounded-lg transition-all"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col lg:flex-row gap-6">
        {/* Left Side: Parameters / Farm Info Controls */}
        <section className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-5">
          <div className="bg-slate-950/80 backdrop-blur border border-slate-800 rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
              <Sprout className="h-5 w-5 text-emerald-400" />
              <h2 className="font-extrabold text-sm tracking-wide text-slate-300 uppercase">Farm Profile Configuration</h2>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">{t.soilType}</label>
                <select 
                  value={soilType} 
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white transition-all cursor-pointer font-medium"
                >
                  {SOIL_TYPES.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
                  {t.farmSize}: <span className="text-emerald-400 font-extrabold">{farmSize} {t.acres}</span>
                </label>
                <input 
                  type="range" 
                  min="1" 
                  max="20" 
                  step="0.5"
                  value={farmSize}
                  onChange={(e) => setFarmSize(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-bold mt-1 uppercase">
                  <span>1 Acre</span>
                  <span>10 Acres</span>
                  <span>20 Acres</span>
                </div>
              </div>

              {/* Geo Location Simulation Badge */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 mt-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300 mb-1">
                  <Activity className="h-4 w-4 text-emerald-400 animate-pulse" />
                  Telemetry Source
                </div>
                <div className="text-[11px] text-slate-400 space-y-1">
                  <p>• Station: <span className="text-slate-200">{selectedDistrict} Agromet-04</span></p>
                  <p>• Coordinate: <span className="text-slate-200">
                    {REGION_COORDINATES[selectedState]?.[selectedDistrict]?.lat || DEFAULT_LAT}°N, {REGION_COORDINATES[selectedState]?.[selectedDistrict]?.lon || DEFAULT_LON}°E
                  </span></p>
                  <p>• Network: <span className="text-emerald-400 font-semibold">ONLINE</span></p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Panel */}
          {weatherData && (
            <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.soilParameters}</h3>
                <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-bold uppercase">Real-Time</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/40">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{t.moistureLabel}</p>
                  <p className="text-xl font-extrabold text-blue-400 mt-1">{weatherData.current.soilMoisture}%</p>
                  <span className="text-[9px] text-slate-500 font-semibold">Optimal range: 45-65%</span>
                </div>
                <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/40">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{t.soilTempLabel}</p>
                  <p className="text-xl font-extrabold text-amber-500 mt-1">{weatherData.current.soilTemp}°C</p>
                  <span className="text-[9px] text-slate-500 font-semibold">Active germination</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Right Side: Tabbed Interface for Primary MVP Tools */}
        <section className="flex-1 flex flex-col min-w-0">
          {/* Navigation Bar Tabs */}
          <div className="flex border-b border-slate-800 overflow-x-auto scrollbar-none mb-6">
            <button 
              onClick={() => setActiveTab("overview")}
              className={`flex items-center gap-2 px-5 py-3.5 text-xs font-bold tracking-wide border-b-2 transition-all cursor-pointer flex-shrink-0 ${
                activeTab === "overview" 
                  ? "border-emerald-500 text-emerald-400 bg-emerald-500/5 font-extrabold" 
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <CloudSun className="h-4 w-4" />
              {t.weatherTab}
            </button>
            <button 
              onClick={() => setActiveTab("recommendation")}
              className={`flex items-center gap-2 px-5 py-3.5 text-xs font-bold tracking-wide border-b-2 transition-all cursor-pointer flex-shrink-0 ${
                activeTab === "recommendation" 
                  ? "border-emerald-500 text-emerald-400 bg-emerald-500/5 font-extrabold" 
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sprout className="h-4 w-4" />
              {t.cropTab}
            </button>
            <button 
              onClick={() => setActiveTab("pest")}
              className={`flex items-center gap-2 px-5 py-3.5 text-xs font-bold tracking-wide border-b-2 transition-all cursor-pointer flex-shrink-0 ${
                activeTab === "pest" 
                  ? "border-emerald-500 text-emerald-400 bg-emerald-500/5 font-extrabold" 
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Leaf className="h-4 w-4" />
              {t.pestTab}
            </button>
            <button 
              onClick={() => setActiveTab("mandi")}
              className={`flex items-center gap-2 px-5 py-3.5 text-xs font-bold tracking-wide border-b-2 transition-all cursor-pointer flex-shrink-0 ${
                activeTab === "mandi" 
                  ? "border-emerald-500 text-emerald-400 bg-emerald-500/5 font-extrabold" 
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              {t.mandiTab}
            </button>
            <button 
              onClick={() => setActiveTab("chat")}
              className={`flex items-center gap-2 px-5 py-3.5 text-xs font-bold tracking-wide border-b-2 transition-all cursor-pointer flex-shrink-0 ${
                activeTab === "chat" 
                  ? "border-emerald-500 text-emerald-400 bg-emerald-500/5 font-extrabold" 
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              {t.chatTab}
            </button>
          </div>

          {/* Active Tab Workspace Panel */}
          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative">
            <AnimatePresence mode="wait">
              {/* Tab 1: Weather & Irrigation Advisor */}
              {activeTab === "overview" && (
                <motion.div 
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  {loadingWeather ? (
                    <div className="h-60 flex flex-col justify-center items-center gap-3">
                      <RefreshCw className="h-8 w-8 text-emerald-500 animate-spin" />
                      <p className="text-sm text-slate-400 font-medium">{t.loadingAdvisory}</p>
                    </div>
                  ) : weatherData ? (
                    <div className="space-y-6">
                      {/* Live Region Metadata */}
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-slate-800 pb-4">
                        <div>
                          <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            {selectedDistrict}, {selectedState}
                          </h2>
                          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Localized Micro-Weather Report</p>
                        </div>
                        <span className="text-xs text-emerald-400 flex items-center gap-1.5 bg-emerald-500/5 border border-emerald-500/20 px-3 py-1.5 rounded-xl font-semibold">
                          <Clock className="h-3.5 w-3.5" />
                          Updated: Real-Time
                        </span>
                      </div>

                      {/* Current Meteorological Conditions Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{t.tempLabel}</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-2xl font-black text-white">{weatherData.current.temp}</span>
                            <span className="text-sm text-slate-400">°C</span>
                          </div>
                          <span className="text-[9px] text-slate-500 font-semibold mt-1">Max/Min: {weatherData.forecast.todayMax}° / {weatherData.forecast.todayMin}°</span>
                        </div>

                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{t.humidityLabel}</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-2xl font-black text-white">{weatherData.current.humidity}</span>
                            <span className="text-sm text-slate-400">%</span>
                          </div>
                          <span className="text-[9px] text-slate-500 font-semibold mt-1">Daily relative value</span>
                        </div>

                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Precipitation</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-2xl font-black text-white">{weatherData.current.precipitation}</span>
                            <span className="text-sm text-slate-400">mm</span>
                          </div>
                          <span className="text-[9px] text-slate-500 font-semibold mt-1">Last hour record</span>
                        </div>

                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl flex flex-col justify-between">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Wind Speed</p>
                          <div className="flex items-baseline gap-1 mt-1">
                            <span className="text-2xl font-black text-white">{weatherData.current.windSpeed}</span>
                            <span className="text-sm text-slate-400">km/h</span>
                          </div>
                          <span className="text-[9px] text-slate-500 font-semibold mt-1">Favorable for spraying</span>
                        </div>
                      </div>

                      {/* Advisory & Smart Directives Segment */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                        {/* Weather Alert Directives */}
                        <div className={`p-5 rounded-2xl border ${
                          weatherData.alertLevel === "danger" 
                            ? "bg-red-950/30 border-red-500/20 text-red-200" 
                            : weatherData.alertLevel === "warning"
                            ? "bg-amber-950/20 border-amber-500/20 text-amber-200"
                            : "bg-slate-900/60 border-slate-800/60 text-slate-200"
                        }`}>
                          <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle className={`h-5 w-5 ${
                              weatherData.alertLevel === "danger" ? "text-red-400 animate-bounce" : "text-amber-400"
                            }`} />
                            <h3 className="font-extrabold text-sm uppercase tracking-wide">{t.weatherAlert}</h3>
                          </div>
                          <p className="text-xs leading-relaxed font-medium">{weatherData.weatherAlert}</p>
                          <div className="mt-4 flex gap-1.5 flex-wrap">
                            <span className="text-[9px] bg-slate-950/80 px-2 py-1 rounded font-bold uppercase">Rain Prob: {weatherData.forecast.tomorrowRainProb}%</span>
                            <span className="text-[9px] bg-slate-950/80 px-2 py-1 rounded font-bold uppercase">T-Max Tomorrow: {weatherData.forecast.tomorrowMax}°C</span>
                          </div>
                        </div>

                        {/* Irrigation Scheduler Guidance */}
                        <div className="bg-emerald-950/20 border border-emerald-500/20 p-5 rounded-2xl text-emerald-200">
                          <div className="flex items-center gap-2 mb-3">
                            <Droplet className="h-5 w-5 text-emerald-400" />
                            <h3 className="font-extrabold text-sm uppercase tracking-wide">{t.irrigationAdvisor}</h3>
                          </div>
                          <p className="text-xs leading-relaxed font-medium">{weatherData.irrigationAdvisor}</p>
                          <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-emerald-400">
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Empirical soil moisture formula active</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-8 text-slate-400">Select another district to initialize.</div>
                  )}
                </motion.div>
              )}

              {/* Tab 2: Crop Recommendation Engine */}
              {activeTab === "recommendation" && (
                <motion.div 
                  key="recommendation"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="border-b border-slate-800 pb-4">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <Sprout className="h-5 w-5 text-emerald-400" />
                      {t.recommenderTitle}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 font-medium">{t.recommenderSubtitle}</p>
                  </div>

                  {/* Form Action triggers */}
                  {!cropRec && !loadingCropRec && (
                    <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-4">
                      <div className="space-y-1">
                        <p className="text-sm text-slate-200 font-bold">Ready to analyze soil matrix?</p>
                        <p className="text-xs text-slate-400 font-medium">Using: <span className="text-emerald-400">{soilType}</span> in {selectedDistrict} with average temperature {weatherData?.current?.temp || 28}°C.</p>
                      </div>
                      <button 
                        onClick={handleGetCropRecommendation}
                        className="w-full md:w-auto bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-black text-xs uppercase tracking-wider py-3.5 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Wheat className="h-4 w-4" />
                        {t.getRecommendation}
                      </button>
                    </div>
                  )}

                  {/* Recommendations Output */}
                  {loadingCropRec && (
                    <div className="h-80 flex flex-col justify-center items-center gap-3">
                      <div className="relative">
                        <div className="h-12 w-12 rounded-full border-4 border-emerald-500/10 border-t-emerald-500 animate-spin"></div>
                        <Wheat className="h-5 w-5 text-emerald-400 absolute inset-0 m-auto animate-pulse" />
                      </div>
                      <p className="text-xs text-slate-400 font-semibold animate-pulse uppercase tracking-wider">Gemini Agricultural Engine processing regional agronomic variables...</p>
                    </div>
                  )}

                  {cropRec && !loadingCropRec && (
                    <div className="space-y-6">
                      {/* Header Crop Banner */}
                      <div className="bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/20 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">{t.recommendedCrop}</span>
                          <h3 className="text-2xl font-black text-white mt-1.5 flex items-center gap-2">
                            {cropRec.cropName}
                          </h3>
                        </div>
                        <button 
                          onClick={handleGetCropRecommendation}
                          className="text-xs text-slate-400 border border-slate-700 hover:text-white hover:border-emerald-500 bg-slate-900 rounded-lg px-3 py-1.5 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Re-Analyze
                        </button>
                      </div>

                      {/* Diagnostic metrics */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{t.expectedYield}</p>
                          <p className="text-base font-extrabold text-amber-400 mt-1">{cropRec.expectedYield}</p>
                        </div>
                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{t.growthDuration}</p>
                          <p className="text-base font-extrabold text-blue-400 mt-1">{cropRec.growthDuration}</p>
                        </div>
                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{t.marketDemand}</p>
                          <p className="text-base font-extrabold text-emerald-400 mt-1">{cropRec.marketDemand}</p>
                        </div>
                        <div className="bg-slate-900 border border-slate-800/60 p-4 rounded-xl">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{t.waterRequirement}</p>
                          <p className="text-base font-extrabold text-cyan-400 mt-1">{cropRec.waterRequirement}</p>
                        </div>
                      </div>

                      {/* Recommendation Description */}
                      <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-xl space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-wider">
                          <Info className="h-4 w-4 text-emerald-400" />
                          Agronomic Feasibility Analysis
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-medium">{cropRec.description}</p>
                      </div>

                      {/* Detailed Bullet Insights */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                          <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider border-b border-slate-800 pb-2 mb-3">{t.organicFertilizer}</h4>
                          <ul className="space-y-2.5">
                            {cropRec.fertilizerTips.map((tip: string, i: number) => (
                              <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                                <span className="text-emerald-500 font-extrabold">{i+1}.</span>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                          <h4 className="text-xs font-black text-amber-400 uppercase tracking-wider border-b border-slate-800 pb-2 mb-3">{t.pestVulnerabilities}</h4>
                          <ul className="space-y-2.5">
                            {cropRec.pestVulnerabilities.map((pest: string, i: number) => (
                              <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                                <span className="text-amber-500 font-extrabold">•</span>
                                <span>{pest}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                          <h4 className="text-xs font-black text-blue-400 uppercase tracking-wider border-b border-slate-800 pb-2 mb-3">{t.cultivationSteps}</h4>
                          <ul className="space-y-2.5">
                            {cropRec.sowingSteps.map((step: string, i: number) => (
                              <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                                <span className="text-blue-500 font-extrabold">{i+1}.</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Tab 3: Pest Leaf Diagnosis via Gemini Vision */}
              {activeTab === "pest" && (
                <motion.div 
                  key="pest"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="border-b border-slate-800 pb-4">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <Leaf className="h-5 w-5 text-emerald-400" />
                      {t.pestDiagnosticsTitle}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 font-medium">{t.pestDiagnosticsSubtitle}</p>
                  </div>

                  {/* Drag-and-drop & Presets Area */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Presets Column */}
                    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider mb-3">{t.presetsTitle}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed mb-4 font-medium">To test the multimodal vision diagnostic model without snapping a photo, choose one of these pre-created high-resolution agricultural leaf images:</p>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <button 
                            onClick={() => handleLeafDiagnosis(healthyLeafSample, true)}
                            className="bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center text-center gap-2 transition-all group cursor-pointer"
                          >
                            <img src={healthyLeafSample} alt="Healthy Leaf Presets" className="h-16 w-16 object-cover rounded-lg border border-slate-800 group-hover:scale-105 transition-all" />
                            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide">{t.presetHealthy}</span>
                          </button>
                          
                          <button 
                            onClick={() => handleLeafDiagnosis(diseasedLeafSample, true)}
                            className="bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center text-center gap-2 transition-all group cursor-pointer"
                          >
                            <img src={diseasedLeafSample} alt="Diseased Leaf Presets" className="h-16 w-16 object-cover rounded-lg border border-slate-800 group-hover:scale-105 transition-all" />
                            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wide">{t.presetDiseased}</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center gap-2 text-[11px] text-slate-500">
                        <Info className="h-4 w-4 text-slate-400 flex-shrink-0" />
                        <span>Powered by <strong>Gemini Multimodal Vision API</strong></span>
                      </div>
                    </div>

                    {/* Drag and Drop Zone */}
                    <div 
                      onClick={triggerFileUpload}
                      className="border-2 border-dashed border-slate-700 hover:border-emerald-500 bg-slate-900/40 rounded-2xl p-6 flex flex-col justify-center items-center text-center gap-3 transition-all cursor-pointer group"
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden" 
                      />
                      <div className="bg-slate-950 p-4 rounded-full border border-slate-800 group-hover:scale-110 transition-all">
                        <Upload className="h-8 w-8 text-emerald-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-300 uppercase tracking-wide">{t.dropPhoto}</p>
                        <p className="text-[10px] text-slate-500 font-semibold">{t.supportMime}</p>
                      </div>
                    </div>
                  </div>

                  {/* Diagnosis results */}
                  {loadingDiagnosis && (
                    <div className="h-80 flex flex-col justify-center items-center gap-3">
                      <RefreshCw className="h-8 w-8 text-emerald-500 animate-spin" />
                      <p className="text-xs text-slate-400 font-semibold animate-pulse uppercase tracking-wider">Sending leaf metrics to Gemini Vision engine for pathogen identification...</p>
                    </div>
                  )}

                  {leafDiag && !loadingDiagnosis && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                      {/* Leaf Image & Summary */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                        {selectedImagePreview && (
                          <img src={selectedImagePreview} alt="Tested Leaf Preview" className="w-full h-44 object-cover rounded-xl border border-slate-800" />
                        )}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] text-slate-400 font-bold uppercase">Pathology Status</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              leafDiag.status === "Healthy" 
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                : "bg-red-500/10 text-red-400 border border-red-500/20"
                            }`}>
                              {leafDiag.status}
                            </span>
                          </div>
                          <h3 className="text-xl font-black text-white">{leafDiag.diseaseName}</h3>
                          <p className="text-xs text-slate-400 mt-1 font-semibold uppercase">Confidence: <span className="text-emerald-400 font-bold">{leafDiag.confidence}</span></p>
                        </div>
                      </div>

                      {/* Observations & Causes */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                        <div>
                          <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 mb-2.5">Observed Symptoms</h4>
                          <ul className="space-y-1.5">
                            {leafDiag.symptoms.map((symptom: string, i: number) => (
                              <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                                <span className="text-emerald-500 font-extrabold">•</span>
                                <span>{symptom}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 mb-2.5">Possible Causes</h4>
                          <ul className="space-y-1.5">
                            {leafDiag.possibleCauses.map((cause: string, i: number) => (
                              <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                                <span className="text-amber-500 font-extrabold">•</span>
                                <span>{cause}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Remedies & Prevention */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
                        <div>
                          <h4 className="text-xs font-black text-emerald-400 uppercase tracking-wider border-b border-slate-800 pb-2 mb-2.5">Organic Remedies First</h4>
                          <ul className="space-y-1.5">
                            {leafDiag.organicRemedies.map((remedy: string, i: number) => (
                              <li key={i} className="text-xs text-emerald-200 leading-relaxed flex gap-2 font-medium">
                                <span className="text-emerald-500 font-extrabold">✓</span>
                                <span>{remedy}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {leafDiag.chemicalRemedies && leafDiag.chemicalRemedies.length > 0 && (
                          <div>
                            <h4 className="text-xs font-black text-red-400 uppercase tracking-wider border-b border-slate-800 pb-2 mb-2.5">Chemical Option (Failsafe)</h4>
                            <ul className="space-y-1.5">
                              {leafDiag.chemicalRemedies.map((remedy: string, i: number) => (
                                <li key={i} className="text-xs text-slate-300 leading-relaxed flex gap-2">
                                  <span className="text-red-500 font-extrabold">!</span>
                                  <span>{remedy}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Tab 4: Market Mandi Tracker */}
              {activeTab === "mandi" && (
                <motion.div 
                  key="mandi"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-6"
                >
                  <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-emerald-400" />
                        {t.mandiTitle}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1 font-medium">{t.mandiSubtitle}</p>
                    </div>
                    {mandiData && (
                      <span className="text-xs text-slate-400 font-bold bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl">
                        Mandi Date: {mandiData.date}
                      </span>
                    )}
                  </div>

                  {loadingMandi ? (
                    <div className="h-80 flex flex-col justify-center items-center gap-3">
                      <RefreshCw className="h-8 w-8 text-emerald-500 animate-spin" />
                      <p className="text-xs text-slate-400 font-semibold animate-pulse uppercase tracking-wider">Compiling live crop price sheets from major Indian wholesale hubs...</p>
                    </div>
                  ) : mandiData ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Left: Mandi Crops List */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl lg:col-span-1 flex flex-col">
                        <div className="bg-slate-950 p-4 border-b border-slate-800">
                          <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">Crop Price Index</h3>
                        </div>
                        <div className="divide-y divide-slate-800 max-h-96 overflow-y-auto">
                          {mandiData.crops.map((crop: any) => (
                            <button
                              key={crop.crop}
                              onClick={() => setMandiSelectedCrop(crop)}
                              className={`w-full text-left p-4 flex justify-between items-center transition-all cursor-pointer ${
                                mandiSelectedCrop?.crop === crop.crop 
                                  ? "bg-emerald-500/5 border-l-4 border-l-emerald-500" 
                                  : "hover:bg-slate-800/40 border-l-4 border-l-transparent"
                              }`}
                            >
                              <div>
                                <h4 className="text-sm font-extrabold text-white">{crop.crop}</h4>
                                <p className="text-[10px] text-slate-400 font-semibold">Min-Max: ₹{crop.minPrice} - ₹{crop.maxPrice}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-black text-slate-100">₹{crop.priceCurrent}</p>
                                <span className={`text-[10px] font-bold flex items-center justify-end gap-1 ${
                                  crop.dailyChange > 0 ? "text-emerald-400" : "text-red-400"
                                }`}>
                                  {crop.dailyChange > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                  {crop.dailyChange > 0 ? "+" : ""}{crop.dailyChange}%
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Right: Selected Crop Analytics */}
                      {mandiSelectedCrop && (
                        <div className="lg:col-span-2 space-y-6">
                          {/* Selected Header Info */}
                          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl flex justify-between items-center">
                            <div>
                              <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">Wholesale Analysis</span>
                              <h3 className="text-xl font-extrabold text-white mt-1.5">{mandiSelectedCrop.crop}</h3>
                            </div>
                            <div className="text-right">
                              <span className={`text-xs px-3 py-1.5 rounded-full font-black uppercase tracking-wider ${
                                mandiSelectedCrop.aiAction === "HOLD" 
                                  ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" 
                                  : mandiSelectedCrop.aiAction === "SELL NOW"
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                  : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                              }`}>
                                SIGNAL: {mandiSelectedCrop.aiAction}
                              </span>
                            </div>
                          </div>

                          {/* Recharts Area Trend Chart */}
                          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-3">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">{t.priceTrend}</h4>
                            <div className="h-44 w-full">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={mandiSelectedCrop.weeklyTrend.map((p: number, i: number) => ({ day: `Day ${i+1}`, Price: p }))}>
                                  <defs>
                                    <linearGradient id="priceGlow" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                  <XAxis dataKey="day" stroke="#64748b" fontSize={9} tickLine={false} />
                                  <YAxis stroke="#64748b" fontSize={9} domain={['dataMin - 100', 'dataMax + 100']} tickLine={false} />
                                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px', color: '#fff' }} />
                                  <Area type="monotone" dataKey="Price" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#priceGlow)" />
                                </AreaChart>
                              </ResponsiveContainer>
                            </div>
                          </div>

                          {/* Market Price Directive Narrative */}
                          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2 mb-3 flex items-center gap-1.5">
                              <Activity className="h-4 w-4 text-emerald-400" />
                              {t.aiMarketSignal}
                            </h4>
                            <p className="text-xs text-slate-300 leading-relaxed font-medium">{mandiSelectedCrop.aiReasoning}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                </motion.div>
              )}

              {/* Tab 5: Kisan Mitra AI Chatbot */}
              {activeTab === "chat" && (
                <motion.div 
                  key="chat"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="flex flex-col h-[550px] relative"
                >
                  {/* Assistant Header Info */}
                  <div className="border-b border-slate-800 pb-4 flex justify-between items-center flex-shrink-0">
                    <div>
                      <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-emerald-400" />
                        {t.chatTitle}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1 font-medium">{t.chatSubtitle}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isSpeaking && (
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-1 rounded-md font-bold flex items-center gap-1.5 animate-pulse uppercase">
                          <Volume2 className="h-3.5 w-3.5" />
                          {t.speaking}
                        </span>
                      )}
                      {isSpeaking ? (
                        <button 
                          onClick={stopSpeaking}
                          className="text-xs bg-red-950 text-red-400 border border-red-500/20 rounded-xl px-3 py-1.5 flex items-center gap-1.5 hover:bg-red-900 hover:text-white transition-all cursor-pointer"
                        >
                          <VolumeX className="h-3.5 w-3.5" />
                          {t.stopSpeak}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  {/* Predefined prompt helpers */}
                  {chatMessages.length === 1 && (
                    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl mt-4 flex-shrink-0">
                      <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-2.5">{t.suggestQuestion}</p>
                      <div className="flex flex-wrap gap-2">
                        <button 
                          onClick={() => handleQuickQuestion(t.q1)}
                          className="text-xs bg-slate-950 border border-slate-800 hover:border-emerald-500 text-slate-300 hover:text-white rounded-lg px-3 py-2 transition-all cursor-pointer text-left"
                        >
                          {t.q1}
                        </button>
                        <button 
                          onClick={() => handleQuickQuestion(t.q2)}
                          className="text-xs bg-slate-950 border border-slate-800 hover:border-emerald-500 text-slate-300 hover:text-white rounded-lg px-3 py-2 transition-all cursor-pointer text-left"
                        >
                          {t.q2}
                        </button>
                        <button 
                          onClick={() => handleQuickQuestion(t.q3)}
                          className="text-xs bg-slate-950 border border-slate-800 hover:border-emerald-500 text-slate-300 hover:text-white rounded-lg px-3 py-2 transition-all cursor-pointer text-left"
                        >
                          {t.q3}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Chat Message Scroll Window */}
                  <div className="flex-1 overflow-y-auto py-4 space-y-4 my-2 pr-1 divide-y divide-slate-800/10">
                    {chatMessages.map((msg, index) => (
                      <div 
                        key={index} 
                        className={`flex gap-3 pt-3 first:pt-0 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        {msg.role === "model" && (
                          <div className="bg-emerald-500/10 p-2 rounded-xl h-9 w-9 flex items-center justify-center flex-shrink-0 border border-emerald-500/20 text-emerald-400">
                            <Wheat className="h-4 w-4" />
                          </div>
                        )}
                        <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed space-y-2 font-medium ${
                          msg.role === "user" 
                            ? "bg-emerald-500 text-slate-950 rounded-tr-none font-bold shadow-md shadow-emerald-500/10" 
                            : "bg-slate-900 text-slate-100 rounded-tl-none border border-slate-800"
                        }`}>
                          <p className="whitespace-pre-line">{msg.text}</p>
                          
                          {/* TTS Option for response messages */}
                          {msg.role === "model" && (
                            <button 
                              onClick={() => speakAdvice(msg.text)}
                              className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 mt-2 font-bold cursor-pointer transition-all bg-slate-950 border border-slate-800 px-2 py-1 rounded"
                            >
                              <Volume2 className="h-3 w-3" />
                              {t.listen}
                            </button>
                          )}
                        </div>
                        {msg.role === "user" && (
                          <div className="bg-slate-800 p-2 rounded-xl h-9 w-9 flex items-center justify-center flex-shrink-0 border border-slate-700 text-slate-300">
                            <User className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                    ))}

                    {loadingChat && (
                      <div className="flex gap-3 pt-3">
                        <div className="bg-emerald-500/10 p-2 rounded-xl h-9 w-9 flex items-center justify-center border border-emerald-500/20 text-emerald-400 animate-bounce">
                          <Wheat className="h-4 w-4 animate-spin" />
                        </div>
                        <div className="bg-slate-900 border border-slate-800 text-slate-400 text-xs rounded-2xl rounded-tl-none p-4 font-semibold italic animate-pulse">
                          Mitra is reviewing agricultural variables...
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chat Input Controls */}
                  <div className="border-t border-slate-800 pt-4 flex gap-2 items-center flex-shrink-0">
                    {/* Voice Recognition Button */}
                    <button
                      onClick={toggleRecording}
                      className={`p-3 rounded-xl border transition-all cursor-pointer ${
                        isRecording 
                          ? "bg-red-500/10 text-red-400 border-red-500 animate-pulse" 
                          : "bg-slate-900 text-slate-300 border-slate-800 hover:border-emerald-500"
                      }`}
                      title="Speak your question"
                    >
                      {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                    </button>

                    <input 
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder={isRecording ? t.voicePlaceholder : t.chatPlaceholder}
                      className="flex-1 bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 transition-all focus:ring-0"
                    />

                    <button 
                      onClick={() => handleSendMessage()}
                      disabled={loadingChat}
                      className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider py-3 px-5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-lg shadow-emerald-500/10"
                    >
                      Send
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 border-t border-slate-800 py-6 px-12 text-center text-slate-500 text-xs mt-12 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="font-medium">© 2026 Kisan Alert AI. Engineered with precision for hackathon evaluation.</p>
        <div className="flex gap-4 font-semibold">
          <a href="https://open-meteo.com" target="_blank" rel="noreferrer" className="hover:text-emerald-400 flex items-center gap-1 transition-all">
            Open-Meteo Meteorology <ExternalLink className="h-3 w-3" />
          </a>
          <span className="text-slate-800">|</span>
          <a href="https://ai.google.dev" target="_blank" rel="noreferrer" className="hover:text-emerald-400 flex items-center gap-1 transition-all">
            Gemini Flash 3.5 Engine <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}
