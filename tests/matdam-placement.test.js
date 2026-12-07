import test from 'node:test';
import assert from 'node:assert/strict';
import { findStairMatchPlacement, staircaseAt } from '../src/game/matdam-placement.js';
import { createTraversal } from '../src/game/traversal.js';
import { ROUTES } from '../src/game/campus-routes-layout.js';

const traversal=createTraversal();
const bounds={minX:-110,maxX:40,minZ:-60,maxZ:60};
const height=(x,z)=>traversal.heightAt(x,z);
const occupy=(x,z)=>traversal.canOccupy(x,z,bounds);
const forward={x:0,z:-1};

test('either player on either staircase relocates both to level upper-floor positions',()=>{
 for(const stair of [{x:0,z:3},{x:3,z:-3},{x:-36,z:-3}]){
  for(const [local,remote] of [[stair,{x:0,z:8}],[{x:0,z:8},stair]]){
   assert.ok(staircaseAt(stair));
   const pair=findStairMatchPlacement(local,remote,forward,height,occupy);
   assert.ok(pair);
   for(const p of [pair.anchor,pair.target]){
    assert.equal(height(p.x,p.z),ROUTES.upper);
    assert.ok(occupy(p.x,p.z));
    assert.equal(staircaseAt(p),'');
   }
   assert.ok(Math.hypot(pair.anchor.x-pair.target.x,pair.anchor.z-pair.target.z)>=2.15);
  }
 }
});

test('ordinary matches retain their existing placement and blocked destinations are rejected',()=>{
 assert.equal(findStairMatchPlacement({x:0,z:8},{x:2,z:8},forward,height,occupy),undefined);
 assert.equal(findStairMatchPlacement({x:0,z:3},{x:0,z:8},forward,height,()=>false),null);
});
