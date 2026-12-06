import { config as loadEnv } from 'dotenv';
import path from 'node:path';

import { PrismaPg } from '@prisma/adapter-pg';

import { DEFAULT_LIMITS } from '@shadiwaly/shared';

import { PrismaClient } from '../generated/prisma/client.js';
import type { LookupType } from '../generated/prisma/client.js';

loadEnv({ path: path.resolve(process.cwd(), '../../.env') });
loadEnv();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to .env at the repo root.');
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

type Labels = { ur: string; en: string; hi: string; bn: string };

type LookupSeed = {
  type: LookupType;
  code: string;
  labels: Labels;
  parentCode?: string;
};

const lookups: LookupSeed[] = [
  // Religions
  { type: 'RELIGION', code: 'islam', labels: { ur: 'اسلام', en: 'Islam', hi: 'इस्लाम', bn: 'ইসলাম' } },
  { type: 'RELIGION', code: 'christianity', labels: { ur: 'مسیحیت', en: 'Christianity', hi: 'ईसाई धर्म', bn: 'খ্রিস্টধর্ম' } },
  { type: 'RELIGION', code: 'hinduism', labels: { ur: 'ہندو مت', en: 'Hinduism', hi: 'हिंदू धर्म', bn: 'হিন্দুধর্ম' } },
  { type: 'RELIGION', code: 'sikhism', labels: { ur: 'سکھ مت', en: 'Sikhism', hi: 'सिख धर्म', bn: 'শিখধর্ম' } },
  { type: 'RELIGION', code: 'buddhism', labels: { ur: 'بدھ مت', en: 'Buddhism', hi: 'बौद्ध धर्म', bn: 'বৌদ্ধধর্ম' } },
  { type: 'RELIGION', code: 'other', labels: { ur: 'دوسرا', en: 'Other', hi: 'अन्य', bn: 'অন্যান্য' } },

  // Sects, grouped under their religion
  { type: 'SECT', code: 'sunni', parentCode: 'islam', labels: { ur: 'سنی', en: 'Sunni', hi: 'सुन्नी', bn: 'সুন্নি' } },
  { type: 'SECT', code: 'shia', parentCode: 'islam', labels: { ur: 'شیعہ', en: 'Shia', hi: 'शिया', bn: 'শিয়া' } },
  { type: 'SECT', code: 'catholic', parentCode: 'christianity', labels: { ur: 'کیتھولک', en: 'Catholic', hi: 'कैथोलिक', bn: 'ক্যাথলিক' } },
  { type: 'SECT', code: 'protestant', parentCode: 'christianity', labels: { ur: 'پروٹسٹنٹ', en: 'Protestant', hi: 'प्रोटेस्टेंट', bn: 'প্রোটেস্ট্যান্ট' } },
  { type: 'SECT', code: 'orthodox', parentCode: 'christianity', labels: { ur: 'آرتھوڈوکس', en: 'Orthodox', hi: 'ऑर्थोडॉक्स', bn: 'অর্থোডক্স' } },
  { type: 'SECT', code: 'vaishnav', parentCode: 'hinduism', labels: { ur: 'ویشنو', en: 'Vaishnav', hi: 'वैष्णव', bn: 'বৈষ্ণব' } },
  { type: 'SECT', code: 'shaiva', parentCode: 'hinduism', labels: { ur: 'شیو', en: 'Shaiva', hi: 'शैव', bn: 'শৈব' } },
  { type: 'SECT', code: 'theravada', parentCode: 'buddhism', labels: { ur: 'تھیرواد', en: 'Theravada', hi: 'थेरवाद', bn: 'থেরবাদ' } },
  { type: 'SECT', code: 'mahayana', parentCode: 'buddhism', labels: { ur: 'مہایان', en: 'Mahayana', hi: 'महायान', bn: 'মহাযান' } },

  // Education
  { type: 'EDUCATION', code: 'matric', labels: { ur: 'میٹرک', en: 'Matric', hi: 'मैट्रिक', bn: 'ম্যাট্রিক' } },
  { type: 'EDUCATION', code: 'intermediate', labels: { ur: 'انٹرمیڈیٹ', en: 'Intermediate', hi: 'इंटरमीडिएट', bn: 'ইন্টারমিডিয়েট' } },
  { type: 'EDUCATION', code: 'diploma', labels: { ur: 'ڈپلومہ', en: 'Diploma', hi: 'डिप्लोमा', bn: 'ডিপ্লোমা' } },
  { type: 'EDUCATION', code: 'bachelors', labels: { ur: 'بیچلرز', en: 'Bachelors', hi: 'स्नातक', bn: 'স্নাতক' } },
  { type: 'EDUCATION', code: 'masters', labels: { ur: 'ماسٹرز', en: 'Masters', hi: 'परास्नातक', bn: 'স্নাতকোত্তর' } },
  { type: 'EDUCATION', code: 'mphil', labels: { ur: 'ایم فل', en: 'MPhil', hi: 'एमफिल', bn: 'এমফিল' } },
  { type: 'EDUCATION', code: 'phd', labels: { ur: 'پی ایچ ڈی', en: 'PhD', hi: 'पीएचडी', bn: 'পিএইচডি' } },

  // Professions
  { type: 'PROFESSION', code: 'doctor', labels: { ur: 'ڈاکٹر', en: 'Doctor', hi: 'डॉक्टर', bn: 'ডাক্তার' } },
  { type: 'PROFESSION', code: 'engineer', labels: { ur: 'انجینئر', en: 'Engineer', hi: 'इंजीनियर', bn: 'ইঞ্জিনিয়ার' } },
  { type: 'PROFESSION', code: 'teacher', labels: { ur: 'استاد', en: 'Teacher', hi: 'शिक्षक', bn: 'শিক্ষক' } },
  { type: 'PROFESSION', code: 'government', labels: { ur: 'سرکاری ملازم', en: 'Government job', hi: 'सरकारी नौकरी', bn: 'সরকারি চাকরি' } },
  { type: 'PROFESSION', code: 'business', labels: { ur: 'کاروبار', en: 'Business', hi: 'व्यापार', bn: 'ব্যবসা' } },
  { type: 'PROFESSION', code: 'software', labels: { ur: 'سافٹ ویئر', en: 'Software', hi: 'सॉफ़्टवेयर', bn: 'সফটওয়্যার' } },
  { type: 'PROFESSION', code: 'accountant', labels: { ur: 'اکاؤنٹنٹ', en: 'Accountant', hi: 'लेखाकार', bn: 'হিসাবরক্ষক' } },
  { type: 'PROFESSION', code: 'nurse', labels: { ur: 'نرس', en: 'Nurse', hi: 'नर्स', bn: 'নার্স' } },
  { type: 'PROFESSION', code: 'lawyer', labels: { ur: 'وکیل', en: 'Lawyer', hi: 'वकील', bn: 'আইনজীবী' } },
  { type: 'PROFESSION', code: 'student', labels: { ur: 'طالب علم', en: 'Student', hi: 'विद्यार्थी', bn: 'শিক্ষার্থী' } },
  { type: 'PROFESSION', code: 'other', labels: { ur: 'دوسرا', en: 'Other', hi: 'अन्य', bn: 'অন্যান্য' } },

  // Mother tongue
  { type: 'MOTHER_TONGUE', code: 'urdu', labels: { ur: 'اردو', en: 'Urdu', hi: 'उर्दू', bn: 'উর্দু' } },
  { type: 'MOTHER_TONGUE', code: 'punjabi', labels: { ur: 'پنجابی', en: 'Punjabi', hi: 'पंजाबी', bn: 'পাঞ্জাবি' } },
  { type: 'MOTHER_TONGUE', code: 'sindhi', labels: { ur: 'سندھی', en: 'Sindhi', hi: 'सिंधी', bn: 'সিন্ধি' } },
  { type: 'MOTHER_TONGUE', code: 'pashto', labels: { ur: 'پشتو', en: 'Pashto', hi: 'पश्तो', bn: 'পশতু' } },
  { type: 'MOTHER_TONGUE', code: 'balochi', labels: { ur: 'بلوچی', en: 'Balochi', hi: 'बलोची', bn: 'বেলুচি' } },
  { type: 'MOTHER_TONGUE', code: 'saraiki', labels: { ur: 'سرائیکی', en: 'Saraiki', hi: 'सराइकी', bn: 'সারাইকি' } },
  { type: 'MOTHER_TONGUE', code: 'hindko', labels: { ur: 'ہندکو', en: 'Hindko', hi: 'हिंडको', bn: 'হিন্দকো' } },
  { type: 'MOTHER_TONGUE', code: 'hindi', labels: { ur: 'ہندی', en: 'Hindi', hi: 'हिन्दी', bn: 'হিন্দি' } },
  { type: 'MOTHER_TONGUE', code: 'bengali', labels: { ur: 'بنگالی', en: 'Bengali', hi: 'बंगाली', bn: 'বাংলা' } },
  { type: 'MOTHER_TONGUE', code: 'english', labels: { ur: 'انگریزی', en: 'English', hi: 'अंग्रेज़ी', bn: 'ইংরেজি' } },
  { type: 'MOTHER_TONGUE', code: 'other', labels: { ur: 'دوسری', en: 'Other', hi: 'अन्य', bn: 'অন্যান্য' } },

  // Income range
  { type: 'INCOME_RANGE', code: 'below_50k', labels: { ur: '50 ہزار سے کم', en: 'Below 50,000', hi: '50 हज़ार से कम', bn: '৫০ হাজারের কম' } },
  { type: 'INCOME_RANGE', code: '50k_100k', labels: { ur: '50 سے 100 ہزار', en: '50,000 to 100,000', hi: '50 हज़ार से 1 लाख', bn: '৫০ থেকে ১ লাখ' } },
  { type: 'INCOME_RANGE', code: '100k_200k', labels: { ur: '1 سے 2 لاکھ', en: '100,000 to 200,000', hi: '1 लाख से 2 लाख', bn: '১ থেকে ২ লাখ' } },
  { type: 'INCOME_RANGE', code: '200k_500k', labels: { ur: '2 سے 5 لاکھ', en: '200,000 to 500,000', hi: '2 लाख से 5 लाख', bn: '২ থেকে ৫ লাখ' } },
  { type: 'INCOME_RANGE', code: 'above_500k', labels: { ur: '5 لاکھ سے زیادہ', en: 'Above 500,000', hi: '5 लाख से ज़्यादा', bn: '৫ লাখের বেশি' } },
  { type: 'INCOME_RANGE', code: 'prefer_not_say', labels: { ur: 'نہیں بتانا', en: 'Prefer not to say', hi: 'नहीं बताना', bn: 'বলতে চাই না' } },

  // Family
  { type: 'FAMILY_TYPE', code: 'nuclear', labels: { ur: 'جوڑے کا گھر', en: 'Nuclear', hi: 'एकल परिवार', bn: 'একক পরিবার' } },
  { type: 'FAMILY_TYPE', code: 'joint', labels: { ur: 'مشترکہ گھر', en: 'Joint', hi: 'संयुक्त परिवार', bn: 'যৌথ পরিবার' } },
  { type: 'FAMILY_STATUS', code: 'simple', labels: { ur: 'سادہ', en: 'Simple', hi: 'साधारण', bn: 'সাধারণ' } },
  { type: 'FAMILY_STATUS', code: 'middle', labels: { ur: 'درمیانہ', en: 'Middle class', hi: 'मध्यम वर्ग', bn: 'মধ্যবিত্ত' } },
  { type: 'FAMILY_STATUS', code: 'upper_middle', labels: { ur: 'اعلیٰ درمیانہ', en: 'Upper middle', hi: 'उच्च मध्यम', bn: 'উচ্চ মধ্যবিত্ত' } },
  { type: 'FAMILY_STATUS', code: 'high', labels: { ur: 'خوشحال', en: 'Well off', hi: 'संपन्न', bn: 'সচ্ছল' } },

  // Caste and biradari examples, admin can change the list
  { type: 'CASTE', code: 'rajput', labels: { ur: 'راجپوت', en: 'Rajput', hi: 'राजपूत', bn: 'রাজপুত' } },
  { type: 'CASTE', code: 'awan', labels: { ur: 'اعوان', en: 'Awan', hi: 'अवान', bn: 'আওয়ান' } },
  { type: 'CASTE', code: 'gujjar', labels: { ur: 'گجر', en: 'Gujjar', hi: 'गुर्जर', bn: 'গুজ্জর' } },
  { type: 'CASTE', code: 'jatt', labels: { ur: 'جٹ', en: 'Jatt', hi: 'जाट', bn: 'জাত' } },
  { type: 'CASTE', code: 'syed', labels: { ur: 'سید', en: 'Syed', hi: 'सैयद', bn: 'সৈয়দ' } },
  { type: 'CASTE', code: 'sheikh', labels: { ur: 'شیخ', en: 'Sheikh', hi: 'शेख', bn: 'শেখ' } },
  { type: 'CASTE', code: 'butt', labels: { ur: 'بٹ', en: 'Butt', hi: 'बट', bn: 'বট' } },
  { type: 'CASTE', code: 'malik', labels: { ur: 'ملک', en: 'Malik', hi: 'मलिक', bn: 'মালিক' } },
  { type: 'CASTE', code: 'abbasi', labels: { ur: 'عباسی', en: 'Abbasi', hi: 'अब्बासी', bn: 'আব্বাসী' } },
  { type: 'CASTE', code: 'qureshi', labels: { ur: 'قریشی', en: 'Qureshi', hi: 'क़ुरैशी', bn: 'কুরাইশি' } },
  { type: 'CASTE', code: 'mughal', labels: { ur: 'مغل', en: 'Mughal', hi: 'मुग़ल', bn: 'মুঘল' } },
  { type: 'CASTE', code: 'khan', labels: { ur: 'خان', en: 'Khan', hi: 'खान', bn: 'খান' } },
  { type: 'CASTE', code: 'other', labels: { ur: 'دوسری', en: 'Other', hi: 'अन्य', bn: 'অন্যান্য' } },
];

