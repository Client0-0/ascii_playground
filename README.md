# ASCII Playground

A high-performance, secure, and cyberpunk-styled web application that converts your camera feed into real-time ASCII art. Built with React and Vite.

## 🚀 Features

- **Real-time Conversion**: Uses HTML5 Canvas to convert video frames to ASCII instantly.
- **Cyberpunk Aesthetics**: High-contrast, dark mode interface with glassmorphism effects.
- **Visual Filters**:
  - **Edge Detection**: Sobel operator for "line art" style.
  - **Invert**: Swap light/dark mapping.
  - **Contrast & Brightness**: Fine-tune the feed for better ASCII separation.
- **Customization**:
  - **Color Picker**: Choose your own matrix color in Monochrome mode.
  - **Character Sets**: Switch between Standard, Binary, Matrix, or type your own.
  - **Resolution Density**: Adjustable density for performance or detail.
- **Security**: Hardened with strict CSP and input validation.

## 🛠️ Installation & Usage

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ascii-playground
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open your browser to the local URL (usually `http://localhost:5173`).

4. **Allow Camera Access**: The app requires camera permissions to function. All processing is done locally in your browser.

## 🔒 Security

This application follows OWASP best practices:
- **Strict CSP**: Content Security Policy blocks external scripts and unauthorized resources.
- **Input Sanitization**: Custom character inputs are sanitized to remove control characters.
- **Resource Limits**: Resolution and input lengths are capped to prevent Memory Denial of Service.

## 💻 Tech Stack

- **Frontend**: React (v18+), Vite
- **Styling**: Inline CSS-in-JS for theme management
- **Logic**: Custom `useAscii` hook for canvas operations
