// Inspection cameras are separate from these framing tests. Each test fits
// two cap extrema and a roof height, leaving the gate as a hold-out landmark.
// Source pixels are measured from the top left of each 1536 by 1024 image.
export const frames=[
  {
    name:'Aerial outline',from:[-726,385,139],at:[-35.84791,-21.27306,-51.07291],fov:39.727905,
    box:[690,1060,130], focus:[876,319], width:675,height:508,
    gate:[945,390], refGate:'M776 564 L806 514 844 473 870 450 899 428 920 410 945 390 939 350 933 317 929 283 913 240 903 204',
    silhouette:'M615 419 L628 384 655 344 691 322 695 291 687 248 695 209 703 171 721 148 735 133 759 126 795 135 824 125 856 127 879 134 905 138 923 151 947 158 965 174 983 176 1008 196 1035 209 1055 253 1059 279 1055 297 1058 319 1056 351 1068 386 1086 430 1104 490',
    note:'The outline follows the aerial image. The southwest gatehouse falls close to the marked landing. The northern terrace projects farther left and the final climb is on the far side.'
  },
  {
    name:'Garden outline',from:[-600,16.65,0],at:[0.14586,23.07831,10.03369],fov:35.086458,
    box:[465,1015,40],focus:[742,238],width:920,height:574,
    gate:[890,300],refGate:'M701 467 L745 439 780 409 819 379 849 339 872 320 890 300 879 251 873 223 867 166 850 152 832 104',
    silhouette:'M356 432 L378 395 410 366 441 346 476 327 471 272 474 252 466 226 468 185 472 145 478 115 495 96 507 77 529 56 559 54 588 48 612 49 635 39 662 43 685 54 727 57 754 63 782 64 808 72 847 77 875 88 916 101 956 122 988 138 1005 167 1017 205 1013 234 1016 252 1013 297 1018 333 1043 361 1065 395 1086 440',
    note:'The outline follows the garden image. The visible gatehouse sits a little lower. The real gallery turns left toward the north, while the illustrated stair climbs straight up.'
  }
];

// Positions are in site coordinates. Spans are the minimum height at the orbit centre.
export const views=[
  {name:'Western face',from:[-477,37,43],at:[-10,98,-2],span:234,
   caption:'The western gallery runs below the overhang. Change the sunlight to see which dark bands are stains and which are shadows.'},
  {name:'Western precinct',from:[-1386,324,160],at:[-314,55,-9.6],span:430,
   caption:'Follow the approach across the moat to the water gardens, then up the forested hill. The distant lakes and hills are illustrative.'},
  {name:'Western gallery',from:[-281,177,-252],at:[-34,115,-12],span:195,
   caption:'Follow the Mirror Wall round to the northern terrace. Use the arrows above to see the paintings in the rock recesses.'},
  {name:'Northern terrace',from:[-17,178,-247],at:[0,142,-108],span:116,
   caption:'The lion faces north. The long terrace encloses a smaller court with three entrances. The head and mane are a proposal.'},
  {name:'Summit plan',from:[0,615,25],at:[0,165,-5],span:265,
   caption:'North is up. The high residence occupies the northwest. Use the arrows above to visit the palace gardens and the pool.'},
  {name:'Eastern slope',from:[480,219,179],at:[0,86,-10],span:291,
   caption:'This side is absent from both supplied images. Its profile and boulder groups are estimates. Set the sun to NE to see how the lower ledge meets the high western ridge.'},
  {name:'Under the overhang',from:[-118,89,13],at:[-47,116,-23],span:65,
   caption:'Look for fine breaks across the exposed stone and horizontal shelves beneath the lip. The gallery wall gives a sense of scale.'},
  {name:'Water gardens',from:[-603,3.01,.07],at:[0,22,7.6],span:378,orbitDistance:22,
   caption:'Four L-shaped ponds surround the island. Use the arrows above to visit the western gate, fountains and boulder garden. Try Dusk to light the lamps.'},
];

