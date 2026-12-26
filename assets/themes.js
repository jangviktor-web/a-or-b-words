// assets/themes.js — 15 个颜色主题定义
// 每个主题定义 CSS 变量：背景、选项条底、题干色、单词色、音标色、点阵色、对/错色、揭示色、强调色等
window.THEMES = {
  'dark-plus': {
    name: 'Dark+',
    vars: {
      '--bg': '#0a0a0a', '--surface': '#131313', '--text': '#ffffff', '--text-muted': '#9ca3af',
      '--option-bg': '#161616', '--word': '#60a5fa', '--word-correct': '#a7f3d0', '--word-wrong': '#fca5a5',
      '--ipa': '#9ca3af', '--dot': '#e5e7eb', '--dot-off': '#374151', '--correct': '#065f46',
      '--wrong': '#7f1d1d', '--reveal': '#0f4c5c', '--accent': '#3b82f6', '--star': '#fbbf24',
      '--border': '#272727', '--mark-ok': '#22c55e', '--mark-no': '#ef4444'
    }
  },
  'dark': {
    name: 'Dark',
    vars: {
      '--bg': '#0b1120', '--surface': '#141b2d', '--text': '#e2e8f0', '--text-muted': '#94a3b8',
      '--option-bg': '#0f172a', '--word': '#60a5fa', '--word-correct': '#a7f3d0', '--word-wrong': '#fca5a5',
      '--ipa': '#94a3b8', '--dot': '#cbd5e1', '--dot-off': '#334155', '--correct': '#047857',
      '--wrong': '#991b1b', '--reveal': '#0e3a53', '--accent': '#3b82f6', '--star': '#fbbf24',
      '--border': '#1e293b', '--mark-ok': '#22c55e', '--mark-no': '#ef4444'
    }
  },
  'light-plus': {
    name: 'Light+',
    vars: {
      '--bg': '#f8fafc', '--surface': '#f1f5f9', '--text': '#0f172a', '--text-muted': '#475569',
      '--option-bg': '#e2e8f0', '--word': '#1d4ed8', '--word-correct': '#047857', '--word-wrong': '#dc2626',
      '--ipa': '#64748b', '--dot': '#475569', '--dot-off': '#cbd5e1', '--correct': '#0f766e',
      '--wrong': '#b91c1c', '--reveal': '#14b8a6', '--accent': '#2563eb', '--star': '#d97706',
      '--border': '#cbd5e1', '--mark-ok': '#15803d', '--mark-no': '#b91c1c'
    }
  },
  'light': {
    name: 'Light',
    vars: {
      '--bg': '#ffffff', '--surface': '#f3f4f6', '--text': '#111827', '--text-muted': '#6b7280',
      '--option-bg': '#f9fafb', '--word': '#1e40af', '--word-correct': '#059669', '--word-wrong': '#dc2626',
      '--ipa': '#6b7280', '--dot': '#4b5563', '--dot-off': '#d1d5db', '--correct': '#065f46',
      '--wrong': '#991b1b', '--reveal': '#0d9488', '--accent': '#2563eb', '--star': '#d97706',
      '--border': '#e5e7eb', '--mark-ok': '#15803d', '--mark-no': '#b91c1c'
    }
  },
  'ocean': {
    name: 'Ocean',
    vars: {
      '--bg': '#022530', '--surface': '#033a4e', '--text': '#e0f2fe', '--text-muted': '#7dd3fc',
      '--option-bg': '#053b4d', '--word': '#38bdf8', '--word-correct': '#a5f3fc', '--word-wrong': '#fca5a5',
      '--ipa': '#7dd3fc', '--dot': '#67e8f9', '--dot-off': '#1e5a70', '--correct': '#0e7490',
      '--wrong': '#7f1d1d', '--reveal': '#2dd4bf', '--accent': '#0ea5e9', '--star': '#fbbf24',
      '--border': '#084f66', '--mark-ok': '#06b6d4', '--mark-no': '#ef4444'
    }
  },
  'rose': {
    name: 'Rose',
    vars: {
      '--bg': '#3f1221', '--surface': '#4a132a', '--text': '#fce7f3', '--text-muted': '#e3a3c2',
      '--option-bg': '#3d0e1f', '--word': '#f472b6', '--word-correct': '#fda4af', '--word-wrong': '#fca5a5',
      '--ipa': '#e3a3c2', '--dot': '#f0abfc', '--dot-off': '#6a1a30', '--correct': '#9d174d',
      '--wrong': '#dc2626', '--reveal': '#2e0b17', '--accent': '#f472b6', '--star': '#fbbf24',
      '--border': '#5d1329', '--mark-ok': '#db2777', '--mark-no': '#b91c1c'
    }
  },
  'lavender': {
    name: 'Lavender',
    vars: {
      '--bg': '#2d1b4d', '--surface': '#3a2360', '--text': '#e9d5ff', '--text-muted': '#b39ddb',
      '--option-bg': '#2a1746', '--word': '#a78bfa', '--word-correct': '#d8b4fe', '--word-wrong': '#fca5a5',
      '--ipa': '#b39ddb', '--dot': '#c4b5fd', '--dot-off': '#5b3a96', '--correct': '#5b21b6',
      '--wrong': '#7f1d1d', '--reveal': '#312e81', '--accent': '#8b5cf6', '--star': '#fbbf24',
      '--border': '#4c2a7a', '--mark-ok': '#8b5cf6', '--mark-no': '#ef4444'
    }
  },
  'mint': {
    name: 'Mint',
    vars: {
      '--bg': '#143327', '--surface': '#1b4533', '--text': '#ccfbf1', '--text-muted': '#7fd6c1',
      '--option-bg': '#163e2c', '--word': '#34d399', '--word-correct': '#a7f3d0', '--word-wrong': '#fca5a5',
      '--ipa': '#7fd6c1', '--dot': '#6ee7b7', '--dot-off': '#2d5f44', '--correct': '#059669',
      '--wrong': '#991b1b', '--reveal': '#115e59', '--accent': '#10b981', '--star': '#fbbf24',
      '--border': '#1f5e3d', '--mark-ok': '#34d399', '--mark-no': '#b91c1c'
    }
  },
  'sunset': {
    name: 'Sunset',
    vars: {
      '--bg': '#3a0f0f', '--surface': '#4d1414', '--text': '#fecaca', '--text-muted': '#fda4af',
      '--option-bg': '#441010', '--word': '#fb923c', '--word-correct': '#fdba74', '--word-wrong': '#fca5a5',
      '--ipa': '#fca5a5', '--dot': '#fb923c', '--dot-off': '#7f1d1d', '--correct': '#c2410c',
      '--wrong': '#dc2626', '--reveal': '#7f1d1d', '--accent': '#f97316', '--star': '#fbbf24',
      '--border': '#5d1111', '--mark-ok': '#fb923c', '--mark-no': '#b91c1c'
    }
  },
  'nord': {
    name: 'Nord',
    vars: {
      '--bg': '#2e3440', '--surface': '#3b4252', '--text': '#eceff4', '--text-muted': '#88c0d0',
      '--option-bg': '#3b4252', '--word': '#88c0d0', '--word-correct': '#a3be8c', '--word-wrong': '#bf616a',
      '--ipa': '#88c0d0', '--dot': '#d8dee9', '--dot-off': '#4c566a', '--correct': '#8fbcbb',
      '--wrong': '#bf616a', '--reveal': '#4c566a', '--accent': '#88c0d0', '--star': '#ebcb8b',
      '--border': '#4c566a', '--mark-ok': '#a3be8c', '--mark-no': '#bf616a'
    }
  },
  'solarized-dark': {
    name: 'Solarized Dark',
    vars: {
      '--bg': '#002b36', '--surface': '#073642', '--text': '#839496', '--text-muted': '#586e75',
      '--option-bg': '#003242', '--word': '#268bd2', '--word-correct': '#859900', '--word-wrong': '#dc322f',
      '--ipa': '#586e75', '--dot': '#93a1a1', '--dot-off': '#073642', '--correct': '#2aa198',
      '--wrong': '#dc322f', '--reveal': '#073642', '--accent': '#268bd2', '--star': '#b58900',
      '--border': '#073642', '--mark-ok': '#859900', '--mark-no': '#dc322f'
    }
  },
  'solarized-light': {
    name: 'Solarized Light',
    vars: {
      '--bg': '#fdf6e3', '--surface': '#eee8d5', '--text': '#657b83', '--text-muted': '#93a1a1',
      '--option-bg': '#eee8d5', '--word': '#268bd2', '--word-correct': '#859900', '--word-wrong': '#dc322f',
      '--ipa': '#93a1a1', '--dot': '#586e75', '--dot-off': '#eee8d5', '--correct': '#2aa198',
      '--wrong': '#dc322f', '--reveal': '#2aa198', '--accent': '#268bd2', '--star': '#b58900',
      '--border': '#eee8d5', '--mark-ok': '#859900', '--mark-no': '#dc322f'
    }
  },
  'dracula': {
    name: 'Dracula',
    vars: {
      '--bg': '#282a36', '--surface': '#44475a', '--text': '#f8f8f2', '--text-muted': '#6272a4',
      '--option-bg': '#44475a', '--word': '#8be9fd', '--word-correct': '#50fa7b', '--word-wrong': '#ff5555',
      '--ipa': '#6272a4', '--dot': '#f8f8f2', '--dot-off': '#44475a', '--correct': '#50fa7b',
      '--wrong': '#ff5555', '--reveal': '#6272a4', '--accent': '#8be9fd', '--star': '#f1fa8c',
      '--border': '#44475a', '--mark-ok': '#50fa7b', '--mark-no': '#ff5555'
    }
  },
  'gruvbox': {
    name: 'Gruvbox',
    vars: {
      '--bg': '#282828', '--surface': '#3c3836', '--text': '#ebdbb2', '--text-muted': '#a89984',
      '--option-bg': '#3c3836', '--word': '#83a598', '--word-correct': '#b8bb26', '--word-wrong': '#fb4934',
      '--ipa': '#a89984', '--dot': '#d5c4a1', '--dot-off': '#665c54', '--correct': '#b8bb26',
      '--wrong': '#fb4934', '--reveal': '#504945', '--accent': '#83a598', '--star': '#d8a657',
      '--border': '#504945', '--mark-ok': '#b8bb26', '--mark-no': '#fb4934'
    }
  },
  'catppuccin': {
    name: 'Catppuccin',
    vars: {
      '--bg': '#1e1e2e', '--surface': '#313244', '--text': '#cdd6f4', '--text-muted': '#6c7086',
      '--option-bg': '#313244', '--word': '#89b4fa', '--word-correct': '#a6e3a1', '--word-wrong': '#f38ba8',
      '--ipa': '#6c7086', '--dot': '#b4befe', '--dot-off': '#45475a', '--correct': '#a6e3a1',
      '--wrong': '#f38ba8', '--reveal': '#45475a', '--accent': '#89b4fa', '--star': '#fab387',
      '--border': '#45475a', '--mark-ok': '#a6e3a1', '--mark-no': '#f38ba8'
    }
  }
};
