import {read} from './archive.mjs';
import assert from 'node:assert/strict';

// A single contemporaneous, full desktop preview per saved version.
// Exclude inspections that zoom the viewport or temporarily change the drawing.
const previews={
 experimental:[48871,208352,297832,339545,385723],
 control:[115228,153971,212763,264827,312680,360971,389545]
};
export function history(group){
 const events=read('archive/md-001/'+group+'/events.json');
 const writes=events.filter(e=>e.tool==='lab_file'&&e.snapshot);
 assert.equal(writes.length,previews[group].length);
 return writes.map((write,i)=>{
  const shot=events.find(e=>e.ms===previews[group][i]);
  assert(shot?.success&&shot.tool==='lab_preview'&&shot.args.path===write.args.path);
  assert(shot.ms>write.ms&&shot.ms<(writes[i+1]?.ms??Infinity));
  assert(shot.args.width>=1000&&shot.args.width/shot.args.height<1.7);
  assert(!JSON.parse(shot.response).errors.length);
  return {ms:write.ms,file:write.args.path,sourceHash:write.snapshot,previewMs:shot.ms,
    image:'evidence/'+group+'/'+shot.snapshot,previewHash:shot.snapshot.slice(0,-4)};
 });
}
