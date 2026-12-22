export interface AirportOption {
  code: string;
  city: string;
  name: string;
  country: string;
}

export const DOMESTIC_AIRPORTS: AirportOption[] = [
  { code: 'DAC', city: 'Dhaka', name: 'Hazrat Shahjalal International Airport', country: 'Bangladesh' },
  { code: 'CGP', city: 'Chattogram', name: 'Shah Amanat International Airport', country: 'Bangladesh' },
  { code: 'ZYL', city: 'Sylhet', name: 'Osmani International Airport', country: 'Bangladesh' },
  { code: 'CXB', city: "Cox's Bazar", name: "Cox's Bazar Airport", country: 'Bangladesh' },
  { code: 'JSR', city: 'Jashore', name: 'Jashore Airport', country: 'Bangladesh' },
  { code: 'RJH', city: 'Rajshahi', name: 'Shah Makhdum Airport', country: 'Bangladesh' },
  { code: 'SPD', city: 'Saidpur', name: 'Saidpur Airport', country: 'Bangladesh' },
  { code: 'BZL', city: 'Barishal', name: 'Barishal Airport', country: 'Bangladesh' },
];

export const INTERNATIONAL_AIRPORTS: AirportOption[] = [
  // Bangladesh international gateways
  { code: 'DAC', city: 'Dhaka', name: 'Hazrat Shahjalal International Airport', country: 'Bangladesh' },
  { code: 'CGP', city: 'Chattogram', name: 'Shah Amanat International Airport', country: 'Bangladesh' },
  { code: 'ZYL', city: 'Sylhet', name: 'Osmani International Airport', country: 'Bangladesh' },
  // Middle East
  { code: 'DXB', city: 'Dubai', name: 'Dubai International Airport', country: 'United Arab Emirates' },
  { code: 'DWC', city: 'Dubai', name: 'Al Maktoum International Airport', country: 'United Arab Emirates' },
  { code: 'AUH', city: 'Abu Dhabi', name: 'Zayed International Airport', country: 'United Arab Emirates' },
  { code: 'SHJ', city: 'Sharjah', name: 'Sharjah International Airport', country: 'United Arab Emirates' },
  { code: 'DOH', city: 'Doha', name: 'Hamad International Airport', country: 'Qatar' },
  { code: 'JED', city: 'Jeddah', name: 'King Abdulaziz International Airport', country: 'Saudi Arabia' },
  { code: 'RUH', city: 'Riyadh', name: 'King Khalid International Airport', country: 'Saudi Arabia' },
  { code: 'MED', city: 'Madinah', name: 'Prince Mohammad Bin Abdulaziz Airport', country: 'Saudi Arabia' },
  { code: 'DMM', city: 'Dammam', name: 'King Fahd International Airport', country: 'Saudi Arabia' },
  { code: 'MCT', city: 'Muscat', name: 'Muscat International Airport', country: 'Oman' },
  { code: 'SLL', city: 'Salalah', name: 'Salalah Airport', country: 'Oman' },
  { code: 'KWI', city: 'Kuwait City', name: 'Kuwait International Airport', country: 'Kuwait' },
  { code: 'BAH', city: 'Manama', name: 'Bahrain International Airport', country: 'Bahrain' },
  { code: 'AMM', city: 'Amman', name: 'Queen Alia International Airport', country: 'Jordan' },
  { code: 'CAI', city: 'Cairo', name: 'Cairo International Airport', country: 'Egypt' },
  // South Asia
  { code: 'CCU', city: 'Kolkata', name: 'Netaji Subhas Chandra Bose International Airport', country: 'India' },
  { code: 'DEL', city: 'New Delhi', name: 'Indira Gandhi International Airport', country: 'India' },
  { code: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj International Airport', country: 'India' },
  { code: 'MAA', city: 'Chennai', name: 'Chennai International Airport', country: 'India' },
  { code: 'BLR', city: 'Bengaluru', name: 'Kempegowda International Airport', country: 'India' },
  { code: 'HYD', city: 'Hyderabad', name: 'Rajiv Gandhi International Airport', country: 'India' },
  { code: 'GAU', city: 'Guwahati', name: 'Lokpriya Gopinath Bordoloi International Airport', country: 'India' },
  { code: 'COK', city: 'Kochi', name: 'Cochin International Airport', country: 'India' },
  { code: 'KTM', city: 'Kathmandu', name: 'Tribhuvan International Airport', country: 'Nepal' },
  { code: 'CMB', city: 'Colombo', name: 'Bandaranaike International Airport', country: 'Sri Lanka' },
  { code: 'MLE', city: 'Male', name: 'Velana International Airport', country: 'Maldives' },
  { code: 'PBH', city: 'Paro', name: 'Paro International Airport', country: 'Bhutan' },
  { code: 'KHI', city: 'Karachi', name: 'Jinnah International Airport', country: 'Pakistan' },
  { code: 'LHE', city: 'Lahore', name: 'Allama Iqbal International Airport', country: 'Pakistan' },
  { code: 'ISB', city: 'Islamabad', name: 'Islamabad International Airport', country: 'Pakistan' },
  // Southeast & East Asia
  { code: 'KUL', city: 'Kuala Lumpur', name: 'Kuala Lumpur International Airport', country: 'Malaysia' },
  { code: 'PEN', city: 'Penang', name: 'Penang International Airport', country: 'Malaysia' },
  { code: 'SIN', city: 'Singapore', name: 'Changi Airport', country: 'Singapore' },
  { code: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi Airport', country: 'Thailand' },
  { code: 'DMK', city: 'Bangkok', name: 'Don Mueang International Airport', country: 'Thailand' },
  { code: 'HKT', city: 'Phuket', name: 'Phuket International Airport', country: 'Thailand' },
  { code: 'CGK', city: 'Jakarta', name: 'Soekarno-Hatta International Airport', country: 'Indonesia' },
  { code: 'DPS', city: 'Bali', name: 'Ngurah Rai International Airport', country: 'Indonesia' },
  { code: 'MNL', city: 'Manila', name: 'Ninoy Aquino International Airport', country: 'Philippines' },
  { code: 'HAN', city: 'Hanoi', name: 'Noi Bai International Airport', country: 'Vietnam' },
  { code: 'SGN', city: 'Ho Chi Minh City', name: 'Tan Son Nhat International Airport', country: 'Vietnam' },
  { code: 'RGN', city: 'Yangon', name: 'Yangon International Airport', country: 'Myanmar' },
  { code: 'PNH', city: 'Phnom Penh', name: 'Phnom Penh International Airport', country: 'Cambodia' },
  { code: 'HKG', city: 'Hong Kong', name: 'Hong Kong International Airport', country: 'Hong Kong' },
  { code: 'CAN', city: 'Guangzhou', name: 'Guangzhou Baiyun International Airport', country: 'China' },
  { code: 'KMG', city: 'Kunming', name: 'Kunming Changshui International Airport', country: 'China' },
  { code: 'PVG', city: 'Shanghai', name: 'Shanghai Pudong International Airport', country: 'China' },
  { code: 'PEK', city: 'Beijing', name: 'Beijing Capital International Airport', country: 'China' },
  { code: 'PKX', city: 'Beijing', name: 'Beijing Daxing International Airport', country: 'China' },
  { code: 'SZX', city: 'Shenzhen', name: 'Shenzhen Baoan International Airport', country: 'China' },
  { code: 'CTU', city: 'Chengdu', name: 'Chengdu Tianfu International Airport', country: 'China' },
  { code: 'TPE', city: 'Taipei', name: 'Taiwan Taoyuan International Airport', country: 'Taiwan' },
  { code: 'NRT', city: 'Tokyo', name: 'Narita International Airport', country: 'Japan' },
  { code: 'HND', city: 'Tokyo', name: 'Haneda Airport', country: 'Japan' },
  { code: 'KIX', city: 'Osaka', name: 'Kansai International Airport', country: 'Japan' },
  { code: 'ICN', city: 'Seoul', name: 'Incheon International Airport', country: 'South Korea' },
  // Europe & Turkey
  { code: 'IST', city: 'Istanbul', name: 'Istanbul Airport', country: 'Turkey' },
  { code: 'SAW', city: 'Istanbul', name: 'Sabiha Gokcen International Airport', country: 'Turkey' },
  { code: 'LHR', city: 'London', name: 'Heathrow Airport', country: 'United Kingdom' },
  { code: 'LGW', city: 'London', name: 'Gatwick Airport', country: 'United Kingdom' },
  { code: 'MAN', city: 'Manchester', name: 'Manchester Airport', country: 'United Kingdom' },
  { code: 'BHX', city: 'Birmingham', name: 'Birmingham Airport', country: 'United Kingdom' },
  { code: 'CDG', city: 'Paris', name: 'Charles de Gaulle Airport', country: 'France' },
  { code: 'AMS', city: 'Amsterdam', name: 'Schiphol Airport', country: 'Netherlands' },
  { code: 'FRA', city: 'Frankfurt', name: 'Frankfurt Airport', country: 'Germany' },
  { code: 'MUC', city: 'Munich', name: 'Munich Airport', country: 'Germany' },
  { code: 'BER', city: 'Berlin', name: 'Berlin Brandenburg Airport', country: 'Germany' },
  { code: 'FCO', city: 'Rome', name: 'Leonardo da Vinci-Fiumicino Airport', country: 'Italy' },
  { code: 'MXP', city: 'Milan', name: 'Malpensa Airport', country: 'Italy' },
  { code: 'MAD', city: 'Madrid', name: 'Adolfo Suarez Madrid-Barajas Airport', country: 'Spain' },
  { code: 'BCN', city: 'Barcelona', name: 'El Prat Airport', country: 'Spain' },
  { code: 'LIS', city: 'Lisbon', name: 'Humberto Delgado Airport', country: 'Portugal' },
  { code: 'ZRH', city: 'Zurich', name: 'Zurich Airport', country: 'Switzerland' },
  { code: 'GVA', city: 'Geneva', name: 'Geneva Airport', country: 'Switzerland' },
  { code: 'VIE', city: 'Vienna', name: 'Vienna International Airport', country: 'Austria' },
  { code: 'BRU', city: 'Brussels', name: 'Brussels Airport', country: 'Belgium' },
  { code: 'ATH', city: 'Athens', name: 'Athens International Airport', country: 'Greece' },
  { code: 'ARN', city: 'Stockholm', name: 'Stockholm Arlanda Airport', country: 'Sweden' },
  { code: 'CPH', city: 'Copenhagen', name: 'Copenhagen Airport', country: 'Denmark' },
  { code: 'OSL', city: 'Oslo', name: 'Oslo Airport', country: 'Norway' },
  { code: 'HEL', city: 'Helsinki', name: 'Helsinki Airport', country: 'Finland' },
  { code: 'DUB', city: 'Dublin', name: 'Dublin Airport', country: 'Ireland' },
  { code: 'WAW', city: 'Warsaw', name: 'Warsaw Chopin Airport', country: 'Poland' },
  { code: 'PRG', city: 'Prague', name: 'Vaclav Havel Airport', country: 'Czech Republic' },
  { code: 'BUD', city: 'Budapest', name: 'Budapest Ferenc Liszt International Airport', country: 'Hungary' },
  // North America
  { code: 'JFK', city: 'New York', name: 'John F. Kennedy International Airport', country: 'United States' },
  { code: 'EWR', city: 'Newark', name: 'Newark Liberty International Airport', country: 'United States' },
  { code: 'IAD', city: 'Washington D.C.', name: 'Dulles International Airport', country: 'United States' },
  { code: 'BOS', city: 'Boston', name: 'Logan International Airport', country: 'United States' },
  { code: 'ATL', city: 'Atlanta', name: 'Hartsfield-Jackson Atlanta International Airport', country: 'United States' },
  { code: 'ORD', city: 'Chicago', name: "O'Hare International Airport", country: 'United States' },
  { code: 'DFW', city: 'Dallas', name: 'Dallas/Fort Worth International Airport', country: 'United States' },
  { code: 'IAH', city: 'Houston', name: 'George Bush Intercontinental Airport', country: 'United States' },
  { code: 'LAX', city: 'Los Angeles', name: 'Los Angeles International Airport', country: 'United States' },
  { code: 'SFO', city: 'San Francisco', name: 'San Francisco International Airport', country: 'United States' },
  { code: 'SEA', city: 'Seattle', name: 'Seattle-Tacoma International Airport', country: 'United States' },
  { code: 'MIA', city: 'Miami', name: 'Miami International Airport', country: 'United States' },
  { code: 'YYZ', city: 'Toronto', name: 'Toronto Pearson International Airport', country: 'Canada' },
  { code: 'YUL', city: 'Montreal', name: 'Montreal-Trudeau International Airport', country: 'Canada' },
  { code: 'YVR', city: 'Vancouver', name: 'Vancouver International Airport', country: 'Canada' },
  { code: 'YYC', city: 'Calgary', name: 'Calgary International Airport', country: 'Canada' },
  // Oceania & Africa
  { code: 'SYD', city: 'Sydney', name: 'Sydney Kingsford Smith Airport', country: 'Australia' },
  { code: 'MEL', city: 'Melbourne', name: 'Melbourne Airport', country: 'Australia' },
  { code: 'BNE', city: 'Brisbane', name: 'Brisbane Airport', country: 'Australia' },
  { code: 'PER', city: 'Perth', name: 'Perth Airport', country: 'Australia' },
  { code: 'AKL', city: 'Auckland', name: 'Auckland Airport', country: 'New Zealand' },
  { code: 'JNB', city: 'Johannesburg', name: 'O. R. Tambo International Airport', country: 'South Africa' },
  { code: 'CPT', city: 'Cape Town', name: 'Cape Town International Airport', country: 'South Africa' },
  { code: 'NBO', city: 'Nairobi', name: 'Jomo Kenyatta International Airport', country: 'Kenya' },
  { code: 'ADD', city: 'Addis Ababa', name: 'Bole International Airport', country: 'Ethiopia' },
  { code: 'TAS', city: 'Tashkent', name: 'Islam Karimov Tashkent International Airport', country: 'Uzbekistan' },
  { code: 'GYD', city: 'Baku', name: 'Heydar Aliyev International Airport', country: 'Azerbaijan' },
  { code: 'TBS', city: 'Tbilisi', name: 'Tbilisi International Airport', country: 'Georgia' },
  { code: 'ALA', city: 'Almaty', name: 'Almaty International Airport', country: 'Kazakhstan' },
];

const DOMESTIC_MAP = new Map(DOMESTIC_AIRPORTS.map((a) => [a.code, a]));
const INTERNATIONAL_MAP = new Map(INTERNATIONAL_AIRPORTS.map((a) => [a.code, a]));

export function extractAirportCode(raw: string | undefined | null): string {
  const value = String(raw || '').trim().toUpperCase();
  if (!value) return '';
  if (/^[A-Z]{3}$/.test(value)) return value;
  const parenMatch = value.match(/\(([A-Z]{3})\)/);
  if (parenMatch) return parenMatch[1];
  const leadingMatch = value.match(/^([A-Z]{3})\b/);
  if (leadingMatch) return leadingMatch[1];
  const trailingMatch = value.match(/\b([A-Z]{3})$/);
  if (trailingMatch) return trailingMatch[1];
  return '';
}

export function findAirportByInput(
  raw: string | undefined | null,
  scope: 'domestic' | 'international' = 'international'
): AirportOption | null {
  const code = extractAirportCode(raw);
  const map = scope === 'domestic' ? DOMESTIC_MAP : INTERNATIONAL_MAP;
  if (code && map.has(code)) {
    return map.get(code) || null;
  }
  const normalized = String(raw || '').trim().toLowerCase();
  if (!normalized) return null;
  const list = scope === 'domestic' ? DOMESTIC_AIRPORTS : INTERNATIONAL_AIRPORTS;
  return (
    list.find(
      (a) =>
        `${a.city} (${a.code})`.toLowerCase() === normalized ||
        a.city.toLowerCase() === normalized
    ) || null
  );
}

export function formatAirportLabel(airport: AirportOption | null | undefined): string {
  return airport ? `${airport.city} (${airport.code})` : '';
}

export function getTodayDhakaIso(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function addDaysIso(isoDate: string, days: number): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
  return dt.toISOString().slice(0, 10);
}
