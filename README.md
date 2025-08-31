# 🎼 Chord Notebook - Advanced Lead Sheet Creator

A sophisticated web application for creating, editing, and managing chord progressions using Roman numeral analysis. Perfect for musicians, music students, and composers who want to work with chord progressions in a modern, intuitive interface.

![Chord Notebook](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-4.1-blue) ![Vite](https://img.shields.io/badge/Vite-7.1-green)

## ✨ Key Features

### 🎵 **Advanced Music Theory Engine**
- **Roman Numeral Analysis**: Complete support for Roman numeral notation including:
  - Basic numerals (I, ii, iii, IV, V, vi, vii)
  - Accidentals (b, #)
  - Chord qualities (diminished °, half-diminished ø)
  - Extensions (^7, ^9, etc.)
  - Secondary dominants (V/ii, ii/V)
- **Smart Key Handling**: Automatic sharp/flat preference based on musical context
- **Real-time Transposition**: Instant key changes with visual feedback

### 🎨 **Modern User Experience**
- **Dual Mode Display**: Toggle between Roman numeral analysis and literal chord names
- **Drag & Drop Interface**: Intuitive chord placement with visual feedback
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Dark Theme**: Professional, easy-on-the-eyes interface
- **Smooth Animations**: Polished interactions with micro-animations

### 📝 **Smart Song Organization**
- **Section-based Structure**: Organize songs into Intro, Verse, Chorus, Bridge, etc.
- **Flexible Bar Management**: Add/remove bars dynamically
- **Multiple Rows**: Each section can have multiple 4-bar rows
- **Visual Bar Counting**: Clear indication of total bars per section

### 💾 **Data Management**
- **Auto-save**: Automatic localStorage backup of your work
- **Export/Import**: Save and share songs as JSON files
- **Persistent State**: Your work is saved between sessions

### ⌨️ **Keyboard Shortcuts**
- `Ctrl + ↑/↓`: Transpose up/down
- `Ctrl + T`: Toggle between Roman/Chord mode
- `Ctrl + N`: Add new section

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd chord-notebook

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will be available at `http://localhost:5173`

## 🎯 How to Use

1. **Start Creating**: The app comes with demo content to get you started
2. **Add Chords**: Drag chord tokens from the bottom panel onto any beat
3. **Organize Sections**: Use the dropdown to set section types (Verse, Chorus, etc.)
4. **Transpose**: Use the +/- buttons or keyboard shortcuts to change keys
5. **Toggle Modes**: Switch between Roman numeral analysis and chord names
6. **Save Your Work**: Export your songs as JSON files for sharing

## 🎼 Chord Token Reference

### Basic Chords
- `I, ii, iii, IV, V, vi, vii°` - Diatonic chords in major
- `i, ii°, III, iv, v, VI, VII` - Diatonic chords in minor

### Extensions
- `V^7` - Dominant 7th
- `ii^7` - Minor 7th
- `IV^maj7` - Major 7th

### Altered Chords
- `bII, bIII, bVI, bVII` - Borrowed chords
- `#iv°` - Augmented chords

### Secondary Dominants
- `V/ii` - Five of two
- `V/vi` - Five of six
- `vii°/V` - Leading tone of five

## 🛠️ Technical Stack

- **Frontend**: React 19 with TypeScript
- **Styling**: Tailwind CSS 4 with custom design system
- **Build Tool**: Vite 7 for fast development and optimized builds
- **Code Quality**: ESLint with TypeScript rules
- **Music Theory**: Custom algorithms for harmonic analysis

## 🎨 Design Philosophy

The interface follows modern design principles:
- **Minimalism**: Clean, uncluttered interface focused on the music
- **Dark Theme**: Reduces eye strain during long composition sessions
- **Visual Hierarchy**: Clear distinction between sections, bars, and beats
- **Smooth Interactions**: Subtle animations provide feedback without distraction
- **Professional Feel**: Inspired by high-end music production software

## 🔧 Advanced Features

### Music Theory Engine
- Modular arithmetic for chromatic calculations
- Regex-based Roman numeral parsing
- Context-aware enharmonic spelling
- Support for complex chord progressions

### Performance Optimizations
- Memoized chord conversions
- Efficient state updates
- Optimized re-renders
- Smooth drag and drop

## 📱 Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🎵 Created for Musicians, by Musicians

Whether you're a jazz pianist working out chord substitutions, a songwriter sketching progressions, or a music student learning harmonic analysis, Chord Notebook provides the tools you need in a beautiful, modern interface.

---

**Happy composing! 🎶**

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