type CitySeed = { code: string; labels: Labels };

const countries: { code: string; labels: Labels }[] = [
  { code: 'PK', labels: { ur: 'پاکستان', en: 'Pakistan', hi: 'पाकिस्तान', bn: 'পাকিস্তান' } },
  { code: 'IN', labels: { ur: 'بھارت', en: 'India', hi: 'भारत', bn: 'ভারত' } },
  { code: 'BD', labels: { ur: 'بنگلہ دیش', en: 'Bangladesh', hi: 'बांग्लादेश', bn: 'বাংলাদেশ' } },
  { code: 'AE', labels: { ur: 'متحدہ عرب امارات', en: 'United Arab Emirates', hi: 'संयुक्त अरब अमीरात', bn: 'সংযুক্ত আরব আমিরাত' } },
  { code: 'SA', labels: { ur: 'سعودی عرب', en: 'Saudi Arabia', hi: 'सऊदी अरब', bn: 'সৌদি আরব' } },
  { code: 'GB', labels: { ur: 'برطانیہ', en: 'United Kingdom', hi: 'यूनाइटेड किंगडम', bn: 'যুক্তরাজ্য' } },
  { code: 'US', labels: { ur: 'امریکہ', en: 'United States', hi: 'संयुक्त राज्य अमेरिका', bn: 'যুক্তরাষ্ট্র' } },
  { code: 'CA', labels: { ur: 'کینیڈا', en: 'Canada', hi: 'कनाडा', bn: 'কানাডা' } },
];

