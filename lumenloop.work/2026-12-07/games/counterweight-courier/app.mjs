import {levels,initial,floor,load,delivered,won,actions,apply,moveReason,direction} from './sim.mjs';
const $=s=>document.querySelector(s);let index=0,state=initial(levels[0]),history=[];
levels.forEach((l,k)=>$('#level').add(new Option(`${k+1}. ${l.title}`,k)));
function announce(text){$('#status').textContent=text;}
function render(){
 const level=levels[index],available=actions(level,state),complete=won(level,state);
 $('#title').textContent=level.title;$('#note').textContent=level.note;
 renderTextBoard(level);
 $('#balance').textContent=`A: ${load(level,state,'A')} · B: ${load(level,state,'B')}`;
 $('#action-count').textContent=`Actions: ${history.length}`;
 $('#finish-count').textContent=complete?`Completed in ${history.length} actions.`:'';
 $('#release').disabled=complete||!available.some(a=>a.type==='move');$('#release').textContent=direction(level,state)>0?'Release · A ↑ B ↓':direction(level,state)<0?'Release · A ↓ B ↑':'Release · balanced';
 $('#undo').disabled=!history.length;$('#win').hidden=!complete;$('#next').hidden=index===levels.length-1;
 $('#goals').replaceChildren(...level.items.flatMap((i,k)=>{if(!i.goal)return [];const e=document.createElement('span');e.className='goal';e.textContent=`${delivered(level,state,k)?'✓':'○'} ${i.name} → ${i.goal}`;return [e];}));
 const board=$('#board');board.replaceChildren();
 const itemButton=(k,inCar,side)=>{const item=level.items[k],b=document.createElement('button');b.className='parcel'+(!item.goal?' ballast':'')+(delivered(level,state,k)?' done':'');b.dataset.item=item.id;b.dataset.action=inCar?'unload':'load';b.dataset.side=side;
 b.textContent=`${item.name} · ${item.weight}`;const small=document.createElement('small');small.textContent=item.goal?`→ ${item.goal}${delivered(level,state,k)?' ✓':''}`:'ballast';b.append(small);
 b.setAttribute('aria-label',`${inCar?'Unload':'Load'} ${item.name}, weight ${item.weight}${item.goal?', destination '+item.goal:''}, ${inCar?side+floor(state,side):state.places[k]}`);
 const action={type:inCar?'unload':'load',side,k};b.disabled=complete||!available.some(a=>a.type===action.type&&a.side===side&&a.k===k);b.onclick=()=>act(action);return b;};
 for(let f=4;f>=0;f--){const row=document.createElement('div');row.className='floor';row.dataset.floor=f;
 for(const [part,side] of [['shelf','A'],['shaft','A'],['label',''],['shaft','B'],['shelf','B']]){
  const box=document.createElement('div');box.className=part==='label'?'floor-label':`${part} ${side.toLowerCase()}`;
  if(part==='label')box.textContent=f;
  if(part==='shelf')level.items.forEach((i,k)=>{if(state.places[k]===side+f)box.append(itemButton(k,false,side));});
  if(part==='shaft'&&floor(state,side)===f){const car=document.createElement('div');car.className=`car ${side.toLowerCase()}`;car.dataset.car=side;const label=document.createElement('div');label.className='car-label';label.textContent=`${side} · ${load(level,state,side)}`;const slots=document.createElement('div');slots.className='slots';slots.textContent=`${state.places.filter(p=>p===side).length}/2 slots`;car.append(label,slots);level.items.forEach((i,k)=>{if(state.places[k]===side)car.append(itemButton(k,true,side));});if(!state.places.includes(side)){const e=document.createElement('span');e.className='empty';e.textContent='empty';car.append(e);}box.append(car);}
  row.append(box);
 }board.append(row);}
}
function renderTextBoard(level){
 $('#positions').textContent=`Lift A is at floor ${floor(state,'A')}; lift B is at floor ${floor(state,'B')}.`;
 const cargo=place=>level.items.flatMap((item,k)=>state.places[k]===place?[`${item.name} (weight ${item.weight}; ${item.goal?'deliver to '+item.goal:'ballast'})`]:[]).join('; ')||'empty';
 const rows=[];
 for(let f=4;f>=0;f--){
  const row=document.createElement('tr'),heading=document.createElement('th');heading.scope='row';heading.textContent=String(f);row.append(heading);
  for(const side of ['A','B']){
   const cell=document.createElement('td');cell.dataset.address=side+f;
   const shelf=document.createElement('p');shelf.textContent=`${side}${f} shelf: ${cargo(side+f)}.`;cell.append(shelf);
   const lift=document.createElement('p');lift.textContent=floor(state,side)===f?`Lift ${side} here: ${cargo(side)}. ${state.places.filter(p=>p===side).length}/2 slots occupied.`:`Lift ${side} is at floor ${floor(state,side)}.`;cell.append(lift);row.append(cell);
  }rows.push(row);
 }$('#text-board').replaceChildren(...rows);
}
function act(a){const level=levels[index],next=apply(level,state,a);if(!next)return;history.push(state);state=next;render();announce(won(level,state)?`All deliveries are on their shelves. Job complete in ${history.length} actions.`:a.type==='move'?`Lifts stopped at A${state.height} and B${4-state.height}. ${moveReason(level,state)}`:`${level.items[a.k].name} ${a.type==='load'?'loaded':'unloaded'}. ${moveReason(level,state)}`);
 // Rendering replaces parcel buttons; return focus to the same parcel when possible.
 if(a.k!==undefined){const item=level.items[a.k];const b=document.querySelector(`[data-item="${item.id}"]`);if(b&&!b.disabled)b.focus();else $('#undo').focus();}
}
function reset(){state=initial(levels[index]);history=[];render();announce(`Lifts start at A${floor(state,'A')} and B${floor(state,'B')}. Load a parcel and a counterweight, then release the brake.`);}
$('#release').onclick=()=>act({type:'move'});$('#undo').onclick=()=>{if(history.length){state=history.pop();render();announce(`Undone. ${history.length} actions so far. ${moveReason(levels[index],state)}`);}};
$('#reset').onclick=reset;$('#level').onchange=()=>{index=+$('#level').value;reset();};$('#next').onclick=()=>{if(index<levels.length-1){index++;$('#level').value=index;reset();$('#title').scrollIntoView({block:'nearest'});}};reset();
