import type { ScheduleEvent } from "@/data/preview-templates";
import { toCompactIsoDate } from "@/lib/date/format";

export interface CeremonyPreset {
  id: string;
  labelKh: string;
  labelEn: string;
  defaultTime: string;
  titleEn: string;
  titleKh: string;
  descriptionEn: string;
  descriptionKh: string;
  startHourUtc: string; // HHMMSS (Cambodia UTC+7 converted or placeholder)
  endHourUtc: string;
}

/**
 * Standard Cambodian traditional wedding ceremony presets for one-click insert.
 */
export const KHMER_CEREMONY_PRESETS: CeremonyPreset[] = [
  {
    id: "hae-chamnoun",
    labelKh: "ហែជំនូន",
    labelEn: "Hae Chamnoun Procession",
    defaultTime: "07:00 AM",
    titleEn: "Hae Chamnoun Procession",
    titleKh: "ពិធីហែជំនូន",
    descriptionEn:
      "Traditional bridal procession carrying fruit trays and ceremonial gifts.",
    descriptionKh:
      "ពិធីហែជំនូនចូលរោងជ័យតាមទំនៀមទម្លាប់ប្រពៃណីខ្មែរ។",
    startHourUtc: "000000",
    endHourUtc: "010000",
  },
  {
    id: "saen-tae-kat-sak",
    labelKh: "សែនតែ / កាត់សក់",
    labelEn: "Tea Ceremony / Kat Sak",
    defaultTime: "08:30 AM",
    titleEn: "Tea Ceremony & Hair-Cutting (Kat Sak)",
    titleKh: "ពិធីសែនតែ និងកាត់សក់បង្កក់សិរី",
    descriptionEn:
      "Honoring ancestors and symbolic hair-cutting blessing by elders.",
    descriptionKh:
      "ពិធីសែនតែគោរពបុព្វការីជន និងពិធីកាត់សក់បង្កក់សិរីជូនគូស្វាមីភរិយា។",
    startHourUtc: "013000",
    endHourUtc: "023000",
  },
  {
    id: "sompeah-ptem",
    labelKh: "សំពះផ្ទឹម",
    labelEn: "Sompeah Ptem & Wrist-Tying",
    defaultTime: "10:00 AM",
    titleEn: "Sompeah Ptem & Wrist-Tying (Chong Dai)",
    titleKh: "ពិធីសំពះផ្ទឹម និងចងដៃ",
    descriptionEn:
      "Sacred red-thread wrist-tying and blessings from parents and elders.",
    descriptionKh:
      "ពិធីសំពះផ្ទឹម និងចងដៃប្រសិទ្ធពរជ័យពីមាតាបិតា និងចាស់ទុំ។",
    startHourUtc: "030000",
    endHourUtc: "043000",
  },
  {
    id: "welcome-guests",
    labelKh: "ទទួលភ្ញៀវ",
    labelEn: "Guest Welcome Reception",
    defaultTime: "05:00 PM",
    titleEn: "Guest Welcome Reception",
    titleKh: "ពិធីទទួលភ្ញៀវកិត្តិយស",
    descriptionEn:
      "Warm welcome photos and seating for honored family and friends.",
    descriptionKh:
      "ទទួលស្វាគមន៍ភ្ញៀវកិត្តិយស ថតរូបអនុស្សាវរីយ៍ និងអញ្ជើញចូលតុពិធី។",
    startHourUtc: "100000",
    endHourUtc: "110000",
  },
  {
    id: "wedding-banquet",
    labelKh: "លៀងសាយភោជន៍",
    labelEn: "Wedding Dinner Banquet",
    defaultTime: "06:00 PM",
    titleEn: "Evening Dinner Banquet",
    titleKh: "ពិធីលៀងសាយភោជន៍",
    descriptionEn:
      "Couple grand entrance, wedding dinner banquet, and evening celebration.",
    descriptionKh:
      "ពិធីទទួលភ្ញៀវពិសាភោជនាហារពេលល្ងាចដោយមេត្រីភាព។",
    startHourUtc: "110000",
    endHourUtc: "150000",
  },
];

export function buildScheduleEventFromPreset(
  preset: CeremonyPreset,
  eventDate: string,
  defaultVenue: string
): ScheduleEvent {
  const compact = toCompactIsoDate(eventDate);
  const rand = Math.random().toString(36).slice(2, 7);
  return {
    id: `${preset.id}-${rand}`,
    time: preset.defaultTime,
    title: preset.titleEn,
    khmerTitle: preset.titleKh,
    location: defaultVenue || "",
    description: preset.descriptionEn,
    descriptionKh: preset.descriptionKh,
    startUtc: `${compact}T${preset.startHourUtc}Z`,
    endUtc: `${compact}T${preset.endHourUtc}Z`,
  };
}
