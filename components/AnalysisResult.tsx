
import React from 'react';
import { NutritionAnalysis } from '../types';

interface Props {
  analysis: NutritionAnalysis;
  onWeightChange: (index: number, newWeight: number) => void;
  onNameChange: (index: number, newName: string) => void;
  onRefetchItem: (index: number) => void;
  itemLoadingIndex: number | null;
}

const AnalysisResult: React.FC<Props> = ({ 
  analysis, 
  onWeightChange, 
  onNameChange, 
  onRefetchItem, 
  itemLoadingIndex 
}) => {
  const nutrients = [
    { label: 'Kalori', value: analysis.totalCalories, unit: 'kkal', color: 'bg-slate-800', icon: '⚡' },
    { label: 'Protein', value: analysis.totalProtein, unit: 'g', color: 'bg-emerald-600', icon: '🍗' },
    { label: 'Karbo', value: analysis.totalCarbs, unit: 'g', color: 'bg-orange-500', icon: '🍚' },
    { label: 'Lemak', value: analysis.totalFat, unit: 'g', color: 'bg-amber-500', icon: '🥑' },
    { label: 'Serat', value: analysis.totalFiber, unit: 'g', color: 'bg-blue-500', icon: '🥦' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Summary Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 border-l-8 border-l-emerald-500">
        <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-2">Analisis AI</h3>
        <p className="text-gray-700 leading-relaxed italic text-lg leading-snug">
          "{analysis.summary}"
        </p>
      </div>

      {/* Nutrient Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {nutrients.map((n, i) => (
          <div key={i} className={`${n.color} rounded-2xl p-4 text-white shadow-lg shadow-gray-200 flex flex-col items-center justify-center text-center`}>
            <span className="text-xl mb-1">{n.icon}</span>
            <p className="text-[10px] font-bold uppercase opacity-80 tracking-tighter leading-none mb-1">{n.label}</p>
            <div className="flex items-baseline space-x-0.5">
              <span className="text-xl font-bold">{n.value.toFixed(1)}</span>
              <span className="text-[10px] opacity-90">{n.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Breakdown with Edit Feature */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6 border-b pb-4">
          <h3 className="text-gray-800 font-bold flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-emerald-500" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
            Koreksi Jenis & Porsi
          </h3>
          <span className="text-[10px] text-gray-400 font-bold uppercase bg-gray-100 px-2 py-1 rounded">Interaktif</span>
        </div>
        
        <div className="space-y-8">
          {analysis.foodItems.map((item, idx) => (
            <div key={idx} className={`group relative transition-opacity ${itemLoadingIndex === idx ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
              {itemLoadingIndex === idx && (
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div className="flex-grow space-y-2">
                  <div className="flex items-center space-x-2">
                    <input 
                      type="text"
                      value={item.name}
                      onChange={(e) => onNameChange(idx, e.target.value)}
                      className="text-lg font-bold text-gray-900 border-b border-dashed border-gray-200 focus:border-emerald-500 outline-none w-full bg-transparent"
                      placeholder="Nama makanan..."
                    />
                    <button 
                      onClick={() => onRefetchItem(idx)}
                      title="Update gizi untuk jenis ini"
                      className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg px-2 py-1">
                      <input 
                        type="number"
                        value={item.weightGrams}
                        onChange={(e) => onWeightChange(idx, Number(e.target.value))}
                        className="bg-transparent w-16 text-sm font-bold text-slate-700 outline-none focus:ring-0"
                        min="0"
                      />
                      <span className="text-[10px] text-gray-400 font-bold uppercase">gram</span>
                    </div>
                    {item.weightGrams !== item.initialWeightGrams && (
                      <span className="text-[10px] text-orange-500 font-bold italic">Porsi Berubah</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                  <div className="text-right">
                    <span className="text-xl font-bold text-slate-800">{item.calories}</span>
                    <span className="text-[10px] text-slate-400 block -mt-1 uppercase font-bold tracking-tighter">Kalori (kkal)</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                <div className="text-center p-2 bg-emerald-50/50 rounded-xl border border-emerald-100/50">
                  <p className="text-[9px] text-emerald-500 font-bold uppercase tracking-tighter">Prot</p>
                  <p className="text-sm font-bold text-emerald-800">{item.proteinGrams}g</p>
                </div>
                <div className="text-center p-2 bg-orange-50/50 rounded-xl border border-orange-100/50">
                  <p className="text-[9px] text-orange-400 font-bold uppercase tracking-tighter">Karb</p>
                  <p className="text-sm font-bold text-orange-800">{item.carbsGrams}g</p>
                </div>
                <div className="text-center p-2 bg-amber-50/50 rounded-xl border border-amber-100/50">
                  <p className="text-[9px] text-amber-500 font-bold uppercase tracking-tighter">Lemak</p>
                  <p className="text-sm font-bold text-amber-800">{item.fatGrams}g</p>
                </div>
                <div className="text-center p-2 bg-blue-50/50 rounded-xl border border-blue-100/50">
                  <p className="text-[9px] text-blue-400 font-bold uppercase tracking-tighter">Serat</p>
                  <p className="text-sm font-bold text-blue-800">{item.fiberGrams}g</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;
