export const fieldsConfig = [
  { 
    label: "First Name", 
    key: "first_name", 
    icon: "👤", 
    editable: true 
  },
  { 
    label: "Last Name", 
    key: "last_name", 
    icon: "📝", 
    editable: true 
  },
  { 
    label: "Gender", 
    key: "sex", 
    icon: "⚧️", 
    editable: false 
  },
  { 
    label: "Birthday", 
    key: "dob", 
    icon: "🎂", 
    editable: true 
  },
  { 
    label: "Bio", 
    key: "bio", 
    icon: "📖", 
    editable: true 
  },
  { 
    label: "Location", 
    key: "location", 
    icon: "📍", 
    editable: true 
  },
] as const;