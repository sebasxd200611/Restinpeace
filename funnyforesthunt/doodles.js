// One little Paint drawing per collectible. Render at native icon resolution.
function drawFind(id){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=48;
    canvas.setAttribute('aria-hidden','true');
    const c=canvas.getContext('2d');
    const yellow='#fff228',pink='#ff55ac',red='#ff3236',blue='#47dfff',green='#6ee936',tan='#f2ae54',purple='#ad79ff',ink='#180e19';
    function pen(d,fill,stroke=ink,width=2){
        const path=new Path2D(d);
        c.lineJoin='round';c.lineCap='round';
        if(fill){c.fillStyle=fill;c.fill(path)}
        c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path);
    }
    function smile(x,y){
        c.save();c.translate(x,y);
        pen('M-4 -3v2 M3 -4v3 M-5 2Q0 8 5 1');
        c.restore();
    }
    switch(id){
    case 'entrada':
        pen('M20 16L26 15 45 43 3 41Z','#9998ae');
        pen('M23 19v4 M23 28l1 3 M24 36v4',null,yellow);
        pen('M8 19l1-14 29 1 1 12Z',green);pen('M14 12L31 11M26 8l6 3-5 4');break;
    case 'cruce':
        pen('M24 2L30 16 46 18 33 28 37 44 23 35 9 43 13 27 2 15 18 16Z',yellow);smile(23,24);break;
    case 'izquierda':
        pen('M11 13Q21 1 35 10L34 19 42 36 31 40 24 21 20 44 8 41 14 20Z',red);
        pen('M14 20L32 14M10 36L20 38M31 35l8-4',null,pink,3);
        pen('M10 41l-1 4M15 43v3M34 40l1 3M39 38l2 3',null,red);break;
    case 'puente':
        pen('M3 21L37 8 45 24 10 38Z',tan);
        pen('M11 24l1 1M36 18v1M16 26l16-7M19 29l5-2');break;
    case 'arroyo':
        pen('M4 29Q4 16 19 17Q31 13 37 27L31 33 10 34Z',purple);smile(20,25);
        pen('M5 39q7-5 15 0t17-1M36 15l5-6M40 20l5-1',null,blue,3);break;
    case 'tunel':
        pen('M3 38Q3 6 25 7Q46 6 45 38Z','#bcb6d4');pen('M11 37Q10 17 24 16Q38 16 37 37Z',ink);
        pen('M20 24v3M29 23v3',null,yellow,3);break;
    case 'tocon':
        pen('M9 15L38 15 43 38Q24 47 4 37Z','#b56634');pen('M8 16C3 0 42 3 39 16C38 28 10 26 8 16Z',tan);
        pen('M24 15q8 1 4-3t-12 2q-1 9 17 3M13 29l-2 7M30 28v10');break;
    case 'tronco':
        pen('M7 22L34 10Q44 10 45 24L16 38Z','#bd6b34');pen('M7 22Q-3 29 8 39Q20 42 18 31Q16 20 7 22Z',tan);
        pen('M21 22L16 8Q28 5 26 18L36 8Q42 18 21 22Z',green);break;
    case 'casita':
        pen('M9 37L8 16 39 17 38 37Z',tan);pen('M3 18L22 4 44 19Z',red);
        pen('M17 22L30 21 31 32 16 33Z',blue);pen('M24 22v10M17 27h13M14 38v7M21 38v7M14 41h6');break;
    case 'cuesta':
        pen('M2 39L15 14 24 25 33 6 46 39Z',green);
        pen('M19 40Q32 32 26 29Q22 26 34 16Q27 26 33 30L29 40Z',yellow);break;
    case 'mirador':
        pen('M9 30L7 43M38 30L40 43M12 15v16M35 14v18',null,tan,3);
        pen('M5 16L40 14 41 24 6 25ZM6 28L41 27 45 33 3 34Z',tan);
        pen('M24 18C1 4 22 0 24 7C31 -3 43 6 24 18Z',pink);break;
    case 'cerca':
        pen('M6 9L12 7 14 43 8 44ZM36 6L42 4 40 42 34 43Z',tan);
        pen('M3 16l42-3M4 31l40-3M22 15l5 14M29 14l-5 16',null,'#dddde5');
        pen('M17 16q4 14 9 0t3 12q4 8-6 11',null,blue,3);break;
    case 'columpio':
        pen('M21 2L23 18',null,yellow,3);
        pen('M23 13C-2 14 3 49 25 44C49 42 43 11 23 13Z','#645486');
        pen('M23 21C11 21 13 40 26 36C37 34 34 19 23 21Z',ink);
        pen('M11 23l4-5M30 40l5-4',null,'white');break;
    case 'interior':
        pen('M29 12L29 4M36 15L43 7M40 21L46 19',null,yellow,3);
        pen('M4 36L22 17 32 28 13 45Z',pink);
        pen('M15 17L26 9 39 23 31 33 23 30Z',purple);
        pen('M25 10Q30 5 38 16Q44 24 37 24Q26 19 25 10Z',yellow);
        pen('M15 31l4-4',null,'white',3);break;
    case 'mesa':
        pen('M2 15L22 14 19 39 7 38ZM24 10L45 11 39 36 28 35Z',pink);
        pen('M4 18L20 17M26 13L43 14',null,'white');smile(13,26);smile(35,23);break;
    case 'lago':
        pen('M15 20Q0 4 21 3Q11 16 30 18Q26 24 15 20Z',yellow);
        pen('M4 26q6-5 13 0t14 0q5-4 13 0M6 34q5-5 13 0t12 0q6-5 10 0M14 41l17 1',null,blue,3);break;
    case 'bote':
        pen('M3 26L45 23 37 36 11 38Z',red);pen('M14 26L32 6 39 12 18 27Z',tan);
        pen('M6 42q6-5 13 0t14 0l9-2',null,blue,3);break;
    case 'abedul':
        pen('M23 43C17 36 -9 18 9 8Q17 3 23 16C37 -10 61 17 23 43Z',pink);smile(23,24);break;
    case 'parada':
        pen('M23 30v15',null,'white',3);pen('M10 4L39 5 38 32 9 33Z',blue);
        pen('M15 11L33 10 34 26 14 27Z',yellow);pen('M18 16h12M17 24v4M30 24v4');break;
    }
    return canvas;
}
