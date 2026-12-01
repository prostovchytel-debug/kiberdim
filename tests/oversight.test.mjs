import test from 'node:test';
import assert from 'node:assert/strict';
import {editable,readable} from '../src/material-model.js';
import * as backend from '../supabase/functions/quiz/material-model.js';
import {readFileSync} from 'node:fs';
test('moderated material visible only to owner and admin; admin cannot edit foreign material',()=>{
 for(const m of [{editable,readable},backend]){
 const row={owner:'author',visibility:'public',moderation_blocked_at:'today'};
 const author={id:'author',role:'teacher'},admin={id:'moderator',role:'admin'},other={id:'other',role:'teacher'};
 assert.equal(m.readable(row,null),false);assert.equal(m.readable(row,other),false);assert.equal(m.readable(row,author),true);assert.equal(m.readable(row,admin),true);assert.equal(m.editable(row,admin),false);assert.equal(m.editable(row,author),true);
 }
});
test('oversight routes require server admin role; blocked tests cannot launch or continue',()=>{
 const s=readFileSync(new URL('../supabase/functions/quiz/index.ts',import.meta.url),'utf8');
 for(const action of ['oversightModerate','oversightTests','oversightTest','oversightSessions','oversightSession','oversightEvents'])assert.match(s,new RegExp("if\\(action==='"+action+"'\\)\\{\\s*admin\\(u\\);"));
 assert.match(s,/if\(t\.moderation_blocked_at\)fail/);
 assert.match(s,/if\(s\.moderated_at\)fail/);
});
