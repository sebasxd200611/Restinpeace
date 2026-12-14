// id, photo number (0 = original scene), object, focus in the photo, memory, outgoing paths
const trails = [
 ['entrada',0,'El borde de la carretera',50,54,['we used to walk home from here.','it took eleven minutes.'],[]],
 ['cruce',0,'Estrella amarilla',23,53,['you left it here so i could find the way.','i can see it from the road.'],[]],
 ['izquierda',0,'Bufanda roja',30,43,['i tied it here on the way up.','it was too warm to wear it.'],['puente','tronco']],
 ['derecha',0,'Huellas en el barro',48,55,[],['cerca','lago']],
 ['puente',1,'Tablas del puente',49,54,['one of the boards sounds different.','he always skipped that one.'],['arroyo','tocon']],
 ['arroyo',2,'Piedras del arroyo',56,53,['the little flat one was mine.','three skips. my best.'],['tunel']],
 ['tunel',3,'Entrada del túnel',51,50,['hello?','hello?','hello?','i only said it once.'],[]],
 ['tocon',4,'Anillos del tocón',61,55,['we counted seventeen.','then he stopped counting.'],[]],
 ['tronco',5,'Tronco caído',48,62,['he held my hand here.','i could get over it by myself.'],['casita','cuesta']],
 ['casita',6,'Ventana de la casita',55,34,['we drew the first map up there.','the middle path was my idea.'],[]],
 ['cuesta',7,'Sendero de subida',52,49,['wait for me','i want you to see it too'],['mirador']],
 ['mirador',8,'Banco frente al valle',55,72,[
   'see those two lights down there?',
   'the ones by the water?',
   'yeah. the one on the left is my kitchen.',
   'and the other one?',
   'yours, silly.',
   'we sat here until your mom turned hers off.',
   'i wish i knew it was our last time up here.'
 ],[]],
 ['cerca',9,'Alambre de la cerca',42,44,['his sweater caught on this.','his mom fixed it with blue thread.'],['columpio','cobertizo']],
 ['columpio',10,'Columpio',42,65,['push me higher','okay thats enough','thats enough'],[]],
 ['cobertizo',11,'Puerta de la caseta',55,46,[],['interior','mesa']],
 ['interior','interior','Interior de la caseta',50,45,['We used to make out here'],[]],
 ['mesa',12,'Vasos rosas',55,42,['he still brings two.','mine fills up when it rains.'],[]],
 ['lago',13,'Reflejo en el lago',48,52,['i can still see the trees in the water','i cant see myself anymore'],['bote','abedul']],
 ['bote',14,'Interior del bote',52,54,['we never took it out.','we just sat in it and talked.'],[]],
 ['abedul',15,'Corazón en el árbol',52,51,['he did this while i was looking away.','it used to be smaller.'],['parada']],
 ['parada',16,'Señal de autobús',34,25,['someone put my picture up across the road.','there was still tape on the glass.'],[]]
];
const byId = new Map(trails.map(row=>[row[0],row]));
const memory = document.querySelector('#memory');
const detail = memory.querySelector('img');
const words = memory.querySelector('p');
let page=0;
function arrow(scene,id,kind){
    const link=document.createElement('a');
    link.href='#'+id;
    link.className='forest-arrow arrow-'+kind;
    link.setAttribute('aria-label',(kind==='back'?'Volver a ':'Ir a ')+byId.get(id)[2]);
    scene.append(link);
}
for(const [id,photo,label,x,y,,paths] of trails){
    let scene=document.getElementById(id);
    if(photo){
        scene=document.createElement('section');
        scene.id=id;
        scene.className='forest-scene';
        scene.tabIndex=-1;
        scene.hidden=true;
        scene.setAttribute('aria-label',label);
        const img=new Image(288,192);
        img.src='photos/'+photo+'.jpg';
        img.alt=label;
        scene.style.setProperty('--forest-photo','url("'+img.src+'")');
        scene.append(img);
        arrow(scene,trails.find(row=>row[6].includes(id))[0],'back');
        document.querySelector('main').append(scene);
    }
    const img=scene.firstElementChild;
    if(photo || id==='cruce')img.style.objectPosition=x+'% '+y+'%';
    if(id==='cobertizo'){
        arrow(scene,'interior','in');
        arrow(scene,'mesa','right');
        continue;
    }
    if(id==='derecha'){
        arrow(scene,'cerca','left');
        arrow(scene,'lago','right');
        continue;
    }
    const spot=document.createElement('button');
    spot.className='find';
    spot.append(drawFind(id));
    spot.type='button';
    spot.setAttribute('aria-label','Examinar: '+label);
    spot.setAttribute('aria-haspopup','dialog');
    let focusX=x,focusY=y;
    if(id==='interior'){
        focusX=41;focusY=73;
        img.style.objectPosition='50% 68%';
        spot.setAttribute('aria-label','Examinar la linterna');
        function revealEye(){
            if(!scene.contains(spot) || spot.classList.contains('eye'))return;
            focusX=x;focusY=y;
            img.style.objectPosition='50% 45%';
            spot.classList.add('eye');
            position();
        spot.setAttribute('aria-label','Mirar por la rendija de la caseta');
        spot.innerHTML='<svg aria-hidden="true" width="38" height="26" viewBox="0 0 38 26"><path d="M2 13 Q17 -6 36 12 Q21 32 2 13Z" fill="#141213" stroke="currentColor" stroke-width="2"/><circle cx="19" cy="13" r="8" fill="currentColor"/><circle cx="19" cy="13" r="4"/><circle cx="21" cy="11" r="1.5" fill="white"/></svg>';
        }
        memory.addEventListener('close',()=>{
            if(memory.dataset.scene===id)revealEye();
        });
    }
    scene.append(spot);
    // Match the visible crop at every aspect ratio.
    const position=()=>{
        if(scene.hidden)return;
        const w=img.clientWidth,h=img.clientHeight,scale=Math.max(w/288,h/192);
        const [ax,ay]=getComputedStyle(img).objectPosition.split(' ').map(parseFloat);
        const px=w*ax/100+288*scale*(focusX-ax)/100;
        const py=h*ay/100+192*scale*(focusY-ay)/100;
        spot.style.left=Math.max(28,Math.min(w-28,px))+'px';
        spot.style.top=(img.getBoundingClientRect().top+Math.max(24,Math.min(h-24,py)))+'px';
    };
    new ResizeObserver(position).observe(img);
    spot.onclick=()=>{
        history.pushState({scene:id,inspect:true,eye:spot.classList.contains('eye')},'');
        openMemory(id);
    };
    paths.forEach((next,i)=>arrow(scene,next,paths.length===1?'in':i?'right':'left'));
}
// Render the shed photo at the resolution of an old game thumbnail.
const figure = new Image();
figure.onload = () => {
    const frame = document.createElement('canvas');
    frame.width = frame.height = 224;
    const ctx = frame.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(figure, 0, 0, frame.width, frame.height);
    const lowRes = frame.toDataURL('image/jpeg', .60);
    if (memory.classList.contains('inside')) detail.src = lowRes;
    figurePreview = lowRes;
};
let figurePreview = 'photos/figure.png';
figure.src = figurePreview;

