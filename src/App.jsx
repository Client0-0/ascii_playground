// src/App.jsx
import React, { useRef, useEffect, useState } from 'react';
import { useAscii } from './hooks/useAscii';

// --- STYLES ---
const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#000',
    color: '#eee',
    fontFamily: 'Inter, system-ui, sans-serif',
    overflow: 'hidden',
    position: 'relative',
  },
  displayArea: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    zIndex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: '#111', // Match canvas clear color
  },
  outputCanvas: {
    transform: 'scaleX(-1)', // Mirror effect
    width: '100%',
    height: '100%',
  },
  controls: {
    position: 'absolute',
    bottom: 20,
    left: '50%',
    transform: 'translateX(-50%)',
    width: '95%',
    maxWidth: '800px', // Wider implementation for more controls
    backgroundColor: 'rgba(10, 10, 10, 0.9)',
    backdropFilter: 'blur(12px)',
    borderRadius: '16px',
    border: '1px solid rgba(255,255,255,0.1)',
    padding: '15px',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '15px',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
  },
  controlGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    alignItems: 'center',
    minWidth: '60px',
  },
  label: {
    fontSize: '9px',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    fontWeight: '700',
    marginBottom: '2px',
    textAlign: 'center',
    width: '100%',
  },
  row: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
  },
  button: {
    padding: '6px 10px',
    background: '#222',
    border: '1px solid #444',
    color: '#ccc',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '11px',
    fontWeight: '600',
    minWidth: '35px',
    textAlign: 'center',
    transition: 'all 0.2s',
  },
  activeButton: {
    background: '#fff',
    color: '#000',
    border: '1px solid #fff',
    boxShadow: '0 0 10px rgba(255,255,255,0.3)',
  },
  actionButton: {
    padding: '8px 12px',
    background: 'linear-gradient(45deg, #FF3366, #FF5E89)',
    border: 'none',
    color: 'white',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '11px',
    fontWeight: '700',
  },
  slider: {
    accentColor: '#fff',
    cursor: 'pointer',
    width: '80px',
    height: '4px',
    borderRadius: '2px',
  },
  textInput: {
    background: '#222',
    border: '1px solid #444',
    color: '#fff',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontFamily: 'monospace',
    textAlign: 'center',
    width: '120px',
    marginTop: '4px',
    outline: 'none',
  },
  colorInput: {
    width: '30px',
    height: '30px',
    padding: '0',
    border: 'none',
    borderRadius: '50%',
    overflow: 'hidden',
    cursor: 'pointer',
    background: 'none',
  }
};

const CHAR_SETS = {
  standard: " .:-=+*#%@█",
  binary: " 01",
  retro: " ░▒▓█", // renamed from blocks
  matrix: " ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ",
};

