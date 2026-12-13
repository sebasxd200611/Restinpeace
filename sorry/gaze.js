const star = document.getElementById('star');
const ctx = star.getContext('2d');
const paper = new Image();
let frame = 0;
function draw() {
  frame = 0;
  if (!paper.naturalWidth) return;
  dx+=(targetX-dx)*.12; dy+=(targetY-dy)*.12;
  if(Math.hypot(targetX-dx,targetY-dy)>.015) frame=requestAnimationFrame(draw);
  ctx.clearRect(0,0,400,400);
  ctx.drawImage(paper,0,0,400,400);
  ctx.fillStyle = '#41333b';
  for (const [x,y,w,h] of [[164,196,4.6,8],[222,191,3.8,6.5]]) {
    ctx.beginPath();
    ctx.ellipse(x+dx,y+dy,w,h,0,0,Math.PI*2);
    ctx.fill();
  }
}
ctx.scale(star.width/400,star.height/400);
let dx=0, dy=0, targetX=0, targetY=0;
paper.onload = draw;
paper.src = new URL('star.svg', document.currentScript.src);
function look(x,y) {
  const distance = Math.hypot(x,y,0.42);
  targetX = 2.4*x/distance;
  targetY = 1.2*y/distance;
  if (!frame) frame=requestAnimationFrame(draw);
}
window.addEventListener('pointermove', event=>{
  if (event.pointerType !== 'mouse') return;
  const box=star.getBoundingClientRect();
  look((event.clientX-box.left)/box.width-.4825,(event.clientY-box.top)/box.height-.484);
});
document.documentElement.addEventListener('pointerleave',()=>look(0,0));
window.addEventListener('blur',()=>look(0,0));
