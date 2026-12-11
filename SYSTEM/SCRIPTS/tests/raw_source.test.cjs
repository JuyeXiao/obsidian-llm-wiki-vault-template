const {test} = require('node:test');
const assert = require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=path.join(__dirname,'../../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const h=read('SYSTEM/SCRIPTS/datacore_helpers.md');
const label=vm.runInNewContext(h.slice(h.indexOf('function linkPath('),h.indexOf('function baseName('))+';rawSourceLabel');
test('raw directory labels agree for references and source paths',()=>{
    const example=read('ZETA/LITERATURE/Note-Taking Basics (example).md').match(/^reference: "(.+)"/m)[1];
    assert.equal(label(example),'Web Clips');
    for (const [dir,name] of Object.entries({Clippings:'Web Clips',Books:'Book Highlights',Podcasts:'Podcasts',Videos:'Videos',EverythingElse:'Other'})) {
        assert.equal(label({path:'INBOX/raw/'+dir+'/Sample.md'}),name);
        assert.equal(label(['[['+dir+'/Sample#Excerpt|Label]]']),name);
    }
    assert.equal(label('INBOX/raw/Custom/Books/Title'),'Other');
    for (const ref of [null, [], '[[Sample]]','[[Unknown/Sample]]','https://example.org/a','INBOX/raw/../wiki/Sample']) assert.equal(label(ref),null);
});
