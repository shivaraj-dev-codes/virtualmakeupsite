export const paintLipLiner = (ctx, face, color) => {
  if (!face.keypoints) return;
  
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  face.keypoints.slice(61, 68).forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
  });
  face.keypoints.slice(0, 13).reverse().forEach((point) => {
      ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
  ctx.stroke();
}
export default paintLipLiner;    