const {test}=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const fs=require('node:fs'), path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'../../..',p),'utf8');
const h=read('SYSTEM/SCRIPTS/datacore_helpers.md');
const hooks=h.slice(h.indexOf('function tagMatches('),h.indexOf('function linkPath('));
const boards={area:h.slice(h.indexOf('function AreaDashboard()')),project:read('SYSTEM/TEMPLATE/FORMAT/template_project.md'),contact:read('SYSTEM/TEMPLATE/FORMAT/template_contact.md')};
for (const [kind,board] of Object.entries(boards)) test(kind+' queries scoped tags and preserves group membership and order',()=>{
    const tag='#'+kind+'/sample';
    const tasks=['','/child','','s','/two','',null].map((suffix,i)=>({$id:i,$tags:suffix===null?[]:[tag+suffix],$status:[' ','/','x',' ','-',' ',' '][i],$file:(i===5?'SYSTEM/':'PARA/')+'Sample.md'}));
    const dc={useMemo:f=>f(),useQuery:q=>{
        if(q.type==='id'){ assert.equal(q.value,'');return []; }
        assert.deepEqual(JSON.parse(JSON.stringify(q)),{type:'and',elements:[{type:'typed',value:'task'},{type:'tagged',value:tag}]});
        return tasks.filter(t=>t.$tags.some(s=>s===tag||s.startsWith(tag+'/')));
    }};
    const load=vm.runInNewContext(hooks+';useTaggedTasks',{dc});
    assert.deepEqual(Array.from(load(null)),[]);
    assert.match(board, /(?:H\.)?useTaggedTasks\(tag\)/);
    const section=board.match(/for \(let i = 0; i < allTasks\.length; i\+\+\) \{[\s\S]*?\n\s*?}/)[0];
    const run=new Function('allTasks','const done=[],ongoing=[],tasks=[];'+section+';return [ongoing,done,tasks].map(g=>g.map(t=>[t.$id,t.$status]));');
    assert.deepEqual(run(load(tag)),kind==='project'?[[],[],[[0,' '],[1,'/']]]:[[[0,' '],[1,'/'],[4,'-']],[[2,'x']],[]]);
});
