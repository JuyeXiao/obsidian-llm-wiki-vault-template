const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const h = fs.readFileSync(path.join(__dirname, '../datacore_helpers.md'), 'utf8');
const part = (a,b) => h.slice(h.indexOf(a), h.indexOf(b));
const code = part('function getLine(', 'function openTaskAtLine(') + part('function nextTaskContent(', 'function renderTaskStatus(');
async function click(body, text, status, peers = [], stale = false) {
    const t = { $id: 'sample:1', $file: 'Sample.md', $text: text, $status: status, $line: 1 };
    const notices = [];
    const dc = {core:{datastore:{load:()=>stale ? null : t}}, query:()=>[t,...peers],
        app:{vault:{getAbstractFileByPath:()=>({}), process: async (_, callback) => { body=callback(body); }}}};
    await vm.runInNewContext(code + '\ntoggleTask(t)', {t,dc, STATUS_CYCLE:JSON.parse(h.match(/const STATUS_CYCLE\s*=\s*(\[[^\]]+\])/)[1]),
        Notice:class { constructor(msg) { notices.push(msg); } }, DateTime:{now:()=>({toFormat:()=>'2026-01-05'})}});
    return {body,notices};
}
test('a stale, replaced, missing or ambiguous task leaves every byte intact', async () => {
    const row = '- [ ] Original task';
    for (const [body,peers,stale] of [
        ['# Note\n- [ ] Newly inserted\n'+row], ['# Note\n- [/] Original task'], ['# Note\n- [ ] Edited task'],
        ['# Note'], ['# Note\n'+row+'\n'+row], ['# Note\n'+row,[{$id:'sample:2',$text:'Original task'}]],
        ['# Note\n'+row,[],true]]) {
        const result = await click(body,'Original task',' ',peers,stale);
        assert.equal(result.body,body); assert.match(result.notices[0], /Refresh/);
    }
});
test('all four states preserve adjacent lines, indentation, trailing spaces and mixed endings', async () => {
    const prefix='# Note\r\n\t* [', suffix='  \r\n- [ ] Neighbor\n';
    let body=prefix+' ] Original task'+suffix, text='Original task';
    for (const [from,to] of [[' ','/'],['/','x'],['x','-'],['-',' ']]) {
        const result=await click(body,text,from);
        text='Original task'+(to==='x'?' ✅ 2026-01-05':'');
        body=prefix+to+'] '+text+suffix;
        assert.deepEqual(result.notices,[]); assert.equal(result.body,body);
    }
});
