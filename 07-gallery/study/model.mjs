import { Group, Mesh, MeshStandardMaterial } from 'three';
import {unwrapCliff,unwrapGround,unwrapShoulder,surfaceTangents} from './charts.mjs';
import { mainRock, skirt, boulderGarden } from './landform.mjs';
import {paintedHollows} from './frescoes.mjs';
import {picturesCredit} from './pictures.mjs';
import {talus} from './talus.mjs';
import { architecture } from './architecture.mjs';

export const surfaceTypes=[
  {key:'rock',strength:1.04},
  {key:'ground',strength:0.87},
  {key:'shoulder',strength:1.43}
];

// Shared material tints for the gallery, landing, ascent and terraces.
export const masonry=[0xfbd6ab,0xd9ac88,0xe3c7a6,0xc19371];

export function formStudy() {
  const site=new Group();
  site.name='Sigiriya • study 07 • Lion Gate and painted gallery';
  site.userData={units:'metres', north:'-Z', east:'+X', up:'+Y', datum:'approximate plain',
    status:'Interpretive study, not surveyed geometry. Heights and outlines approximate.',
    source:'Nilan Cooray, The Sigiriya Royal Gardens (2012), figs 2.19, 2.26, 2.28–30, 3.6–7, 5.9, 5.22, 5.26, 5.37.'};
  function add(name,geometry,color,layer) {
    const mat=new MeshStandardMaterial({color,roughness:0.93,metalness:0,vertexColors:true});
    const mesh=new Mesh(geometry,mat);
    mesh.castShadow=mesh.receiveShadow=true;
    mat.name=name;
    mesh.name=name; mesh.userData.layer=layer;
    site.add(mesh); return mesh;
  }
  const main=add('01 · Upper rock',unwrapCliff(mainRock()),0xc8b59f,'rock');
  add('02 · Hill',unwrapGround(skirt()),0xc1bba4,'base');
  add('03 · Boulder groups',unwrapShoulder(boulderGarden()),0xc6b29a,'base');
  for(const item of site.children)surfaceTangents(item.geometry);
  const p=architecture(main);
  site.trail=p.centrelines;
  add('04 · Western path and gallery',p.path,0xcc975e,'remains');
  add('05 · Lion terrace and staircase house',p.gate,0xb27b58,'remains');
  add('06 · Proposed stair route',p.upper,0xc89b69,'remains');
  add('07 · Summit terraces',p.foundations,0xb18260,'remains');
  add('08 · Pool marker',p.pool,0x6a9694,'remains');
  add('09 · Proposed walls and colonnades',p.walls,0xe1ceac,'palace');
  add('10 · Proposed roofs',p.roofs,0x94472a,'palace');
  add('11 · Fallen stone',talus(site.children[1].geometry,main.geometry,site.children[2].geometry),0xab9280,'base');
  add('12 · Stone mouldings and lamps',p.carvings,0xe7be96,'remains');
  add('13 · Lion court',p.plateau,0xc68752,'remains');
  add('14 · Paws and limestone flights',p.paws,0xe7d2ab,'remains');
  const murals=add('15 · Western fresco pockets',paintedHollows(main.geometry),0xe2bc8a,'remains');
  murals.userData.credit=picturesCredit;
  murals.castShadow=false;
  site.trail.motifs=murals.geometry.motifs;
  return site;
}

export function applyOcclusion(site,values) {
  let i=0;
  for(const obj of site.children) {
    const colors=obj.geometry.attributes.color;
    for(let j=0;j<colors.count;j++) {
      const k=values[i++]/255;
      colors.setXYZ(j,Math.min(1,colors.getX(j)*k),Math.min(1,colors.getY(j)*k),Math.min(1,colors.getZ(j)*k));
    }
  }
  if(i!==values.length)throw Error('Vertex count and ambient shading differ.');
}
