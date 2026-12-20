import { Font } from '@react-pdf/renderer';

let registradas = false;

export function registrarFontes(): void {
  if (registradas) return;
  registradas = true;

  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;

  Font.register({
    family: 'Arimo',
    fonts: [
      { src: `${base}fonts/Arimo-Regular.ttf`, fontWeight: 400 },
      { src: `${base}fonts/Arimo-Bold.ttf`, fontWeight: 700 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
}
