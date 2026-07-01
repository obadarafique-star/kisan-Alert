import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable large JSON bodies for base64 image uploads
app.use(express.json({ limit: "20mb" }));

// Initialize Gemini Client Lazily/Safely
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY is not set. Please add it in the Secrets panel in AI Studio Settings.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Coordinate mappings for major Indian farming regions/districts
interface DistrictCoordinates {
  lat: number;
  lon: number;
}

const REGION_COORDINATES: Record<string, Record<string, DistrictCoordinates>> = {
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

// Fallback coordinates if state/district not matched
const DEFAULT_LAT = 22.564;
const DEFAULT_LON = 72.929;

// API 1: Fetch Weather & Soil Conditions from Open-Meteo
app.get("/api/weather", async (req, res) => {
  try {
    const state = req.query.state as string;
    const district = req.query.district as string;

    let lat = DEFAULT_LAT;
    let lon = DEFAULT_LON;

    if (state && district && REGION_COORDINATES[state]?.[district]) {
      const coords = REGION_COORDINATES[state][district];
      lat = coords.lat;
      lon = coords.lon;
    }

    // Call free Open-Meteo API
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=auto&forecast_days=3`;
    
    const weatherRes = await fetch(weatherUrl);
    if (!weatherRes.ok) {
      throw new Error("Failed to fetch weather from Open-Meteo");
    }

    const weatherData = await weatherRes.json();
    
    // Simulate realistic soil moisture and soil temperature based on current relative humidity and temperature
    const curTemp = weatherData.current.temperature_2m;
    const curHumidity = weatherData.current.relative_humidity_2m;
    const rainToday = weatherData.current.rain || 0;
    
    const simulatedSoilMoisture = Math.min(
      Math.max(Math.round((curHumidity * 0.4) + (rainToday * 10) + (Math.random() * 10)), 20), 
      95
    );
    const simulatedSoilTemp = Math.round(curTemp - 2 + (Math.random() * 2));

    // Determine irrigation warning & weather alert
    const willRainTomorrow = (weatherData.daily.precipitation_probability_max[1] || 0) > 40;
    const rainExpectedAmt = weatherData.daily.precipitation_sum[1] || 0;
    const rainTodayAmt = weatherData.daily.precipitation_sum[0] || 0;

    let irrigationAdvisor = "";
    let weatherAlert = "Normal conditions. Standard agricultural protocols apply.";
    let alertLevel: "normal" | "warning" | "danger" = "normal";

    if (rainTodayAmt > 10) {
      irrigationAdvisor = "Abundant rain observed today. Strictly delay irrigation to avoid root rot and nutrient runoff.";
      weatherAlert = `Heavy rain (${rainTodayAmt}mm) recorded today. Pause all sprayings and fertilizer treatments.`;
      alertLevel = "danger";
    } else if (willRainTomorrow && rainExpectedAmt > 5) {
      irrigationAdvisor = `Significant rain expected tomorrow (${rainExpectedAmt}mm, ${weatherData.daily.precipitation_probability_max[1]}% chance). Do not irrigate today; utilize nature's water.`;
      weatherAlert = `Rain forecasted tomorrow. Postpone any planned urea or pesticide sprays to avoid dilution.`;
      alertLevel = "warning";
    } else if (simulatedSoilMoisture < 35) {
      irrigationAdvisor = `Soil moisture is low (${simulatedSoilMoisture}%). Sowing/growing crops require irrigation. Recommend evening watering to minimize evaporation.`;
      weatherAlert = "Dry period. Ensure adequate hydration for shallow-root crops.";
      alertLevel = "warning";
    } else {
      irrigationAdvisor = `Soil moisture is optimal (${simulatedSoilMoisture}%). Standard watering loop maintained. Check crop-specific thresholds.`;
    }

    res.json({
      current: {
        temp: curTemp,
        humidity: curHumidity,
        precipitation: weatherData.current.precipitation,
        windSpeed: weatherData.current.wind_speed_10m,
        weatherCode: weatherData.current.weather_code,
        soilMoisture: simulatedSoilMoisture,
        soilTemp: simulatedSoilTemp,
      },
      forecast: {
        todayMax: weatherData.daily.temperature_2m_max[0],
        todayMin: weatherData.daily.temperature_2m_min[0],
        tomorrowMax: weatherData.daily.temperature_2m_max[1],
        tomorrowMin: weatherData.daily.temperature_2m_min[1],
        tomorrowRainProb: weatherData.daily.precipitation_probability_max[1] || 0,
      },
      irrigationAdvisor,
      weatherAlert,
      alertLevel
    });
  } catch (error: any) {
    console.error("Error fetching weather:", error);
    res.status(500).json({ error: error.message || "Internal server error during weather fetch" });
  }
});

