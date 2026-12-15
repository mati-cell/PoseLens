import type { StudioPreferences } from '@domain/models/StudioPreferences';

export interface PreferencesPort {
  load(): Promise<StudioPreferences>;
  save(preferences: StudioPreferences): Promise<void>;
}