let figureSeen=false;
function openMemory(id){
    const [, ,label,x,y,lines]=byId.get(id);
    const inside=id==='interior' && history.state?.eye;
    memory.classList.toggle('lamp',id==='interior' && !inside);
    memory.classList.toggle('empty-view',Boolean(inside && figureSeen));
    if(inside)figureSeen=true;
    memory.dataset.scene=id;
    memory.classList.toggle('inside',Boolean(inside));
    memory.setAttribute('aria-label',inside?'Interior de la caseta':'Recuerdo');
    detail.src=inside?figurePreview:document.getElementById(id).firstElementChild.src;
    detail.alt=inside?'Una figura en blanco y negro emerge de la oscuridad. Pulsa para apartarte.':label;
    detail.style.objectPosition=detail.style.transformOrigin=x+'% '+y+'%';
    memory.classList.toggle('overlook',id==='mirador');
    page=0;
    words.hidden=inside;
    words.textContent=lines[0]??"";
    memory.querySelector('button').onclick=()=>{
        if(++page>=lines.length){history.back();return;}
        words.textContent=lines[page];
        words.classList.toggle('reply',id==='mirador' && (page===1||page===3));
    };
    words.classList.remove('reply');
    if(memory.classList.contains('empty-view'))detail.alt='Solo oscuridad.';
    memory.showModal();
    document.getElementById('forest-beat').volume=inside ? 0 : (id==='mirador' ? .12 : .4);
}
detail.addEventListener('animationend',event=>{
    if(event.animationName==='vanish' && memory.open && history.state?.eye) history.back();
});
memory.oncancel=e=>{e.preventDefault();history.back()};
