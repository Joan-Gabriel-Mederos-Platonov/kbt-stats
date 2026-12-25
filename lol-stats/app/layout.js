import './globals.css';
import localFont from 'next/font/local';

// Fuentes (Barlow, Marcellus y Cinzel, licencia OFL) guardadas en app/fonts: así la build no depende de Google Fonts.
// Las «-ext» solo se descargan si aparece una letra poco común (p. ej. «Ł» en el nombre de un jugador).
const body = localFont({
  src: [{ path: './fonts/barlow-400.woff2', weight: '400' }, { path: './fonts/barlow-500.woff2', weight: '500' }, { path: './fonts/barlow-600.woff2', weight: '600' }, { path: './fonts/barlow-700.woff2', weight: '700' }],
  variable: '--font-body',
});
const bodyExt = localFont({
  src: [{ path: './fonts/barlow-400-ext.woff2', weight: '400' }, { path: './fonts/barlow-500-ext.woff2', weight: '500' }, { path: './fonts/barlow-600-ext.woff2', weight: '600' }, { path: './fonts/barlow-700-ext.woff2', weight: '700' }],
  variable: '--font-body-ext', preload: false, adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2C60-2C7F, U+A720-A7FF' }],
});
const brand = localFont({ src: './fonts/cinzel.woff2', weight: '700 900', variable: '--font-brand', adjustFontFallback: 'Times New Roman' });
const head = localFont({ src: './fonts/marcellus-400.woff2', weight: '400', variable: '--font-head', adjustFontFallback: 'Times New Roman' });
const headExt = localFont({
  src: './fonts/marcellus-400-ext.woff2', weight: '400', variable: '--font-head-ext', preload: false, adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2C60-2C7F, U+A720-A7FF' }],
});

export const metadata = { title: 'KBT · Estadísticas de League of Legends', description: 'Elos, winrates, campeones y duos del grupo KBT' };

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${body.variable} ${bodyExt.variable} ${head.variable} ${headExt.variable} ${brand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
