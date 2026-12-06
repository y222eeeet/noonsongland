import test from 'node:test';
import assert from 'node:assert/strict';
import {createKickTimingGame,targetPosition,kickZone,kickSuccessReady} from '../src/game/classroom-kick-v2-timing.js';
test('marker traverses ankle to knee and back without time-dependent frame accumulation',()=>{
 assert.equal(targetPosition(0),0);assert.equal(targetPosition(900),1);assert.equal(targetPosition(1800),0);assert.equal(targetPosition(450),.5);
});
test('press locks the hit; repeated input and contact cannot consume extra lives',()=>{
 const game=createKickTimingGame();assert.equal(game.stop(.9),true);assert.equal(game.stop(.5),false);assert.equal(game.state.position,.9);assert.equal(game.contact().zone,'knee');assert.equal(game.contact(),null);assert.equal(game.state.misses,1);
});
test('three misses end in failure and cannot retry or award success afterwards',()=>{
 const game=createKickTimingGame();for(let i=0;i<3;i++){assert.equal(game.stop(i%2?.1:.9),true);const hit=game.contact();assert.equal(hit.misses,i+1);assert.equal(hit.phase,i===2?'failure':'reaction');if(i<2)assert.equal(game.retry(),true);}
 assert.equal(game.retry(),false);assert.equal(game.stop(.5),false);
});
test('shin succeeds on each of the three allowed attempts',()=>{
 for(let attempt=1;attempt<=3;attempt++){const game=createKickTimingGame();for(let i=1;i<attempt;i++){game.stop(0);game.contact();game.retry();}game.stop(.5);assert.equal(game.contact().phase,'success');assert.equal(game.retry(),false);assert.equal(game.stop(0),false);}
 assert.equal(kickZone(.25),'shin');assert.equal(kickZone(.7),'shin');
});

test('success holds the contact pose for two full seconds before the ending',()=>{
 assert.equal(kickSuccessReady(null,9999),false);
 assert.equal(kickSuccessReady(600,2599),false);
 assert.equal(kickSuccessReady(600,2600),true);
});
