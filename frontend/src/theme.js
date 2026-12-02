import { createTheme } from '@mui/material/styles';

// values live in tokens.css; nativeColor lets MUI take css vars -Arun
const v = (name) => `var(--${name})`;

export const tokens = {
  bg: v('color-paper'),
  surface: v('color-paper'),
  surfaceAlt: v('color-paper-2'),
  ink: v('color-ink'),
  muted: v('color-muted'),
  line: v('color-rule'),
  lineStrong: v('color-ink'),
  primary: v('color-accent'),
  primaryHover: v('color-accent-deep'),
  primarySoft: v('color-paper-2'),
  have: v('color-have'),
  haveSoft: v('color-have-soft'),
  miss: v('color-miss'),
  missSoft: v('color-miss-soft'),
  error: v('color-error'),
  errorSoft: v('color-error-soft'),
};

const sans = v('font-body');
const display = v('font-display');

const heading = (fontSize, lineHeight = 1.08) => ({
  fontFamily: display, fontWeight: 400, fontSize, lineHeight, letterSpacing: v('tracking-display'),
  textWrap: 'balance', overflowWrap: 'break-word', minWidth: 0, fontSynthesis: 'none',
});

const theme = createTheme({
  cssVariables: { nativeColor: true },
  palette: {
    mode: 'light',
    primary: { main: tokens.primary, dark: tokens.primaryHover, light: tokens.primarySoft, contrastText: v('color-accent-ink') },
    secondary: { main: tokens.ink, dark: tokens.ink, light: v('color-ink-2'), contrastText: v('color-paper') },
    success: { main: tokens.have, dark: tokens.have, light: tokens.haveSoft, contrastText: v('color-paper') },
    warning: { main: tokens.miss, dark: tokens.miss, light: tokens.missSoft, contrastText: v('color-paper') },
    error: { main: tokens.error, dark: tokens.error, light: tokens.errorSoft, contrastText: v('color-paper') },
    info: { main: tokens.ink, dark: tokens.ink, light: tokens.surfaceAlt, contrastText: v('color-paper') },
    text: { primary: tokens.ink, secondary: v('color-ink-2'), disabled: tokens.muted },
    background: { default: tokens.bg, paper: tokens.surface },
    divider: tokens.line,
    app: tokens,
  },
  shape: { borderRadius: 3 },
  shadows: Array(25).fill('none'),
  typography: {
    fontFamily: sans,
    htmlFontSize: 16,
    fontSize: 16,
    display: heading(v('text-display')),
    h1: heading('clamp(2rem, 2.5vw + 1rem, 2.75rem)'),
    h2: heading(v('text-xl'), 1.15),
    h3: heading(v('text-lg'), 1.2),
    h4: { fontFamily: sans, fontWeight: 700, fontSize: '1rem', lineHeight: 1.4 },
    h5: { fontFamily: sans, fontWeight: 700, fontSize: '1rem', lineHeight: 1.4 },
    h6: { fontFamily: sans, fontWeight: 700, fontSize: '1rem', lineHeight: 1.4 },
    body1: { fontSize: '1.0625rem', lineHeight: 1.55 },
    body2: { fontSize: '1rem', lineHeight: 1.55 },
    meta: { fontFamily: sans, fontSize: v('text-sm'), fontWeight: 500, lineHeight: 1.4, color: tokens.muted, fontVariantNumeric: 'tabular-nums' },
    caption: { fontFamily: sans, fontSize: v('text-sm'), fontWeight: 500, lineHeight: 1.4 },
    overline: { fontFamily: sans, fontSize: v('text-sm'), fontWeight: 500, letterSpacing: 0, textTransform: 'none', lineHeight: 1.4 },
    button: { fontFamily: sans, fontWeight: 700, fontSize: '0.9375rem', letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: tokens.bg, color: tokens.ink },
      },
    },
    MuiTypography: {
      defaultProps: { variantMapping: { display: 'h1', meta: 'span' } },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true, variant: 'contained' },
      styleOverrides: {
        root: {
          minHeight: 44, borderRadius: v('radius-input'), paddingInline: 20, whiteSpace: 'nowrap',
          transition: 'background-color var(--dur-short) var(--ease-out), color var(--dur-short) var(--ease-out), border-color var(--dur-short) var(--ease-out)',
          '&:focus-visible': { outline: `2px solid ${v('color-focus')}`, outlineOffset: 2 },
          '&.Mui-disabled': { opacity: 0.55, cursor: 'not-allowed', pointerEvents: 'auto' },
        },
        sizeLarge: { minHeight: 52, fontSize: '1rem', paddingInline: 28 },
        contained: {
          backgroundColor: v('color-accent-deep'), color: v('color-accent-ink'),
          '&:hover': { backgroundColor: v('color-ink') },
          '&:active': { backgroundColor: v('color-ink-2') },
          '&.Mui-disabled': { backgroundColor: v('color-accent-deep'), color: v('color-accent-ink') },
        },
        outlined: {
          border: `1px solid ${v('color-ink')}`, color: tokens.ink, backgroundColor: 'transparent',
          '&:hover': { backgroundColor: v('color-paper-2'), borderColor: v('color-ink') },
          '&:active': { backgroundColor: v('color-paper-3') },
        },
        text: {
          color: tokens.ink, paddingInline: 4, minWidth: 0, borderRadius: 0,
          textDecoration: 'underline', textDecorationColor: v('color-accent'), textDecorationThickness: 3, textUnderlineOffset: '0.35em',
          '&:hover': { backgroundColor: 'transparent', color: v('color-accent-deep') },
          '&:active': { color: v('color-ink-2') },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 44, minHeight: 44, color: tokens.ink,
          '&:hover': { backgroundColor: v('color-paper-2') },
          '&:active': { backgroundColor: v('color-paper-3') },
          '&:focus-visible': { outline: `2px solid ${v('color-focus')}`, outlineOffset: 2 },
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 0, backgroundColor: 'transparent', overflow: 'visible' } },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: 0 } } },
    MuiMenu: {
      styleOverrides: {
        paper: { borderRadius: 0, border: `${v('rule-bar')} solid ${v('color-ink')}`, backgroundColor: v('color-paper') },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: 44, fontWeight: 500,
          '&:hover': { backgroundColor: v('color-paper-2') },
          '&.Mui-focusVisible': { backgroundColor: v('color-paper-2'), outline: `2px solid ${v('color-focus')}`, outlineOffset: -2 },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paperAnchorBottom: {
          borderRadius: 0, borderTop: `${v('rule-bar')} solid ${v('color-ink')}`, backgroundColor: v('color-paper'),
          paddingBottom: 'env(safe-area-inset-bottom, 0px)', maxHeight: '85dvh',
        },
      },
    },
    MuiBackdrop: { styleOverrides: { root: { backgroundColor: v('color-scrim') } } },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: v('radius-pill'), fontWeight: 500, fontSize: v('text-sm'), height: 36,
          '&.Mui-focusVisible': { outline: `2px solid ${v('color-focus')}`, outlineOffset: 2 },
        },
        outlined: { borderColor: v('color-ink'), color: tokens.ink },
        clickable: {
          position: 'relative',
          '&::after': { content: '""', position: 'absolute', inset: '-4px 0' },
          '&:active': { backgroundColor: v('color-paper-3') },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: v('radius-input'), backgroundColor: v('color-paper'), minHeight: 52,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: v('color-ink'), borderWidth: 1 },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: v('color-ink') },
          // focus thickens the border: an outline would cut through the floating label -Arun
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: v('color-focus'), borderWidth: 2 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: v('color-error') },
          '&.Mui-disabled': { opacity: 0.55, cursor: 'not-allowed' },
        },
        input: { fontSize: '1rem' },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { color: v('color-ink-2'), '&.Mui-focused': { color: v('color-ink') }, '&.Mui-error': { color: v('color-error') } } },
    },
    MuiFormHelperText: { styleOverrides: { root: { fontSize: v('text-sm'), marginInline: 0, minHeight: '1lh', color: v('color-muted') } } },
    MuiAlert: {
      styleOverrides: {
        // mui 9 dropped the standardSuccess-style keys; it tags color and variant as separate classes -Arun
        root: {
          borderRadius: 0, alignItems: 'center', color: tokens.ink, borderLeft: `${v('rule-bar')} solid currentColor`,
          '&.MuiAlert-standard.MuiAlert-colorInfo': { backgroundColor: v('color-paper-2'), borderLeftColor: v('color-ink'), '& .MuiAlert-icon': { color: v('color-ink') } },
          '&.MuiAlert-standard.MuiAlert-colorSuccess': { backgroundColor: tokens.haveSoft, borderLeftColor: tokens.have, '& .MuiAlert-icon': { color: tokens.have } },
          '&.MuiAlert-standard.MuiAlert-colorWarning': { backgroundColor: tokens.missSoft, borderLeftColor: tokens.miss, '& .MuiAlert-icon': { color: tokens.miss } },
          '&.MuiAlert-standard.MuiAlert-colorError': { backgroundColor: tokens.errorSoft, borderLeftColor: tokens.error, '& .MuiAlert-icon': { color: tokens.error } },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: { tooltip: { backgroundColor: tokens.ink, color: v('color-paper'), fontSize: v('text-sm'), borderRadius: 0 } },
    },
    MuiTabs: { styleOverrides: { indicator: { height: 3, borderRadius: 0, backgroundColor: v('color-accent') } } },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none', fontWeight: 700, fontSize: '1rem', minHeight: 48, color: v('color-muted'),
          '&:hover': { color: tokens.ink },
          '&.Mui-selected': { color: tokens.ink },
          '&.Mui-focusVisible': { outline: `2px solid ${v('color-focus')}`, outlineOffset: -2 },
        },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: {
          height: v('bottomnav-height'), backgroundColor: v('color-paper'), borderTop: `${v('rule-bar')} solid ${v('color-ink')}`,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)', boxSizing: 'content-box',
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: v('color-muted'), position: 'relative',
          '&.Mui-selected': { color: tokens.ink },
          '&.Mui-focusVisible': { outline: `2px solid ${v('color-focus')}`, outlineOffset: -4 },
        },
        label: { fontSize: v('text-sm'), fontWeight: 500, '&.Mui-selected': { fontSize: v('text-sm'), fontWeight: 700 } },
      },
    },
    MuiLink: {
      defaultProps: { underline: 'always' },
      styleOverrides: { root: { color: tokens.ink, fontWeight: 700, textDecorationColor: v('color-accent') } },
    },
    MuiSkeleton: { styleOverrides: { root: { backgroundColor: v('color-paper-3'), borderRadius: 0 } } },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: tokens.ink, '&.Mui-checked': { color: v('color-accent-deep') },
          '&.Mui-focusVisible': { outline: `2px solid ${v('color-focus')}`, outlineOffset: 2 },
        },
      },
    },
  },
});

export default theme;
