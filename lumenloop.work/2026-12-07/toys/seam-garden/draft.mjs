import {inks} from './pattern.mjs';
export const DRAFT_KEY='seam-garden-draft-v1';
export function decodeDraft(raw){
 const doc=JSON.parse(raw);
 if(doc?.version!==1||!Array.isArray(doc.strokes)||doc.strokes.length>2000)throw Error('Invalid draft');
 let total=0;
 for(const s of doc.strokes){
  if(!inks.includes(s.color)||!Number.isFinite(s.width)||s.width<2||s.width>22||!Array.isArray(s.points)||!s.points.length||s.points.length>4000)throw Error('Invalid stroke');
  total+=s.points.length;if(total>200000)throw Error('Draft too large');
  for(const p of s.points)if(!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n)||n< -720||n>960))throw Error('Invalid point');
 }
 return doc.strokes.map(({color,width,points})=>({color,width,points}));
}
export function encodeDraft(strokes){return JSON.stringify({version:1,strokes});}
