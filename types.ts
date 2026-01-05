
export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  author: string;
  date: string;
  category: string;
  imageUrl: string;
  sourceUrl?: string;
  language?: 'ur' | 'en';
  sources?: GroundingChunk[];
}

export enum NewsCategory {
  ALL = 'تازہ ترین (All)',
  PAKISTAN = 'پاکستان (Pakistan)',
  WORLD = 'عالمی خبریں (World)',
  POLITICS = 'سیاست (Politics)',
  BUSINESS = 'کاروبار (Business)',
  SPORTS = 'کھیل (Sports)',
  ENTERTAINMENT = 'شوبز (Showbiz)',
  TECH = 'ٹیکنالوجی (Tech)'
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
  };
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9' | '2:3' | '3:2' | '21:9';
export type ImageSize = '1K' | '2K' | '4K';
export type VideoQuality = 'fast' | 'standard' | 'high';
