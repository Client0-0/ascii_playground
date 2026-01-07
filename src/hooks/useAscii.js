import { useRef, useEffect } from 'react';

/**
 * Custom hook to handle ASCII conversion logic safely.
 * @param {Object} params
 * @param {HTMLVideoElement} params.video
 * @param {HTMLCanvasElement} params.hiddenCanvas
 * @param {HTMLCanvasElement} params.displayCanvas
 * @param {string} params.chars
 * @param {number} params.resolution
 * @param {boolean} params.useColor
 * @param {boolean} params.invert
 * @param {boolean} params.edgeDetection
 * @param {number} params.contrast
 * @param {number} params.brightness
 * @param {string} params.monoColor
 */
export const useAscii = ({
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
}) => {

    const requestRef = useRef();

    // Fixed Font Size
    const fontSize = 40;

    useEffect(() => {
        let lastFrameTime = 0;
        const targetFPS = 30;

        const renderFrame = (timestamp) => {
            if (timestamp - lastFrameTime < 1000 / targetFPS) {
                requestRef.current = requestAnimationFrame(renderFrame);
                return;
            }
            lastFrameTime = timestamp;

            const video = videoRef.current;
            const hiddenCanvas = hiddenCanvasRef.current;
            const displayCanvas = displayCanvasRef.current;

            if (!video || video.readyState !== 4 || !hiddenCanvas || !displayCanvas) {
                requestRef.current = requestAnimationFrame(renderFrame);
                return;
            }

            // 1. Setup Dimensions & Limits (Security: Max Resolution prevents crash)
            const MAX_RES = 200;
            const safeResolution = Math.min(resolution, MAX_RES);

            const w = safeResolution;
            const aspectRatio = video.videoHeight / video.videoWidth;
            const h = Math.floor(w * aspectRatio * 0.6);

            // Update canvas sizes if changed
            if (hiddenCanvas.width !== w) {
                hiddenCanvas.width = w;
                hiddenCanvas.height = h;
            }

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const dispW = (w * fontSize * 0.6) * dpr;
            const dispH = (h * fontSize) * dpr;

            if (displayCanvas.width !== dispW) {
                displayCanvas.width = dispW;
                displayCanvas.height = dispH;
            }

            const ctxHidden = hiddenCanvas.getContext('2d', { willReadFrequently: true });
            const ctxDisplay = displayCanvas.getContext('2d');

            // 2. Draw Video to Hidden Canvas
            // Apply filters (Contrast/Brightness) via CSS filter string on context context if supported or draw logic
            ctxHidden.filter = `contrast(${contrast}%) brightness(${brightness}%)`;
            ctxHidden.drawImage(video, 0, 0, w, h);
            ctxHidden.filter = 'none'; // reset

            const imageData = ctxHidden.getImageData(0, 0, w, h);
            const data = imageData.data;

            // 3. Clear Display
            // Reset transform for clearing
            ctxDisplay.setTransform(1, 0, 0, 1, 0, 0);
            ctxDisplay.fillStyle = '#111'; // Slightly lighter than black for terminal feel
            ctxDisplay.fillRect(0, 0, displayCanvas.width, displayCanvas.height);

            // Set transform for drawing
            ctxDisplay.scale(dpr, dpr);

            ctxDisplay.font = `bold ${fontSize}px "Courier New", monospace`;
            ctxDisplay.textBaseline = 'top';

            // 4. Validate Chars (Security: Empty string check)
            const charSet = chars.length > 0 ? chars : " .:-=+*#%@";
            const len = charSet.length;

            // 5. Pixel Loop
            for (let i = 0; i < h; i++) {
                for (let j = 0; j < w; j++) {
                    const pixelIndex = (i * w + j) * 4;
                    let r = data[pixelIndex];
                    let g = data[pixelIndex + 1];
                    let b = data[pixelIndex + 2];

                    // Edge Detection Logic (Simplified Sobel-like)
                    if (edgeDetection) {
                        // Look ahead 1 pixel horizontal and vertical
                        const rightIdx = pixelIndex + 4;
                        const downIdx = pixelIndex + (w * 4);

                        if (j < w - 1 && i < h - 1) {
                            const lum = (r + g + b) / 3;
                            const lumR = (data[rightIdx] + data[rightIdx + 1] + data[rightIdx + 2]) / 3;
                            const lumD = (data[downIdx] + data[downIdx + 1] + data[downIdx + 2]) / 3;

                            const diff = Math.abs(lum - lumR) + Math.abs(lum - lumD);
                            // Amplify difference
                            const edgeVal = Math.min(diff * 2, 255);
                            r = g = b = edgeVal;
                        }
                    }

                    let avg = (r + g + b) / 3;
                    if (invert) avg = 255 - avg;

                    const charIndex = Math.floor((avg / 255) * (len - 1));
                    const char = charSet[charIndex];

                    if (useColor) {
                        ctxDisplay.fillStyle = `rgb(${r},${g},${b})`;
                    } else {
                        ctxDisplay.fillStyle = monoColor || '#0f0';
                    }

                    ctxDisplay.fillText(char, j * (fontSize * 0.6), i * fontSize);
                }
            }

            requestRef.current = requestAnimationFrame(renderFrame);
        };

        requestRef.current = requestAnimationFrame(renderFrame);
        return () => cancelAnimationFrame(requestRef.current);
    }, [videoRef, hiddenCanvasRef, displayCanvasRef, chars, resolution, useColor, invert, edgeDetection, contrast, brightness, monoColor]);

};
