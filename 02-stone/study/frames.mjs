// Inspection cameras are separate from these framing tests. Each test fits
// two cap extrema and a roof height, leaving the gate as a hold-out landmark.
// Source pixels are measured from the top left of each 1536 by 1024 image.
export const frames=[
  {
    name:'Aerial outline',from:[-726,385,139],at:[-36.42124,-22.31705,-50.91539],fov:39.737251,
    box:[690,1060,130], focus:[876,319], width:675,height:508,
    gate:[945,390], refGate:'M776 564 L806 514 844 473 870 450 899 428 920 410 945 390 939 350 933 317 929 283 913 240 903 204',
    silhouette:'M615 419 L628 384 655 344 691 322 695 291 687 248 695 209 703 171 721 148 735 133 759 126 795 135 824 125 856 127 879 134 905 138 923 151 947 158 965 174 983 176 1008 196 1035 209 1055 253 1059 279 1055 297 1058 319 1056 351 1068 386 1086 430 1104 490',
    note:'The outline follows the aerial image. The southwest gatehouse falls close to the marked landing. The northern terrace projects farther left and the final climb is on the far side.'
  },
  {
    name:'Garden outline',from:[-600,16.65,0],at:[0.15548,21.98883,10.03365],fov:35.09705,
    box:[465,1015,40],focus:[742,238],width:920,height:574,
    gate:[890,300],refGate:'M701 467 L745 439 780 409 819 379 849 339 872 320 890 300 879 251 873 223 867 166 850 152 832 104',
    silhouette:'M356 432 L378 395 410 366 441 346 476 327 471 272 474 252 466 226 468 185 472 145 478 115 495 96 507 77 529 56 559 54 588 48 612 49 635 39 662 43 685 54 727 57 754 63 782 64 808 72 847 77 875 88 916 101 956 122 988 138 1005 167 1017 205 1013 234 1016 252 1013 297 1018 333 1043 361 1065 395 1086 440',
    note:'The outline follows the garden image. The visible gatehouse sits a little lower. The real gallery turns left toward the north, while the illustrated stair climbs straight up.'
  }
];

// Positions are in site coordinates. Spans are the minimum height at the orbit centre.
export const views=[
  {name:'Western face',from:[-431,54,55],at:[-23,105,-9],span:206,
   caption:'The western gallery runs below the overhang. Change the sunlight to see which dark bands are stains and which are shadows.'},
  {name:'From the northeast',from:[302,326,-574],at:[0,93,-16],span:282,
   caption:'Looking across the Lion Plateau toward the summit. The blue rectangle marks the pool. Set the sun to NE to light this face. The roofs are interpretive.'},
  {name:'Western gallery',from:[-281,177,-252],at:[-34,115,-12],span:195,
   caption:'Follow the gallery along the west face to the northern terrace. The projecting cap and the hollow underneath it are part of the mesh.'},
  {name:'Northern terrace',from:[-17,178,-247],at:[0,142,-108],span:116,
   caption:'The 64 × 32 m terrace projects north. The surviving paws guide the scale. The entrance and upper stair are interpretive. Set the sun to NW to light the paws.'},
  {name:'Summit plan',from:[0,615,25],at:[0,165,-5],span:265,
   caption:'North is up. The high residence occupies the northwest. The muted blue rectangle marks the lower pool, east of the central path.'},
  {name:'Eastern slope',from:[480,219,179],at:[0,86,-10],span:291,
   caption:'This side is absent from both supplied images. Its profile and boulder groups are estimates. Set the sun to NE to see how the lower ledge meets the high western ridge.'},
  {name:'Under the overhang',from:[-118,89,13],at:[-47,116,-23],span:65,
   caption:'Look for fine breaks across the exposed stone and horizontal shelves beneath the lip. The gallery wall gives a sense of scale.'},
];
