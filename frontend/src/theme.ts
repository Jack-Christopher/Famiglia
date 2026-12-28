import { createTheme } from "@mui/material/styles"

export const brand = {
  blue: "#1D4E89",
  blueDark: "#0D2F55",
  blueLight: "#3B6FA8",
  amber: "#A35B0B",
  amberLight: "#C77A1A",
  amberDark: "#7A4106",
  gold: "#E0A33E",
  linen: "#F5F1E8",
  paper: "#FFFDF8",
  mist: "#DCE7F4",
  ink: "#132238",
  muted: "#4C5F75",
  border: "#D5DFEB"
} as const

const displayFont = '"Bricolage Grotesque", "Figtree", sans-serif'
const bodyFont = '"Figtree", "Helvetica Neue", Arial, sans-serif'

export const appTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: brand.blue,
      light: brand.blueLight,
      dark: brand.blueDark,
      contrastText: "#fff"
    },
    secondary: {
      main: brand.amber,
      light: brand.amberLight,
      dark: brand.amberDark,
      contrastText: "#fff"
    },
    background: {
      default: brand.linen,
      paper: brand.paper
    },
    text: {
      primary: brand.ink,
      secondary: brand.muted
    },
    divider: "rgba(29, 78, 137, 0.12)",
    success: { main: "#1F7A5A" },
    error: { main: "#B3261E" },
    warning: { main: brand.amber },
    info: { main: "#2B6C9A" }
  },
  typography: {
    fontFamily: bodyFont,
    h1: {
      fontFamily: displayFont,
      fontWeight: 700,
      fontSize: "clamp(2.5rem, 5vw, 4.25rem)",
      lineHeight: 1.04,
      letterSpacing: "-0.035em"
    },
    h2: {
      fontFamily: displayFont,
      fontWeight: 700,
      fontSize: "clamp(2rem, 3.6vw, 3rem)",
      lineHeight: 1.08,
      letterSpacing: "-0.03em"
    },
    h3: {
      fontFamily: displayFont,
      fontWeight: 600,
      fontSize: "clamp(1.6rem, 2.6vw, 2.25rem)",
      lineHeight: 1.15,
      letterSpacing: "-0.02em"
    },
    h4: {
      fontFamily: displayFont,
      fontWeight: 600,
      fontSize: "1.85rem",
      lineHeight: 1.2,
      letterSpacing: "-0.02em"
    },
    h5: {
      fontFamily: displayFont,
      fontWeight: 600,
      fontSize: "1.4rem",
      lineHeight: 1.25,
      letterSpacing: "-0.015em"
    },
    h6: {
      fontFamily: displayFont,
      fontWeight: 600,
      fontSize: "1.15rem",
      lineHeight: 1.3,
      letterSpacing: "-0.01em"
    },
    subtitle1: { fontWeight: 600 },
    body1: { lineHeight: 1.65 },
    body2: { lineHeight: 1.6 },
    button: { fontWeight: 600, textTransform: "none" }
  },
  shape: {
    borderRadius: 12
  },
  shadows: [
    "none",
    "0 1px 2px rgba(13, 47, 85, 0.05)",
    "0 2px 4px rgba(13, 47, 85, 0.06)",
    "0 4px 10px rgba(13, 47, 85, 0.07)",
    "0 8px 18px rgba(13, 47, 85, 0.08)",
    "0 12px 26px rgba(13, 47, 85, 0.09)",
    "0 16px 34px rgba(13, 47, 85, 0.10)",
    "0 20px 42px rgba(13, 47, 85, 0.11)",
    "0 24px 50px rgba(13, 47, 85, 0.12)",
    "0 28px 58px rgba(13, 47, 85, 0.12)",
    "0 32px 66px rgba(13, 47, 85, 0.13)",
    "0 36px 74px rgba(13, 47, 85, 0.13)",
    "0 40px 82px rgba(13, 47, 85, 0.14)",
    "0 44px 90px rgba(13, 47, 85, 0.14)",
    "0 48px 98px rgba(13, 47, 85, 0.15)",
    "0 52px 106px rgba(13, 47, 85, 0.15)",
    "0 56px 114px rgba(13, 47, 85, 0.16)",
    "0 60px 122px rgba(13, 47, 85, 0.16)",
    "0 64px 130px rgba(13, 47, 85, 0.16)",
    "0 68px 138px rgba(13, 47, 85, 0.17)",
    "0 72px 146px rgba(13, 47, 85, 0.17)",
    "0 76px 154px rgba(13, 47, 85, 0.18)",
    "0 80px 162px rgba(13, 47, 85, 0.18)",
    "0 84px 170px rgba(13, 47, 85, 0.19)",
    "0 88px 178px rgba(13, 47, 85, 0.19)"
  ],
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: "10px 20px",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "none"
          }
        },
        containedPrimary: {
          backgroundColor: brand.blue,
          "&:hover": { backgroundColor: brand.blueDark }
        },
        containedSecondary: {
          backgroundColor: brand.amber,
          "&:hover": { backgroundColor: brand.amberDark }
        },
        outlined: {
          borderWidth: 1.5,
          "&:hover": { borderWidth: 1.5 }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 18,
          border: "1px solid rgba(29, 78, 137, 0.12)",
          boxShadow: "none",
          transition: "box-shadow 0.22s ease, border-color 0.22s ease, transform 0.22s ease",
          "&:hover": {
            boxShadow: "0 14px 32px rgba(13, 47, 85, 0.10)",
            borderColor: "rgba(29, 78, 137, 0.22)"
          }
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 8px 28px rgba(13, 47, 85, 0.07)"
        }
      }
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        size: "medium"
      },
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 12,
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: brand.blueLight
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderWidth: 2,
              borderColor: brand.blue
            }
          }
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: "none",
          backgroundImage: "none"
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600
        }
      }
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          textTransform: "none"
        }
      }
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12
        }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          border: "1px solid rgba(29, 78, 137, 0.10)",
          boxShadow: "0 24px 64px rgba(13, 47, 85, 0.18)"
        }
      }
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontFamily: displayFont,
          fontWeight: 600,
          letterSpacing: "-0.015em"
        }
      }
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          backgroundColor: brand.blueDark,
          fontSize: "0.78rem",
          padding: "6px 10px"
        }
      }
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          "&.Mui-selected": {
            backgroundColor: brand.mist
          }
        }
      }
    }
  }
})
