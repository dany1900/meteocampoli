export type HistoryPeriod = 'day' | 'month' | 'year';
type Stop = readonly [number, string];
type Scale = readonly Stop[];

// Fixed physical scales. Colors encode amounts, not ranks within the month.
const TEMPERATURE: Scale = [[-20,'#b274ff'],[-15,'#a16afa'],[-10,'#9159f0'],[-7,'#7857ec'],[-5,'#554bdc'],[-3,'#3656c9'],[-1,'#2464bc'],[-0.1,'#2065ad'],[0,'#1b9edb'],[5,'#4ab6d1'],[10,'#486f91'],[15,'#877443'],[20,'#b87832'],[25,'#c45b29'],[30,'#c13d28'],[35,'#b92332'],[40,'#8e173b'],[40.1,'#cb5020'],[43,'#e66c1c'],[46,'#ff9126'],[50,'#ffb13b']];
const RAIN_SCALES: Record<HistoryPeriod, Scale> = {
  day: [[0,'#101c29'],[0.1,'#13212e'],[0.4,'#162a3b'],[0.5,'#19394f'],[1,'#174969'],[2,'#175a87'],[5,'#1966aa'],[10,'#2458bd'],[16.8,'#344cbd'],[20,'#4542bc'],[30,'#6537b5'],[50,'#8928ad'],[75,'#a125b7'],[100,'#c12ac8']],
  month: [[0,'#182c43'],[1,'#17629a'],[10,'#187eae'],[40,'#285fc8'],[80,'#6741c0'],[150,'#8c32b5'],[250,'#a523b0'],[400,'#a044d1']],
  year: [[0,'#182c43'],[400,'#17394e'],[600,'#175779'],[800,'#1c70ad'],[900,'#245dbd'],[1000,'#394ebc'],[1100,'#4d43b5'],[1200,'#6439a9'],[1300,'#7c32ae'],[1400,'#932db4'],[1500,'#a629bc'],[1600,'#b52ac9'],[1700,'#c638db'],[1800,'#d34ce8'],[2000,'#e77bfa']]
};
const WIND: Scale = [[0,'#293440'],[10,'#414b56'],[20,'#626b76'],[30,'#776b7a'],[40,'#80516a'],[50,'#943e58'],[60,'#aa3045'],[70,'#c02438'],[80,'#d5202d'],[90,'#ec2531'],[100,'#ff3943'],[130,'#ff626b']];
// Annual gust maxima: fixed scale with greater resolution between 50 and 100 km/h.
const WIND_YEAR: Scale = [[0,'#293440'],[40,'#414b56'],[50,'#647382'],[60,'#786784'],[70,'#994d70'],[80,'#c12c52'],[90,'#ef2638'],[100,'#ff6166'],[110,'#ff898c'],[130,'#ffb0b2']];
const PRESSURE: Scale = [[970,'#673c9f'],[990,'#56448d'],[1013,'#414979'],[1025,'#6463a3'],[1050,'#8462bd']];
const HUMIDITY: Scale = [[0,'#29394b'],[25,'#305363'],[50,'#236c76'],[75,'#147b80'],[100,'#10877f']];
function rgb(hex: string): number[] { return [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)); }
function mix(a: string, b: string, t: number): string {
  const x = rgb(a), y = rgb(b);
  return '#' + x.map((v,i) => Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');
}
function interpolate(scale: Scale, n: number): string {
  if (n <= scale[0][0]) return scale[0][1];
  for (let i=1;i<scale.length;i++) {
    const [hi,b]=scale[i], [lo,a]=scale[i-1];
    if (n<=hi) return mix(a,b,(n-lo)/(hi-lo));
  }
  return scale[scale.length-1][1];
}
function rainScale(period: HistoryPeriod): Scale {
  return RAIN_SCALES[period];
}
export function historyPalette(column: string, value: number | null, period: HistoryPeriod = 'day'): string {
  const rain = column === 'pioggia' || column === 'pioggiaGiornalieraMax';
  const context = column === 'pioggiaGiornalieraMax' ? 'day' : period;
  const scale = column.startsWith('temp') ? TEMPERATURE : rain ? rainScale(context) : column === 'vento' ? (period === 'year' ? WIND_YEAR : WIND) : column === 'pressione' ? PRESSURE : column === 'umidita' ? HUMIDITY : null;
  const valid = value !== null && Number.isFinite(value) && (!rain || value >= 0);
  const n = valid ? value as number : 0;
  const dry = rain && valid && n === 0;
  const base = scale && valid ? interpolate(scale,n) : '#182c43';
  // Darken the actual heat color for white text. No color-only encoding.
  const wash = mix(base,'#081524',0.32);
  const alt = mix(base,'#081524',0.24);
  const tone = scale && valid && !dry ? mix(base,'#ffffff',0.76) : '#c5d5e5';
  const accent = scale && valid && !dry ? mix(base,'#ffffff',0.38) : '#49617b';
  const limits = rainScale(context);
  const windBar = column === 'vento' && valid && n > 0 ? Math.min(100,n/130*100) : 0;
  const bar = rain && valid && n >= (context === 'day' ? 0.5 : 1) ? Math.min(100,n/limits[limits.length-1][0]*100) : 0;
  const heavyRain = rain && valid && (
    (column === 'pioggiaGiornalieraMax' && n >= 90) ||
    (column === 'pioggia' && context === 'day' && n > 50) ||
    (column === 'pioggia' && context === 'month' && n > 200) ||
    (column === 'pioggia' && context === 'year' && n > 1300)
  );
  const rainLevel = column === 'pioggiaGiornalieraMax'
    ? (n - 90) / 35
    : context === 'year'
      ? (n - 1300) / 700
      : context === 'month'
        ? (n - 200) / 200
        : (n - 50) / 70;
  const rainStrength = heavyRain ? Math.min(1, 0.55 + Math.max(0,rainLevel)*0.45) : 0;
  const rainArt = rainLevel < 0.25 ? 'var(--mc-rain-light)' : rainLevel < 0.65 ? 'var(--mc-rain-medium)' : 'var(--mc-rain-heavy)';
  const gust = column === 'vento' && valid && n > 60;
  const gustArt = n < 80 ? 'var(--mc-gust-light)' : n < 100 ? 'var(--mc-gust-medium)' : 'var(--mc-gust-heavy)';
  const gustStrength = gust ? Math.min(1, 0.48 + (n-60)/80) : 0;
  const frost = column.startsWith('temp') && valid && n < 0;
  // Crystal texture uses static CSS layers; no images or per-cell DOM.
  const ice = frost ? Math.min(1, 0.38 + Math.abs(n) / 11) : 0;
  const heat = column.startsWith('temp') && valid && n > 40;
  const heatStrength = heat ? Math.min(1, 0.55 + (n-40)/12) : 0;
  const frostArt = Math.abs(n) < 2 ? 'var(--mc-frost-light)' : Math.abs(n) < 5 ? 'var(--mc-frost-medium)' : 'var(--mc-frost-heavy)';
  return `--storm-rain-texture:${heavyRain ? rainArt : 'linear-gradient(transparent,transparent)'};--storm-rain-strength:${rainStrength};--gust-texture:${gust ? gustArt : 'linear-gradient(transparent,transparent)'};--gust-strength:${gustStrength};--heat-texture:${heat ? 'var(--mc-heat-art)' : 'linear-gradient(transparent,transparent)'};--heat-strength:${heatStrength};--ice-texture:${frost ? frostArt : 'linear-gradient(transparent,transparent)'};--ice-strength:${ice};--frost-line:${frost ? '#9edcff' : 'transparent'};--tone:${tone};--wash:${wash};--wash-alt:${alt};--accent:${accent};--rain-bar:${bar}%;--rain-visible:${bar>0?1:0};--wind-bar:${windBar}%;--wind-visible:${windBar>0?1:0}`;
}

export const HISTORY_LEGENDS = {
  temp: [-10,-5,-0.1,0,20,41].map(n=>({label: n===41 ? '>40°' : `${n}°`, color: interpolate(TEMPERATURE,n)})),
  wind: [0,20,40,60,80,100,130].map(n=>({label: `${n}${n===130?'+':''}`,color:interpolate(WIND,n)})),
  windYear: [50,60,70,80,90,100,130].map(n=>({label: `${n}${n===130?'+':''}`,color:interpolate(WIND_YEAR,n)})),
  day: [0,0.5,5,20,50,100].map(n=>({label: `${String(n).replace(".",",")}${n===100?'+':''}`,color:interpolate(rainScale('day'),n)})),
  month: [0,40,80,150,250,400].map(n=>({label: `${n}${n===400?'+':''}`,color:interpolate(rainScale('month'),n)})),
  year: [0,800,1200,1500,1700,2000].map(n=>({label: `${n}${n===2000?'+':''}`,color:interpolate(rainScale('year'),n)}))
};
