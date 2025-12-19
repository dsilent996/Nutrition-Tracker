
import { GoogleGenAI, Type } from "@google/genai";
import { NutritionAnalysis, FoodItem } from "../types";

const API_KEY = process.env.API_KEY || "";

export const analyzeMealImage = async (base64Image: string): Promise<NutritionAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `Analisis gambar piring makanan ini secara mendetail.
  1. Identifikasi setiap item makanan.
  2. Estimasi BERAT (weightGrams) setiap item dalam angka gram (misal: 200).
  3. Hitung estimasi kandungan gizi (Protein, Karbohidrat, Lemak, Serat, Kalori) sesuai dengan berat estimasi tersebut.
  4. Berikan total akumulasi dan ringkasan singkat dalam Bahasa Indonesia.
  
  PENTING: weightGrams harus berupa angka integer murni.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(',')[1]
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          foodItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                weightGrams: { type: Type.NUMBER },
                proteinGrams: { type: Type.NUMBER },
                carbsGrams: { type: Type.NUMBER },
                fatGrams: { type: Type.NUMBER },
                fiberGrams: { type: Type.NUMBER },
                calories: { type: Type.NUMBER }
              },
              required: ["name", "weightGrams", "proteinGrams", "carbsGrams", "fatGrams", "fiberGrams", "calories"]
            }
          },
          totalProtein: { type: Type.NUMBER },
          totalCarbs: { type: Type.NUMBER },
          totalFat: { type: Type.NUMBER },
          totalFiber: { type: Type.NUMBER },
          totalCalories: { type: Type.NUMBER },
          summary: { type: Type.STRING }
        },
        required: ["foodItems", "totalProtein", "totalCarbs", "totalFat", "totalFiber", "totalCalories", "summary"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Gagal mendapatkan analisis dari AI.");
  
  const rawData = JSON.parse(text);
  
  const foodItemsWithMetadata: FoodItem[] = rawData.foodItems.map((item: any) => ({
    ...item,
    initialWeightGrams: item.weightGrams,
    initialProtein: item.proteinGrams,
    initialCarbs: item.carbsGrams,
    initialFat: item.fatGrams,
    initialFiber: item.fiberGrams,
    initialCalories: item.calories
  }));

  return {
    ...rawData,
    foodItems: foodItemsWithMetadata
  };
};

export const getNutritionForSingleItem = async (name: string, weightGrams: number): Promise<Partial<FoodItem>> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `Berapa kandungan gizi untuk ${weightGrams} gram ${name}?
  Berikan data dalam format JSON dengan key: proteinGrams, carbsGrams, fatGrams, fiberGrams, calories.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          proteinGrams: { type: Type.NUMBER },
          carbsGrams: { type: Type.NUMBER },
          fatGrams: { type: Type.NUMBER },
          fiberGrams: { type: Type.NUMBER },
          calories: { type: Type.NUMBER }
        },
        required: ["proteinGrams", "carbsGrams", "fatGrams", "fiberGrams", "calories"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Gagal memperbarui gizi item.");
  return JSON.parse(text);
};
