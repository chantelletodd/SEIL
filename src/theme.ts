// Every colour, size and font in the app comes from here. Tokens follow docs/plan.md.
export const colors = {
  background: '#17131F',
  surface: '#221D2E',
  raised: '#2B2339',
  cream: '#E9DCC3', // main buttons, selected tabs
  popup: '#F6EFE3', // brief pop-ups
  pearlTop: '#EFE6E4', // large card gradient
  pearlBottom: '#E4D8DC',
  pearlFrame: '#EBE1E1',
  pearlLine: 'rgba(150,118,88,0.45)', // fine inset line
  text: '#F3EDE4',
  textMuted: '#B9AFC4',
  textOnLight: '#2A2233',
  textOnLightMuted: '#5C5064',
  onDark: '#FFFFFF', // on dark buttons and coloured ticks
  outline: '#8A7FA0',

  // Taken from the mockups; not in the plan's list.
  tabInactive: '#9F94AE',
  altarInactive: '#CFC4B0',
  altarCrystal: '#7E5BB5',
  glow: '#E59BB0', // soft light at the top of each screen
  ring: '#3A3249', // circles behind the altar
  inputLine: '#7A6C5A', // around text boxes on pearl
  dashed: '#8A7FA0', // dashed buttons and text boxes on plum
  divider: '#D9CCB6', // fine line on pearl
  focusRing: '#8F5FD0', // around the control a keyboard is on; shows on plum and on pearl
  scrim: 'rgba(10,8,14,0.65)', // dims the screen behind a sheet
};

export const radius = { card: 26, button: 26, panel: 20, bar: 28 };
export const minTapTarget = 44;
export const spacing = { xs: 4, sm: 8, md: 14, lg: 16, xl: 24 };
export const maxContentWidth = 480; // keeps the phone layout on wide screens

// Each weight is its own font file, so choose a family instead of setting fontWeight.
export const fonts = {
  heading: 'CormorantGaramond_600SemiBold',
  body: 'NunitoSans_400Regular',
  bodySemiBold: 'NunitoSans_600SemiBold',
  bodyBold: 'NunitoSans_700Bold',
};

export const type = {
  title: { fontFamily: fonts.heading, fontSize: 34, lineHeight: 39 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  tab: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16 },
};

export const shadows = {
  bar: '0 -8px 24px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.07)',
  card: '0 14px 30px rgba(0,0,0,0.45)',
  panel: '0 8px 22px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07)',
};
