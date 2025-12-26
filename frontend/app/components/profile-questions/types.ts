// types/profile.ts
export type MaritalStatus = 'single' | 'divorced' | 'widowed';
export type Religiosity = 'practicing' | 'moderate';
export type PrayerLevel = 'always' | 'sometimes' | 'rarely' | 'never';
export type HalalStrictness = 'always' | 'mostly' | 'sometimes' | 'never';
export type Education = 'none' | 'high_school' | 'bachelor' | 'master' | 'phd' | 'other';
export type Occupation = 'student' | 'employed' | 'self_employed' | 'unemployed';
export type BeardStatus = 'yes' | 'no' | 'planning';
export type HijabStatus = 'always' | 'sometimes' | 'no';

export interface BaseProfileQuestions {
  marital_status: MaritalStatus;
  religiosity: Religiosity;
  prayer_level: PrayerLevel;
  halal_strictness: HalalStrictness;
  education: Education;
  occupation: Occupation;
  hobbies: string;
}

export interface MaleProfileQuestions extends BaseProfileQuestions {
  beard: BeardStatus;
}

export interface FemaleProfileQuestions extends BaseProfileQuestions {
  hijab: HijabStatus;
}

export type ProfileQuestions = MaleProfileQuestions | FemaleProfileQuestions;