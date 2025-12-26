// components/profile/QuestionSelects.tsx
import { Select, SelectOption } from '@/app/components/ui/cc/Select';

// Marital Status
const MARITAL_STATUS_OPTIONS: SelectOption[] = [
  { value: 'single', label: 'Single' },
  { value: 'divorced', label: 'Divorced' },
  { value: 'widowed', label: 'Widowed' },
];

export const MaritalStatusSelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={MARITAL_STATUS_OPTIONS}
    placeholder="Select marital status"
  />
);

// Religiosity
const RELIGIOSITY_OPTIONS: SelectOption[] = [
  { 
    value: 'practicing', 
    label: 'Practicing Muslim',
    description: 'Regularly follows Islamic practices'
  },
  { 
    value: 'moderate', 
    label: 'Moderate Muslim',
    description: 'Balances faith with modern life'
  },
];

export const ReligiositySelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={RELIGIOSITY_OPTIONS}
    placeholder="Select religiosity level"
  />
);

// Prayer Level
const PRAYER_LEVEL_OPTIONS: SelectOption[] = [
  { value: 'always', label: 'Always on time' },
  { value: 'sometimes', label: 'Sometimes' },
  { value: 'rarely', label: 'Rarely' },
  { value: 'never', label: 'Never' },
];

export const PrayerLevelSelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={PRAYER_LEVEL_OPTIONS}
    placeholder="Select prayer frequency"
  />
);

// Halal Strictness
const HALAL_OPTIONS: SelectOption[] = [
  { value: 'always', label: 'Always' },
  { value: 'mostly', label: 'Mostly' },
  { value: 'sometimes', label: 'Sometimes' },
  { value: 'never', label: 'Never' },
];

export const HalalStrictnessSelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={HALAL_OPTIONS}
    placeholder="Select halal adherence"
  />
);

// Education
const EDUCATION_OPTIONS: SelectOption[] = [
  { value: 'none', label: 'No formal education' },
  { value: 'high_school', label: 'High School' },
  { value: 'bachelor', label: 'Bachelor Degree' },
  { value: 'master', label: 'Master Degree' },
  { value: 'phd', label: 'PhD / Doctorate' },
  { value: 'other', label: 'Other' },
];

export const EducationSelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={EDUCATION_OPTIONS}
    placeholder="Select education level"
  />
);

// Occupation
const OCCUPATION_OPTIONS: SelectOption[] = [
  { value: 'student', label: 'Student' },
  { value: 'employed', label: 'Employed' },
  { value: 'self_employed', label: 'Self-employed' },
  { value: 'unemployed', label: 'Unemployed' },
];

export const OccupationSelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={OCCUPATION_OPTIONS}
    placeholder="Select occupation"
  />
);

// Beard (Male-specific)
const BEARD_OPTIONS: SelectOption[] = [
  { value: 'yes', label: 'Yes, I have a beard' },
  { value: 'no', label: 'No' },
  { value: 'planning', label: 'Planning to grow one' },
];

export const BeardSelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={BEARD_OPTIONS}
    placeholder="Select beard status"
  />
);

// Hijab (Female-specific)
const HIJAB_OPTIONS: SelectOption[] = [
  { value: 'always', label: 'Always wear hijab' },
  { value: 'sometimes', label: 'Sometimes wear hijab' },
  { value: 'no', label: 'Do not wear hijab' },
];

export const HijabSelect = (props: Omit<Parameters<typeof Select>[0], 'options'>) => (
  <Select
    {...props}
    options={HIJAB_OPTIONS}
    placeholder="Select hijab practice"
  />
);