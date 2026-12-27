// Reads the parts of a VIN that are public knowledge. A guide, not a lookup.
const COUNTRY = [ // ISO 3780 ranges, first two characters
  ['J','J','Japan'],['KL','KR','South Korea'],['L','L','China'],['MA','ME','India'],['MF','MK','Indonesia'],['ML','MR','Thailand'],['NL','NR','Turkey'],
  ['SA','SM','United Kingdom'],['SN','ST','Germany'],['SU','SZ','Poland'],['TA','TH','Switzerland'],['TJ','TP','Czechia'],['TR','TV','Hungary'],['TW','T1','Portugal'],
  ['VA','VE','Austria'],['VF','VR','France'],['VS','VW','Spain'],['W','W','Germany'],['XL','XR','Netherlands'],['YA','YE','Belgium'],['YF','YK','Finland'],['YS','YW','Sweden'],
  ['ZA','ZU','Italy'],['1','1','United States of America'],['4','5','United States of America'],['70','75','United States of America'],['7F','70','United States of America'],['2','2','Canada'],['3A','37','Mexico'],['6A','6W','Australia'],['8A','8E','Argentina'],['9A','9E','Brazil'],['93','99','Brazil'],['AA','AH','South Africa']
];
const SEQ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890', rank = s => SEQ.indexOf(s[0]) * 40 + (s[1] ? SEQ.indexOf(s[1]) : 0);
const MAKER = { // longest match wins
  JHM:'Honda',JH4:'Acura',JT:'Toyota',JTH:'Lexus',JTJ:'Lexus',JT8:'Lexus',JN:'Nissan',JNK:'Infiniti',JNR:'Infiniti',JM:'Mazda',JMB:'Mitsubishi',JMY:'Mitsubishi',JF1:'Subaru',JF2:'Subaru',JA3:'Mitsubishi',JA4:'Mitsubishi',JS:'Suzuki',
  KMH:'Hyundai',KM8:'Hyundai',KNA:'Kia',KND:'Kia',WBA:'BMW',WBS:'BMW M',WBX:'BMW',WBY:'BMW',WDB:'Mercedes-Benz',WDC:'Mercedes-Benz',WDD:'Mercedes-Benz',W1K:'Mercedes-Benz',W1N:'Mercedes-Benz',WAU:'Audi',WA1:'Audi',WUA:'Audi',TRU:'Audi',
  WVW:'Volkswagen',WVG:'Volkswagen',WV2:'Volkswagen','3VW':'Volkswagen',WP0:'Porsche',WP1:'Porsche',WMW:'MINI',YV1:'Volvo',YV4:'Volvo',YS3:'Saab',SAJ:'Jaguar',SAL:'Land Rover',SCC:'Lotus',SCF:'Aston Martin',SCB:'Bentley',SCA:'Rolls-Royce',
  ZFF:'Ferrari',ZFA:'Fiat',ZAR:'Alfa Romeo',ZHW:'Lamborghini',ZAM:'Maserati',VF1:'Renault',VF3:'Peugeot',VF7:'Citroën',TMB:'Škoda',VSS:'SEAT','1HG':'Honda','2HG':'Honda','2T1':'Toyota','2T3':'Toyota','4T1':'Toyota','5TD':'Toyota','5YJ':'Tesla','4S3':'Subaru','4S4':'Subaru','1N4':'Nissan','5N1':'Nissan','5UX':'BMW','4US':'BMW','1FA':'Ford','1FT':'Ford','1FM':'Ford','1G1':'Chevrolet','1GC':'Chevrolet'
};
const FRAME = {BNR32:'Nissan Skyline GT-R',BCNR33:'Nissan Skyline GT-R',BNR34:'Nissan Skyline GT-R',S15:'Nissan Silvia',S14:'Nissan Silvia',JZA80:'Toyota Supra',AE86:'Toyota Corolla Levin or Sprinter Trueno',JZX100:'Toyota Chaser, Mark II or Cresta',FD3S:'Mazda RX-7',NA6CE:'Mazda Roadster',EK9:'Honda Civic Type R',DC2:'Honda Integra',NA1:'Honda NSX',GC8:'Subaru Impreza',CP9A:'Mitsubishi Lancer Evolution',EA11R:'Suzuki Cappuccino',PP1:'Honda Beat'};
const VAL = Object.fromEntries([...'ABCDEFGH'].map((c, i) => [c, i+1]).concat([...'JKLMN'].map((c, i) => [c, i+1]), [['P',7],['R',9]], [...'STUVWXYZ'].map((c, i) => [c, i+2]), [...'0123456789'].map((c, i) => [c, i])));
const WT = [8,7,6,5,4,3,2,10,0,9,8,7,6,5,4,3,2];
export const checkDigit = v => { const r = [...v].reduce((s, c, i) => s + VAL[c]*WT[i], 0) % 11; return r === 10 ? 'X' : String(r); };

export function read(raw) {
  const text = raw.toUpperCase().trim(), frame = text.match(/^([A-Z0-9]{2,7})[- ](\d{6,7})$/);
  if (frame) return {kind:'frame', id:`${frame[1]}-${frame[2]}`, country:'Japan', code:frame[1], model:FRAME[frame[1]]};
  const v = text.replace(/[\s-]/g, '');
  if (!v) return {error:'Type the VIN first. It has 17 letters and numbers.'};
  if (/[^A-Z0-9]/.test(v)) return {error:'A VIN has only letters and numbers. Check for a stray character.'};
  if (v.length !== 17) return {error:`That’s ${v.length} character${v.length === 1 ? '' : 's'}. A VIN has 17. For a Japanese frame number, keep the dash, like BNR32-000000. Cars from before 1981 can have shorter numbers, so just call.`};
  if (/[IOQ]/.test(v)) return {error:'VINs never use the letters I, O or Q. Try 1 or 0 instead.'};
  const k = rank(v), hit = COUNTRY.find(([a, b]) => a.length === 1 ? v[0] >= a && v[0] <= b : k >= rank(a) && k <= rank(b));
  const ok = checkDigit(v) === v[8];
  let year = null;
  if (ok) { // the year letter is only dependable on cars built for North America
    const i = 'ABCDEFGHJKLMNPRSTVWXY123456789'.indexOf(v[9]);
    if (i >= 0) { year = (/\d/.test(v[6]) ? 1980 : 2010) + i; if (year > new Date().getFullYear() + 1) year -= 30; }
  }
  return {kind:'vin', id:v, country:hit && hit[2], maker:MAKER[v.slice(0,3)] || MAKER[v.slice(0,2)], ok, year};
}
