const {test}=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'../../..',p),'utf8');
const h=read('SYSTEM/SCRIPTS/datacore_helpers.md');
for(const [name,size,initial] of [['Literature',10,'modified'],['Sources',15,'created']]) test(name+' keeps stable order with one key per filtered row',()=>{
    const m=read('HUB/MOC/'+name+' MOC.md');
    assert.ok(m.includes('return H.sortMocRows(out, sortKey, sortDir, titleOf)'));
    assert.match(m,new RegExp('PAGE_SIZE = '+size+';')); assert.ok(m.includes('"'+initial+'"'));
    const all=Array.from({length:47},(_,i)=>({p:{$path:'Dir'+(i%3)+'/Page'+i,$name:'Name'+(i%6),
        $mtime:i%5?'2026-02-0'+(1+i%3)+'T09:00':null,value:()=>i%4?'2026-01-0'+(1+i%5):null}}));
    const day=v=>v?v.slice(0,10):null;
    let calls=0;
    const sort=vm.runInNewContext(h.slice(h.indexOf('function sortMocRows('),h.indexOf('function fmtDate('))+';sortMocRows',{toDay:v=>{calls++;return day(v);}});
    for(const rows of [all,all.filter((_,i)=>i%2)]) for(const field of ['title','created','modified']) for(const dir of ['asc','desc']){
        calls=0;const got=sort(rows,field,dir,p=>{calls++;return p.$name});
        const key=p=>day(field==='created'?p.value('created'):p.$mtime);
        const ordered=rows.map(r=>r.p).sort((a,b)=>{
            let c;if(field==='title')c=a.$name.localeCompare(b.$name);
            else{const x=key(a),y=key(b);if(!x&&!y)return 0;if(!x)return 1;if(!y)return -1;c=x>y?1:x<y?-1:0;}
            return dir==='asc'?c:-c;
        });
        assert.deepEqual(Array.from(got,p=>p.$path),ordered.map(p=>p.$path));
        assert.deepEqual(got.slice(size,2*size),ordered.slice(size,2*size));assert.equal(calls,rows.length);
    }
});
