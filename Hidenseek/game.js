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
const forestMap = Array(11).fill('#'+'.'.repeat(37)+'#');
forestMap[0] = forestMap[10] = '#'.repeat(forestMap[1].length);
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
function paintMara(leftHand,rightHand,forest=false){
    return picture(28,56,b=>{
        b(8,2,12,3,'#302325');
        b(6,5,16,forest?23:16,'#34272a');
        b(9,7,10,10,forest?'#927a72':'#bd9273');
        b(8,6,11,3,'#403031');
        if(!forest){
            b(9,9,2,5,'#473431');
            b(16,10,2,1,'#473431');
            b(13,15,4,1,'#926857');
        }
        b(11,17,7,4,'#b5866e');
        b(7,20,14,16,'#798c85');
        b(5,21,3,leftHand-21,'#83968e');
        b(20,21,4,rightHand-21,'#677b75');
        b(5,leftHand,3,5,'#bc9275');
        b(21,rightHand,3,6,'#ba9073');
        b(8,34,12,5,'#4f5c60');b(8,39,5,13,'#515961');b(15,39,5,13,'#474e55');
        b(6,52,7,3,'#302b2a');b(15,52,7,3,'#302b2a');
    });
}
const calmIdle=[paintMara(32,33),paintMara(33,32)];
const hurriedIdle=[paintMara(33,32),paintMara(32,31),paintMara(31,30),paintMara(32,31)];
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const art={
    mara:paintMara(37,37,true),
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
    [2.6,4.55,1.8,2.7],[2.9,6.7,1.4,3.1],[3.4,3.5,1.2,2.5],
    [4.4,7.7,1.9,3.2],[5.3,3.55,1.4,3.2],[5.7,6.35,1.8,2.8],
    [6.7,3.95,1.3,2.6],[7.1,7.4,1.7,3.1],[8.3,2.6,1.4,3.2],
    [8.7,6.5,1.8,3.3],[9.8,3.6,1.5,2.9],[10.6,7.7,1.2,2.6],
    [11.5,2.5,1.6,3.1],[12.2,6.2,1.8,3.3],[13.4,3.8,1.4,3],
    [13.3,8.5,1.9,3.2],[13.9,2.35,1.3,2.8],[14.7,6.8,1.7,3.1],
    [15.5,5.5,1.4,2.7],[16.3,2.1,1.8,3.2],[16.8,7.6,1.5,3],
    [17.6,5.8,1.2,2.9],[18.4,3.3,1.6,3.3],[18.6,1.7,1.4,2.6],
    [19.7,6.9,1.5,3.2],[20.3,5.2,1.2,2.8],[21.6,2.9,1.8,3.1],
    [22.5,7.8,1.9,3.3],[23.4,2.1,1.4,2.7],[24.2,5.8,1.5,3],
    [25.5,3.1,1.3,2.9],[26.1,6.3,1.7,3.2],[26.7,1.6,1.4,2.6],
    [27.4,4.7,1.2,3.1],[28.8,7.2,1.8,3.3],[29.2,2.4,1.6,2.8],
    [30.6,5.5,1.5,3],[31.7,2.7,1.4,3.2],[32.1,6.8,1.7,2.9],
    [33.5,4.8,1.3,2.7],[34.6,2,1.7,3.2],[35.2,7.4,1.6,3],
    [36,5.7,1.2,2.9],[36.8,4.4,1.6,3.3],[37,1.7,1.4,2.6]
].map(([x,y,w,h])=>['tree',x,y,w,h]);
art.tree = picture(56,96,(b,g)=>{
    g.fillStyle='#26382f';
    g.beginPath();
    g.moveTo(19,96);g.lineTo(25,61);g.lineTo(27,28);g.lineTo(36,0);
    g.lineTo(40,0);g.lineTo(33,29);g.lineTo(32,61);g.lineTo(30,96);
    g.fill();
    g.strokeStyle='#33473c';g.lineWidth=2;
    g.beginPath();g.moveTo(25,94);g.lineTo(29,60);g.lineTo(31,30);g.lineTo(37,5);g.stroke();
    g.strokeStyle='#1c2b23';g.lineWidth=3;
    g.beginPath();g.moveTo(29,60);g.lineTo(17,40);g.lineTo(7,34);
    g.moveTo(32,35);g.lineTo(43,20);g.lineTo(51,16);g.stroke();
    for(let i=0;i<34;i++){
        const x=(i*23)%51,y=(i*17)%24;
        b(x,y,5+i%5,2+i%3,i%3?'#121f18':'#23382a');
    }
});
const player={x:7.5,y:5.6,a:0};
let phase='menu',round=0,clock=0,nextLaugh=0,mara=null,source=null;
let audio,buffer,rushBuffer; const voices=new Set();
let humBuffer,houseHum;
async function loadSound(path){
    const response=await fetch(path);
    if(!response.ok)throw new Error(path);
    return audio.decodeAudioData(await response.arrayBuffer());
}
async function unlock(){
    audio??=new AudioContext(); await audio.resume();
    await Promise.allSettled([
        loadSound('mara-laugh.mp3').then(b=>buffer=b),
        loadSound('mara-rush.wav?v=glitch').then(b=>rushBuffer=b),
        loadSound('house-hum.wav').then(b=>{humBuffer=b;startHouseHum();})
    ]);
}
function startHouseHum(){
    if(!humBuffer||houseHum||round<1||round>3)return;
    houseHum=audio.createBufferSource();
    houseHum.buffer=humBuffer;
    houseHum.loop=true;
    houseHum.connect(audio.destination);
    houseHum.start();
}
function playRush(){
    if(!rushBuffer)return;
    const effect=audio.createBufferSource();
    effect.buffer=rushBuffer;
    effect.connect(audio.destination);
    effect.onended=()=>effect.disconnect();
    effect.start();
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
    notice=null;
    el('location').textContent='';el('objective').textContent='';
}
function showNotice(location,objective,blink=false){
    if(el('location').textContent===location && el('objective').textContent===objective)return;
    el('location').textContent=location;el('objective').textContent=objective;
    notice?.cancel();
    const still=reducedMotion.matches;
    if(blink){
        notice=el('place').animate([
            {opacity:1,easing:'step-end'},
            {opacity:still?1:0,offset:.45},
            {opacity:still?1:0}
        ],{duration:1500,iterations:Infinity});
        return;
    }
    notice=el('place').animate([
        {opacity:1,transform:still?'none':'scale(1.06)'},
        {opacity:1,transform:'none',offset:.84},
        {opacity:0,transform:'none'}
    ],{duration:2100,easing:'ease-out'});
}
function begin(n){
    clearNotice();
    silence();round=n;phase='count';clock=0;nextLaugh=0;
    startHouseHum();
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
    if(phase!=='seek'||round===4||!canReach(round===3?source:mara,1.45))return;
    if(round<3){begin(round+1);return;}
    if(round===3){
        silence();
        round=4;
        houseHum?.stop();
        houseHum?.disconnect();
        houseHum=null;
        clock=0;
        nextLaugh=2.2;
        Object.assign(player,{x:1.5,y:5.5,a:0});
        mara={x:36.07,y:3.3};
        source=mara;
        el('hint').hidden=true;
        canvas.setAttribute('aria-label','First-person view of the forest');
        canvas.focus();
        showNotice('','Find Mara');
        return;
    }
}
const rushDuration=.32;
function finishGame(){
    releaseLandscape();
    phase='end';silence();clearNotice();document.querySelector('main').classList.remove('playing');el('hint').hidden=true;el('panel').hidden=false;
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    el('panel').classList.add('ending');el('title').textContent="You have lost";
    el('start').hidden=true;el('next-video').hidden=false;el('title').focus();
    window.dispatchEvent(new Event('hidenseek:finished'));
}
function releaseLandscape(){
    if(el('rotate').hidden)return;
    el('rotate').hidden=true;
    screen.orientation.unlock();
}
async function enterGameScreen(){
    const game=document.querySelector('main');
    try{
        if(!document.fullscreenElement)await game.requestFullscreen?.();
    }catch{} // The game can also run inline.
    if(!matchMedia('(pointer: coarse)').matches || !screen.orientation?.lock)return;
    try{
        await screen.orientation.lock('landscape');
    }catch{return;}
    el('rotate').hidden=false;
    if(phase==='end'||document.hidden)releaseLandscape();
}
el('rotate').onclick=releaseLandscape;
document.addEventListener('fullscreenchange',()=>{
    if(!document.fullscreenElement)releaseLandscape();
});
window.addEventListener('pagehide',releaseLandscape);
el('start').onclick=()=>{
    enterGameScreen();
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
    if(phase==='rush'){
        if(clock>=rushDuration+.13)finishGame();
        return;
    }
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
    const c=Math.cos(player.a),t=Math.sin(player.a);
    const walkX=f*c-s*t,walkY=f*t+s*c;
    let pace=2.15;
    if(round===3 && room(player.x,player.y)==='Kitchen'){
        const distance=Math.hypot(player.x-fridge.x,player.y-fridge.y);
        const approach=Math.min(1,Math.max(0,(distance-1)/2.2));
        pace=(.54+(pace-.54)*approach)*.5;
    }else if(round===4){
        const dx=mara.x-player.x,dy=mara.y-player.y;
        if(walkX*dx+walkY*dy>0){
            // Reach minimum speed just before the centered jumpscare.
            const approach=Math.min(1,Math.max(0,(Math.hypot(dx,dy)-2.95)/1.75));
            pace=.6+(pace-.6)*approach;
        }
    }
    const speed=pace*dt/Math.max(1,Math.hypot(f,s));
    move(walkX*speed,walkY*speed);
    if(round===4){
        const dx=mara.x-player.x,dy=mara.y-player.y;
        const z=dx*c+dy*t,side=dy*c-dx*t;
        // Project Mara's center onto the screen: 0 at the crosshair, 1 at either edge.
        const offset=z>.18 ? Math.abs(side)*focal/(W*.5*z) : 1;
        const rushRange=2.94-1.55*offset*offset;
        if(offset<.94 && Math.hypot(dx,dy)<=rushRange){
            phase='rush';clock=0;drag=null;
            clearNotice();silence();playRush();
            document.querySelector('main').classList.remove('playing');
            return;
        }
    }
    if(clock>=nextLaugh&&buffer){laugh();nextLaugh=clock+(round===3?6:4.8);}
    for(const v of voices)v.positionSound();
    if(round===4)return;
    const target=round===3?source:mara;
    el('hint').hidden=!canReach(target,1.45);el('hint').textContent=round===3?'E · Look behind the fridge':'E · Found you!';
    const location=room(player.x,player.y);
    if(round===3){
        if(location==='Kitchen'){
            if(notice)clearNotice();
        }else if(clock>=2.1)showNotice('','KITCHEN',true);
    }else if(location!==el('location').textContent)showNotice(location,'');
}
function render(){
    ctx.imageSmoothingEnabled=false;const cos=Math.cos(player.a),sin=Math.sin(player.a);
    const forest=round===4;
    for(let y=0;y<H;y++){
        const floor=y>horizon, k=Math.abs(y-horizon)/H;
        const r=Math.floor((floor?53:67)+k*62);
        ctx.fillStyle=forest?(floor?`rgb(${7+k*17},${12+k*23},${9+k*15})`:'#090e0d'):'rgb('+r+','+Math.floor(r*.83)+','+Math.floor(r*.66)+')';
        ctx.fillRect(0,y,W,1);
        if(floor){
            const z=.79*focal/(y-horizon);
            for(let x=0;x<W;x+=3){
                const side=(x-W/2)*z/focal,wx=player.x+cos*z-sin*side,wy=player.y+sin*z+cos*side;
                if(forest){
                    const fleck=(Math.imul(Math.floor(wx*12),374761393)^Math.imul(Math.floor(wy*12),668265263))>>>0;
                    if(z<5 && fleck%11<4){ctx.fillStyle='#58715a24';ctx.fillRect(x,y,3,1);}
                }else if((Math.floor(wx*2)+Math.floor(wy*2))&1){ctx.fillStyle='#251e1826';ctx.fillRect(x,y,3,1);}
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
    const sprites=mara && phase!=='rush'?[...scenery,['mara',mara.x,mara.y,.53,1.23]]:scenery;
    const visible=sprites.map(([id,x,y,w,h,lift=0])=>{
        const dx=x-player.x,dy=y-player.y;return {id,w,h,lift,z:dx*cos+dy*sin,side:dy*cos-dx*sin};
    }).filter(o=>o.z>.18).sort((a,b)=>b.z-a.z);
    const idleFrames=round===1?calmIdle:hurriedIdle;
    const idleTime=round===1?clock/1.3:clock*3;
    const idleFrame=idleFrames[reducedMotion.matches?0:Math.floor(idleTime)%idleFrames.length];
    for(const o of visible){
        if(forest){
            const distance=Math.hypot(o.z,o.side);
            const brightness=o.id==='mara'?(3.2-distance)/1.6:1-distance/9;
            if(brightness<=0)continue;
            ctx.globalAlpha=Math.min(1,brightness);
        }
        const pic=o.id==='mara' && !forest?idleFrame:art[o.id];
        const scale=focal/o.z,w=o.w*scale,h=o.h*scale,left=W/2+o.side*scale-w/2,top=horizon+(.79-o.lift-o.h)*scale;
        for(let x=Math.max(0,Math.ceil(left));x<Math.min(W,left+w);x++)if(o.z<depth[x])
            ctx.drawImage(pic,Math.floor((x-left)/w*pic.width),0,1,pic.height,x,top,1,h);
    }
    if(forest){
        if(phase==='rush'){
            const dx=mara.x-player.x,dy=mara.y-player.y;
            const scale=focal/(dx*cos+dy*sin);
            const t=reducedMotion.matches?1:Math.min(1,clock/rushDuration);
            const p=t*t*t;
            const zoom=scale+(H*5/1.23-scale)*p;
            const x=W/2+(dy*cos-dx*sin)*scale*(1-t)**2;
            // Keep the blank face centered as the body leaves the frame.
            const faceY=horizon+(.79-1.23+1.23*13/56)*scale;
            const y=faceY+(H/2-faceY)*p;
            const alpha=(3.2-Math.hypot(dx,dy))/1.6;
            ctx.globalAlpha=Math.min(1,alpha+(1-alpha)*t);
            ctx.drawImage(art.mara,x-.265*zoom,y-1.23*zoom*13/56,.53*zoom,1.23*zoom);
        }
        ctx.globalAlpha=1;
        const radius=Math.min(W,H)*.69;
        const spill=ctx.createRadialGradient(W/2,H*.5,radius*.09,W/2,H*.5,radius);
        spill.addColorStop(0,'#00000012');
        spill.addColorStop(.48,'#00000050');
        spill.addColorStop(1,'#000000ed');
        ctx.fillStyle=spill;
        ctx.fillRect(0,0,W,H);
    }
}
let last=performance.now();
function frame(now){const dt=Math.min(.08,(now-last)/1000);last=now;update(dt);render();requestAnimationFrame(frame);}
requestAnimationFrame(frame);
