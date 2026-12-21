// The same texture budget applies to the downloaded game and to the
// smaller images built ahead of time for a phone. Widths are in texels.
const compactWidths={
  fresco:2048,rock:2048,rockNormal:2048,sky:2048,shoulder:1536,shoulderNormal:1536,
  ground:768,groundNormal:768,litter:512,litterNormal:512,bark:384,barkNormal:384,
  grass:512,plaster:512,tile:512,tileNormal:512,pigment:1024,weave:384,weaveNormal:384,
  timber:512,timberNormal:512,slab:768,slabNormal:512,plasterNormal:512,
  roadNormal:768,masonry:768,masonryNormal:768,carved:512,carvedNormal:512
};
export const compactWidth=name=>name==='flameDepth'?Infinity:compactWidths[name]??1024;
