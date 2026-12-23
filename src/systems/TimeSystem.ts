import { TimeOfDay, TimeState } from '../types';

/**
 * Handles the in-game clock and time-of-day transitions.
 * 1 real second ≈ 1 in-game minute by default (configurable).
 */
export class TimeSystem {
  private state: TimeState = {
    hour: 8,
    minute: 0,
    timeOfDay: 'day',
    isPaused: false,
  };

  /** Real-time seconds that equal one in-game minute */
  private readonly realSecondsPerGameMinute = 1;

  private elapsed = 0;

  constructor(startHour = 8) {
    this.state.hour = startHour;
    this.state.timeOfDay = this.calculateTimeOfDay(startHour);
  }

  update(deltaMs: number): void {
    if (this.state.isPaused) return;

    this.elapsed += deltaMs / 1000;
    if (this.elapsed >= this.realSecondsPerGameMinute) {
      const minutesToAdd = Math.floor(this.elapsed / this.realSecondsPerGameMinute);
      this.elapsed %= this.realSecondsPerGameMinute;
      this.advanceMinutes(minutesToAdd);
    }
  }

  private calculateTimeOfDay(hour: number): TimeOfDay {
    if (hour >= 5 && hour < 8) return 'dawn';
    if (hour >= 8 && hour < 17) return 'day';
    if (hour >= 17 && hour < 20) return 'dusk';
    if (hour >= 20 && hour < 24) return 'night';
    return 'lateNight'; // 0–4
  }

  getState(): Readonly<TimeState> {
    return this.state;
  }

  getFormattedTime(): string {
    const h = this.state.hour.toString().padStart(2, '0');
    const m = this.state.minute.toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  pause(): void {
    this.state.isPaused = true;
  }

  resume(): void {
    this.state.isPaused = false;
  }

  /** Advance time by a number of in-game minutes (used by activities) */
  advanceMinutes(amount: number): void {
    this.state.minute += amount;
    while (this.state.minute >= 60) {
      this.state.minute -= 60;
      this.state.hour = (this.state.hour + 1) % 24;
    }
    this.state.timeOfDay = this.calculateTimeOfDay(this.state.hour);
  }

  /** Debug helper – jump to a specific hour */
  setHour(hour: number): void {
    this.state.hour = Math.max(0, Math.min(23, hour));
    this.state.minute = 0;
    this.state.timeOfDay = this.calculateTimeOfDay(this.state.hour);
  }
}