// API 2: Crop Recommendation via Structured Gemini Output
app.post("/api/recommend-crop", async (req, res) => {
  try {
    const { state, district, soilType, temperature, rainfall, farmSize } = req.body;

    const prompt = `Recommend the single best crop to plant based on these parameters in India:
    - State: ${state || "Punjab"}
    - District: ${district || "Ludhiana"}
    - Soil Type: ${soilType || "Alluvial"}
    - Average Temperature: ${temperature || "28"}°C
    - Monthly Expected Rainfall: ${rainfall || "150"} mm
    - Farm Size: ${farmSize || "2"} Acres
    
    Please provide structured, expert-level agrarian insights in the requested JSON format. Include crop information, expected yield per acre, and customized agronomic instructions.`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "cropName",
            "expectedYield",
            "growthDuration",
            "marketDemand",
            "waterRequirement",
            "description",
            "fertilizerTips",
            "pestVulnerabilities",
            "sowingSteps"
          ],
          properties: {
            cropName: {
              type: Type.STRING,
              description: "The name of the recommended agricultural crop."
            },
            expectedYield: {
              type: Type.STRING,
              description: "Estimated crop yield (e.g. '2.5 - 3.2 tons per acre')."
            },
            growthDuration: {
              type: Type.STRING,
              description: "Duration of growth from sowing to harvest (e.g. '110-120 days')."
            },
            marketDemand: {
              type: Type.STRING,
              description: "Current market demand status: High, Medium, or Low."
            },
            waterRequirement: {
              type: Type.STRING,
              description: "Water dependency explanation (e.g. 'Moderate, requires 3 irrigations')."
            },
            description: {
              type: Type.STRING,
              description: "Agronomic reasoning explaining why this crop fits the soil and weather conditions perfectly."
            },
            fertilizerTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 structured recommendations for NPK fertilizer application (basal, tillering, jointing)."
            },
            pestVulnerabilities: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Common regional crop pests or diseases to monitor for this crop."
            },
            sowingSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Step-by-step planting, spacing, and crop management guidelines for the farmer."
            }
          }
        }
      }
    });

    const recommendation = JSON.parse(response.text || "{}");
    res.json(recommendation);
  } catch (error: any) {
    console.error("Crop Recommendation Error:", error);
    res.status(500).json({ error: error.message || "Internal server error during crop recommendation" });
  }
});

// API 3: Pest Leaf Diagnosis via Gemini Vision Multimodal API
app.post("/api/diagnose-leaf", async (req, res) => {
  try {
    const { image, mimeType } = req.body;

    if (!image) {
      return res.status(400).json({ error: "Missing image data" });
    }

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: image // Base64 representation
      }
    };

    const promptText = `Analyze this crop leaf photo. Diagnose if it is healthy or diseased.
    Identify the specific disease if present, or declare it healthy.
    Provide an agronomic analysis including symptoms, causes, organic remedies, and prevention tips.
    Output the final diagnosis in the requested JSON format.`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: {
        parts: [imagePart, { text: promptText }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "status",
            "diseaseName",
            "confidence",
            "symptoms",
            "possibleCauses",
            "organicRemedies",
            "chemicalRemedies",
            "preventionTips"
          ],
          properties: {
            status: {
              type: Type.STRING,
              description: "Can be either 'Healthy' or 'Diseased'."
            },
            diseaseName: {
              type: Type.STRING,
              description: "Name of the disease (e.g., 'Rust', 'Bacterial Spot', 'Leaf Blight', or 'None - Healthy Leaf')."
            },
            confidence: {
              type: Type.STRING,
              description: "Model's assessment confidence (e.g. '85%')."
            },
            symptoms: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Visual indicators observed on the leaf surface."
            },
            possibleCauses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Root pathogens, fungus, environmental moisture or pest vector."
            },
            organicRemedies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Natural remedies (e.g., neem oil spray, baking soda mix, crop sanitation)."
            },
            chemicalRemedies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Chemical cures / fungicide recommendations if severity increases."
            },
            preventionTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "How to avoid this infection in future plantings (e.g., crop rotation, balanced nitrogen)."
            }
          }
        }
      }
    });

    const diagnosis = JSON.parse(response.text || "{}");
    res.json(diagnosis);
  } catch (error: any) {
    console.error("Leaf Diagnosis Error:", error);
    res.status(500).json({ error: error.message || "Internal server error during leaf diagnosis" });
  }
});

