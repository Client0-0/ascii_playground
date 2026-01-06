// src/App.jsx
import React, { useRef, useEffect, useState } from 'react';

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
    width: '90%',
    maxWidth: '600px',
    backgroundColor: 'rgba(10, 10, 10, 0.85)',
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
  },
  label: {
    fontSize: '9px',
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    fontWeight: '700',
    marginBottom: '2px',
  },
  row: {
    display: 'flex',
    gap: '6px',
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
  },
  activeButton: {
    background: '#fff',
    color: '#000',
    border: '1px solid #fff',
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
  },
  // New style for the custom input
  textInput: {
    background: '#222',
    border: '1px solid #444',
    color: '#fff',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontFamily: 'monospace',
    textAlign: 'center',
    width: '100%',
    marginTop: '4px',
    outline: 'none',
  }
};

const CHAR_SETS = {
  standard: " .:-=+*#%@█",
  binary: " 01",
  braille: "⠀⠄⠆⠇⠋⠙⠷⠾⣿", 
  blocks: " ░▒▓█"
};

function App() {
  const [resolution, setResolution] = useState(100);
  const [chars, setChars] = useState(CHAR_SETS.standard);
  const [useColor, setUseColor] = useState(false); 
  
  // Fixed Font Size
  const fontSize = 40;
  
  const [fitMode, setFitMode] = useState('cover'); 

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

  useEffect(() => {
    let animationId;
    let lastFrameTime = 0;
    const targetFPS = 30; 

    const renderFrame = (timestamp) => {
      if (timestamp - lastFrameTime < 1000 / targetFPS) {
        animationId = requestAnimationFrame(renderFrame);
        return;
      }
      lastFrameTime = timestamp;

      const video = videoRef.current;
      const hiddenCanvas = hiddenCanvasRef.current;
      const displayCanvas = displayCanvasRef.current;

      if (video && video.readyState === video.HAVE_ENOUGH_DATA && hiddenCanvas && displayCanvas) {
        
        const w = resolution;
        const aspectRatio = video.videoHeight / video.videoWidth;
        const h = Math.floor(w * aspectRatio * 0.6); 

        hiddenCanvas.width = w;
        hiddenCanvas.height = h;
        
        // Mobile Optimization: Cap max density
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        displayCanvas.width = (w * fontSize * 0.6) * dpr;
        displayCanvas.height = (h * fontSize) * dpr;

        const ctxDisplay = displayCanvas.getContext('2d');
        ctxDisplay.scale(dpr, dpr); 

        const ctxHidden = hiddenCanvas.getContext('2d', { willReadFrequently: true });

        ctxHidden.drawImage(video, 0, 0, w, h);
        const imageData = ctxHidden.getImageData(0, 0, w, h);
        const data = imageData.data;

        ctxDisplay.fillStyle = '#000';
        ctxDisplay.fillRect(0, 0, displayCanvas.width / dpr, displayCanvas.height / dpr); 
        
        ctxDisplay.font = `${fontSize}px "Courier New", monospace`;
        ctxDisplay.textBaseline = 'top';

        for (let i = 0; i < h; i++) {
          for (let j = 0; j < w; j++) {
            const pixelIndex = (i * w + j) * 4;
            const r = data[pixelIndex];
            const g = data[pixelIndex + 1];
            const b = data[pixelIndex + 2];
            const avg = (r + g + b) / 3;
            
            // Safety check: ensure chars string is not empty
            const len = chars.length;
            if (len > 0) {
              const charIndex = Math.floor((avg / 255) * (len - 1));
              const char = chars[charIndex];

              if (useColor) {
                ctxDisplay.fillStyle = `rgb(${r},${g},${b})`;
              } else {
                ctxDisplay.fillStyle = '#0f0'; 
              }

              ctxDisplay.fillText(char, j * (fontSize * 0.6), i * fontSize);
            }
          }
        }
      }
      animationId = requestAnimationFrame(renderFrame);
    };

    renderFrame(0);
    return () => cancelAnimationFrame(animationId);
  }, [resolution, chars, useColor, fontSize]);

  const saveImage = () => {
    const link = document.createElement('a');
    link.download = `ascii-snap-${Date.now()}.png`;
    link.href = displayCanvasRef.current.toDataURL();
    link.click();
  };

  const saveText = () => {
    const hiddenCanvas = hiddenCanvasRef.current;
    if(!hiddenCanvas) return;
    const ctx = hiddenCanvas.getContext('2d');
    const w = hiddenCanvas.width;
    const h = hiddenCanvas.height;
    const data = ctx.getImageData(0,0,w,h).data;
    
    let output = "";
    for (let i = 0; i < h; i++) {
      for (let j = 0; j < w; j++) {
        const offset = (i * w + j) * 4;
        const avg = (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
        const len = chars.length;
        if (len > 0) {
            const charIndex = Math.floor((avg / 255) * (len - 1));
            output += chars[charIndex];
        }
      }
      output += "\n";
    }
    const blob = new Blob([output], {type: "text/plain;charset=utf-8"});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ascii-snap-${Date.now()}.txt`;
    link.click();
  };

  return (
    <div style={styles.container}>
      <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
      <canvas ref={hiddenCanvasRef} style={{ display: 'none' }} />
      <div style={styles.displayArea}>
        <canvas ref={displayCanvasRef} style={{...styles.outputCanvas, objectFit: fitMode}} />
      </div>
      <div style={styles.controls}>
        
        {/* Save Buttons */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Save</span>
          <div style={styles.row}>
            <button style={styles.actionButton} onClick={saveImage}>PNG</button>
            <button style={{...styles.actionButton, background: '#444'}} onClick={saveText}>TXT</button>
          </div>
        </div>

        {/* Fit and Style Controls */}
        <div style={styles.controlGroup}>
            <span style={styles.label}>View</span>
            <div style={styles.row}>
              <button style={{...styles.button, ...(fitMode === 'cover' ? styles.activeButton : {})}} onClick={() => setFitMode('cover')}>Full</button>
              <button style={{...styles.button, ...(useColor ? styles.activeButton : {})}} onClick={() => setUseColor(!useColor)}>
                  {useColor ? "RGB" : "Mono"}
              </button>
            </div>
        </div>

        {/* Density Slider */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Density ({resolution})</span>
          <input type="range" min="40" max="140" value={resolution} onChange={e => setResolution(Number(e.target.value))} style={styles.slider} />
        </div>

        {/* Characters with Custom Input */}
        <div style={styles.controlGroup}>
          <span style={styles.label}>Characters</span>
          <div style={styles.row}>
             <button style={styles.button} onClick={() => setChars(CHAR_SETS.standard)}>@</button>
             <button style={styles.button} onClick={() => setChars(CHAR_SETS.binary)}>01</button>
             <button style={styles.button} onClick={() => setChars(CHAR_SETS.blocks)}>█</button>
          </div>
          {/* THE NEW INPUT FIELD */}
          <input 
            type="text" 
            value={chars} 
            onChange={(e) => setChars(e.target.value)}
            style={styles.textInput}
            placeholder="Type anything..."
          />
        </div>

      </div>
    </div>
  );
}

export default App;