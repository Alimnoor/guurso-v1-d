// app/profile/questions/page.tsx
"use client";

import { useEffect } from 'react';
import { useProfileApiStore } from '@/app/lib/profile-store';
import { ProfileQuestionsForm } from '@/app/components/profile-questions/ProfileQuestionsForm';

export default function ProfileQuestionsPage() {
  const { questions, fetchQuestions, loadingQuestions, error } = useProfileApiStore();
  
  // This would come from your user context or auth store
  const userGender = 'male'; // or 'female'

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleSave = () => {
    // Show success message or redirect
    console.log('Questions saved successfully!');
  };

  if (loadingQuestions && !questions) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Profile Questions
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Tell us more about yourself to help us find better matches.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          <ProfileQuestionsForm 
            gender={userGender} 
            onSave={handleSave}
          />
        </div>
      </div>
    </div>
  );
}