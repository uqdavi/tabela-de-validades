// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as fontkit from 'fontkit';
import { resolve } from 'node:path';

// The PDF headings depend on these glyphs; the @fontsource/arimo subsets omit them,
// so the TTF files in public/fonts are the source of truth for the PDF font.
const REQUIRED = '≤–°ÃÇÓÊãçáéíóúâêô';

const files = [
  { path: resolve(process.cwd(), 'public/fonts/Arimo-Regular.ttf'), weight: 400 },
  { path: resolve(process.cwd(), 'public/fonts/Arimo-Bold.ttf'), weight: 700 },
];

describe('Fonte do PDF (Arimo em public/fonts)', () => {
  for (const file of files) {
    describe(`${file.path.split(/[\\/]/).pop()} (peso ${file.weight})`, () => {
      const font = fontkit.openSync(file.path);

      it('é um TTF válido da família Arimo', () => {
        expect(font.familyName).toBe('Arimo');
        expect(font.numGlyphs).toBeGreaterThan(0);
      });

      it(`possui o glifo de cada caractere de "${REQUIRED}"`, () => {
        const missing = [...REQUIRED]
          .filter((char) => !font.hasGlyphForCodePoint(char.codePointAt(0) as number))
          .map((char) => `${char} (U+${(char.codePointAt(0) as number).toString(16).toUpperCase()})`);
        expect(missing).toEqual([]);
      });
    });
  }
});
