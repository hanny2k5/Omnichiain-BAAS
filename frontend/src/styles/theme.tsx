import { createTheme, ThemeProvider, CssBaseline } from '@mui/material';
import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

// Color palette based on design specifications
const lightPalette = {
  primary: {
    main: '#2F80ED',
    light: '#64B5F6',
    dark: '#1565C0',
  },
  secondary: {
    main: '#56CCF2',
    light: '#81D4FA',
    dark: '#0277BD',
  },
  success: {
    main: '#27AE60',
    light: '#66BB6A',
    dark: '#1B5E20',
  },
  background: {
    default: '#F2F6FA',
    paper: '#FFFFFF',
  },
  text: {
    primary: '#1A1A1A',
    secondary: '#6B7280',
  },
};

const darkPalette = {
  primary: {
    main: '#2F80ED',
    light: '#64B5F6',
    dark: '#1565C0',
  },
  secondary: {
    main: '#56CCF2',
    light: '#81D4FA',
    dark: '#0277BD',
  },
  success: {
    main: '#27AE60',
    light: '#66BB6A',
    dark: '#1B5E20',
  },
  background: {
    default: '#0F1419',
    paper: '#1A1F2E',
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#B0BEC5',
  },
};

const createAppTheme = (isDark: boolean) => createTheme({
  palette: {
    mode: isDark ? 'dark' : 'light',
    ...(isDark ? darkPalette : lightPalette),
  },
  typography: {
    fontFamily: [
      'Inter',
      'Roboto',
      '-apple-system',
      'BlinkMacSystemFont',
      'Segoe UI',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: {
      fontFamily: 'Inter',
      fontWeight: 700,
      fontSize: '2.5rem',
    },
    h2: {
      fontFamily: 'Inter',
      fontWeight: 600,
      fontSize: '2rem',
    },
    h3: {
      fontFamily: 'Inter',
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    h4: {
      fontFamily: 'Inter',
      fontWeight: 500,
      fontSize: '1.25rem',
    },
    body1: {
      fontFamily: 'Roboto',
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontFamily: 'Roboto',
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    button: {
      fontFamily: 'Inter',
      fontWeight: 500,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 24px',
          fontSize: '0.875rem',
          fontWeight: 500,
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-1px)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          },
        },
        contained: {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: isDark 
            ? '0 4px 20px rgba(0, 0, 0, 0.3)'
            : '0 2px 16px rgba(0, 0, 0, 0.08)',
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: isDark
              ? '0 8px 32px rgba(0, 0, 0, 0.4)'
              : '0 4px 24px rgba(0, 0, 0, 0.12)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: isDark ? '#1A1F2E' : '#FFFFFF',
          color: isDark ? '#FFFFFF' : '#1A1A1A',
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: isDark ? '#1A1F2E' : '#FFFFFF',
          borderRight: `1px solid ${isDark ? '#2D3748' : '#E2E8F0'}`,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          fontSize: '0.75rem',
        },
      },
    },
  },
});

interface ThemeContextType {
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
};

interface AppThemeProviderProps {
  children: ReactNode;
}

export const AppThemeProvider = ({ children }: AppThemeProviderProps) => {
  const [isDark, setIsDark] = useState(
    localStorage.getItem('theme') === 'dark' || 
    (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
  };

  const theme = createAppTheme(isDark);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};