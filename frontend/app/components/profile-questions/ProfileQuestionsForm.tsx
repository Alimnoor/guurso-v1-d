// components/profile/ProfileQuestionsForm.tsx
"use client";

import { useState, useEffect } from 'react';
import { useProfileApiStore, type QuestionsPayload } from '@/app/lib/profile-store';
import {
  MaritalStatusSelect,
  ReligiositySelect,
  PrayerLevelSelect,
  HalalStrictnessSelect,
  EducationSelect,
  OccupationSelect,
  BeardSelect,
  HijabSelect,
} from '@/app/components/profile-questions/QuestionSelects';

interface ProfileQuestionsFormProps {
  gender?: 'male' | 'female';
  onSave?: () => void;
}

export const ProfileQuestionsForm = ({ gender, onSave }: ProfileQuestionsFormProps) => {
  const { questions, saveQuestions, loadingQuestions } = useProfileApiStore();
  const [formData, setFormData] = useState<QuestionsPayload>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (questions) {
      setFormData(questions);
    }
  }, [questions]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors: Record<string, string> = {};
    if (!formData.marital_status) newErrors.marital_status = 'Marital status is required';
    if (!formData.religiosity) newErrors.religiosity = 'Religiosity level is required';
    if (!formData.prayer_level) newErrors.prayer_level = 'Prayer level is required';
    if (!formData.halal_strictness) newErrors.halal_strictness = 'Halal strictness is required';
    if (!formData.education) newErrors.education = 'Education level is required';
    if (!formData.occupation) newErrors.occupation = 'Occupation is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await saveQuestions(formData);
      onSave?.();
    } catch (error) {
      // Error handling is managed by the store
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Marital Status */}
        <MaritalStatusSelect
          value={formData.marital_status || ''}
          onChange={(value) => handleChange('marital_status', value)}
          error={errors.marital_status}
          label="Marital Status *"
        />

        {/* Religiosity */}
        <ReligiositySelect
          value={formData.religiosity || ''}
          onChange={(value) => handleChange('religiosity', value)}
          error={errors.religiosity}
          label="Religiosity Level *"
        />

        {/* Prayer Level */}
        <PrayerLevelSelect
          value={formData.prayer_level || ''}
          onChange={(value) => handleChange('prayer_level', value)}
          error={errors.prayer_level}
          label="Prayer Frequency *"
        />

        {/* Halal Strictness */}
        <HalalStrictnessSelect
          value={formData.halal_strictness || ''}
          onChange={(value) => handleChange('halal_strictness', value)}
          error={errors.halal_strictness}
          label="Halal Adherence *"
        />

        {/* Education */}
        <EducationSelect
          value={formData.education || ''}
          onChange={(value) => handleChange('education', value)}
          error={errors.education}
          label="Education Level *"
        />

        {/* Occupation */}
        <OccupationSelect
          value={formData.occupation || ''}
          onChange={(value) => handleChange('occupation', value)}
          error={errors.occupation}
          label="Occupation *"
        />

        {/* Gender-specific questions */}
        {gender === 'male' && (
          <BeardSelect
            value={formData.beard || ''}
            onChange={(value) => handleChange('beard', value)}
            label="Beard"
          />
        )}

        {gender === 'female' && (
          <HijabSelect
            value={formData.hijab || ''}
            onChange={(value) => handleChange('hijab', value)}
            label="Hijab"
          />
        )}
      </div>

      {/* Hobbies Textarea */}
      <div>
        <label htmlFor="hobbies" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Hobbies & Interests
        </label>
        <textarea
          id="hobbies"
          value={formData.hobbies || ''}
          onChange={(e) => handleChange('hobbies', e.target.value)}
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none transition-colors duration-200"
          placeholder="Share your hobbies, interests, and passions..."
        />
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loadingQuestions}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-xl transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {loadingQuestions ? 'Saving...' : 'Save Profile Questions'}
        </button>
      </div>
    </form>
  );
};