export type MalaysiaSkyPhase = 'morning' | 'afternoon' | 'sunset' | 'night';

export interface MalaysiaSkyInfo {
  phase: MalaysiaSkyPhase;
  label: string;
  greeting: string;
  formattedTime: string;
  skyGradient: string;
  textColor: string;
  isNight: boolean;
}

export function getMalaysiaTimeInfo(now: Date = new Date()): MalaysiaSkyInfo {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour: 'numeric',
    hour12: false,
  }).format(now);
  const hour = Number.parseInt(hourStr, 10) % 24;

  const formattedTime = new Intl.DateTimeFormat('en-MY', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now);

  if (hour >= 6 && hour < 12) {
    return {
      phase: 'morning',
      label: 'Morning in Malaysia',
      greeting: 'Selamat pagi',
      formattedTime,
      skyGradient: 'from-[#fde3a7] via-[#9fd9f6] to-[#d9ecc7]',
      textColor: '#1d2433',
      isNight: false,
    };
  }

  if (hour >= 12 && hour < 18) {
    return {
      phase: 'afternoon',
      label: 'Afternoon in Malaysia',
      greeting: 'Selamat tengah hari',
      formattedTime,
      skyGradient: 'from-[#63c1eb] via-[#8fd3f4] to-[#d9ecc7]',
      textColor: '#1d2433',
      isNight: false,
    };
  }

  if (hour >= 18 && hour < 20) {
    return {
      phase: 'sunset',
      label: 'Sunset in Malaysia',
      greeting: 'Selamat petang',
      formattedTime,
      skyGradient: 'from-[#4d3c77] via-[#e2552d]/80 to-[#e8a317]',
      textColor: '#fbf4e4',
      isNight: false,
    };
  }

  return {
    phase: 'night',
    label: 'Night in Malaysia',
    greeting: 'Selamat malam',
    formattedTime,
    skyGradient: 'from-[#172030] via-[#243955] to-[#0f7c8c]',
    textColor: '#fbf4e4',
    isNight: true,
  };
}
