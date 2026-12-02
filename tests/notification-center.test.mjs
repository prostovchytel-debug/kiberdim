import test from 'node:test';
import assert from 'node:assert/strict';
import {unreadCount,visibleNotices,noticeBellMarkup,noticeListMarkup,announcementMarkup} from '../src/notification-center.js';
const rows=[{event_key:'a',kind:'assignment',title:'<script>',body:'<b>Дані</b>',occurred_at:'2026-12-02T10:00:00Z',read:false},{event_key:'b',kind:'announcement',title:'Повідомлення',body:'Текст',occurred_at:'2026-12-02T10:00:00Z',read:true}];
test('unread filter and count',()=>{assert.equal(unreadCount(rows),1);assert.deepEqual(visibleNotices(rows,'unread').map(e=>e.event_key),['a']);});
test('bell only for unlocked authenticated profile',()=>{assert.equal(noticeBellMarkup(null),'');assert.equal(noticeBellMarkup({must_change:true}),'');assert.match(noticeBellMarkup({role:'teacher'}),/kdNoticeOpen/);});
test('safe text and per item read',()=>{const h=noticeListMarkup(rows);assert.ok(h.includes('&lt;script&gt;'));assert.ok(h.includes('&lt;b&gt;Дані&lt;/b&gt;'));assert.ok(!h.includes('<script>'));assert.ok(h.includes('data-act="kdNoticeRead" data-key="a"'));assert.ok(!h.includes('data-act="kdNoticeRead" data-key="b"'));});
test('compose is admin only and empty/read all behavior',()=>{assert.ok(!noticeListMarkup(rows).includes('kdNoticeCompose'));assert.ok(noticeListMarkup(rows,{admin:true}).includes('kdNoticeCompose'));assert.ok(noticeListMarkup([],{filter:'unread'}).includes('Усе прочитано!'));assert.ok(announcementMarkup().includes('maxlength="600"'));});

test('only read notifications can be dismissed; bulk control appears only with read items',()=>{const h=noticeListMarkup(rows);assert.ok(h.includes('data-act="kdNoticeDismiss" data-key="b"'));assert.ok(!h.includes('data-act="kdNoticeDismiss" data-key="a"'));assert.ok(h.includes('kdNoticeDismissAll'));assert.ok(!noticeListMarkup(rows.filter(x=>!x.read)).includes('kdNoticeDismissAll'));assert.ok(!noticeListMarkup(rows,{filter:'unread'}).includes('data-act="kdNoticeDismiss" data-key="b"'));});
