import { Font } from '@react-pdf/renderer';
import regular from '@/assets/arimo-400.asset.json';
import bold from '@/assets/arimo-700.asset.json';
// Fontsource's unicode subsets omit ≤; full Arimo WOFF files retain its math glyphs.
Font.register({ family: 'Arimo', fonts: [{ src: regular.url, fontWeight: 400 }, { src: bold.url, fontWeight: 700 }] });
Font.registerHyphenationCallback(word => [word]);