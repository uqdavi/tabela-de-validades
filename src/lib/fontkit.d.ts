// `fontkit` ships no type declarations (it is a transitive dependency of
// @react-pdf/font). These minimal declarations cover the API used by the PDF
// font regression test. Remove this file if @types/fontkit is ever installed.
declare module "fontkit" {
  export interface Glyph {
    advanceWidth: number;
  }
  export interface GlyphRun {
    glyphs: Glyph[];
  }
  export interface Font {
    familyName: string;
    subfamilyName: string;
    postscriptName: string;
    numGlyphs: number;
    unitsPerEm: number;
    hasGlyphForCodePoint(codePoint: number): boolean;
    layout(text: string): GlyphRun;
  }

  export function openSync(path: string, postscriptName?: string): Font;
  export function open(path: string, postscriptName?: string): Promise<Font>;
}