const cities: Record<string, CitySeed[]> = {
  PK: [
    { code: 'lahore', labels: { ur: 'لاہور', en: 'Lahore', hi: 'लाहौर', bn: 'লাহোর' } },
    { code: 'karachi', labels: { ur: 'کراچی', en: 'Karachi', hi: 'कराची', bn: 'করাচি' } },
    { code: 'islamabad', labels: { ur: 'اسلام آباد', en: 'Islamabad', hi: 'इस्लामाबाद', bn: 'ইসলামাবাদ' } },
    { code: 'rawalpindi', labels: { ur: 'راولپنڈی', en: 'Rawalpindi', hi: 'रावलपिंडी', bn: 'রাওয়ালপিন্ডি' } },
    { code: 'faisalabad', labels: { ur: 'فیصل آباد', en: 'Faisalabad', hi: 'फ़ैसलाबाद', bn: 'ফয়সালাবাদ' } },
    { code: 'multan', labels: { ur: 'ملتان', en: 'Multan', hi: 'मुल्तान', bn: 'মুলতান' } },
    { code: 'peshawar', labels: { ur: 'پشاور', en: 'Peshawar', hi: 'पेशावर', bn: 'পেশোয়ার' } },
    { code: 'quetta', labels: { ur: 'کوئٹہ', en: 'Quetta', hi: 'क्वेटा', bn: 'কোয়েটা' } },
    { code: 'gujranwala', labels: { ur: 'گوجرانوالہ', en: 'Gujranwala', hi: 'गुजरांवाला', bn: 'গুজরানওয়ালা' } },
    { code: 'sialkot', labels: { ur: 'سیالکوٹ', en: 'Sialkot', hi: 'सियालकोट', bn: 'সিয়ালকোট' } },
    { code: 'hyderabad', labels: { ur: 'حیدرآباد', en: 'Hyderabad', hi: 'हैदराबाद', bn: 'হায়দরাবাদ' } },
    { code: 'bahawalpur', labels: { ur: 'بہاولپور', en: 'Bahawalpur', hi: 'बहावलपुर', bn: 'বাহাওয়ালপুর' } },
  ],
  IN: [
    { code: 'delhi', labels: { ur: 'دہلی', en: 'Delhi', hi: 'दिल्ली', bn: 'দিল্লি' } },
    { code: 'mumbai', labels: { ur: 'ممبئی', en: 'Mumbai', hi: 'मुंबई', bn: 'মুম্বই' } },
    { code: 'hyderabad', labels: { ur: 'حیدرآباد', en: 'Hyderabad', hi: 'हैदराबाद', bn: 'হায়দরাবাদ' } },
    { code: 'bengaluru', labels: { ur: 'بنگلورو', en: 'Bengaluru', hi: 'बेंगलुरु', bn: 'বেঙ্গালুরু' } },
    { code: 'lucknow', labels: { ur: 'لکھنؤ', en: 'Lucknow', hi: 'लखनऊ', bn: 'লখনউ' } },
    { code: 'ahmedabad', labels: { ur: 'احمد آباد', en: 'Ahmedabad', hi: 'अहमदाबाद', bn: 'আহমেদাবাদ' } },
    { code: 'kolkata', labels: { ur: 'کولکتہ', en: 'Kolkata', hi: 'कोलकाता', bn: 'কলকাতা' } },
    { code: 'chennai', labels: { ur: 'چنئی', en: 'Chennai', hi: 'चेन्नई', bn: 'চেন্নাই' } },
    { code: 'jaipur', labels: { ur: 'جے پور', en: 'Jaipur', hi: 'जयपुर', bn: 'জয়পুর' } },
  ],
  BD: [
    { code: 'dhaka', labels: { ur: 'ڈھاکہ', en: 'Dhaka', hi: 'ढाका', bn: 'ঢাকা' } },
    { code: 'chattogram', labels: { ur: 'چٹاگانگ', en: 'Chattogram', hi: 'चटगाँव', bn: 'চট্টগ্রাম' } },
    { code: 'sylhet', labels: { ur: 'سلہٹ', en: 'Sylhet', hi: 'सिलहट', bn: 'সিলেট' } },
    { code: 'khulna', labels: { ur: 'کھلنا', en: 'Khulna', hi: 'खुलना', bn: 'খুলনা' } },
    { code: 'rajshahi', labels: { ur: 'راج شاہی', en: 'Rajshahi', hi: 'राजशाही', bn: 'রাজশাহী' } },
  ],
};

