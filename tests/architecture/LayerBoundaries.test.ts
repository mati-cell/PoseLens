import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_ROOT = resolve(__dirname, '../../src');

function collectTsFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      files.push(...collectTsFiles(fullPath));
    } else if (fullPath.endsWith('.ts') || fullPath.endsWith('.tsx')) {
      files.push(fullPath);
    }
  }

  return files;
}

function extractImports(source: string): string[] {
  const matches: string[] = [];
  const importRegex = /(?:import|export)\s+[^'"]*from\s+['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null = importRegex.exec(source);

  while (match !== null) {
    if (match[1]) {
      matches.push(match[1]);
    }
    match = importRegex.exec(source);
  }

  return matches;
}

describe('Clean Architecture Layer Boundaries', () => {
  it('ensures src/domain has zero external framework or outer-layer imports', () => {
    const domainFiles = collectTsFiles(join(SRC_ROOT, 'domain'));
    const forbiddenPrefixes = [
      'react',
      'react-native',
      'expo',
      '@application',
      '@infrastructure',
      '@presentation',
    ];

    for (const file of domainFiles) {
      const imports = extractImports(readFileSync(file, 'utf8'));
      for (const specifier of imports) {
        const isForbidden = forbiddenPrefixes.some(
          (prefix) => specifier === prefix || specifier.startsWith(`${prefix}/`),
        );
        expect(isForbidden, `${file} must not import "${specifier}"`).toBe(false);
      }
    }
  });

  it('ensures src/application depends only on domain and never on infrastructure or presentation', () => {
    const appFiles = collectTsFiles(join(SRC_ROOT, 'application'));
    const forbiddenPrefixes = [
      'react',
      'react-native',
      'expo',
      '@infrastructure',
      '@presentation',
    ];

    for (const file of appFiles) {
      const imports = extractImports(readFileSync(file, 'utf8'));
      for (const specifier of imports) {
        const isForbidden = forbiddenPrefixes.some(
          (prefix) => specifier === prefix || specifier.startsWith(`${prefix}/`),
        );
        expect(isForbidden, `${file} must not import "${specifier}"`).toBe(false);
      }
    }
  });
});
