
export interface FoodItem {
  name: string;
  weightGrams: number;
  // Metadata for recalculation
  initialWeightGrams: number;
  initialProtein: number;
  initialCarbs: number;
  initialFat: number;
  initialFiber: number;
  initialCalories: number;
  // Current scaled values
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  calories: number;
}

export interface NutritionAnalysis {
  foodItems: FoodItem[];
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalFiber: number;
  totalCalories: number;
  summary: string;
  confidenceScore: number;
}

export interface AppState {
  image: string | null;
  loading: boolean;
  result: NutritionAnalysis | null;
  error: string | null;
}
