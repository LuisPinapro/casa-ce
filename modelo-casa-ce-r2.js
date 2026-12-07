const fmt=(n,d=2)=>new Intl.NumberFormat('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const docCorners=[[983.8,2503.1],[2910.5,1376.4],[2910.5,55.9],[983.8,813.1]];
const reference=[20.65,12.18,19.13,15.60];
const screenLengths=docCorners.map((a,i)=>Math.hypot(a[0]-docCorners[(i+1)%4][0],a[1]-docCorners[(i+1)%4][1]));
const factor=screenLengths.reduce((n,s,i)=>n+s*reference[i],0)/reference.reduce((n,x)=>n+x*x,0);
const m=px=>px/factor;
const pt=([x,y])=>[m(x-docCorners[0][0]),m(docCorners[0][1]-y)];
const revision=2;
const sourceName='Plano de planta baja revisado · imagen compartida';
const raster=([x,y])=>[docCorners[0][0]+(x-52)*(docCorners[1][0]-docCorners[0][0])/724,docCorners[0][1]+(y-930)*(docCorners[0][1]-docCorners[2][1])/918];
const rp=(x,y)=>pt(raster([x,y]));
const signed=p=>p.reduce((n,a,i)=>{const b=p[(i+1)%p.length];return n+a[0]*b[1]-b[0]*a[1];},0)/2;
const area=p=>Math.abs(signed(p));
const ccw=p=>signed(p)<0?p.slice().reverse():p;
const shape=(...p)=>ccw(p.map(pt));
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const block=(l,t,r,b)=>shape([l,t],[r,t],[r,b],[l,b]);
const rs=(...p)=>shape(...p.map(raster));
const rb=(l,t,r,b)=>rs([l,t],[r,t],[r,b],[l,b]);
const bounds=p=>[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))];
const plot=shape(...docCorners);
const zones={
  social:{name:'Área social',fill:'#ece0ce',three:'#dcc39d'},
  private:{name:'Habitaciones',fill:'#e9e3d7',three:'#d4c5a7'},
  wet:{name:'Baño y vestidor',fill:'#dce9e2',three:'#a8c6ba'},
  hall:{name:'Circulación',fill:'#f0eee6',three:'#e2ded1'},
  garden:{name:'Jardín',fill:'#dae6cb',three:'#c4d4ab'},
  auto:{name:'Patio y autos',fill:'#e0e1d6',three:'#bbc2b1'},
  local:{name:'Local',fill:'#ece5d7',three:'#dacfba'}
};
const zone=(id,name,label,kind,p,note,labelPoint)=>({id,name,label,kind,p,note,at:pt(labelPoint)});
const rz=(id,name,label,kind,p,note,at)=>zone(id,name,label,kind,p,note,raster(at));
const direction=[Math.cos(Math.PI/6),Math.sin(Math.PI/6)];
const normal=[-direction[1],direction[0]];
const parkingCentres=[[355,693],[510,605],[663,520]].map(([x,y])=>rp(x,y));
const parkingStrip=ccw([[-2.06,-.91],[2.06,-.91],[2.06,.91],[-2.06,.91]].map(([l,w],i)=>{
  const c=parkingCentres[i===0||i===3?0:2];
  return c.map((v,j)=>v+l*direction[j]+w*normal[j]);
}));
const rooms=[
  rz('cocina','Cocina',['Cocina'],'social',rs([307,234],[449,234],[449,365],[454,365],[454,400],[307,400]),'Isla central con parrilla y bancos. La tarja y el refrigerador quedan alineados junto al muro de la recámara principal.',[404,308]),
  rz('sala','Sala',['Sala'],'social',rs([60,303],[232,234],[307,234],[307,400],[228,400],[228,414],[60,414]),'Sala en el extremo izquierdo, con dos sofás, mesa de centro y sillón. El área es abierta hacia la cocina.',[157,348]),
  rz('escalera','Escalera',['Escalera'],'hall',rs([60,365],[98,365],[98,414],[219,414],[219,451],[60,451]),'Escalera trasladada junto al muro izquierdo. La posición de los tramos sigue el dibujo y la altura hasta el nivel superior es esquemática.',[158,432]),
  rz('suite','Recámara principal',['Recámara','principal'],'private',rs([458,156],[617,156],[617,275],[491,275],[491,279],[458,279]),'Cama doble con cabecera lateral, cancel hacia el jardín y acceso al conjunto de baño y vestidor desde el distribuidor.',[513,218]),
  rz('distribuidor','Distribuidor de la suite',['Paso'],'hall',rs([458,282],[490,282],[490,397],[458,397]),'Paso entre la sala, la recámara principal y el baño con vestidor.',[477,385]),
  rz('vestidor','Vestidor principal',['Vestidor'],'wet',rs([501,284],[561,284],[561,319],[561,395],[501,395]),'Armarios en L junto al baño de la recámara principal.',[536,352]),
  rz('bano-principal','Baño principal',['Baño','principal'],'wet',rs([561,284],[617,284],[617,398],[571,398],[571,319],[561,319]),'Lavabo, inodoro y regadera alineados junto al muro lateral, con un vano hacia la jardinera.',[594,323]),
  rz('medio-bano','Medio baño de visitas',['Medio baño'],'wet',rs([494,406],[566,406],[566,438],[501,438],[501,432],[494,432]),'Recinto añadido junto al patio. Se representó el inodoro que se distingue en la lámina.',[526,442]),
  zone('recamara2','Recámara 2',['Recámara 2'],'private',block(1005,1247,1436,1539),'Cama doble y clóset, con acceso desde el patio tal como se dibuja.',[1236,1492]),
  zone('bano2','Baño de recámara 2',['Baño'],'wet',block(1006,1560,1436,1676),'Baño propio dibujado al sur de la recámara, con lavabo, inodoro, regadera y un clóset junto al paso.',[1253,1584]),
  zone('local','Local',['Local'],'local',shape([1005,1698],[1437,1698],[1437,2237],[1005,2470]),'Espacio rotulado LOCAL en el plano. El vano al frente permanece abierto en el modelo para explorar su volumen.',[1232,1984]),
  zone('modA','Módulo derecho · superior',['Módulo A'],'private',shape([2511,236],[2889,86],[2889,364],[2715,364],[2715,387],[2638,387],[2638,503],[2511,503]),'El plano dibuja cama, escritorio, barra con tarja y acceso desde el costado. La denominación Módulo A ayuda a ubicarlo en el visor.',[2705,281]),
  zone('aseoA','Baño · módulo superior',['Baño A'],'wet',block(2638,388,2889,502),'Se distinguen lavabo, inodoro y regadera. La altura y el acabado de los elementos son interpretativos.',[2729,410]),
  zone('modB','Módulo derecho · central',['Módulo B'],'private',shape([2511,525],[2636,525],[2636,663],[2717,663],[2890,665],[2890,847],[2511,847]),'Se modelaron la cama, el escritorio, la barra con tarja y el acceso dibujado desde el costado.',[2699,746]),
  zone('aseoB','Baño · módulo central',['Baño B'],'wet',block(2636,525,2889,641),'Zona sanitaria dibujada al extremo alto del módulo central, con un tabique parcial hacia el acceso.',[2732,617]),
  zone('modC','Módulo derecho · inferior',['Módulo C'],'private',shape([2511,869],[2636,869],[2636,1007],[2890,1007],[2890,1190],[2511,1190]),'Se trazó el acceso lateral y la puerta que separa el baño de la zona con cama y barra.',[2703,1091]),
  zone('aseoC','Baño · módulo inferior',['Baño C'],'wet',block(2636,869,2889,985),'El modelo incorpora la puerta indicada en el plano, el lavabo, el inodoro y la regadera.',[2745,950]),
  rz('jardinA','Jardín junto al área social',['Jardín'],'garden',rs([249,227],[413,163],[413,227]),'Área verde triangular junto al cancel del área social y al horno.',[358,211]),
  rz('jardinB','Jardín junto a recámara',['Jardín'],'garden',rs([452,148],[618,81],[618,148]),'Jardín entre el lindero inclinado y el cancel de la recámara principal.',[553,131]),
  rz('horno','Horno de leña',['Horno'],'garden',rs([414,163],[448,150],[448,227],[414,227]),'Nicho contiguo al jardín. El volumen identifica el horno de leña rotulado en el plano.',[431,180]),
  rz('jardinera','Jardinera del patio',['Jardinera'],'garden',rb(572,405,617,443),'Jardinera entre la regadera principal y el ala lateral, abierta en la vista con cubierta.',[594,445]),
  rz('cochera','Estacionamiento · tres autos',['3 autos en diagonal'],'auto',parkingStrip,'Tres autos alineados en diagonal junto al frente inclinado. El área describe la franja gráfica de referencia. Dimensiones de maniobra por confirmar.',[506,655]),
  rz('patio','Patio y acceso vehicular',['Patio y maniobra'],'auto',rs([230,405],[492,405],[492,445],[775,445],[775,508],[230,826]),'Área de circulación desde el frente. La ficha descuenta la franja diagonal de estacionamiento.',[431,526])
];
const height=2.78;
const floorZ=.12;
const stair={
  rise:2.92,steps:16,upperCount:6,lowerCount:8,
  lower:[98,414,181,451], upper:[60,366,98,414],
  landing:[60,414,98,451], start:[181,414,219,451],
  openings:[rb(60,366,98,414),rb(60,414,219,451)]
};
function wallPx(a,b,slots=[],width=19.45,tag='plain'){
  const start=pt(a),end=pt(b),length=Math.hypot(end[0]-start[0],end[1]-start[1]);
  const project=p=>((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/Math.hypot(b[0]-a[0],b[1]-a[1])/factor;
  const open=slots.map(([kind,p,q,swing=1,sill,header])=>{
    const lo=project(p),hi=project(q);
    return {kind,start:Math.min(lo,hi),end:Math.max(lo,hi),hinge:lo<=hi?'a':'b',swing,sill:sill??(kind==='win'?.96:0),header:header??(kind==='win'?2.27:2.16)};
  }).sort((a,b)=>a.start-b.start);
  return {a:start,b:end,length,thick:m(width),open,tag};
}
const H=(y,a,b,slots=[],width,tag)=>wallPx([a,y],[b,y],slots.map(([k,x1,x2,...v])=>[k,[x1,y],[x2,y],...v]),width,tag);
const V=(x,a,b,slots=[],width,tag)=>wallPx([x,a],[x,b],slots.map(([k,y1,y2,...v])=>[k,[x,y1],[x,y2],...v]),width,tag);
const rw=(a,b,slots=[],width=7.3,tag='plain')=>wallPx(raster(a),raster(b),slots.map(([k,p,q,...v])=>[k,raster(p),raster(q),...v]),width*2.663,tag);
const rh=(y,a,b,slots=[],width,tag)=>rw([a,y],[b,y],slots.map(([k,x1,x2,...v])=>[k,[x1,y],[x2,y],...v]),width,tag);
const rv=(x,a,b,slots=[],width,tag)=>rw([x,a],[x,b],slots.map(([k,y1,y2,...v])=>[k,[x,y1],[x,y2],...v]),width,tag);
const walls=[
  V(995.7,820.8,2483.0,[],19.45,'ext'),
  rw([56,301],[232,231],[],7.3,'ext'),
  rh(231,232,453,[['glass',248.5,412,1,0,2.47]],7.3,'ext'),
  rv(452.5,152,363.5),
  rh(152,452.5,622,[['glass',493.5,617,1,0,2.44]],7.3,'ext'),
  rh(278.5,493,622),
  rh(363,456,493,[['door',456,493,1]],4.5),
  rv(496.5,278.5,400.5,[['door',281.5,319,1]]),
  rh(400.5,496.5,567.2),
  rh(400.5,567.2,622,[['win',571.8,617,1,1.50,2.27]],7.3,'ext'),
  rv(567.2,318.5,442.7,[['win',405,438,1,1.48,2.27]],7.3),
  rv(496.5,401,442.7,[['door',407.4,431,1]],7.3,'ext'),
  rh(442.7,496.5,567.2,[],7.3,'ext'),
  H(1236.9,994,1447),
  rv(226.2,405,624,[['glass',405.5,450.8,1,0,2.18],['door',569.2,534.8,-1],['win',577.2,620.4,1,1.54,2.27]],7.3,'ext'),
  H(1549.8,994,1447,[['door',1070.5,1167.8,-1]]),
  H(1688.3,994,1447),
  V(1447.4,1688.3,2227.3,[],19.45,'ext'),
  wallPx([994.5,2485.5],[1447.4,2227.3],[['portal',[1164.0,2388.9],[1445.6,2228.3]]],19.45,'ext'),
  rh(403,226.5,496.5,[['fold',230.5,311.5,1,0,2.56],['fold',324.5,398.5,1,0,2.56],['fold',412.5,493,1,0,2.56]],7.3,'ext'),
  V(2501.1,228.4,1201,[],19.45,'ext'),
  wallPx([2501.1,228.4],[2898.6,72.6],[],19.45,'ext'),
  V(2898.6,72.6,1201,[['win',127.6,202.7,1,.97],['door',365.9,281.0,-1],['win',386.2,504.6,1,1.51],['win',524.2,642.6,1,1.51],['door',662.2,747.8,-1],['win',794.3,847.7,1,1.12],['win',867.7,986.3,1,1.51],['door',1006.4,1091.5,-1],['win',1137.5,1191.5,1,1.12]],19.45,'ext'),
  H(514.6,2501,2898.5), H(858.6,2501,2898.5), H(1201,2501,2898.5,[],19.45,'ext'),
  H(376.3,2716.1,2898.5),H(652.6,2716.1,2898.5),
  H(996.0,2636.2,2898.5,[['door',2636.2,2716.1,1]],19.45),
  V(2632.5,368.5,500,[],9.5,'divider'),V(2632.5,525,664.6,[],9.5,'divider'),V(2632.5,869,1004.0,[],9.5,'divider')
];
const thickColumns=[[222.5,397,230.5,405.8],[311,397,324.5,405.8],[398.5,397,412.5,405.8]].map(p=>rb(...p));
const walk=rs([230,407],[492,407],[492,433],[259,433],[259,809],[230,826]);
const mainShell=rs([52,297],[232,227],[449,227],[449,148],[619,148],[619,404],[568,404],[568,445],[493,445],[493,405],[230,405],[230,827],[52,930]);
const sideShell=shape([2491,223],[2908,59],[2908,1212],[2491,1212]);
const floors=[
  rb(449,148,619,227),
  rs([232,227],[619,227],[619,297],[52,297]),
  rb(52,297,619,404),rb(52,404,230,827),
  rb(493,404,568,445),rs([52,827],[230,827],[52,930]),sideShell
];
const piece=(type,l,t,r,b,angle=0)=>{
  const [x,y]=pt([l,b]);
  return {type,x,y,w:m(r-l),d:m(b-t),angle};
};
const furnitureAt=(type,l,t,r,b,angle=0)=>{
  const [x,y]=raster([l,t]),[xx,yy]=raster([r,b]);
  return piece(type,x,y,xx,yy,angle);
};
const carPieces=parkingCentres.map(([x,y],i)=>({type:['car','car2','car3'][i],x:x-.83,y:y-1.96,w:1.66,d:3.92,angle:120}));
const furniture=[
  furnitureAt('counter',424,275,448,362),furnitureAt('sink',426,293,446,316),furnitureAt('fridge',420,234,447,273),
  furnitureAt('island',348,254,384,364),furnitureAt('cook',359,293,382,320),
  ...[256,277,299,321,342].map(y=>furnitureAt('stool',327,y,346,y+17)),
  furnitureAt('rug',122,274,214,364),furnitureAt('sofa',217,254,250,368,180),furnitureAt('sofa',117,337,152,427,90),
  furnitureAt('coffee',142,288,168,338),furnitureAt('chair',62,305,93,333,-90),
  furnitureAt('wc',530,413,560,430,-90),
  piece('queen',2275,497,2492,704,-90),piece('side',2440,441,2487,488),piece('side',2440,708,2487,753),piece('console',2063,500,2096,661),
  piece('closet',2179,1027,2337,1076),piece('closet',2288,877,2337,1027),piece('vanity',2432,781,2487,856),
  piece('wc',2416,894,2487,944,90),piece('shower',2363,974,2488,1080),
  piece('queen',1180,1250,1320,1457),piece('side',1133,1252,1177,1299),piece('side',1325,1252,1368,1299),piece('closet',1009,1249,1068,1536),
  piece('closet',1007,1564,1068,1675),piece('vanity',1135,1624,1221,1675),piece('wc',1244,1609,1304,1674,180),piece('shower',1328,1562,1436,1675),
  piece('twin',2516,294,2625,496,180),piece('desk',2627,169,2742,226,22),piece('seat',2667,218,2710,248,22),
  piece('counter',2831,127,2888,280),piece('sink',2835,209,2880,254),piece('vanity',2652,451,2704,503),piece('wc',2717,435,2780,500,180),piece('shower',2792,389,2887,503),
  piece('twin',2516,530,2625,731),piece('desk',2514,797,2635,846),piece('seat',2549,773,2596,806),
  piece('counter',2698,790,2888,846),piece('sink',2814,793,2862,838),piece('vanity',2652,525,2704,574),piece('wc',2717,527,2780,589),piece('shower',2792,527,2887,642),
  piece('twin',2516,874,2625,1076),piece('desk',2514,1140,2635,1190),piece('seat',2549,1117,2596,1150),
  piece('counter',2698,1133,2888,1190),piece('sink',2814,1137,2862,1183),piece('vanity',2652,870,2704,920),piece('wc',2717,870,2780,935),piece('shower',2792,870,2887,985)
];
const trees=[
  [600,103,9,1.32],[608,112,6,.87],[604,128,10,1.13],
  [584,421,6,.62],[596,419,8,.83],[604,429,7,.68],[589,432,5,.49]
].map(([x,y,r,h])=>({at:rp(x,y),r:m(r*2.663),h}));
const oven={p:rb(419,189,446,224),facing:'oeste'};
const limitWalk=[pt([1872,1982]),pt([2423,1659]),pt([2909,1375]),pt([2909,1211])];
const captions={
  social:'Piso de tono cálido, madera natural y cancelería oscura.',
  private:'Roble claro, textiles neutros y luz hacia los vanos dibujados.',
  wet:'Porcelanato en verde grisáceo y muebles claros.',
  hall:'Pavimento interior claro y peldaños de madera.',
  garden:'Vegetación y mampostería esquemáticas según el plano revisado.',
  auto:'Pavimento exterior claro; autos de referencia.',
  local:'Volumen libre con piso neutro, sin uso comercial definido.'
};
const iconPaths={
  plan:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 12h7V3m4 9h7m-7 0v9m-4-9v4"/>',
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10"/>',
  ruler:'<path d="m2.5 15.5 13-13 6 6-13 13-6-6Zm9-5 2 2m1-5 2 2m-8 4 2 2"/>',
  plus:'<path d="M5 12h14m-7-7v14"/>',minus:'<path d="M5 12h14"/>',
  fit:'<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
  left:'<path d="M14 6l-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',
  pan:'<path d="M4 12h16m-8-8v16m-3-3 3 3 3-3M9 7l3-3 3 3m2 2 3 3-3 3M7 9l-3 3 3 3"/>',
  house:'<path d="m3 11 9-7 9 7v9H3v-9Zm6 9v-6h6v6"/>',
  plot:'<path d="m4 8 15-4 1 12-15 4-1-12Z"/><path d="M9 13h6m-3-3v6"/>',
  roof:'<path d="m3 12 9-7 9 7M6 10v9h12v-9"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[name]+'</svg>';