const siteSettings: { key: string; value: unknown }[] = [
  { key: 'limits', value: { ...DEFAULT_LIMITS } },
  { key: 'active_theme', value: 'rose-royal' },
  { key: 'contact_channels', value: { whatsapp: '', email: '', takedownEmail: '' } },
  {
    key: 'announcement',
    value: {
      enabled: false,
      text: { ur: '', en: '', hi: '', bn: '' },
      link: '',
      color: 'secondary',
      startsAt: null,
      endsAt: null,
    },
  },
  {
    key: 'home_hero',
    value: {
      heading: { ur: '', en: '', hi: '', bn: '' },
      subheading: { ur: '', en: '', hi: '', bn: '' },
      ctaLabels: { ur: '', en: '', hi: '', bn: '' },
    },
  },
];

async function seedLookups(): Promise<number> {
  for (const [index, lookup] of lookups.entries()) {
    await prisma.lookupOption.upsert({
      where: { type_code: { type: lookup.type, code: lookup.code } },
      create: {
        type: lookup.type,
        code: lookup.code,
        labels: lookup.labels,
        parentCode: lookup.parentCode ?? null,
        sortOrder: index,
      },
      update: {
        labels: lookup.labels,
        parentCode: lookup.parentCode ?? null,
        sortOrder: index,
      },
    });
  }

  return lookups.length;
}