// Keep the eight original camera keys stable. The arrows at the water
// gardens follow the route east, with nearer pivots for the low views.
export const gardenStops=[
  {name:'Western gate',from:[-662.5,3.54,.18],at:[-618,6.51,.1],span:25.48,orbitDistance:32,
   caption:'Cross the moat by the timber bridge. The broad stair leads to a three-part gateway. The elevated walls are a reconstruction.'},
  views[7],
  {name:'Fountain court',from:[-586.3,2.38,-8.14],at:[-576,1.81,-4.43],span:6.48,orbitDistance:9.1,
   caption:'The jet falls into a ring of ripples beside the island. Pause the water to inspect the two cascades and the reflections under the roofs.'},
  {name:'Garden pools',from:[-672,92,51],at:[-505,3,-4.22],span:143,orbitDistance:179,
   caption:'From the island, follow the long basins to the foot of the hill. The symmetry breaks near the boulders. The octagonal pool is on the north side.'},
  {name:'Fountain stone',from:[-438.37,2.71,-11.43],at:[-436,.745,-9],span:2.31,orbitDistance:3.85,
   caption:'Four short jets rise through openings in a circular stone. Gravity fed the fountain garden. The taller island jets follow the illustrated reconstruction.'},
  {name:'Octagonal pool',from:[-285,37.42,-36.3],at:[-245,6.38,-57.93],span:50.6,orbitDistance:52,
   caption:'Eight sides enclose this bath. The large boulder forms its eastern edge. Turn off Roofs to see the stone platform against the rock.'},
  {name:'Bathing pavilion',from:[-267.42,3.22,-64.54],at:[-237,4.41,-58.56],span:20.61,orbitDistance:24,
   caption:'Look across the water to the steps cut into the platform. The open timber shelter is one interpretation of the lost canopy.'},
  {name:'Boulder arch',from:[-193.12,5.34,-.16],at:[-167,14.4,4.03],span:21.35,orbitDistance:16.68,
   caption:'At the foot of the hill the stair rises between two leaning boulders. Their shapes and the alignment of the upper flights are approximate.'}
];

export const routes={
  7:{title:'Garden',stops:gardenStops},
  2:{title:'Gallery',stops:[
    views[2],
    {name:'Mirror Wall',from:[-101.6,98.4,-5.7],at:[-54,91.6,-24.5],span:16.05,
     caption:'The polished parapet follows the western path. Look above it for the surviving figures. On foot, use the frescoes prompt to look closer.'},
    {name:'Sigiriya frescoes',from:[-91.24,93.89,-30.31],at:[-51.76,93.33,-23.38],span:7.94,
     caption:'The painted figures carry flowers. Their identities are uncertain. This arrangement combines photographs of surviving paintings.'},
    {name:'Upper recess',from:[-89.68,102.8,-39],at:[-51.29,99.55,-33.16],span:5.54,
     caption:'The colours come from photographs. The spacing between figures and the outlines of the lost plaster are estimates.'}
  ]},
  3:{title:'Lion Gate',stops:[
    views[3],
    {name:'Lion entrance',from:[1,125.3,-149],at:[1,126.2,-112],span:17.65,
     caption:'The climb begins between two monumental paws. The lost head is conjectural. Press L to compare the entrance with the masonry beneath.'},
    {name:'Carved paws',from:[15,124,-140],at:[2.98,122.78,-114.23],span:7.81,
     caption:'Three claws project from each paw. A semicircular stone marks the foot of the narrow stair. The brick cheeks rise on either side.'}
  ]},
  4:{title:'Summit',stops:[
    views[4],
    {name:'High residence',from:[-96,192,-91],at:[-12,180,-37],span:57,
     caption:'Looking across the western rim to the high court. Switch off Roofs for the proposed terrace layout below the colonnades.'},
    {name:'Palace gardens',from:[67,228,-59],at:[-7,168,-29],span:111,
     caption:'The stair descends from the high western court to the lower garden. Set the sun to NE to see the eastern fronts.'},
    {name:'Summit pool',from:[7.9,174.1,49],at:[13,165.85,9],span:31.5,
     caption:'Look for reflections of the lower court in the pool. The stairs, planted beds and edge stones are estimates.'}
  ]}
};
