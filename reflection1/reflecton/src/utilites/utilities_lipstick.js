export const paintLips = (ctx, faceData, color) => {
  if (!faceData?.keypoints) return;

  const upperLipOuterIndices = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291];
  const upperLipInnerIndices = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308];
  const lowerLipOuterIndices = [291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61];
  const lowerLipInnerIndices = [308, 324, 318, 402, 317, 14, 87, 178, 88, 95, 78];

  const getPoints = (indices) => indices.map(index => faceData.keypoints[index]);

  const smoothPoints = (points) => points.map((point, i, arr) => {
    if (i === 0 || i === arr.length - 1) return point;
    return {
      x: (arr[i - 1].x + point.x + arr[i + 1].x) / 3,
      y: (arr[i - 1].y + point.y + arr[i + 1].y) / 3
    };
  });

  const drawCurvedSection = (points, tension = 0.5) => {
    if (points.length < 2) return;
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
      const current = points[i], next = points[i + 1];
      const cp1x = current.x + (next.x - current.x) * tension;
      const cp1y = current.y + (next.y - current.y) * tension;
      const cp2x = next.x - (next.x - current.x) * tension;
      const cp2y = next.y - (next.y - current.y) * tension;
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, next.x, next.y);
    }
  };

  const upperLipOuter = smoothPoints(getPoints(upperLipOuterIndices));
  const upperLipInner = smoothPoints(getPoints(upperLipInnerIndices));
  const lowerLipOuter = smoothPoints(getPoints(lowerLipOuterIndices));
  const lowerLipInner = smoothPoints(getPoints(lowerLipInnerIndices));

  ctx.save();
  const gradient = ctx.createLinearGradient(
    upperLipOuter[0].x, upperLipOuter[0].y,
    upperLipOuter[0].x, lowerLipOuter[Math.floor(lowerLipOuter.length / 2)].y
  );
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, adjustColor(color, -20));
  ctx.fillStyle = gradient;
  ctx.globalAlpha = 0.6;

  ctx.beginPath();
  drawCurvedSection(upperLipOuter, 0.3);
  drawCurvedSection(lowerLipOuter.reverse(), 0.3);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  drawCurvedSection(upperLipInner, 0.4);
  drawCurvedSection(lowerLipInner.reverse(), 0.4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
};

const adjustColor = (color, amount) => {
  let hex = color.replace('#', '');
  let r = Math.min(255, Math.max(0, parseInt(hex.substring(0, 2), 16) + amount));
  let g = Math.min(255, Math.max(0, parseInt(hex.substring(2, 4), 16) + amount));
  let b = Math.min(255, Math.max(0, parseInt(hex.substring(4, 6), 16) + amount));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

export default paintLips;