async function seedGeo(): Promise<{ countries: number; cities: number }> {
  let cityCount = 0;

  for (const [index, country] of countries.entries()) {
    await prisma.geoCountry.upsert({
      where: { code: country.code },
      create: { code: country.code, names: country.labels, sortOrder: index },
      update: { names: country.labels, sortOrder: index },
    });
  }

  for (const [countryCode, countryCities] of Object.entries(cities)) {
    for (const [index, city] of countryCities.entries()) {
      await prisma.geoCity.upsert({
        where: { countryCode_code: { countryCode, code: city.code } },
        create: {
          countryCode,
          code: city.code,
          names: city.labels,
          sortOrder: index,
        },
        update: { names: city.labels, sortOrder: index },
      });
      cityCount += 1;
    }
  }

  return { countries: countries.length, cities: cityCount };
}

async function seedSettings(): Promise<number> {
  for (const setting of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      create: { key: setting.key, value: setting.value as object },
      update: {},
    });
  }

  return siteSettings.length;
}

async function main(): Promise<void> {
  const lookupCount = await seedLookups();
  const geo = await seedGeo();
  const settingCount = await seedSettings();

  console.log(
    `[seed] ${lookupCount} lookup options, ${geo.countries} countries, ${geo.cities} cities, ${settingCount} site settings`,
  );
}

main()
  .catch((error: unknown) => {
    console.error('[seed] failed', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
