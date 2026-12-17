/* Local preview only. Scope Web Storage to this document. */
(()=>{
 const vals=new Map(), raw=window.localStorage;
 const session=new Map(),raw2=window.sessionStorage;
 const fns={getItem(k){return this.get(String(k))??null},setItem(k,v){this.set(String(k),String(v))},removeItem(k){this.delete(String(k))},clear(){this.clear()},key(i){return [...this.keys()][i]??null}};
 for(const [k,fn] of Object.entries(fns)){
   const orig=Storage.prototype[k];
   Storage.prototype[k]=function(...args){return this===raw?fn.apply(vals,args):this===raw2?fn.apply(session,args):orig.apply(this,args)}
 }
 const desc=Object.getOwnPropertyDescriptor(Storage.prototype,'length')
 if(desc&&desc.configurable)Object.defineProperty(Storage.prototype,'length',{...desc,get(){return this===raw?vals.size:this===raw2?session.size:desc.get.call(this)}})
})()
