const paintBlush = (ctx, face, color) => {
  if (!face.keypoints) return;

  // Define improved cheek landmark points
  const leftCheekCenter = face.keypoints[205]; // More accurate cheek center
  const rightCheekCenter = face.keypoints[425];

  if (!leftCheekCenter || !rightCheekCenter) return;

  // Function to create and apply blush effect
  const applyBlush = (center, isRight) => {
    const blushRadius = 30; // Adjust size
    const gradient = ctx.createRadialGradient(
      center.x, center.y, 5, center.x, center.y, blushRadius
    );

    const rgbColor = hexToRgb(color);
    if (!rgbColor) return;

    gradient.addColorStop(0, `rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, 0.3)`);
    gradient.addColorStop(0.5, `rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, 0.2)`);
    gradient.addColorStop(1, `rgba(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}, 0)`);

    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(center.x, center.y, blushRadius * 1.2, blushRadius, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  };

  // Convert hex to RGB
  const hexToRgb = (hex) => {
    hex = hex.replace('#', '');
    const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  };

  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; // Natural blending
  applyBlush(leftCheekCenter, false);
  applyBlush(rightCheekCenter, true);
  ctx.restore();
};

export default paintBlush;