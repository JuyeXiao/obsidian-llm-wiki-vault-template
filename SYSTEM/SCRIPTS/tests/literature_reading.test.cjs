const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const moc=fs.readFileSync(path.join(__dirname,'../../../HUB/MOC/Literature MOC.md'),'utf8');
const cut=(a,b)=>moc.slice(moc.indexOf(a),moc.indexOf(b));
const setup=cut('const defaults =','  function SortHeader(');
const paging=cut('  function lastPage(','  function pageTable(');
function mount(vault, leaf, count, months) {
    const dc={app:{vault},useQuery:()=>[],useState:initial=>[initial(),()=>{}],useRef:current=>({current}),useEffect:fn=>fn()};
    return new Function('dc','leaf','filtered','months','const QPATH="ZETA/LITERATURE", PAGE_SIZE=10;'+setup+paging+
        'return {update, filter, onSort, read:()=>latest.current}; } return LiteratureReader({leaf});')(dc,leaf,{length:count},months);
}
test('returning to one pane restores its filters, sort and independent list/month pages',()=>{
    const vault={},left={},right={};
    let r=mount(vault,left,32,null);
    r.filter({q:'Reading',platform:'Web Clips',cluster:'Productivity'});r.onSort('title');
    r.update({view:'month',pages:{list:2,'2026-01':1}});
    r=mount(vault,left,32,new Map([['2026-01',Array(11)]]));
    assert.deepEqual(r.read(),{q:'Reading',cluster:'Productivity',platform:'Web Clips',sortKey:'title',sortDir:'asc',view:'month',pages:{list:2,'2026-01':1}});
    assert.equal(mount(vault,right,32,null).read().q,'');
    assert.equal(mount({},left,32,null).read().platform,null);
    r=mount(vault,left,12,new Map([['2026-01',Array(3)]]));assert.deepEqual(r.read().pages,{list:1,'2026-01':0});
    r.filter({q:'absent'});assert.deepEqual(r.read().pages,{});
});
