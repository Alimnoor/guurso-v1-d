export const formatGender = (genderValue: string | null | undefined): string => {
  if (!genderValue) return "Not set";
  
  const gender = genderValue.toLowerCase();
  if (gender === 'm' || gender === 'male') return "Male";
  if (gender === 'f' || gender === 'female') return "Female";
  
  return genderValue;
};

export const getGenderIcon = (genderValue: string | null | undefined): string => {
  if (!genderValue) return "⚧️";
  
  const gender = genderValue.toLowerCase();
  if (gender === 'm' || gender === 'male') return "👨";
  if (gender === 'f' || gender === 'female') return "👩";
  
  return "⚧️";
};