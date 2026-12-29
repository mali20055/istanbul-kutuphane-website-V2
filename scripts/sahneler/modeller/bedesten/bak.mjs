import { io } from '../../glb.mjs';
const [f]=process.argv.slice(2); const d=await io.read(f);
for(const n of d.getRoot().listNodes()){ if(!n.getMesh())continue; for(const p of n.getMesh().listPrimitives()){const a=p.getAttribute('POSITION'),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],v=[];for(let i=0;i<a.getCount();i++){a.getElement(i,v);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}}
 console.log(n.getName(),n.getTranslation().map(q=>+q.toFixed(1)).join(),p.getMaterial().getName(),p.getIndices().getCount()/3,lo.map(q=>q.toFixed(1)).join(),hi.map(q=>q.toFixed(1)).join(), p.getMaterial().getEmissiveFactor().join(), p.getMaterial().getAlphaMode(), p.listSemantics().join());}}
