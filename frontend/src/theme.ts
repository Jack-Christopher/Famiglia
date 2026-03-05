import { createTheme } from "@mui/material/styles"

export const appTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1e293b",
      light: "#334155",
      dark: "#0f172a",
      contrastText: "#fff"
    },
    secondary: {
      main: "#b45309",
      light: "#d97706",
      dark: "#92400e",
      contrastText: "#fff"
    },
    background: {
      default: "#f8fafc",
      paper: "#ffffff"
    },
    success: { main: "#059669" },
    error: { main: "#dc2626" },
    warning: { main: "#d97706" }
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif',
    h1: { fontWeight: 700, letterSpacing: "-0.02em" },
    h2: { fontWeight: 700, letterSpacing: "-0.02em" },
    h3: { fontWeight: 600, letterSpacing: "-0.01em" },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: "none" as const }
  },
  shape: {
    borderRadius: 12
  },
  shadows: [
    "none",
    "0 1px 2px rgba(15, 23, 42, 0.04)",
    "0 2px 4px rgba(15, 23, 42, 0.06)",
    "0 4px 8px rgba(15, 23, 42, 0.06)",
    "0 8px 16px rgba(15, 23, 42, 0.08)",
    "0 12px 24px rgba(15, 23, 42, 0.08)",
    "0 16px 32px rgba(15, 23, 42, 0.08)",
    "0 20px 40px rgba(15, 23, 42, 0.08)",
    "0 24px 48px rgba(15, 23, 42, 0.10)",
    "0 28px 56px rgba(15, 23, 42, 0.10)",
    "0 32px 64px rgba(15, 23, 42, 0.10)",
    "0 36px 72px rgba(15, 23, 42, 0.12)",
    "0 40px 80px rgba(15, 23, 42, 0.12)",
    "0 44px 88px rgba(15, 23, 42, 0.12)",
    "0 48px 96px rgba(15, 23, 42, 0.12)",
    "0 52px 104px rgba(15, 23, 42, 0.14)",
    "0 56px 112px rgba(15, 23, 42, 0.14)",
    "0 60px 120px rgba(15, 23, 42, 0.14)",
    "0 64px 128px rgba(15, 23, 42, 0.14)",
    "0 68px 136px rgba(15, 23, 42, 0.16)",
    "0 72px 144px rgba(15, 23, 42, 0.16)",
    "0 76px 152px rgba(15, 23, 42, 0.16)",
    "0 80px 160px rgba(15, 23, 42, 0.16)",
    "0 84px 168px rgba(15, 23, 42, 0.18)",
    "0 88px 176px rgba(15, 23, 42, 0.18)"
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: "10px 20px",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 4px 12px rgba(30, 41, 59, 0.15)"
          }
        },
        contained: {
          "&:hover": {
            boxShadow: "0 4px 14px rgba(30, 41, 59, 0.2)"
          }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          boxShadow: "0 2px 8px rgba(15, 23, 42, 0.06)",
          "&:hover": {
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.1)"
          },
          transition: "box-shadow 0.2s ease"
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          boxShadow: "0 2px 12px rgba(15, 23, 42, 0.06)"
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
            borderRadius: 10,
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#94a3b8"
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderWidth: 2,
              borderColor: "#1e293b"
            }
          }
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: "0 1px 3px rgba(15, 23, 42, 0.08)"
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
          borderRadius: 10
        }
      }
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
          boxShadow: "0 24px 48px rgba(15, 23, 42, 0.12)"
        }
      }
    }
  }
})
