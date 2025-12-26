// lib/themeColors.ts

export const lightTheme = {
  background: "bg-gradient-to-b from-pink-50 via-rose-100 to-purple-200",
  card: "bg-white/70 backdrop-blur-md border border-white/20",
  textPrimary: "text-gray-800",
  textSecondary: "text-gray-600",
  headingGradient:
    "bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 text-transparent bg-clip-text",
  buttonPrimary:
    "bg-gradient-to-r from-pink-500 to-purple-500 text-white hover:opacity-90",
  buttonOutline:
    "border border-pink-400 text-pink-600 hover:bg-pink-100 transition",
};

export const darkTheme = {
  background: "bg-gradient-to-b from-gray-900 via-purple-950 to-slate-900",
  card: "bg-white/10 backdrop-blur-md border border-white/10",
  textPrimary: "text-gray-100",
  textSecondary: "text-gray-400",
  headingGradient:
    "bg-gradient-to-r from-fuchsia-400 via-pink-400 to-purple-500 text-transparent bg-clip-text",
  buttonPrimary:
    "bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white hover:opacity-90",
  buttonOutline:
    "border border-fuchsia-400 text-fuchsia-300 hover:bg-fuchsia-900/30 transition",
};
