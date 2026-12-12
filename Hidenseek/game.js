const el = id => document.getElementById(id);
const canvas = el('view'), ctx = canvas.getContext('2d');
const H = canvas.height, horizon = 91;
let W = canvas.width, focal = 204, depth = new Float32Array(W);
new ResizeObserver(() => {
    W = Math.max(1, Math.round(H * canvas.clientWidth / canvas.clientHeight));
    canvas.width = W;
    focal = Math.min(204, W * .68);
    depth = new Float32Array(W);
}).observe(canvas);
const map = [
    '###############',
    '#....#...#....#',
    '#....#...#....#',
    '#....#...#....#',
    '###.###.####.##',
    '#.............#',
    '#.............#',
    '##.####.####.##',
    '#....#...#....#',
    '#....#...#....#',
    '###############'
];
const forestMap = Array(11).fill('#.............#');
forestMap[0] = forestMap[10] = '###############';
function wall(x,y){
    const layout = round === 4 ? forestMap : map;
    return layout[Math.floor(y)]?.[Math.floor(x)] !== '.';
}
function room(x,y){
    if(y<4.8) return x<5?'Bedroom':x<10?'Study':'Kitchen';
    if(y>7) return x<5?'Laundry':x<10?'Sitting room':'Dining room';
    return 'Hall';
}
const colors={Bedroom:'#875c58',Study:'#65604a',Kitchen:'#889078',Laundry:'#7a7c76','Sitting room':'#776341','Dining room':'#796350',Hall:'#98836a'};
function picture(w,h,paint){
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const box=(x,y,width,height,color)=>{g.fillStyle=color;g.fillRect(x,y,width,height);};
    paint(box,g);return c;
}
const walls={};
for(const [name,color] of Object.entries(colors)){
    walls[name]=picture(64,64,(b)=>{
        b(0,0,64,64,color);
        if(name==='Kitchen'){
            for(let i=0;i<64;i+=16){b(i,0,1,64,'#56645a');b(0,i,64,1,'#5b695e');}
        }else{
            for(let i=0;i<64;i+=8){b(i,0,2,40,'#ffffff16');for(let j=4;j<40;j+=12)b(i+4,j,2,3,'#39282531');}
            b(0,40,64,24,'#5c4031');for(let i=0;i<64;i+=16){b(i,42,1,20,'#38281f');b(i+2,43,11,1,'#85654a');}
            b(0,39,64,3,'#a17d57');
        }
        b(0,0,64,2,'#afa088');b(0,61,64,3,'#392d28');
    });
}
const art={
    mara:picture(28,56,b=>{
        b(8,2,12,3,'#302325');b(6,5,16,16,'#34272a');b(9,7,10,10,'#bd9273');b(8,6,11,3,'#403031');b(9,9,2,5,'#473431');b(16,10,2,1,'#473431');b(13,15,4,1,'#926857');
        b(11,17,7,4,'#b5866e');b(7,20,14,16,'#798c85');b(5,21,3,12,'#83968e');b(20,21,4,11,'#677b75');b(5,33,3,5,'#bc9275');b(21,32,3,6,'#ba9073');b(8,34,12,5,'#4f5c60');b(8,39,5,13,'#515961');b(15,39,5,13,'#474e55');b(6,52,7,3,'#302b2a');b(15,52,7,3,'#302b2a');
    }),
    bed:picture(60,30,b=>{b(2,4,55,22,'#593d30');b(4,9,51,12,'#bf9e91');b(6,7,15,6,'#e0ccaa');b(20,12,35,10,'#9d6862');for(let i=21;i<55;i+=7)b(i,12,2,10,'#c7907d');b(3,25,4,5,'#432e26');b(51,25,4,5,'#432e26');}),
    sofa:picture(60,35,b=>{b(4,6,52,20,'#626245');b(7,9,21,13,'#828265');b(31,9,22,13,'#828265');b(1,17,7,14,'#54563c');b(52,17,7,14,'#54563c');b(8,22,44,8,'#777657');b(5,31,4,4,'#362f27');b(49,31,4,4,'#362f27');}),
    fridge:picture(34,56,b=>{b(1,1,31,53,'#aaa993');b(3,3,26,48,'#c5c3aa');b(3,19,26,2,'#6c7064');b(5,12,2,6,'#61665c');b(5,23,2,11,'#61665c');b(18,6,6,7,'#e6d2a6');b(20,5,2,2,'#94564b');}),
    shelf:picture(46,48,b=>{b(0,1,45,47,'#664c37');for(let y=5;y<40;y+=13){b(3,y,39,11,'#392e29');for(let x=5;x<38;x+=6)b(x,y+2,4,9,['#95785d','#777856','#90706e'][x%3]);}}),
    window:picture(36,36,b=>{b(0,0,36,36,'#604838');b(3,3,30,29,'#485962');b(5,6,25,1,'#748186');b(16,3,3,29,'#a39178');b(3,16,30,2,'#a39178');b(0,32,36,4,'#b09c7b');})
};
const fridge={x:12.75,y:1.65};
const furnishings=[
    ['bed',1.85,2.15,1.85,.7],['window',3.65,1.18,1,.94,.85],
    ['shelf',7,1.4,1.4,1.55],['fridge',fridge.x,fridge.y,1,1.65],
    ['sofa',6.98,9.5,1.7,.94],['window',8.3,9.8,.9,.82,.95],
    ['shelf',1.45,8.7,.85,1.25],['window',13.8,6,1,.95,.8],
    ['shelf',11.4,9.5,1.25,1.3]
];
const forestTrees = [
    [2.1,4.1],[2.5,7.1],[3.4,3.1],[4.1,7.9],[5.3,2.6],[5.1,6.9],
    [6.4,4],[7.1,7.4],[8.3,2.6],[8.7,6.5],[9.8,4.5],[10.6,7.7],
    [11.8,2.8],[12.2,6.2],[13.4,4.5],[13.3,8.5]
].map(([x,y])=>['tree',x,y,1.7,3.4]);
art.tree = picture(40,80,b=>{
    b(17,20,8,60,'#232821');b(18,25,2,55,'#393a2a');b(23,34,3,46,'#151914');
    for(let i=0;i<5;i++){
        b(13-i*2,5+i*8,15+i*4,11,'#121c15');
        b(16-i*2,6+i*8,8+i*2,5,'#1d2a1e');
    }
});
const player={x:7.5,y:5.6,a:0};
let phase='menu',round=0,clock=0,nextLaugh=0,mara=null,source=null;
let audio,buffer,loading; const voices=new Set();
async function unlock(){
    audio??=new AudioContext(); await audio.resume();
    loading??=fetch('mara-laugh.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(b=>buffer=b).catch(()=>{loading=null;});
}
function silence(){for(const v of voices)v.stop();voices.clear();}
function laugh(){
    if(!audio||!buffer||!source)return;
    const v=audio.createBufferSource(),pan=audio.createStereoPanner(),gain=audio.createGain();
    v.buffer=buffer;v.connect(gain).connect(pan).connect(audio.destination);
    voices.add(v);v.onended=()=>{voices.delete(v);v.disconnect();gain.disconnect();pan.disconnect();};
    v.positionSound=()=>{
        const dx=source.x-player.x,dy=source.y-player.y,dist=Math.hypot(dx,dy);
        pan.pan.value=(dy*Math.cos(player.a)-dx*Math.sin(player.a))/Math.max(.01,dist);
        gain.gain.value=Math.min(.95,1.8/(1+dist*.55));
    };v.positionSound();v.start();
}
let notice;
function clearNotice(){
    notice?.cancel();
    el('location').textContent='';el('objective').textContent='';
}
function showNotice(location,objective){
    if(el('location').textContent===location && el('objective').textContent===objective)return;
    el('location').textContent=location;el('objective').textContent=objective;
    notice?.cancel();
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    notice=el('place').animate([
        {opacity:1,transform:still?'none':'scale(1.06)'},
        {opacity:1,transform:'none',offset:.84},
        {opacity:0,transform:'none'}
    ],{duration:2100,easing:'ease-out'});
}
function begin(n){
    clearNotice();
    silence();round=n;phase='count';clock=0;nextLaugh=0;
    Object.assign(player,{x:7.5,y:5.65,a:0});
    mara=n===1?{x:1.55,y:3.4}:n===2?{x:13.5,y:8.6}:null;
    source=n===3?fridge:mara;
    el('panel').hidden=true;el('hint').hidden=true;el('count').hidden=false;
    canvas.focus();
}
function canReach(p,range){
    const dx=p.x-player.x,dy=p.y-player.y,d=Math.hypot(dx,dy);
    if(d>range)return false;
    for(let t=.12;t<d;t+=.12)if(wall(player.x+dx*t/d,player.y+dy*t/d))return false;
    return true;
}
function interact(){
    if(phase!=='seek'||!canReach(round===3?source:mara,1.45))return;
    if(round<3){begin(round+1);return;}
    if(round===3){
        silence();
        round=4;
        clock=0;
        nextLaugh=2.2;
        Object.assign(player,{x:1.5,y:5.5,a:0});
        mara={x:12.7,y:3.3};
        source=mara;
        el('hint').hidden=true;
        canvas.setAttribute('aria-label','First-person view of the forest');
        canvas.focus();
        showNotice('','Find Mara');
        return;
    }
    phase='end';silence();clearNotice();document.querySelector('main').classList.remove('playing');el('hint').hidden=true;el('panel').hidden=false;
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    el('panel').classList.add('ending');el('title').textContent="Nobody's here";
    el('start').hidden=true;el('next-video').hidden=false;el('title').focus();
}
el('start').onclick=()=>{
    const game=document.querySelector('main');
    if(!document.fullscreenElement) game.requestFullscreen?.().catch(()=>{});
    unlock().catch(()=>{});
    phase='controls';el('panel').hidden=true;el('controls').hidden=false;
    clearNotice();el('ready').focus();
};
function captureMouse(){
    if(document.pointerLockElement===canvas)return;
    canvas.requestPointerLock?.()?.catch(()=>{});
}
el('ready').onclick=event=>{
    el('controls').hidden=true;document.querySelector('main').classList.add('playing');begin(1);
    if(event.pointerType==='mouse'||(!event.pointerType&&matchMedia('(pointer:fine)').matches))captureMouse();
};
el('hint').onclick=interact;
const keys=new Set();
addEventListener('keydown',e=>{
    if(e.key==='Escape'&&document.pointerLockElement===canvas){
        document.exitPointerLock();
        return;
    }
    if(!['seek','count'].includes(phase)||e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.key.toLowerCase();if(!['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown','e'].includes(k))return;
    e.preventDefault();keys.add(k);if(k==='e'&&!e.repeat)interact();
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
const joystick = el('joystick');
const joystickThumb = el('joystick-thumb');
const stick = {x:0,y:0};
let stickPointer = null;
function moveStick(event) {
    const bounds = joystick.getBoundingClientRect();
    const radius = (bounds.width - joystickThumb.offsetWidth) / 2;
    const x = (event.clientX - bounds.left - bounds.width / 2) / radius;
    const y = (event.clientY - bounds.top - bounds.height / 2) / radius;
    const distance = Math.max(1, Math.hypot(x,y));
    stick.x = x / distance;
    stick.y = y / distance;
    joystickThumb.style.transform = `translate(${stick.x * radius}px, ${stick.y * radius}px)`;
}
joystick.onpointerdown = event => {
    if (phase !== 'seek' || stickPointer !== null) return;
    event.preventDefault();
    stickPointer = event.pointerId;
    joystick.setPointerCapture(stickPointer);
    moveStick(event);
};
joystick.onpointermove = event => {
    if (event.pointerId === stickPointer) moveStick(event);
};
joystick.onlostpointercapture = event => {
    if (event.pointerId !== stickPointer) return;
    stickPointer = null;
    stick.x = stick.y = 0;
    joystickThumb.style.transform = '';
};
let drag=null;
canvas.onpointerdown=e=>{
    if(phase!=='seek'||document.pointerLockElement===canvas)return;
    if(e.pointerType==='mouse')captureMouse();
    canvas.setPointerCapture(e.pointerId);
    drag=e.clientX;
};
canvas.onpointermove=e=>{if(drag!==null){player.a+=(e.clientX-drag)*.007;drag=e.clientX;}};
canvas.onlostpointercapture=()=>{drag=null;};
document.addEventListener('pointerlockchange',()=>{drag=null;});
document.addEventListener('mousemove',event=>{
    if(phase==='seek'&&document.pointerLockElement===canvas)player.a+=event.movementX*.007;
});
function move(dx,dy){
    const vacant=(x,y)=>[-.16,.16].every(i=>[-.16,.16].every(j=>!wall(x+i,y+j)));
    if(vacant(player.x+dx,player.y))player.x+=dx;
    if(vacant(player.x,player.y+dy))player.y+=dy;
}
function update(dt){
    clock+=dt;
    if(phase==='count'){
        el('count').textContent=String(Math.min(10,1+Math.floor(clock/.34)))+'…';
        if(clock<3.4)return;
        phase='seek';clock=0;nextLaugh=round===3?1.45:.35;el('count').hidden=true;
        if(round<3)showNotice(room(player.x,player.y),'Find Mara');
        if(round===3)showNotice('','MARA\nIS\nYOU');
    }
    if(phase!=='seek')return;
    player.a+=((+keys.has('arrowright'))-(+keys.has('arrowleft')))*2.05*dt;
    const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))-stick.y;
    const s=Number(keys.has('d'))-Number(keys.has('a'))+stick.x;
    let pace=2.15;
    if(round===3 && room(player.x,player.y)==='Kitchen'){
        const distance=Math.hypot(player.x-fridge.x,player.y-fridge.y);
        const approach=Math.min(1,Math.max(0,(distance-1)/2.2));
        pace=.6+(pace-.6)*approach;
    }
    const speed=pace*dt/Math.max(1,Math.hypot(f,s));
    const c=Math.cos(player.a),t=Math.sin(player.a);
    move((f*c-s*t)*speed,(f*t+s*c)*speed);
    if(clock>=nextLaugh&&buffer){laugh();nextLaugh=clock+(round===3?6:4.8);}
    for(const v of voices)v.positionSound();
    const target=round===3?source:mara;
    el('hint').hidden=!canReach(target,1.45);el('hint').textContent=round===3?'E · Look behind the fridge':'E · Found you!';
    if(round===4)return;
    const location=room(player.x,player.y);
    if(round===3 && clock>=2.1)showNotice(location,'Kitchen.');
    else if(round<3 && location!==el('location').textContent)showNotice(location,'');
}
function render(){
    ctx.imageSmoothingEnabled=false;const cos=Math.cos(player.a),sin=Math.sin(player.a);
    const forest=round===4;
    for(let y=0;y<H;y++){
        const floor=y>horizon, k=Math.abs(y-horizon)/H;
        const r=Math.floor((floor?53:67)+k*62);
        ctx.fillStyle=forest?(floor?`rgb(${14+k*22},${20+k*22},${15+k*13})`:'#101918'):'rgb('+r+','+Math.floor(r*.83)+','+Math.floor(r*.66)+')';
        ctx.fillRect(0,y,W,1);
        if(floor){
            const z=.79*focal/(y-horizon);
            for(let x=0;x<W;x+=3){
                const side=(x-W/2)*z/focal,wx=player.x+cos*z-sin*side,wy=player.y+sin*z+cos*side;
                if((Math.floor(wx*2)+Math.floor(wy*2))&1){ctx.fillStyle=forest?'#34412d35':'#251e1826';ctx.fillRect(x,y,3,1);}
            }
        }
    }
    for(let x=0;x<W;x++){
        const side=(x-W/2)/focal,rx=cos-sin*side,ry=sin+cos*side;
        let mx=Math.floor(player.x),my=Math.floor(player.y);
        const sx=rx<0?-1:1,sy=ry<0?-1:1,ix=Math.abs(1/rx),iy=Math.abs(1/ry);
        let ax=(rx<0?player.x-mx:mx+1-player.x)*ix,ay=(ry<0?player.y-my:my+1-player.y)*iy,z,vertical;
        do{vertical=ax<ay;if(vertical){z=ax;ax+=ix;mx+=sx;}else{z=ay;ay+=iy;my+=sy;}}while(!wall(mx,my));
        depth[x]=z;const edge=vertical?player.y+z*ry:player.x+z*rx;
        if(forest)continue;
        const tex=walls[room(player.x+rx*(z-.02),player.y+ry*(z-.02))];
        const top=horizon-1.01*focal/z,h=1.8*focal/z;
        ctx.drawImage(tex,Math.floor((edge-Math.floor(edge))*64),0,1,64,x,top,1,h);
        ctx.fillStyle='rgba(20,14,16,'+Math.min(.68,.06*z+(vertical?.10:0))+')';ctx.fillRect(x,top,1,h);
    }
    const scenery=forest?forestTrees:furnishings;
    const sprites=mara?[...scenery,['mara',mara.x,mara.y,.53,1.23]]:scenery;
    const visible=sprites.map(([id,x,y,w,h,lift=0])=>{
        const dx=x-player.x,dy=y-player.y;return {id,w,h,lift,z:dx*cos+dy*sin,side:dy*cos-dx*sin};
    }).filter(o=>o.z>.18).sort((a,b)=>b.z-a.z);
    for(const o of visible){
        const pic=art[o.id],scale=focal/o.z,w=o.w*scale,h=o.h*scale,left=W/2+o.side*scale-w/2,top=horizon+(.79-o.lift-o.h)*scale;
        for(let x=Math.max(0,Math.ceil(left));x<Math.min(W,left+w);x++)if(o.z<depth[x])
            ctx.drawImage(pic,Math.floor((x-left)/w*pic.width),0,1,pic.height,x,top,1,h);
    }
}
let last=performance.now();
function frame(now){const dt=Math.min(.08,(now-last)/1000);last=now;update(dt);render();requestAnimationFrame(frame);}
requestAnimationFrame(frame);
