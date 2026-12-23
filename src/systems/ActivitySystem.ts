import { ActivityDefinition } from '../types';

/**
 * Registry of available activities the player can perform.
 * Side hustles will be added later; for now pure leisure / daily activities.
 */
export class ActivitySystem {
  private activities: Map<string, ActivityDefinition> = new Map();

  constructor() {
    this.registerDefaults();
  }

  private registerDefaults(): void {
    const defaults: ActivityDefinition[] = [
      {
        id: 'play_games',
        name: 'Play Games',
        description: 'Dive into a netrunner sim or arcade cabinet.',
        durationMinutes: 30,
        location: 'apartment',
      },
      {
        id: 'watch_streams',
        name: 'Watch Streams',
        description: 'Scroll through underground streams and corpo news.',
        durationMinutes: 20,
        location: 'apartment',
      },
      {
        id: 'listen_music',
        name: 'Listen to Music',
        description: 'Put on some synthwave and zone out.',
        durationMinutes: 15,
        location: 'apartment',
      },
      {
        id: 'cook_meal',
        name: 'Cook a Meal',
        description: 'Synthesize something edible from the fridge.',
        durationMinutes: 25,
        location: 'apartment',
      },
      {
        id: 'rest',
        name: 'Rest / Nap',
        description: 'Lie down and recover for a while.',
        durationMinutes: 45,
        location: 'apartment',
      },
    ];

    defaults.forEach((a) => this.activities.set(a.id, a));
  }

  getAll(): ActivityDefinition[] {
    return Array.from(this.activities.values());
  }

  getById(id: string): ActivityDefinition | undefined {
    return this.activities.get(id);
  }

  getForLocation(location: string): ActivityDefinition[] {
    return this.getAll().filter((a) => !a.location || a.location === location);
  }
}
