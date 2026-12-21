// Inspection cameras are separate from these framing tests. Each test fits
// two cap extrema and a roof height, leaving the gate as a hold-out landmark.
// Source pixels are measured from the top left of each 1536 by 1024 image.
export const frames=[
  {
    name:'Aerial outline',from:[-726,385,139],at:[-39.6839,-27.0522,-52.4603],fov:40.70371,
    box:[690,1060,130], focus:[876,319], width:675,height:508,
    gate:[945,390], refGate:'M776 564 L806 514 844 473 870 450 899 428 920 410 945 390 939 350 933 317 929 283 913 240 903 204',
    silhouette:'M615 419 L628 384 655 344 691 322 695 291 687 248 695 209 703 171 721 148 735 133 759 126 795 135 824 125 856 127 879 134 905 138 923 151 947 158 965 174 983 176 1008 196 1035 209 1055 253 1059 279 1055 297 1058 319 1056 351 1068 386 1086 430 1104 490',
    note:'The outline follows the aerial image. The southwest gatehouse falls close to the marked landing. The northern terrace projects farther left and the final climb is on the far side.'
  },
  {
    name:'Garden outline',from:[-600,16.65,0],at:[0.19055,19.49066,8.57615],fov:35.597355,
    box:[465,1015,40],focus:[742,238],width:920,height:574,
    gate:[890,300],refGate:'M701 467 L745 439 780 409 819 379 849 339 872 320 890 300 879 251 873 223 867 166 850 152 832 104',
    silhouette:'M356 432 L378 395 410 366 441 346 476 327 471 272 474 252 466 226 468 185 472 145 478 115 495 96 507 77 529 56 559 54 588 48 612 49 635 39 662 43 685 54 727 57 754 63 782 64 808 72 847 77 875 88 916 101 956 122 988 138 1005 167 1017 205 1013 234 1016 252 1013 297 1018 333 1043 361 1065 395 1086 440',
    note:'The outline follows the garden image. The visible gatehouse sits a little lower. The real gallery turns left toward the north, while the illustrated stair climbs straight up.'
  }
];
