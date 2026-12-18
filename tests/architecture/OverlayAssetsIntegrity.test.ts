import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PoseGuideCatalog } from '@domain/models/PoseGuideCatalog';

const POSES_ASSETS_DIR = resolve(__dirname, '../../assets/poses');

describe('Pose Overlay Assets Integrity', () => {
  it('ensures every catalog pose id has a matching PNG asset and no orphan PNGs exist', () => {
    const guides = PoseGuideCatalog.getAll();
    const expectedFiles = new Set(guides.map((g) => `${g.overlayKey}.png`));

    for (const fileName of expectedFiles) {
      expect(
        existsSync(join(POSES_ASSETS_DIR, fileName)),
        `Missing overlay PNG for ${fileName}`,
      ).toBe(true);
    }

    const actualPngs = readdirSync(POSES_ASSETS_DIR).filter((f) => f.endsWith('.png'));
    expect(actualPngs.sort()).toEqual([...expectedFiles].sort());
  });
});
