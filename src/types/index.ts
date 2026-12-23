/** Global game types for Scilife */

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night' | 'lateNight';

export interface TimeState {
  hour: number;          // 0–23
  minute: number;        // 0–59
  timeOfDay: TimeOfDay;
  isPaused: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  icon?: string;
}

export interface ActivityDefinition {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;   // in-game minutes
  energyCost?: number;       // placeholder for later needs system
  location?: string;         // which map / zone
}

export interface PlayerState {
  x: number;
  y: number;
  money: number;
  inventory: InventoryItem[];
}
