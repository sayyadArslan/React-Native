const fl = Math.floor;

export const HIJRI_MONTHS = [
  'Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani",
  'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', "Sha'ban",
  'Ramadan', 'Shawwal', "Dhu al-Qa'dah", 'Dhu al-Hijjah',
];

export const GREG_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function gregorianToJDN(y: number, m: number, d: number) {
  const a = fl((m - 14) / 12);
  return (
    fl((1461 * (y + 4800 + a)) / 4) +
    fl((367 * (m - 2 - 12 * a)) / 12) -
    fl((3 * fl((y + 4900 + a) / 100)) / 4) +
    d - 32075
  );
}

function jdnToGregorian(jdn: number) {
  let l = jdn + 68569;
  const n = fl((4 * l) / 146097);
  l = l - fl((146097 * n + 3) / 4);
  const i = fl((4000 * (l + 1)) / 1461001);
  l = l - fl((1461 * i) / 4) + 31;
  const j = fl((80 * l) / 2447);
  const d = l - fl((2447 * j) / 80);
  l = fl(j / 11);
  const m = j + 2 - 12 * l;
  const y = 100 * (n - 49) + i + l;
  return { year: y, month: m, day: d };
}

const ISLAMIC_EPOCH = 1948440;

function hijriToJDN(y: number, m: number, d: number) {
  return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + fl((3 + 11 * y) / 30) + ISLAMIC_EPOCH - 1;
}

function jdnToHijri(jdn: number) {
  let l = jdn - ISLAMIC_EPOCH + 10632;
  const n = fl((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    fl((10985 - l) / 5316) * fl((50 * l) / 17719) +
    fl(l / 5670) * fl((43 * l) / 15238);
  l = l - fl((30 - j) / 15) * fl((17719 * j) / 50) - fl(j / 16) * fl((15238 * j) / 43) + 29;
  const m = fl((24 * l) / 709);
  const d = l - fl((709 * m) / 24);
  const y = 30 * n + j - 30;
  return { year: y, month: m, day: d };
}

export const gregorianToHijri = (y: number, m: number, d: number) =>
  jdnToHijri(gregorianToJDN(y, m, d));

export const hijriToGregorian = (y: number, m: number, d: number) =>
  jdnToGregorian(hijriToJDN(y, m, d));