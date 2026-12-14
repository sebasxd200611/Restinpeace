const el = id => document.getElementById(id);
const canvas = el('view'), ctx = canvas.getContext('2d');
const H = canvas.height, eyeLevel = 91;
let W = canvas.width, focal = 204, depth = new Float32Array(W);
new ResizeObserver(() => {
    W = Math.max(1, Math.round(H * canvas.clientWidth / canvas.clientHeight));
    canvas.width = W;
    focal = Math.min(204, W * .68);
    depth = new Float32Array(W);
}).observe(canvas);
// The bedrooms open only onto the hall. Living and dining rooms share a passage.
const map = [
    '#######################',
    '#.....#....#....#.....#',
    '#.....#....#....#.....#',
    '#.....#....#....#.....#',
    '#.....#....#....#.....#',
    '#.....#....#....#.....#',
    '####..##..###..###..###',
    '#.....................#',
    '#.....................#',
    '####..##..###..###..###',
    '#.....#....#....#.....#',
    '#.....#....#..........#',
    '#.....#....#..........#',
    '#.....#....#....#.....#',
    '#.....#....#....#.....#',
    '#######################',
];
const start={x:11.5,y:7.58,a:0};
const north=["Mara's room","Parents' room","Bathroom","Kitchen"];
const south=['Laundry','Study','Living room','Dining room'];
const forestMap = Array(11).fill('#'+'.'.repeat(37)+'#');
forestMap[0] = forestMap[10] = '#'.repeat(forestMap[1].length);
function wall(x,y){
    if(inExtraRoom)return x<1||x>=7||y<1||y>=7;
    const layout = round === 4 ? forestMap : map;
    return layout[Math.floor(y)]?.[Math.floor(x)] !== '.';
}
function room(x,y){
    if(y>=6&&y<10)return 'Hall';
    const wing=y<6?north:south;
    return wing[x<6?0:x<11?1:x<16?2:3];
}
const colors={"Mara's room":'#875c58',"Parents' room":'#746458',Bathroom:'#6b8181',Kitchen:'#889078',Laundry:'#7a7c76',Study:'#65604a','Living room':'#776341','Dining room':'#796350',Hall:'#98836a'};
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
        if(name==='Kitchen'||name==='Bathroom'){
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
Object.assign(art,{
    chair:picture(24,32,b=>{
        b(1,0,22,16,'#694534');b(3,2,18,12,'#99654c');
        b(2,16,4,16,'#543629');b(18,16,4,16,'#543629');b(0,15,24,5,'#af8561');
    }),
    toys:picture(40,18,b=>{
        for(let [x,y,c] of [[1,8,'#af4d3d'],[12,8,'#627c91'],[7,0,'#d5a852'],[28,6,'#69875a']]){
            b(x,y,10,10,c);b(x+1,y+1,8,8,'#ffe6ba');b(x+2,y+2,6,6,c);
        }
    }),
    lamp:picture(24,42,b=>{
        b(11,10,2,30,'#995d38');b(5,39,14,3,'#7d533b');
        for(let y=0;y<15;y++){let d=Math.floor(y/3);b(6-d,y,12+2*d,1,'#f0bc72')}
        b(19,15,1,7,'#86633f');b(18,21,3,2,'#bf874b');
    }),
    tv:picture(44,40,b=>{
        b(3,21,38,18,'#4e3429');b(5,29,34,7,'#231c1a');
        b(1,0,42,28,'#342726');b(3,2,38,24,'#706356');b(5,4,29,20,'#222125');
        b(36,7,3,3,'#211a16');b(36,13,3,3,'#211a16');
    }),
    clock:picture(24,24,b=>{
        b(2,0,20,24,'#43292a');b(0,2,24,20,'#43292a');b(2,2,20,20,'#c7af89');
        for(let j=0;j<12;j++)b(Math.round(12+8*Math.cos(j*Math.PI/6)),Math.round(12+8*Math.sin(j*Math.PI/6)),1,1,'#533426');
        b(12,5,1,8,'#372726');b(8,12,5,1,'#372726');
    }),
    table:picture(54,28,b=>{
        b(4,6,5,22,'#543329');b(45,6,5,22,'#543329');
        b(0,3,54,7,'#72412e');b(0,3,54,3,'#b98a65');
        b(22,3,10,12,'#b48b73');b(22,12,10,2,'#865554');
        for(const x of [7,38]){b(x,2,10,2,'#e2d2ad');b(x+1,4,8,1,'#b19a84')}
        b(25,0,4,3,'#ded1ac');
    }),
    washer:picture(30,36,b=>{
        b(0,0,30,36,'#867965');b(1,1,28,32,'#c3b99e');b(2,3,25,4,'#686258');
        b(18,4,3,2,'#d7c6a7');b(23,4,2,2,'#ab5a4c');
        b(6,11,18,18,'#837767');b(4,14,22,12,'#837767');b(8,13,14,14,'#344044');b(10,15,8,2,'#6b7979');
    }),
    sink:picture(34,32,b=>{
        b(4,10,26,22,'#ac9471');b(6,13,10,17,'#745a45');b(18,13,10,17,'#745a45');
        b(0,6,34,6,'#d7ceb5');b(15,0,3,6,'#7e8074');b(17,0,5,2,'#b4b4a8');
    }),
    plant:picture(20,32,b=>{
        b(5,22,10,10,'#844736');b(4,21,12,3,'#b67750');b(9,5,2,16,'#494834');
        for(let i=0;i<4;i++){
            b(3,3+i*4,6,4,'#46523b');b(1,2+i*4,4,3,'#6c7549');
            b(11,5+i*4,7,4,'#384838');b(15,4+i*4,5,3,'#65734f');
        }
    })
});
const furnishings=[
    ['bed',2.28,1.82,2.1,.76],['lamp',1.34,1.6,.47,1.15],
    ['shelf',1.42,5.36,1,1.42],['radio',5.36,1.45,.62,.4],
    ['bed',9,1.8,2.55,.82],['lamp',7.52,1.55,.46,1.33],['shelf',10.5,5.4,.82,1.4],
    ['sink',13.32,1.54,1.35,1.02],['plant',15.52,5.45,.49,.91],
    ['fridge',21.21,1.71,1,1.65],['sink',17.8,1.48,1.55,1.04],['table',20.92,4.67,1.4,.8],
    ['washer',1.7,14.25,1.08,1.25],['washer',2.86,14.25,1.08,1.25],['shelf',1.5,10.7,.87,1.4],
    ['shelf',7.6,14.4,1,1.4],['table',9.59,14.3,1.7,.85],['chair',9.56,13.35,.6,.87],
    ['sofa',13.78,14.32,2.48,.98],['tv',15.5,10.56,1.03,.96],['lamp',12.48,14.42,.47,1.31],
    ['shelf',17.68,14.42,1.08,1.35],['table',20.15,12.7,2.08,.84],
    ['chair',18.85,12.71,.61,.94],['chair',21.45,12.71,.61,.94],
    ['plant',1.5,8.5,.71,1.15],['plant',21.55,8.6,.55,1.08]
];
const firstProps=[['toys',3.62,4.57,.72,.31],['chair',19.74,11.68,.62,.91]];
const secondProps=[['toys',17.9,8.66,.72,.31],['chair',18.04,10.65,.62,.91]];
const houseFirst=furnishings.concat(firstProps);
const houseSecond=furnishings.concat(secondProps);
// One spot per room, out of the initial sight line and accessible from the hall.
const hidingSpots=[
    {x:2.18,y:2.98}, {x:10.34,y:3.15}, {x:15.36,y:1.94}, {x:20.68,y:3.07},
    {x:1.77,y:12.97}, {x:7.64,y:13.06}, {x:15.22,y:13.03}, {x:20.6,y:13.98}
];
function chooseSpot(previous){
    const choices=hidingSpots.filter(spot=>spot!==previous);
    return choices[Math.floor(Math.random()*choices.length)];
}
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
// The east end of the hall changes only after the second search.
const hallDoor={x:22,y:7.5};
const radio={x:5.82,y:4.28};
const exitDoor={x:1,y:4.5};
let inExtraRoom=false, conversation='waiting', spokenAt=0;
let melodyBuffer, melody, melodyGain, melodyPan;
const family=picture(64,64,(b,g)=>{
    g.drawImage(walls.Hall,0,0);
    b(13,10,38,26,'#352226');b(14,11,36,24,'#b38a59');
    b(15,12,34,22,'#573a2c');b(17,14,30,18,'#b3a18a');
    b(17,24,30,8,'#726a48');
    for(const [x,y,color] of [[21,16,'#67514b'],[36,17,'#53555b'],[29,21,'#768577']]){
        b(x,y,6,7,'#413034');b(x+1,y+2,4,5,'#be9071');
        b(x-1,y+7,8,32-y-7,color);
    }
    b(18,15,28,1,'#ffffff24');
});
function doorTexture(base,open){
    return picture(64,64,(b,g)=>{
        g.drawImage(base,0,0);
        b(3,3,58,61,'#382323');b(5,4,54,60,'#986d50');
        b(8,6,48,58,'#160f11');
        if(open){
            b(9,7,46,57,'#070d0b');b(9,48,46,16,'#121911');
            for(const x of [11,19,25,40,48]){
                b(x,7,3,50-x%7,'#030505');b(x,7,1,48-x%7,'#1c221a');
                for(let j=0;j<6;j++)b(x+2+j,22-j+x%8,1,2,'#020304');
            }
            for(let j=0;j<45;j++)b(10+j*17%43,50+j*23%14,2,1,'#24291c');
            return;
        }
        b(9,7,46,56,'#674230');
        for(const x of [13,33])for(const y of [10,36]){
            b(x,y,17,23,'#492d25');b(x+1,y+1,15,21,'#966246');b(x+2,y+2,14,20,'#603e30');
        }
        b(49,31,4,4,'#d4a460');b(49,34,4,1,'#86613c');
    });
}
// Standalone copies of the Practice props so Hide & Seek can ship independently.
const standing=paintMara(32,33);
const seated=picture(28,40,(b,g)=>{
    g.drawImage(standing,0,0,28,34,0,0,28,34);
    for(const x of [7,15]){
        b(x,27,7,11,'#505963'); b(x,36,7,4,'#302b2a');
        b(x,26,6,3,'#b5866e');
    }
});
const wallpaper=picture(64,64,b=>{
    b(0,0,64,64,'#875c58');
    for(let x=0;x<64;x+=8){
        b(x,0,2,40,'#ffffff14');
        for(let y=5;y<40;y+=12){b(x+4,y,1,4,'#54313d');b(x+3,y+1,3,1,'#bf9174')}
    }
    b(0,40,64,24,'#5c4031');for(let x=0;x<64;x+=16)b(x,42,1,20,'#38281f');
    b(0,39,64,3,'#a17d57');b(0,0,64,2,'#afa088');b(0,61,64,3,'#392d28');
});

art.seated=seated;
art.radio=picture(38,23,b=>{
        b(6,0,26,10,'#392924');b(8,2,22,6,'#805446');b(0,6,38,17,'#a78267');
        b(2,8,34,3,'#422e2d');b(11,8,1,3,'#efce7c');
        for(let x of [2,26])b(x,12,10,10,'#342c2b');
        b(14,14,10,6,'#604e40');b(16,16,6,2,'#bea787');
    });
const closedHall=doorTexture(walls.Hall,false);
const closedRoom=doorTexture(wallpaper,false),openRoom=doorTexture(wallpaper,true);
// Mount pictures on the actual wall so they don't rotate with the viewer.
function framed(base,paint){
    return picture(64,64,(b,g)=>{g.drawImage(base,0,0);paint(b,g)});
}
const nightWindow=framed(walls.Hall,(b,g)=>{
    g.drawImage(art.window,7,4,50,42);
    for(const x of [14,22,38,43]){
        b(x,12+x%8,2,10,'#283436');
        b(x-3,15+x%8,7,2,'#283436');
    }
});
const drawing=framed(walls.Hall,(b,g)=>{
    b(12,11,40,31,'#644c40');b(11,10,40,31,'#cdbc97');b(25,8,12,4,'#ac956a');
    b(15,29,32,1,'#74824c');b(20,21,12,9,'#a85846');b(24,24,4,6,'#76534b');
    for(let j=0;j<8;j++)b(25-j,14+j,2*j+2,1,'#714039');
    for(let x of [36,42]){b(x,22,3,3,'#563934');b(x+1,25,1,5,'#563934');b(x-1,26,5,1,'#563934')}
    b(16,14,4,4,'#ce902a');
    g.fillStyle='#806342';g.font='6px monospace';g.fillText('MARA',32,38);
});
const hallClock=framed(walls.Hall,(b,g)=>g.drawImage(art.clock,18,7,27,27));
const glass=framed(walls.Bathroom,b=>{
    b(7,7,50,34,'#635f50');b(9,9,46,30,'#829c9c');
    for(let i=0;i<24;i++)b(12+i,34-i,3,1,'#abc2be');
});
const lonely=framed(drawing,b=>{b(41,21,5,8,'#cdbc97');b(41,29,5,1,'#74824c')});
function wallTexture(mx,my,vertical,rx,ry,z){
    if(inExtraRoom){
        if(vertical&&mx===0&&my===4)return conversation==='gone'?openRoom:closedRoom;
        return wallpaper;
    }
    if(vertical&&mx===hallDoor.x&&my===Math.floor(hallDoor.y))return round===3?closedHall:family;
    const name=room(player.x+rx*(z-.02),player.y+ry*(z-.02));
    if(name==='Hall'){
        if(vertical&&mx===0)return nightWindow;
        if(!vertical&&my===6){
            if(mx===10||mx===16)return family;
            if(mx===3||mx===15)return round===2?lonely:drawing;
            if(mx===12)return hallClock;
        }
        if(!vertical&&my===9&&[2,7,12,17,20].includes(mx))return nightWindow;
    }
    if(!vertical&&(my===0||my===15)){
        if(mx===14&&my===0)return glass;
        if([4,9,13,18,19].includes(mx))return nightWindow;
        if([2,8,15,20].includes(mx))return family;
    }
    if(vertical&&mx===0&&my===3)return drawing;
    return walls[name];
}
function updateMelody(){
    if(!melodyBuffer||conversation!=='waiting')return;
    if(!melody){
        melody=audio.createBufferSource();melody.buffer=melodyBuffer;melody.loop=true;
        melodyGain=audio.createGain();melodyPan=audio.createStereoPanner();
        melody.connect(melodyGain).connect(melodyPan).connect(audio.destination);
        melody.start();
    }
    const origin=inExtraRoom?radio:hallDoor;
    const dx=origin.x-player.x,dy=origin.y-player.y,d=Math.hypot(dx,dy);
    melodyPan.pan.setTargetAtTime((dy*Math.cos(player.a)-dx*Math.sin(player.a))/Math.max(.01,d),audio.currentTime,.05);
    melodyGain.gain.setTargetAtTime(inExtraRoom?.25:.22/(1+.38*d),audio.currentTime,.08);
}
function dialogue(text){
    spokenAt=clock;
    el('speech').textContent=text;
    el('hint').hidden=true;
}
// Keep a faint silhouette visible long enough to stop before the trap.
function forestOpacity(distance){
    return Math.min(.46,Math.max(0,(5.1-distance)*.16));
}
let watchingSince=null, forestSpoke=false;
document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&!forestSpoke)watchingSince=null;
});
function watchMara(distance,offset,approaching){
    if(document.hidden)return;
    const now=performance.now();
    if(!forestSpoke){
        if(offset>.65||forestOpacity(distance)<.05||approaching){
            watchingSince=null;
            return;
        }
        watchingSince??=now;
        if(now-watchingSince<15000)return;
        forestSpoke=true;
    }
    const elapsed=now-watchingSince-15000;
    const words=elapsed<4000?'how did you get here?':
        elapsed>=5000&&elapsed<10500?"does he know you're here?":'';
    if(el('speech').textContent!==words)el('speech').textContent=words;
}
function enterForest(){
    watchingSince=null;forestSpoke=false;
    round=4;inExtraRoom=false;clock=0;nextLaugh=4.5;
    silence();houseHum?.stop();houseHum?.disconnect();houseHum=null;
    Object.assign(player,{x:1.5,y:5.5,a:0});
    mara={x:36.07,y:3.3};source=mara;
    el('hint').hidden=true;el('speech').textContent='';
    canvas.setAttribute('aria-label','First-person view of the forest');
    canvas.focus();
}
function nearDoor(){
    return player.x>hallDoor.x-1.45&&Math.abs(player.y-hallDoor.y)<.83&&Math.cos(player.a)>.35;
}
function thirdRound(){
    updateMelody();
    const hint=el('hint');
    if(!inExtraRoom){
        hint.hidden=!nearDoor();
        if(hint.textContent!=='E · Open')hint.textContent='E · Open';
        return;
    }
    const since=clock-spokenAt;
    if(conversation==='waiting'&&canReach(mara,1.85)){
        melody?.stop();melody?.disconnect();
        conversation='first';dialogue('how did you get in here?');
    }else if(conversation==='first'&&since>=3.8){
        conversation='ask';dialogue('did he send you?');
    }else if(conversation==='ask'&&since>=1.6){
        hint.hidden=!canReach(mara,1.95);
        if(hint.textContent!=='E · ...')hint.textContent='E · ...';
    }else if(conversation==='leave'&&since>=2.4){
        const dx=mara.x-player.x,dy=mara.y-player.y;
        const facing=(dx*Math.cos(player.a)+dy*Math.sin(player.a))/Math.hypot(dx,dy);
        if(facing<0){
            conversation='gone';mara=null;dialogue('');
        }
    }
    if(conversation==='gone'&&player.x<exitDoor.x+.65&&Math.abs(player.y-exitDoor.y)<.48){
        enterForest();
    }
}
const player={...start};
let phase='menu',round=0,clock=0,nextLaugh=0,mara=null,source=null;
let audio,buffer,trapBuffer; const voices=new Set();
let humBuffer,houseHum;
async function loadSound(path){
    const response=await fetch(path);
    if(!response.ok)throw new Error(path);
    return audio.decodeAudioData(await response.arrayBuffer());
}
async function unlock(){
    audio??=new AudioContext(); await audio.resume();
    await Promise.allSettled([
        loadSound('../birthday/birthday.wav').then(b=>melodyBuffer=b),
        loadSound('mara-laugh.mp3').then(b=>buffer=b),
        loadSound('snap.wav?v=2').then(b=>trapBuffer=b),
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
function playSnap(){
    if(!trapBuffer)return;
    const effect=audio.createBufferSource();
    effect.buffer=trapBuffer;
    effect.connect(audio.destination);
    effect.onended=()=>effect.disconnect();
    effect.start();
}
function silence(){for(const v of voices)v.stop();voices.clear();}
let laughIndex=0;

function laugh(){
    if(!audio||!buffer||!source)return;
    // Each laugh keeps its own origin, even while the listener is moving.
    const decoy=round===2&&laughIndex%3===1&&Math.hypot(mara.x-player.x,mara.y-player.y)>4;
    const origin=decoy?chooseSpot(mara):source;
    laughIndex++;
    const v=audio.createBufferSource(),pan=audio.createStereoPanner(),gain=audio.createGain();
    v.buffer=buffer;v.connect(gain).connect(pan).connect(audio.destination);
    voices.add(v);v.onended=()=>{voices.delete(v);v.disconnect();gain.disconnect();pan.disconnect();};
    v.positionSound=()=>{
        const dx=origin.x-player.x,dy=origin.y-player.y,dist=Math.hypot(dx,dy);
        pan.pan.value=(dy*Math.cos(player.a)-dx*Math.sin(player.a))/Math.max(.01,dist);
        gain.gain.value=Math.min(decoy?.43:.95,1.8/(1+dist*.55));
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
    silence();laughIndex=0;round=n;phase='count';clock=0;nextLaugh=0;
    startHouseHum();
    Object.assign(player,start);
    mara=n<3?chooseSpot(mara):null;
    source=mara;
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
    if(phase!=='seek'||round===4)return;
    if(round<3){
        if(canReach(mara,1.45))begin(round+1);
        return;
    }
    if(!inExtraRoom&&nearDoor()){
        inExtraRoom=true;
        Object.assign(player,{x:2.3,y:4.4,a:0});
        mara={x:6.04,y:3.38};
        canvas.setAttribute('aria-label',"An empty room with a radio");
        clearNotice();el('hint').hidden=true;
    }else if(conversation==='ask'&&clock-spokenAt>=1.6&&canReach(mara,1.95)){
        conversation='leave';dialogue('please go back');
    }
    canvas.focus();
}
const trapDuration=2.7;
function finishGame(){
    releaseLandscape();
    phase='end';silence();clearNotice();document.querySelector('main').classList.remove('playing');el('hint').hidden=true;el('panel').hidden=false;
    if(document.pointerLockElement===canvas)document.exitPointerLock();
    el('panel').classList.add('ending');el('title').textContent="You've lost";
    el('start').hidden=true;el('next-video').hidden=false;el('title').focus();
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
    if(!screen.orientation?.lock)return;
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
    if(matchMedia('(pointer: coarse)').matches)enterGameScreen();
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
function houseProps(){
    return round===1?houseFirst:round===2?houseSecond:furnishings;
}
function move(dx,dy){
    const furniture=houseProps();
    const clearFloor=(x,y)=>inExtraRoom||round===4||furniture.every(([id,px,py,width])=>
        id==='toys'||(px-x)**2+(py-y)**2>Math.min(.78,width*.45)**2);
    const vacant=(x,y)=>clearFloor(x,y)&&(!inExtraRoom||!mara||Math.hypot(x-mara.x,y-mara.y)>.78)&&[-.16,.16].every(i=>[-.16,.16].every(j=>!wall(x+i,y+j)));
    if(vacant(player.x+dx,player.y))player.x+=dx;
    if(vacant(player.x,player.y+dy))player.y+=dy;
}
function update(dt){
    clock+=dt;
    if(phase==='trap'){
        if(clock>=trapDuration)finishGame();
        return;
    }
    if(phase==='count'){
        el('count').textContent=String(Math.min(10,1+Math.floor(clock/.34)))+'…';
        if(clock<3.4)return;
        phase='seek';clock=0;nextLaugh=.35;el('count').hidden=true;
        if(round<3)showNotice(room(player.x,player.y),'Find Mara');

    }
    if(phase!=='seek')return;
    player.a+=((+keys.has('arrowright'))-(+keys.has('arrowleft')))*2.05*dt;
    const f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))-stick.y;
    const s=Number(keys.has('d'))-Number(keys.has('a'))+stick.x;
    const c=Math.cos(player.a),t=Math.sin(player.a);
    const walkX=f*c-s*t,walkY=f*t+s*c;
    let pace=2.15;
    if(round===4){
        if(clock>=3&&!el('objective').textContent)showNotice('','Find Mara');
        const dx=mara.x-player.x,dy=mara.y-player.y;
        if(walkX*dx+walkY*dy>0){
            // Reach minimum speed just before the trap.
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
        const trapRange=2.94-1.55*offset*offset;
        if(offset<.94 && Math.hypot(dx,dy)<=trapRange){
            el('speech').textContent='';
            phase='trap';clock=0;drag=null;
            clearNotice();silence();playSnap();
            document.querySelector('main').classList.remove('playing');
            return;
        }
        const distance=Math.hypot(dx,dy);
        watchMara(distance,offset,walkX*dx+walkY*dy>.06*distance);
    }
    if(round===3){thirdRound();return;}
    if(clock>=nextLaugh&&buffer){laugh();nextLaugh=clock+4.8;}
    for(const v of voices)v.positionSound();
    if(round===4)return;
    el('hint').hidden=!canReach(mara,1.45);el('hint').textContent='E · Found you!';
    const location=room(player.x,player.y);
    if(location!==el('location').textContent)showNotice(location,'');
}
// A low-resolution silhouette on the forest floor, seen only after the sound.
function drawTrap(pan){
    if(pan<.56)return;
    const size=Math.min(W,H);
    ctx.save();
    ctx.globalAlpha=1;
    ctx.translate(Math.round(W/2),Math.round(H*(.72+1.08*(1-pan))));
    ctx.scale(size/147,size/147);
    const tremor=reducedMotion.matches?0:Math.max(0,1.52-clock)*.07*Math.sin(clock*45);
    ctx.rotate(-.15+tremor);
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    for(let y=-21;y<=27;y++){
        const half=Math.floor(55*Math.sqrt(1-((y-3)/24)**2));
        rect(-half,y,half*2,1,'#080b09');
    }
    for(let i=0;i<11;i++){
        const x=40+i*7,y=10+Math.floor(6*Math.sin(i*.7));
        rect(x,y,9,4,'#463e34');rect(x+2,y+1,5,2,'#101513');
    }
    rect(-47,2,94,8,'#332e29');
    rect(-41,3,79,2,'#716250');
    // Two dark serrated arcs with worn highlights.
    for(let row=0;row<2;row++){
        for(let x=-39;x<=39;x++){
            const arc=Math.floor(Math.sqrt(1-(x/40)**2)*30);
            const y=5-arc+row*(5+Math.round(arc*.21));
            const tooth=7-Math.abs((x+40)%10-5)*1.4;
            rect(x,y,1,8+Math.floor(tooth),'#241f1a');
            rect(x,y,1,4,row?'#716754':'#4d493e');
            rect(x,y,1,1,row?'#b4a68b':'#928266');
            rect(x,y+4,1,Math.floor(tooth),'#564a3d');
        }
    }
    for(const x of [-44,36]){
        rect(x,2,9,12,'#51483d');rect(x+2,4,4,4,'#151b17');
    }
    ctx.restore();
}
function render(){
    ctx.imageSmoothingEnabled=false;const cos=Math.cos(player.a),sin=Math.sin(player.a);
    const forest=round===4;
    const falling=phase==='trap';
    const progress=falling?Math.min(1,Math.max(0,(clock-.18)/1.16)):0;
    const pan=reducedMotion.matches?Number(progress>.5):progress*progress*(3-2*progress);
    const jolt=falling && !reducedMotion.matches && clock<.18
        ? Math.sin(clock*52)*Math.exp(-clock*17)*H*.067 : 0;
    const horizon=eyeLevel-Math.round(pan*H*1.08+jolt);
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
        const tex=wallTexture(mx,my,vertical,rx,ry,z);
        const top=horizon-1.01*focal/z,h=1.8*focal/z;
        ctx.drawImage(tex,Math.floor((edge-Math.floor(edge))*64),0,1,64,x,top,1,h);
        ctx.fillStyle='rgba(20,14,16,'+Math.min(.68,.06*z+(vertical?.10:0))+')';ctx.fillRect(x,top,1,h);
    }
    const house=houseProps();
    const scenery=forest?forestTrees:inExtraRoom?[['radio',radio.x,radio.y,.68,.44]]:house;
    const sprites=mara && phase!=='trap'?[...scenery,inExtraRoom?['seated',mara.x,mara.y,.57,.8]:['mara',mara.x,mara.y,.53,1.23]]:scenery;
    const visible=sprites.map(([id,x,y,w,h,lift=0])=>{
        const dx=x-player.x,dy=y-player.y;return {id,w,h,lift,z:dx*cos+dy*sin,side:dy*cos-dx*sin};
    }).filter(o=>o.z>.18).sort((a,b)=>b.z-a.z);
    const idleFrames=round===1?calmIdle:hurriedIdle;
    const idleTime=round===1?clock/1.3:clock*3;
    const idleFrame=idleFrames[reducedMotion.matches?0:Math.floor(idleTime)%idleFrames.length];
    for(const o of visible){
        if(forest){
            const distance=Math.hypot(o.z,o.side);
            const brightness=o.id==='mara'?forestOpacity(distance):1-distance/9;
            if(brightness<=0)continue;
            ctx.globalAlpha=Math.min(1,brightness);
        }
        const pic=o.id==='mara' && !forest?idleFrame:art[o.id];
        const scale=focal/o.z,w=o.w*scale,h=o.h*scale,left=W/2+o.side*scale-w/2,top=horizon+(.79-o.lift-o.h)*scale;
        for(let x=Math.max(0,Math.ceil(left));x<Math.min(W,left+w);x++)if(o.z<depth[x])
            ctx.drawImage(pic,Math.floor((x-left)/w*pic.width),0,1,pic.height,x,top,1,h);
    }
    if(forest){
        if(phase==='trap')drawTrap(pan);
        ctx.globalAlpha=1;
        const radius=Math.min(W,H)*.69;
        const spill=ctx.createRadialGradient(W/2,H*(.5+.19*pan),radius*.09,W/2,H*(.5+.19*pan),radius);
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
