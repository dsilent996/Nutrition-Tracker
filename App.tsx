
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisResult from './components/AnalysisResult';
import { analyzeMealImage, getNutritionForSingleItem } from './services/geminiService';
import { AppState, NutritionAnalysis, FoodItem } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    image: null,
    loading: false,
    result: null,
    error: null,
  });
  const [itemLoading, setItemLoading] = useState<number | null>(null);

  const handleImageSelected = useCallback(async (base64: string) => {
    setState(prev => ({ ...prev, image: base64, loading: true, error: null, result: null }));
    
    try {
      const result = await analyzeMealImage(base64);
      setState(prev => ({ ...prev, loading: false, result }));
    } catch (err) {
      console.error(err);
      setState(prev => ({ 
        ...prev, 
        loading: false, 
        error: "Gagal menganalisis. Pastikan foto makanan terlihat jelas." 
      }));
    }
  }, []);

  const calculateTotals = (items: FoodItem[]) => {
    const totalProtein = items.reduce((sum, i) => sum + i.proteinGrams, 0);
    const totalCarbs = items.reduce((sum, i) => sum + i.carbsGrams, 0);
    const totalFat = items.reduce((sum, i) => sum + i.fatGrams, 0);
    const totalFiber = items.reduce((sum, i) => sum + i.fiberGrams, 0);
    const totalCalories = items.reduce((sum, i) => sum + i.calories, 0);

    return {
      totalProtein: Number(totalProtein.toFixed(1)),
      totalCarbs: Number(totalCarbs.toFixed(1)),
      totalFat: Number(totalFat.toFixed(1)),
      totalFiber: Number(totalFiber.toFixed(1)),
      totalCalories: Math.round(totalCalories),
    };
  };

  const handleUpdateWeight = (index: number, newWeight: number) => {
    if (!state.result) return;
    const updatedItems = [...state.result.foodItems];
    const item = updatedItems[index];
    const ratio = newWeight / (item.initialWeightGrams || 1);
    
    updatedItems[index] = {
      ...item,
      weightGrams: newWeight,
      proteinGrams: Number((item.initialProtein * ratio).toFixed(1)),
      carbsGrams: Number((item.initialCarbs * ratio).toFixed(1)),
      fatGrams: Number((item.initialFat * ratio).toFixed(1)),
      fiberGrams: Number((item.initialFiber * ratio).toFixed(1)),
      calories: Math.round(item.initialCalories * ratio),
    };

    setState(prev => ({
      ...prev,
      result: prev.result ? { ...prev.result, foodItems: updatedItems, ...calculateTotals(updatedItems) } : null
    }));
  };

  const handleUpdateName = (index: number, newName: string) => {
    if (!state.result) return;
    const updatedItems = [...state.result.foodItems];
    updatedItems[index] = { ...updatedItems[index], name: newName };
    setState(prev => ({
      ...prev,
      result: prev.result ? { ...prev.result, foodItems: updatedItems } : null
    }));
  };

  const handleRefetchItem = async (index: number) => {
    if (!state.result) return;
    const item = state.result.foodItems[index];
    setItemLoading(index);

    try {
      const newNutrition = await getNutritionForSingleItem(item.name, item.weightGrams);
      const updatedItems = [...state.result.foodItems];
      
      updatedItems[index] = {
        ...item,
        ...newNutrition,
        // Update initial values so scaling still works for the new food type
        initialWeightGrams: item.weightGrams,
        initialProtein: newNutrition.proteinGrams || 0,
        initialCarbs: newNutrition.carbsGrams || 0,
        initialFat: newNutrition.fatGrams || 0,
        initialFiber: newNutrition.fiberGrams || 0,
        initialCalories: newNutrition.calories || 0,
      } as FoodItem;

      setState(prev => ({
        ...prev,
        result: prev.result ? { ...prev.result, foodItems: updatedItems, ...calculateTotals(updatedItems) } : null
      }));
    } catch (err) {
      alert("Gagal memperbarui data gizi. Periksa koneksi atau nama makanan.");
    } finally {
      setItemLoading(null);
    }
  };

  const resetApp = () => {
    setState({ image: null, loading: false, result: null, error: null });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <main className="flex-grow max-w-4xl mx-auto w-full px-4 py-8">
        <div className="space-y-8">
          <section className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">Hitung Gizi Piringmu</h2>
            <p className="text-lg text-slate-600 max-w-lg mx-auto">Satu jepretan untuk data nutrisi lengkap yang bisa kamu koreksi.</p>
          </section>

          <div className="max-w-xl mx-auto w-full">
            {!state.image ? (
              <ImageUploader onImageSelected={handleImageSelected} disabled={state.loading} />
            ) : (
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <img src={state.image} alt="Food plate" className="w-full aspect-[4/3] object-cover" />
                {state.loading && (
                  <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-pulse">
                    <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <h3 className="text-xl font-bold text-emerald-800">Menganalisis...</h3>
                  </div>
                )}
                {state.result && (
                  <button onClick={resetApp} className="absolute top-4 right-4 bg-white/90 backdrop-blur p-2 rounded-full shadow-lg hover:bg-white">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>

          {state.error && (
            <div className="max-w-xl mx-auto bg-red-50 text-red-700 px-6 py-4 rounded-3xl text-sm font-medium flex items-center space-x-2">
              <span>⚠️ {state.error}</span>
              <button onClick={resetApp} className="underline font-bold">Ulangi</button>
            </div>
          )}

          {state.result && (
            <div className="max-w-2xl mx-auto w-full">
              <AnalysisResult 
                analysis={state.result} 
                onWeightChange={handleUpdateWeight}
                onNameChange={handleUpdateName}
                onRefetchItem={handleRefetchItem}
                itemLoadingIndex={itemLoading}
              />
            </div>
          )}
        </div>
      </main>
      <footer className="bg-white border-t border-gray-100 py-8 mt-12 text-center">
        <p className="text-gray-400 text-sm italic">Data gizi dihitung oleh AI berdasarkan rata-rata database pangan.</p>
      </footer>
    </div>
  );
};

export default App;
