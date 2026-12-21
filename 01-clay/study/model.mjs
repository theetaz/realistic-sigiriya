import { Group, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mainRock, skirt, boulderGarden } from './landform.mjs';
import { architecture } from './architecture.mjs';

export function formStudy() {
  const site=new Group();
  site.name='Sigiriya • spatial study';
  site.userData={units:'metres', north:'-Z', east:'+X', up:'+Y', datum:'approximate plain',
    status:'Interpretive study, not surveyed geometry. Heights and outlines approximate.',
    source:'Nilan Cooray, The Sigiriya Royal Gardens (2012), figs 2.19, 2.26, 2.30, 5.9, 5.22, 5.26.'};
  function add(name,geometry,color,layer) {
    const mat=new MeshStandardMaterial({color,roughness:0.93,metalness:0,vertexColors:true});
    const mesh=new Mesh(geometry,mat);
    mesh.castShadow=mesh.receiveShadow=true;
    mat.name=name;
    mesh.name=name; mesh.userData.layer=layer;
    site.add(mesh); return mesh;
  }
  const main=add('01 · Upper rock',mainRock(),0xc8b59f,'rock');
  add('02 · Hill',skirt(),0xc1bba4,'base');
  add('03 · Boulder groups',mergeGeometries(boulderGarden()),0xc6b29a,'base');
  const p=architecture(main);
  add('04 · Western path and gallery',p.path,0xe6c79c,'remains');
  add('05 · Lion terrace and indicative gateway',p.gate,0xd4a079,'remains');
  add('06 · Proposed stair route',p.upper,0xe2bf94,'remains');
  add('07 · Summit terraces',p.foundations,0xd9aa82,'remains');
  add('08 · Pool marker',p.pool,0x6a9694,'remains');
  add('09 · Proposed walls and colonnades',p.walls,0xf2ddba,'palace');
  add('10 · Proposed roofs',p.roofs,0xad5d40,'palace');
  return site;
}

export function applyOcclusion(site,values) {
  let i=0;
  for(const obj of site.children) {
    const colors=obj.geometry.attributes.color;
    for(let j=0;j<colors.count;j++) {
      const v=Math.min(1,Math.max(0,colors.getX(j)*values[i++]/255));
      colors.setXYZ(j,v,v,v);
    }
  }
  if(i!==values.length)throw Error('Vertex count and ambient shading differ.');
}