// API 4: Interactive Agricultural Chatbot (Kisan Mitra)
app.post("/api/chatbot", async (req, res) => {
  try {
    const { messages } = req.body; // Array of { role: 'user'|'model', parts: [{ text: ... }] }

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array" });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: messages,
      config: {
        systemInstruction: `You are 'Kisan Mitra' (Farmer's Friend), an expert agricultural AI assistant.
        Your goal is to provide clear, actionable, friendly, and practical farming advice in India.
        You understand crops, soil nutrients, pests, weather conditions, water conservation, organic fertilizer prep (like Jeevamrutha), and government schemes (PM-KISAN, crop insurance, etc.).
        Keep your advice highly structured, using bullet points or steps.
        If the farmer speaks in Hindi, respond in clean, empathetic Hindi or Hinglish. If they speak in English or other languages, match their language.
        Always suggest organic alternatives first, and chemical options only as secondary remedies.`
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Chatbot Error:", error);
    res.status(500).json({ error: error.message || "Internal server error in Kisan Mitra assistant" });
  }
});

// API 5: Daily Market Mandi Prices Dashboard & Price Trends
app.get("/api/mandi-prices", async (req, res) => {
  try {
    const selectedState = (req.query.state as string) || "Punjab";

    // Standard baseline prices (INR per Quintal, i.e. 100 kg) for major Indian crops
    const BASELINE_CROPS = [
      { crop: "Wheat", priceBase: 2450, variance: 80, trendDir: 1 },
      { crop: "Paddy (Rice)", priceBase: 2280, variance: 70, trendDir: 1 },
      { crop: "Tomato", priceBase: 1800, variance: 350, trendDir: -1 },
      { crop: "Potato", priceBase: 1500, variance: 150, trendDir: 0 },
      { crop: "Onion", priceBase: 2200, variance: 400, trendDir: 1 },
      { crop: "Mustard", priceBase: 5450, variance: 120, trendDir: 1 },
      { crop: "Cotton", priceBase: 6800, variance: 250, trendDir: -1 }
    ];

    // Generate random but highly realistic price metrics for the dashboard
    const list = BASELINE_CROPS.map((item) => {
      // Modify base price based on state preference (e.g. Punjab has premium wheat/paddy)
      let stateBonus = 0;
      if (selectedState === "Punjab" || selectedState === "Haryana") {
        if (item.crop === "Wheat" || item.crop === "Paddy (Rice)") stateBonus = 80;
      } else if (selectedState === "Maharashtra") {
        if (item.crop === "Onion" || item.crop === "Cotton") stateBonus = 120;
      } else if (selectedState === "Uttar Pradesh") {
        if (item.crop === "Potato" || item.crop === "Wheat") stateBonus = 60;
      }

      const finalBase = item.priceBase + stateBonus;
      const noise = Math.round((Math.random() - 0.5) * item.variance);
      const priceCurrent = finalBase + noise;
      const minPrice = finalBase - Math.round(item.variance * 0.7);
      const maxPrice = finalBase + Math.round(item.variance * 0.8);
      const dailyChange = parseFloat((item.trendDir * Math.random() * 2.8 + (Math.random() - 0.5)).toFixed(2));

      // Generate a 7-day historical price array for Recharts trend charts
      const weeklyTrend: number[] = [];
      let tempPrice = priceCurrent - (dailyChange * 5);
      for (let i = 0; i < 7; i++) {
        tempPrice = tempPrice + (Math.random() - 0.45) * (item.variance / 4);
        weeklyTrend.push(Math.round(tempPrice));
      }
      weeklyTrend[6] = priceCurrent; // Last element is current price

      // Construct AI recommendation
      let aiAction: "SELL NOW" | "HOLD" | "MONITOR" = "MONITOR";
      let aiReasoning = "";

      if (item.crop === "Wheat") {
        aiAction = "HOLD";
        aiReasoning = "MSP procurement is active. Standard market arrival levels suggest prices will strengthen in late July. Recommend stored holding.";
      } else if (item.crop === "Tomato") {
        aiAction = "SELL NOW";
        aiReasoning = "Abundant fresh harvest arrivals expected in regional markets over the next week. Sell now before prices experience a typical seasonal drop.";
      } else if (item.crop === "Onion") {
        aiAction = "HOLD";
        aiReasoning = "Export demand is rebounding and warehouse stocks in Maharashtra are moderate. Holding will likely yield 15% higher returns next month.";
      } else if (item.crop === "Paddy (Rice)") {
        aiAction = "SELL NOW";
        aiReasoning = "Current wholesale prices are 4% above the minimum support price (MSP). Seize the elevated buyer activity to secure stable revenue.";
      } else if (item.crop === "Cotton") {
        aiAction = "MONITOR";
        aiReasoning = "International crop forecasts are highly volatile. Track localized procurement agencies over the next 10 days before finalizing sales.";
      } else {
        aiAction = dailyChange > 1.2 ? "HOLD" : "SELL NOW";
        aiReasoning = dailyChange > 1.2 
          ? "Strong regional demand driving daily price upward. Monitor the peak before selling."
          : "Favorable steady wholesale volumes. Secure reliable cash flow before the upcoming sowing season.";
      }

      return {
        crop: item.crop,
        priceCurrent,
        minPrice,
        maxPrice,
        dailyChange,
        weeklyTrend,
        aiAction,
        aiReasoning
      };
    });

    res.json({
      state: selectedState,
      date: new Date().toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' }),
      crops: list
    });
  } catch (error: any) {
    console.error("Mandi price retrieval error:", error);
    res.status(500).json({ error: error.message || "Failed to compile market mandi prices" });
  }
});


// Serve static assets in production, and set up Vite middleware in development
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind to host 0.0.0.0 and Port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kisan Alert full-stack server running at http://0.0.0.0:${PORT} (Production: ${process.env.NODE_ENV === "production"})`);
  });
}

bootstrap();
