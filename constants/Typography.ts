export const Poppins = {
  // Standard font weights
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semiBold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
};

// Common Text Styles for Hospital App
export const Typography = {
  h1: {
    fontFamily: Poppins.bold,
    fontSize: 28,
    lineHeight: 34,
  },
  h2: {
    fontFamily: Poppins.bold,
    fontSize: 22,
    lineHeight: 28,
  },
  h3: {
    fontFamily: Poppins.semiBold,
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontFamily: Poppins.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  label: {
    fontFamily: Poppins.medium,
    fontSize: 12,
    textTransform: 'uppercase' as const,
  },
  statValue: {
    fontFamily: Poppins.bold,
    fontSize: 24,
    letterSpacing: -0.5,
  }
};