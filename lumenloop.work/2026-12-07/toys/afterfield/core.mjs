export function normalizeStroke(points,w,h){return points.map(p=>Number.isInteger(p.g)?{x:p.x/w,y:p.y/h,g:p.g}:{x:p.x/w,y:p.y/h})}
export function denormalizeStroke(points,w,h){return points.map(p=>Number.isInteger(p.g)?{x:p.x*w,y:p.y*h,g:p.g}:{x:p.x*w,y:p.y*h})}
export function currentAt(point,strokes,radius=90){let x=0,y=0,weight=0;for(const stroke of strokes){for(let i=1;i<stroke.length;i++){const a=stroke[i-1],b=stroke[i],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=point.x-mx,dy=point.y-my,d2=dx*dx+dy*dy;if(d2>radius*radius)continue;const len=Math.hypot(b.x-a.x,b.y-a.y)||1;const w=Math.exp(-d2/(radius*radius*.32));x+=(b.x-a.x)/len*w;y+=(b.y-a.y)/len*w;weight+=w}}return weight?{x:x/weight,y:y/weight,strength:Math.min(1,weight/2)}:{x:0,y:0,strength:0}}
export function weatherStroke(points,older,{steps=7,pull=5,radius=90}={}){return points.map((source,index)=>{let p={...source};for(let n=0;n<steps;n++){const c=currentAt(p,older,radius);p.x+=c.x*c.strength*pull;p.y+=c.y*c.strength*pull}return {...p,sourceX:source.x,sourceY:source.y,index}})}
export function gestureId(stroke,index=0){return Number.isInteger(stroke?.[0]?.g)?stroke[0].g:-(index+1)}
export function gestureCount(strokes){return new Set(strokes.map(gestureId)).size}
export function nextGestureId(strokes){return Math.max(0,...strokes.flatMap(s=>s.map(p=>Number.isInteger(p.g)?p.g:0)))+1}
export function tagGesture(strokes,g){return strokes.map(s=>s.map(p=>({...p,g})))}
export function retainGestures(strokes,max=12){const ids=[];strokes.forEach((s,i)=>{const id=gestureId(s,i);if(!ids.includes(id))ids.push(id)});const keep=new Set(ids.slice(-max));return strokes.filter((s,i)=>keep.has(gestureId(s,i)))}
export function safeStored(value){if(!Array.isArray(value))return[];const valid=value.filter(s=>Array.isArray(s)&&s.length>1).map(s=>s.filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1).slice(0,500)).filter(s=>s.length>1);return retainGestures(valid)}
export function clearPath(strokes,path,radius=34){if(path.length<1)return strokes;const r2=radius*radius;return strokes.flatMap(stroke=>{const pieces=[];let piece=[];for(const p of stroke){const cleared=path.some(q=>(p.x-q.x)**2+(p.y-q.y)**2<=r2);if(cleared){if(piece.length>1)pieces.push(piece);piece=[]}else piece.push(p)}if(piece.length>1)pieces.push(piece);return pieces})}

export function clearPaths(strokes,paths,radius=34){return paths.reduce((field,path)=>clearPath(field,path,radius),strokes)}
