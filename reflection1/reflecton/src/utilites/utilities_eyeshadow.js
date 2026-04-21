export const paintEyeShadow = (ctx, faceData, color) => {
  if (!faceData.keypoints) return;

  // Define landmark indices for the eyes (MediaPipe Face Landmark indices)
  const leftEyeUpperIndices = [159, 160, 161, 246, 33, 7, 163, 144, 145, 153, 154, 155];
  const rightEyeUpperIndices = [386, 385, 384, 398, 263, 249, 390, 373, 374, 380, 381, 382];

  // Extract points for left and right eyes
  const leftEyeUpper = leftEyeUpperIndices.map(index => faceData.keypoints[index]);
  const rightEyeUpper = rightEyeUpperIndices.map(index => faceData.keypoints[index]);

  const drawEyeShadow = (eyeUpper, isRightEye) => {
    if (!eyeUpper || eyeUpper.length === 0) return;

    // Calculate a better offset dynamically based on face size
    const faceHeight = Math.abs(faceData.keypoints[10].y - faceData.keypoints[152].y);
    const offsetY = faceHeight * 0.04; // Slightly higher offset for a natural upper-eyelid shadow

    // Move the shadow **above the eye** properly
    const points = eyeUpper.map((point, index) => ({
      x: point.x,
      y: point.y - offsetY, // Lifting shadow upwards
    }));

    // Create a soft curve shape above the eye
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    points.forEach(({ x, y }) => ctx.lineTo(x, y));
    ctx.closePath();

    // Create a gradient with a soft fade effect
    let gradient = ctx.createLinearGradient(
      points[0].x, points[0].y - offsetY, // Move gradient slightly above
      points[points.length - 1].x, points[points.length - 1].y
    );

    // Adjust gradient flow for both eyes
    if (isRightEye) {
      gradient.addColorStop(0.2, "rgba(126, 82, 222, 0)"); // Outer
      gradient.addColorStop(0.8, color); // Inner
    } else {
      gradient.addColorStop(0.8, color); // Inner
      gradient.addColorStop(0.2, "rgba(126, 82, 222, 0)"); // Outer
    }

    // Apply soft blur and color
    ctx.fillStyle = gradient;
    ctx.globalAlpha = 0.75; // Adjust for a realistic opacity
    ctx.filter = "blur(6px)"; // Soft, natural blend
    ctx.fill();

    // Reset for next draw call
    ctx.globalAlpha = 1;
    ctx.filter = "none";
  };

  // Draw left and right eye shadow  
  drawEyeShadow(leftEyeUpper, false);
  drawEyeShadow(rightEyeUpper, true);
};

export default paintEyeShadow;