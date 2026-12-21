// Coordinates refer to the current west face, in metres. Two groups of
// extant motifs stand in for the much larger painted band. Their spacing,
// the recesses and the missing plaster are an interpretation.
export const pockets=[
  {z:-23.11,y:93.31,width:12.68,height:4.449,tilt:-.113,rect:[0,0,4096,1056]},
  {z:-33.04,y:99.684,width:6.848,height:4.179,tilt:-.088,rect:[0,1056,2800,992]}
];

export const pictures=[
  {key:'tray',pocket:0,x:.011,rise:.062,w:4.441,h:3.331},
  {key:'lotus',pocket:0,x:3.637,rise:-.197,w:3.228,h:2.421},
  {key:'flowers',pocket:0,x:-3.447,rise:.033,w:2.41,h:3.213},
  {key:'attendant',pocket:1,x:-1.106,rise:.056,w:2.036,h:2.715},
  {key:'blossoms',pocket:1,x:.965,rise:-.061,w:2.181,h:2.823}
];

export const picturesCredit=[
  'Sigiriya Frescos.jpg • Rudolph.A.furtado • CC0 1.0',
  'https://commons.wikimedia.org/wiki/File:Sigiriya_Frescos.jpg',
  'SigiriyaFrescos3.JPG, SigiriyaFrescos5.JPG, SigiriyaFrescos7.JPG • janakagoon via Wikimedia Commons • PD-Art',
  ...[3,5,7].map(n=>'https://commons.wikimedia.org/wiki/File:SigiriyaFrescos'+n+'.JPG'),
  'Apsara paintings, Sigiriya • shankar s. • CC BY 2.0',
  'https://commons.wikimedia.org/wiki/File:Apsara_paintings,_Sigiriya_(7567491584).jpg',
  'https://creativecommons.org/licenses/by/2.0/',
  'Photographs resampled, balanced for colour and blended into a plaster texture.'
].join('\n');
