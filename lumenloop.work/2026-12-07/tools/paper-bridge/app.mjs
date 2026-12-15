import {layout,sheetSVG} from './layout.mjs';
const $=id=>document.getElementById(id);let source,iw,ih,loading=false;
function render(){
  if(!source)return;
  try{
    const p=layout(Number($('width').value),iw/ih,$('paper').value,Number($('overlap').value),$('orientation').value);
    $('paper-style').textContent=`@page{size:${p.pw}mm ${p.ph}mm;margin:0}`;
    $('status').textContent=`${p.cols} column${p.cols===1?'':'s'} × ${p.rows} row${p.rows===1?'':'s'} · ${p.tiles.length} sheet${p.tiles.length===1?'':'s'} · ${p.width.toFixed(0)} × ${p.height.toFixed(1)} mm finished`;
    $('map').setAttribute('aria-label',`Assembly map for a ${p.width.toFixed(0)} by ${p.height.toFixed(1)} millimetre poster, arranged as ${p.cols} columns by ${p.rows} rows on ${p.tiles.length} ${p.orientation} sheets`);
    $('comparison').textContent=`Portrait: ${p.counts.portrait} sheets · Landscape: ${p.counts.landscape} sheets. Using ${p.orientation}. Same poster size in either direction; Auto chooses fewer sheets (portrait on ties).`;
    $('resolution').textContent=`${Math.round(iw/(p.width/25.4))} pixels per printed inch. Enlarging a small image can look soft; inspect the PDF before printing.`;
    $('map').setAttribute('viewBox',`0 0 ${p.width} ${p.height}`);
    $('map').innerHTML=`<image href="${source}" width="${p.width}" height="${p.height}"/>`+p.tiles.map(t=>`<g>${t.c?`<rect x="${t.x}" y="${t.y}" width="${p.overlap}" height="${t.h}" fill="#df862f" opacity=".4"/>`:''}${t.r?`<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${p.overlap}" fill="#df862f" opacity=".4"/>`:''}<rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" fill="none" stroke="#263e38" stroke-width=".8"/><rect x="${t.x+3}" y="${t.y+3}" width="23" height="15" rx="2" fill="#fffaf0"/><text x="${t.x+6}" y="${t.y+14}" font-family="sans-serif" font-size="10" fill="#243a38">${t.label}</text></g>`).join('');
    const sheets=p.tiles.map(t=>sheetSVG(p,t,source));
    $('previews').innerHTML=sheets.map(s=>`<div class="sheet">${s}</div>`).join('');
    $('print-sheets').innerHTML=sheets.map(s=>`<div class="print-sheet" style="width:${p.pw}mm;height:${p.ph}mm">${s}</div>`).join('');
    $('print').disabled=loading;$('notice').textContent='';
  }catch(e){$('notice').textContent=e.message;$('print').disabled=true;$('print-sheets').replaceChildren();$('previews').replaceChildren();$('map').replaceChildren();$('map').setAttribute('aria-label','No printable assembly map');$('comparison').textContent='';$('resolution').textContent='';$('status').textContent='No printable layout — adjust the settings.';}
}
function demo(){if(source?.startsWith('blob:'))URL.revokeObjectURL(source);const c=document.createElement('canvas');c.width=1600;c.height=1200;const g=c.getContext('2d');g.fillStyle='#efe8d4';g.fillRect(0,0,1600,1200);g.strokeStyle='#284d46';g.lineWidth=65;g.beginPath();g.moveTo(-50,1050);g.bezierCurveTo(400,-700,1100,1900,1660,100);g.stroke();g.fillStyle='#d3623d';for(const [x,y,r]of[[1320,230,135],[400,880,160],[1100,1010,65]]){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}g.fillStyle='#243b37';g.font='bold 142px Georgia';g.fillText('MAKE ROOM',90,200);g.fillText('FOR ODD',90,365);g.fillText('IDEAS.',90,530);g.font='32px sans-serif';g.fillText('A SMALL PRINTER IS NOT A SMALL IMAGINATION.',90,1140);source=c.toDataURL('image/png');iw=c.width;ih=c.height;render();}
for(const id of ['width','paper','overlap','orientation'])$(id).addEventListener('input',render);
$('demo').onclick=demo;
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return;
 if(!['image/png','image/jpeg'].includes(file.type)||file.size>12*1024*1024){$('notice').textContent='Use a PNG or JPEG under 12 MB. Your previous image is unchanged.';$('file').value='';return;}
 loading=true;$('file').disabled=true;$('print').disabled=true;$('demo').disabled=true;const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();if(img.naturalWidth*img.naturalHeight>24000000)throw Error('Image exceeds 24 megapixels.');const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('Could not decode image.');const old=source;source=URL.createObjectURL(blob);if(old?.startsWith('blob:'))URL.revokeObjectURL(old);iw=c.width;ih=c.height;loading=false;render();}
 catch(e){loading=false;render();$('notice').textContent='Could not open that image. Your previous image is unchanged.';}
 finally{URL.revokeObjectURL(url);loading=false;$('file').disabled=false;$('demo').disabled=false;$('file').value='';}
};
$('print').onclick=()=>window.print();demo();
