import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

/**
 * Dependency rules from docs/SPEC.md section 4, checked on every test run.
 * Each import is resolved to the folder it points at, so the rules are about direction,
 * not about how the path happens to be spelled.
 *
 * Layers (src/):
 *   shared/                    pure vocabulary and helpers; depends on nothing in src
 *   platform/                  cross-cutting runtime (db, auth guards, errors, health)
 *   modules/<name>/api         HTTP controllers and request schemas
 *   modules/<name>/application use cases
 *   modules/<name>/domain      business rules, no framework or database
 *   modules/<name>/infra       Prisma repositories and other adapters
 */

const SRC = __dirname;
const IMPORT_PATTERN = /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;

interface Edge {
  from: string[]; // segments of the importing file, relative to src/
  spec: string; // the import string as written
  to: string[] | null; // segments of the target inside src/, or null for a package
}

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return listSourceFiles(full);
    return full.endsWith('.ts') && !full.endsWith('.spec.ts') ? [full] : [];
  });
}

function segments(absolute: string): string[] {
  return relative(SRC, absolute).split(sep);
}

const edges: Edge[] = listSourceFiles(SRC).flatMap((file) => {
  const text = readFileSync(file, 'utf8');
  return [...text.matchAll(IMPORT_PATTERN)].map((match) => {
    const spec = match[1] ?? match[2];
    const to = spec.startsWith('.') ? segments(resolve(dirname(file), spec)) : null;
    return { from: segments(file), spec, to };
  });
});

const show = (e: Edge) => `${e.from.join('/')} -> ${e.spec}`;
const isModuleLayer = (s: string[], layer: string) => s[0] === 'modules' && s[2] === layer;

describe('architecture rules (spec section 4)', () => {
  it('uses Prisma only in platform/ and module infra/', () => {
    const violations = edges
      .filter((e) => !(e.from[0] === 'platform' || isModuleLayer(e.from, 'infra')))
      .filter((e) => e.spec === '@prisma/client' || e.spec.endsWith('prisma.service'))
      .map(show);
    expect(violations).toEqual([]);
  });

  it('lets modules reach each other only through their index.ts', () => {
    const violations = edges
      .filter((e) => e.to?.[0] === 'modules' && e.to[1] !== (e.from[0] === 'modules' ? e.from[1] : undefined))
      .filter((e) => e.to!.length > 2 && !(e.to!.length === 3 && e.to![2] === 'index'))
      .map(show);
    expect(violations).toEqual([]);
  });

  it('keeps controllers (api/) away from infra/', () => {
    const violations = edges
      .filter((e) => isModuleLayer(e.from, 'api') && e.to !== null && isModuleLayer(e.to, 'infra'))
      .map(show);
    expect(violations).toEqual([]);
  });

  it('keeps application/ independent of api/', () => {
    const violations = edges
      .filter((e) => isModuleLayer(e.from, 'application') && e.to !== null && isModuleLayer(e.to, 'api'))
      .map(show);
    expect(violations).toEqual([]);
  });

  it('lets domain/ import only its own domain/ and shared/, and no framework or database', () => {
    const violations = edges
      .filter((e) => isModuleLayer(e.from, 'domain'))
      .filter((e) => {
        if (e.to === null) return e.spec.startsWith('@nestjs/') || e.spec.startsWith('@prisma/');
        const ownDomain = e.to[0] === 'modules' && e.to[1] === e.from[1] && e.to[2] === 'domain';
        return !(ownDomain || e.to[0] === 'shared');
      })
      .map(show);
    expect(violations).toEqual([]);
  });

  it('keeps platform/ from depending on feature modules', () => {
    const violations = edges.filter((e) => e.from[0] === 'platform' && e.to?.[0] === 'modules').map(show);
    expect(violations).toEqual([]);
  });

  it('keeps shared/ free of anything else in src', () => {
    const violations = edges
      .filter((e) => e.from[0] === 'shared' && e.to !== null && e.to[0] !== 'shared')
      .map(show);
    expect(violations).toEqual([]);
  });
});
