import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { buildingOccluders, matchViewsClear, findVisibleMatchPlacement } from '../src/game/matdam-visibility.js';

const height=()=>0, free=()=>true;
const pair={anchor:{x:0,z:0},target:{x:3,z:0}};

test('checks both players from both camera sides, including a camera inside a building',()=>{
 const behindOneCamera=new T.Box3(new T.Vector3(-10,0,-12),new T.Vector3(10,12,-3));
 assert.equal(matchViewsClear(pair.anchor,pair.target,height,[]),true);
 assert.equal(matchViewsClear(pair.anchor,pair.target,height,[behindOneCamera]),false);
 const moved=findVisibleMatchPlacement(pair,height,free,[behindOneCamera]);
 assert.ok(moved);
 assert.notDeepEqual(moved.anchor,pair.anchor);
 assert.equal(matchViewsClear(moved.anchor,moved.target,height,[behindOneCamera]),true);
 assert.equal(moved.target.x-moved.anchor.x,3);
 assert.equal(moved.target.z-moved.anchor.z,0);
});

test('leaves unobstructed positions alone and never picks blocked or different-floor locations',()=>{
 assert.equal(findVisibleMatchPlacement(pair,height,free,[]),pair);
 const box=new T.Box3(new T.Vector3(-50,-1,-50),new T.Vector3(50,20,50));
 assert.equal(findVisibleMatchPlacement(pair,height,()=>false,[box]),null);
 assert.equal(findVisibleMatchPlacement(pair,(x,z)=>z===0?0:10,free,[box]),null);
});

test('only visible building geometry becomes an occluder',()=>{
 const scene=new T.Scene(),building=new T.Group();building.userData.classroomEntry=true;building.position.set(12,0,0);scene.add(building);
 const wall=new T.Mesh(new T.BoxGeometry(4,10,2),new T.MeshBasicMaterial());wall.position.y=5;building.add(wall);
 const hidden=wall.clone();hidden.position.x=20;hidden.visible=false;building.add(hidden);
 scene.add(new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial()));
 const boxes=buildingOccluders(scene);
 assert.equal(boxes.length,1);
 assert.equal(boxes[0].containsPoint(new T.Vector3(12,5,0)),true);
});
