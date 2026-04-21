import React, { useRef, useEffect, useState, useCallback } from "react";
import { FilesetResolver, FaceLandmarker } from "@mediapipe/tasks-vision";
import Navbar from './components/Navbar.js';
import paintBlush from "./utilites/utilities_blush.js";
import paintEyeShadow from "./utilites/utilities_eyeshadow.js";
import paintLipLiner from "./utilites/utilities_lipliner.js";
import paintLipstick from "./utilites/utilities_lipstick.js";

const App = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [faceLandmarker, setFaceLandmarker] = useState(null);
  const [makeupColors, setMakeupColors] = useState({
    lipstick: '#FF0000',
    blush: '#FF6B6B',
    eyeshadow: '#800080',
    lipliner: '#8B0000'
  });
  const [selectedMakeup, setSelectedMakeup] = useState('lipstick');

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const isProcessingRef = useRef(false);

  // Initialize face landmarker
  const initializeFaceLandmarker = async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
        );
        
           const landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
          ,
          delegate: "WEBGL"
        },
        runningMode: "VIDEO",
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
        numFaces: 2
      });

      setFaceLandmarker(landmarker);
      setLoading(false);
    } catch (err) {
      setError("Failed to initialize face landmarker: " + err.message);
      setLoading(false);
    }
  };

  // Setup camera
  const setupCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise(resolve => {
          videoRef.current.onloadeddata = resolve;
        });
      }
    } catch (err) {
      setError("Failed to access camera: " + err.message);
      setLoading(false);
    }
  };

  // Detect and draw function
  const detectAndDraw = useCallback(async () => {
    if (!faceLandmarker || !videoRef.current || !canvasRef.current || isProcessingRef.current) {
      animationFrameRef.current = requestAnimationFrame(detectAndDraw);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (video.readyState !== 4) {
      animationFrameRef.current = requestAnimationFrame(detectAndDraw);
      return;
    }

    isProcessingRef.current = true;

    try {
      // Ensure canvas dimensions match video dimensions
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      const startTime = Date.now();
      const results = await faceLandmarker.detectForVideo(video, startTime);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (results.faceLandmarks?.[0]) {
        const landmarks = results.faceLandmarks[0];
        
        const faceData = {
          keypoints: landmarks.map(landmark => ({
            x: landmark.x * canvas.width,
            y: landmark.y * canvas.height
          }))
        };

        // Apply makeup
        ctx.save();
        ctx.scale(-1, 1);
        ctx.translate(-canvas.width, 0);

        switch (selectedMakeup) {
          case 'lipstick':
            paintLipstick(ctx, faceData, makeupColors.lipstick);
            break;
          case 'lipliner':
            paintLipLiner(ctx, faceData, makeupColors.lipliner);
            break;
          case 'blush':
            paintBlush(ctx, faceData, makeupColors.blush);
            break;
          case 'eyeshadow':
            paintEyeShadow(ctx, faceData, makeupColors.eyeshadow);
            break;
          case 'full':
            paintLipstick(ctx, faceData, makeupColors.lipstick);
            paintLipLiner(ctx, faceData, makeupColors.lipliner);
            paintBlush(ctx, faceData, makeupColors.blush);
            paintEyeShadow(ctx, faceData, makeupColors.eyeshadow);
            break;
        }

        ctx.restore();
      }
    } catch (err) {
      console.error('Error in face detection:', err);
    } finally {
      isProcessingRef.current = false;
      animationFrameRef.current = requestAnimationFrame(detectAndDraw);
    }
  }, [faceLandmarker, makeupColors, selectedMakeup]);

  // Capture photo function
  const capturePhoto = useCallback(() => {
    if (!canvasRef.current || !videoRef.current) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvasRef.current.width;
    tempCanvas.height = canvasRef.current.height;
    const tempCtx = tempCanvas.getContext('2d');

    // Draw mirrored video frame
    tempCtx.scale(-1, 1);
    tempCtx.translate(-tempCanvas.width, 0);
    tempCtx.drawImage(videoRef.current, 0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.setTransform(1, 0, 0, 1, 0, 0);

    // Draw makeup effects
    tempCtx.drawImage(canvasRef.current, 0, 0);

    const link = document.createElement('a');
    link.download = 'virtual_makeup_photo.png';
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
  }, []);

  // Initialize everything
  useEffect(() => {
    const init = async () => {
      await setupCamera();
      await initializeFaceLandmarker();
    };
    init();

    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Start detection loop when faceLandmarker is ready
  useEffect(() => {
    if (faceLandmarker) {
      detectAndDraw();
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [faceLandmarker, detectAndDraw]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-50">
        <div className="p-4 bg-white rounded-lg shadow-lg">
          <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
          <p className="text-gray-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Navbar 
        makeupColors={makeupColors}
        setMakeupColors={setMakeupColors}
        selectedMakeup={selectedMakeup}
        setSelectedMakeup={setSelectedMakeup}
      />
      
      <main className="flex flex-col items-center flex-1 pt-20 p-4">
        <div className="relative mb-4" style={{ width: 640, height: 480 }}>
          <video
            ref={videoRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              transform: 'scaleX(-1)',
              objectFit: 'cover'
            }}
            autoPlay
            playsInline
            muted
          />
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        </div>

        <button
          onClick={capturePhoto}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          Take Photo
        </button>

        {loading && (
          <div className="text-xl font-bold text-gray-600">
            Loading virtual makeup application...
          </div>
        )}
      </main>
    </div>
  );
};

export default App;