function App() {
  const [resolution, setResolution] = useState(100);
  const [chars, setChars] = useState(CHAR_SETS.standard);
  const [useColor, setUseColor] = useState(false);
  const [fitMode, setFitMode] = useState('cover');

  // New States for Visuals
  const [invert, setInvert] = useState(false);
  const [edgeDetection, setEdgeDetection] = useState(false);
  const [contrast, setContrast] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [monoColor, setMonoColor] = useState('#00ff00'); // Default nice green

  const videoRef = useRef(null);
  const hiddenCanvasRef = useRef(null);
  const displayCanvasRef = useRef(null);

  useEffect(() => {
    const constraints = {
      video: {
        facingMode: "user",
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    };

    navigator.mediaDevices.getUserMedia(constraints)
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      })
      .catch(err => console.error("Error accessing camera:", err));
  }, []);

  // Use the custom hook for logic
  useAscii({
    videoRef,
    hiddenCanvasRef,
    displayCanvasRef,
    chars,
    resolution,
    useColor,
    invert,
    edgeDetection,
    contrast,
    brightness,
    monoColor
  });

  const saveImage = () => {
    const link = document.createElement('a');
    link.download = `ascii-visual-${Date.now()}.png`;
    link.href = displayCanvasRef.current.toDataURL();
    link.click();
  };

  // Security Function: Sanitize Input
  const handleCharInput = (e) => {
    const val = e.target.value;
    // Limit length to 64 chars to prevent memory issues
    if (val.length > 64) return;
    // Remove control characters (checking range 0-31)
    // eslint-disable-next-line no-control-regex
    const sanitized = val.replace(/[\x00-\x1F]/g, '');
    setChars(sanitized);
  };

  return (
    <div style={styles.container}>
      {/* Hidden elements for processing */}
      <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
      <canvas ref={hiddenCanvasRef} style={{ display: 'none' }} />

      <div style={styles.displayArea}>
        <canvas ref={displayCanvasRef} style={{ ...styles.outputCanvas, objectFit: fitMode }} />
      </div>

      <div style={styles.controls}>

        {/* Save Group */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Save</span>
          <button style={styles.actionButton} onClick={saveImage}>PNG</button>
        </div>

        <div style={{ width: '1px', height: '30px', background: '#333' }}></div>

        {/* View Mode Group */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Mode</span>
          <div style={styles.row}>
            <button
              title="Full/Fit"
              style={{ ...styles.button, ...(fitMode === 'cover' ? styles.activeButton : {}) }}
              onClick={() => setFitMode(fitMode === 'cover' ? 'contain' : 'cover')}>
              {fitMode === 'cover' ? 'FULL' : 'FIT'}
            </button>
            <button
              title="RGB / Monochrome"
              style={{ ...styles.button, ...(useColor ? styles.activeButton : {}) }}
              onClick={() => setUseColor(!useColor)}>
              {useColor ? "RGB" : "MONO"}
            </button>
          </div>
        </div>

        {/* Color Picker (Conditional) */}
        {!useColor && (
          <div style={styles.controlGroup}>
            <span style={styles.label}>Tint</span>
            <input
              type="color"
              value={monoColor}
              onChange={e => setMonoColor(e.target.value)}
              style={styles.colorInput}
              title="Choose text color"
            />
          </div>
        )}

        <div style={{ width: '1px', height: '30px', background: '#333' }}></div>

        {/* Filters Group */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Filters</span>
          <div style={styles.row}>
            <button
              title="Invert Colors"
              style={{ ...styles.button, ...(invert ? styles.activeButton : {}) }}
              onClick={() => setInvert(!invert)}>
              INV
            </button>
            <button
              title="Edge Detection"
              style={{ ...styles.button, ...(edgeDetection ? styles.activeButton : {}) }}
              onClick={() => setEdgeDetection(!edgeDetection)}>
              EDGE
            </button>
          </div>
        </div>

        {/* Adjustments */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Contrast</span>
          <input type="range" min="50" max="200" value={contrast} onChange={e => setContrast(Number(e.target.value))} style={styles.slider} />
        </div>
        <div style={styles.controlGroup}>
          <span style={styles.label}>Bright</span>
          <input type="range" min="50" max="200" value={brightness} onChange={e => setBrightness(Number(e.target.value))} style={styles.slider} />
        </div>

        <div style={{ width: '1px', height: '30px', background: '#333' }}></div>

        {/* Char Map & Density */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Map</span>
          <div style={styles.row}>
            <button style={styles.button} onClick={() => setChars(CHAR_SETS.standard)}>@</button>
            <button style={styles.button} onClick={() => setChars(CHAR_SETS.binary)}>01</button>
            <button style={styles.button} onClick={() => setChars(CHAR_SETS.matrix)}>MATRIX</button>
          </div>
          <input
            type="text"
            value={chars}
            onChange={handleCharInput}
            style={styles.textInput}
            placeholder="Custom chars..."
          />
        </div>
        <div style={styles.controlGroup}>
          <span style={styles.label}>Density</span>
          <input type="range" min="40" max="150" value={resolution} onChange={e => setResolution(Number(e.target.value))} style={styles.slider} />
        </div>

      </div>
    </div>
  );
}

export default App;