import test from 'node:test'
import assert from 'node:assert/strict'
import {rows,goals,margin,sum,rate} from '../stats.js'
const db={elo:1500,k:32,players:['a','b','c'].map(id=>({id})),events:[]}
const match=(a,b,x,y)=>({a,b,x,y})
const win=match('a','b',2,0),draw=match('b','a',1,1)
test('Elo chính xác, bảo toàn tổng điểm',()=>{
 const [a,b]=rows(db,[win])
 assert.equal(a.elo,1516);assert.equal(b.elo,1484)
 const ps=rows(db,[win,draw])
 assert.equal(sum(ps,p=>p.elo),3000)
 assert.ok(Math.abs(ps[0].elo-(1516+32*(.5-1/(1+10**(-32/400)))))<1e-9)
 assert.equal(ps[0].peak,1516)
 assert.equal(ps[0].line.length,2)
})
test('Điểm, bàn thắng, chuỗi trận và thứ tự',()=>{
 const ms=[win,draw,win,win,match('b','a',2,0)]
 const [a]=rows(db,ms)
 assert.deepEqual([a.pts,a.best,a.shut,a.unbeaten,a.g,a.c,a.gd,a.avg],[10,2,2,4,7,3,4,1.4])
 assert.equal(sum(ms,goals),10);assert.equal(margin(draw),0)
 assert.equal(rows(db,ms,{points:[2,1,0]})[0].pts,7)
 assert.equal(rate(0,0),0)
})
test('Đối đầu khi bằng điểm và hiệu số',()=>{
 const ps=rows(db,[match('b','a',1,0),match('a','c',2,0),match('b','c',0,0),match('a','c',0,0)])
 assert.deepEqual(ps.map(p=>p.id),['b','a','c'])
})
