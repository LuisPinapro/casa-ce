const revision=3;
const fmt=(n,d=2)=>new Intl.NumberFormat('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const reference=[20.65,12.18,19.13,15.60];
const docCorners=[[459,1214],[1399,659],[1399,21],[459,391]];
const screenLengths=docCorners.map((p,i)=>Math.hypot(...p.map((v,j)=>v-docCorners[(i+1)%4][j])));
const factor=screenLengths.reduce((sum,v,i)=>sum+v*reference[i],0)/reference.reduce((sum,v)=>sum+v*v,0);
const m=p=>p/factor;
const pt=([x,y])=>[m(x-docCorners[0][0]),m(docCorners[0][1]-y)];
// Ambos archivos de AutoCAD se rasterizan al mismo ancho. Sus orígenes
// de impresión difieren 6 px en X y −9 px en Y, cotejados en los linderos y la escalera.
const registration={pb:[0,0],pa:[6,-9]};
const from=(level,[x,y])=>pt([x+registration[level][0],y+registration[level][1]]);
const rp=(x,y)=>from('pb',[x,y]);
const signed=p=>p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a[0]*b[1]-b[0]*a[1];},0)/2;
const area=p=>Math.abs(signed(p));
const ccw=p=>signed(p)<0?p.slice().reverse():p;
const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
const bounds=p=>[Math.min(...p.map(v=>v[0])),Math.min(...p.map(v=>v[1])),Math.max(...p.map(v=>v[0])),Math.max(...p.map(v=>v[1]))];
const outline=(level,p)=>ccw(p.map(v=>from(level,v)));
const PB=(...p)=>outline('pb',p);
const PA=(...p)=>outline('pa',p);
const rb=(...p)=>outline('pb',rect(...p));
const ab=(...p)=>outline('pa',rect(...p));
const plot=PB(...docCorners);
const floorZ=.12, levelRise=2.92, height=2.78, slabThickness=.14;
const levels={
  pb:{name:'Planta baja',z:floorZ,source:'MOD151226 PB.pdf',first:'sala'},
  pa:{name:'Planta alta',z:floorZ+levelRise,source:'MOD151226 PA.pdf',first:'recamara3'}
};
const zones={
  social:{name:'Área social',fill:'#ece0ce',three:'#dcc39d'},
  private:{name:'Habitaciones',fill:'#e9e3d7',three:'#d4c5a7'},
  wet:{name:'Baño y vestidor',fill:'#dce9e2',three:'#a8c6ba'},
  hall:{name:'Circulación',fill:'#f0eee6',three:'#e2ded1'},
  garden:{name:'Jardín',fill:'#dae6cb',three:'#c4d4ab'},
  auto:{name:'Patio y autos',fill:'#e0e1d6',three:'#bbc2b1'},
  local:{name:'Local',fill:'#ece5d7',three:'#dacfba'},
  terrace:{name:'Exterior en planta alta',fill:'#e0e8d4',three:'#b9c4ab'},
  void:{name:'Vacío',fill:'#eef0e8',three:'#d5dccd'}
};
const captions={
  social:'Pavimento cálido, madera natural y cancelería oscura.',
  private:'Roble claro y textiles neutros.',
  wet:'Porcelanato verde grisáceo y muebles claros.',
  hall:'Pavimento interior claro y peldaños de madera.',
  garden:'Vegetación y jardineras interpretadas a partir del plano.',
  auto:'Pavimento exterior y autos de referencia.',
  local:'Piso neutro y acceso directo desde el frente.',
  terrace:'Pavimento exterior con protección representada de forma esquemática.',
  void:'Vacío entre niveles según la lámina de planta alta.'
};
function room(level,id,name,kind,p,at,note,label=[name]){
  return {level,id,name,kind,p,at:from(level,at),note,label};
}
const lower=(...a)=>room('pb',...a);
const upper=(...a)=>room('pa',...a);
function item(level,type,l,t,r,b,angle=0){
  const [x,y]=from(level,[l,b]);
  return {type,x,y,w:m(r-l),d:m(b-t),angle};
}
const carPieces=[
  item('pb','car',736,579,829,798),
  item('pb','car2',862,579,954,798),
  item('pb','car3',1041,660,1131,873,-60)
];
function footprint({x,y,w,d,angle},margin=0){
  const rad=angle*Math.PI/180, dx=Math.cos(rad),dy=Math.sin(rad);
  return rect(-w/2-margin,-d/2-margin,w/2+margin,d/2+margin)
    .map(([a,b])=>[x+w/2+a*dx-b*dy,y+d/2+a*dy+b*dx]);
}
const carBays=carPieces.map(p=>footprint(p,.075));
const parkingArea=carBays.reduce((sum,p)=>sum+area(p),0);
const mainStair={
  id:'escalera', arrival:'escalera-alta', name:'Escalera interior',
  from:'pb',to:'pa',rise:levelRise,steps:16,turnStep:10,
  lower:[516,545,674,593],upper:[468,482,516,545],landing:[468,545,516,593],
  openings:[rb(468,482,516,593),rb(516,529,674,593)]
};
const outsideStair={
  id:'escalera-ext',arrival:'escalera-ext-alta',name:'Escalera exterior',
  from:'pb',to:'pa',rise:levelRise,steps:16,
  lower:[1242,585,1399,666],
  openings:[rb(1242,585,1399,666)]
};
const stairs=[mainStair,outsideStair];
const rooms=[
  lower('sala','Sala','social',PB([469,398],[690,311],[796,311],[796,522],[674,522],[674,529],[516,529],[516,482],[469,482]),[588,456],'Sala abierta hacia la cocina con dos sofás, sillón y mesa de centro.'),
  lower('cocina','Cocina','social',rb(796,311,975,524),[890,485],'Isla con parrilla y bancos. Tarja y refrigerador junto al muro de la recámara principal.'),
  lower('escalera','Escalera interior','hall',PB([468,482],[516,482],[516,529],[674,529],[674,593],[468,593]),[565,569],'Escalera en L junto a la sala. Desembarca en el área libre de planta alta.',['Escalera']),
  lower('suite','Recámara principal','private',PB([985,208],[1194,208],[1194,362],[1030,362],[1030,367],[985,367]),[1052,285],'Suite con cama doble y cancel hacia el jardín.',['Recámara','principal']),
  lower('distribuidor','Distribuidor de la suite','hall',rb(986,374,1030,525),[1007,500],'Paso entre el área social, la recámara y sus servicios.',['Paso']),
  lower('vestidor','Vestidor principal','wet',rb(1040,376,1122,521),[1078,458],'Vestidor con armarios en L junto al baño.',['Vestidor']),
  lower('bano-principal','Baño principal','wet',PB([1122,375],[1193,375],[1193,523],[1134,523],[1134,419],[1122,419]),[1164,421],'Lavabo, inodoro y regadera junto a la jardinera.',['Baño']),
  lower('medio-bano','Medio baño de visitas','wet',rb(1036,533,1129,576),[1083,572],'Inodoro y lavabo junto al acceso del patio.',['Medio baño']),
  lower('recamara2','Recámara 2','private',rb(469,604,681,744),[572,718],'Recámara con clóset, acceso desde el patio y baño propio.'),
  lower('bano2','Baño de recámara 2','wet',rb(469,755,680,812),[564,775],'Baño con clóset auxiliar, lavabo, inodoro y regadera.',['Baño']),
  lower('local','Local','local',PB([469,824],[680,824],[680,1071],[469,1198]),[573,962],'Local en el extremo izquierdo, con vano sobre el frente inclinado.'),
  lower('modA','Cuarto 2','private',PB([1206,108],[1389,36],[1389,237],[1206,237]),[1308,140],'Identificado como CTO. 2 en la lámina. Tiene cama, escritorio, tarja y acceso lateral.'),
  lower('aseoA','Baño de cuarto 2','wet',rb(1206,248,1390,310),[1280,264],'Baño propio con regadera, inodoro, lavabo y zona de lavado.',['Baño']),
  lower('modC','Cuarto 1','private',rb(1206,394,1389,575),[1302,475],'Identificado como CTO. 1 en la lámina. Tiene cama, escritorio, tarja y acceso lateral.'),
  lower('aseoC','Baño de cuarto 1','wet',rb(1206,322,1390,383),[1280,370],'Baño propio con regadera, inodoro, lavabo y zona de lavado.',['Baño']),
  lower('jardinA','Jardín junto al área social','garden',PB([715,300],[926,217],[926,300]),[855,276],'Jardín triangular junto al cancel del área social y al horno.',['Jardín']),
  lower('jardinB','Jardín de la recámara principal','garden',PB([986,197],[1194,114],[1194,197]),[1105,173],'Jardín entre el lindero inclinado y la recámara principal.',['Jardín']),
  lower('horno','Horno de leña','garden',PB([928,217],[973,199],[973,300],[928,300]),[951,244],'Nicho de horno de leña rotulado en la lámina.',['Horno']),
  lower('jardinera','Jardinera del patio','garden',rb(1133,530,1194,584),[1163,559],'Jardinera entre el medio baño y el ala lateral.',['Jardinera']),
  lower('jardin-escalera','Jardín de la escalera exterior','garden',PB([1242,669],[1380,669],[1242,750]),[1272,695],'Jardín triangular junto al arranque de la escalera exterior.',['Jardín']),
  lower('cochera','Estacionamiento · tres autos','auto',PB([730,574],[956,574],[956,742],[1171,677],[1210,763],[1020,864],[978,791],[730,802]),[921,835],'Dos autos paralelos entre sí y uno en diagonal, según la planta baja final. El área suma las tres huellas de estacionamiento dibujadas.',['Estacionamiento']),
  lower('patio','Patio y acceso vehicular','auto',PB([689,529],[1030,529],[1030,585],[1241,585],[1241,748],[689,1077]),[811,920],'Circulación y maniobra desde el frente. El área descuenta las huellas de estacionamiento.',['Patio']),
  lower('escalera-ext','Escalera exterior','hall',rb(...outsideStair.lower),[1305,619],'Conecta el patio con el pasillo lateral de planta alta.',['Escalera exterior']),
  upper('area-libre','Área libre','hall',PA([463,407],[686,320],[729,320],[729,487],[730,535],[669,535],[669,538],[511,538],[511,490],[463,490]),[592,439],'Área libre rotulada en la lámina, junto al desembarco de la escalera interior.'),
  upper('recamara3','Recámara 3','private',PA([740,320],[970,320],[970,363],[920,363],[920,478],[740,478]),[839,438],'Recámara con clóset, acceso desde el distribuidor y baño propio.'),
  upper('bano3','Baño de recámara 3','wet',PA([971,320],[1000,320],[1000,478],[933,478],[933,365],[971,365]),[964,402],'Lavabo, inodoro y regadera junto a la recámara 3.',['Baño']),
  upper('recamara4','Recámara 4','private',PA([1013,289],[1054,289],[1054,328],[1188,328],[1188,478],[1013,478]),[1072,358],'Cama doble, clóset y baño en el extremo superior.'),
  upper('bano4','Baño de recámara 4','wet',PA([978,217],[1189,217],[1189,283],[1012,283],[1012,309],[978,309]),[1105,265],'Baño con lavabo, inodoro, regadera y clóset auxiliar.',['Baño']),
  upper('recamara5','Recámara 5','private',rbPA(1199,403,1384,584),[1290,468],'Acceso desde el distribuidor interior, cama doble y baño propio.'),
  upper('bano5','Baño de recámara 5','wet',rbPA(1199,330,1384,393),[1280,380],'Baño con regadera, inodoro, lavabo y zona de lavado.',['Baño']),
  upper('recamara6','Recámara 6','private',rbPA(463,612,659,769),[560,747],'Recámara con clóset y baño propio junto al corredor interior.'),
  upper('bano6','Baño de recámara 6','wet',rbPA(463,780,659,841),[558,799],'Baño con lavabo, regadera, inodoro y clóset auxiliar.',['Baño']),
  upper('recamara7','Recámara 7','private',rbPA(463,925,659,1082),[564,968],'Recámara con clóset, baño propio y salida al balcón del frente.'),
  upper('bano7','Baño de recámara 7','wet',rbPA(463,853,659,914),[562,900],'Baño con lavabo, regadera, inodoro y clóset auxiliar.',['Baño']),
  upper('cuarto-lateral-alto','Cuarto lateral superior','private',PA([1199,117],[1384,45],[1384,245],[1199,245]),[1280,145],'Cuarto con cama, escritorio y tarja que se abre al pasillo exterior. Su nombre es descriptivo.',['Cuarto lateral']),
  upper('bano-lateral-alto','Baño del cuarto lateral','wet',rbPA(1199,257,1384,320),[1269,274],'Baño propio con regadera y zona de lavado.',['Baño']),
  upper('pasillo-alto','Distribuidor de planta alta','hall',PA([670,488],[1190,488],[1190,535],[725,535],[725,1064],[669,1097]),[916,514],'Conecta las recámaras con el área libre y bordea el vacío sobre el patio.',['Distribuidor']),
  upper('pasillo-lateral','Pasillo lateral exterior','terrace',rbPA(1394,102,1429,631),[1416,345],'Pasillo dibujado en la lámina alta. Su proyección rebasa el lindero derecho trazado con el croquis previo.',['Pasillo']),
  upper('balcon','Balcón','terrace',PA([453,1094],[496,1094],[496,1116],[536,1116],[536,1094],[668,1094],[453,1223]),[517,1153],'Balcón triangular al frente, con acceso desde la recámara 7.'),
  upper('escalera-alta','Desembarco interior','hall',PA([463,491],[511,491],[511,538],[668,538],[668,602],[463,602]),[566,580],'Proyección de la escalera interior sobre el hueco de losa.',['Escalera']),
  upper('escalera-ext-alta','Desembarco exterior','terrace',rbPA(1236,594,1393,674),[1303,634],'Llegada de la escalera exterior al pasillo lateral.',['Escalera exterior']),
  upper('vacio-patio','Vacío sobre el patio','void',PA([727,540],[1189,540],[1189,595],[1235,595],[1235,756],[727,1061]),[1059,682],'El patio y el estacionamiento permanecen abiertos entre ambos niveles.',['Vacío sobre patio']),
  upper('vacio-jardin-a','Vacío sobre el jardín social','void',PA([690,308],[967,200],[967,308]),[878,291],'Abertura sobre el jardín junto a la sala.',['Vacío']),
  upper('vacio-jardin-b','Vacío sobre el jardín principal','void',PA([975,205],[1188,119],[1188,205]),[1116,187],'Abertura sobre el jardín de la recámara principal.',['Vacío'])
];
function rbPA(...p){return ab(...p);}
rooms.find(r=>r.id==='cochera').parts=carBays;
const roomParts=r=>r.parts??[r.p];
const roomGroups={
  pb:[
    ['Vivienda',['sala','cocina','escalera','suite','distribuidor','vestidor','bano-principal','medio-bano','recamara2','bano2']],
    ['Cuartos laterales',['modC','aseoC','modA','aseoA']],
    ['Exterior y local',['cochera','patio','jardinA','jardinB','jardinera','jardin-escalera','horno','escalera-ext','local']]
  ],
  pa:[
    ['Recámaras',['recamara3','bano3','recamara4','bano4','recamara5','bano5','recamara6','bano6','recamara7','bano7']],
    ['Cuarto lateral',['cuarto-lateral-alto','bano-lateral-alto']],
    ['Circulación y exterior',['area-libre','pasillo-alto','escalera-alta','pasillo-lateral','escalera-ext-alta','balcon']],
    ['Vacíos',['vacio-patio','vacio-jardin-a','vacio-jardin-b']]
  ]
};
function wall(level,a,b,slots=[],width=9,tag='plain'){
  const start=from(level,a),end=from(level,b);
  const dx=b[0]-a[0],dy=b[1]-a[1],pixelLength=Math.hypot(dx,dy);
  const project=([x,y])=>m(((x-a[0])*dx+(y-a[1])*dy)/pixelLength);
  const open=slots.map(([kind,p,q,swing=1,sill,header])=>{
    const lo=project(p),hi=project(q);
    return {kind,start:Math.min(lo,hi),end:Math.max(lo,hi),hinge:lo<=hi?'a':'b',swing,sill:sill??(kind==='win'?.96:0),header:header??(kind==='win'?2.27:2.16)};
  }).sort((a,b)=>a.start-b.start);
  return {a:start,b:end,length:m(pixelLength),thick:m(width),open,tag};
}
const axis=(level,h,n,a,b,slots=[],width,tag)=>{
  const at=v=>h?[v,n]:[n,v];
  return wall(level,at(a),at(b),slots.map(([k,x,y,...v])=>[k,at(x),at(y),...v]),width,tag);
};
const H=(...a)=>axis('pb',true,...a),V=(...a)=>axis('pb',false,...a);
const h=(...a)=>axis('pa',true,...a),v=(...a)=>axis('pa',false,...a);
const D=(a,b,s=1)=>['door',a,b,s],W=(a,b,sill)=>['win',a,b,1,sill];
const G=(a,b)=>['glass',a,b,1,0,2.44], F=(a,b)=>['fold',a,b,1,0,2.52];
const wallsByLevel={
  pb:[
    V(464,392,1204,[],9,'ext'),wall('pb',[464,392],[690,306],[],9,'ext'),
    H(306,690,980,[G(714,840)],9,'ext'),V(979,202,478,[],9),
    H(202,979,1199,[G(1068,1190)],9,'ext'),H(368,1032,1199),
    V(1036,368,528,[D(375,419,-1)],9),H(477,980,1036,[D(985,1032)],6),
    V(1128,420,583,[W(533,574,1.48)],9),H(528,1036,1199,[W(1135,1194,1.5)],9),
    V(1036,528,581,[D(533,568,1)],8,'ext'),H(580,1036,1130,[],8,'ext'),
    H(529,685,1033,[F(691,794),F(811,908),F(925,1028)],7,'ext'),
    H(598,464,686,[],9),V(686,528,818,[G(535,591),W(619,680),D(743,700,-1),W(755,812,1.5)],9,'ext'),
    H(750,464,686,[D(502,544,-1)],9),H(818,464,686,[],9),
    V(686,818,1076,[],9,'ext'),wall('pb',[464,1204],[686,1076],
      [['portal',[523,1170],[638,1104]]],9,'ext'),
    V(1200,103,581,[],9,'ext'),wall('pb',[1200,103],[1394,30],[],9,'ext'),
    V(1394,30,581,[W(90,159,1.05),D(234,194,-1),W(249,310,1.52),W(322,383,1.52),D(399,438,-1),W(474,534)],9,'ext'),
    H(242,1200,1394,[D(1346,1307,-1)],9),H(316,1200,1394),H(389,1200,1394,[D(1346,1307,1)],9),
    H(580,1200,1394,[],9,'ext')
  ],
  pa:[
    v(458,402,1089,[],9,'ext'),wall('pa',[458,402],[686,315],[],9,'ext'),h(315,686,735,[],9,'ext'),
    v(973,211,315,[],9,'ext'),h(212,973,1194,[W(1012,1071,1.52),W(1138,1187,1.52)],9,'ext'),
    v(1194,113,486,[],9,'ext'),wall('pa',[1194,113],[1389,36],[],9,'ext'),
    v(1389,36,590,[W(101,168,1.05),D(244,203,-1),W(259,319,1.52),W(332,392,1.52),W(440,545)],9,'ext'),
    h(251,1194,1389,[D(1339,1301,-1)]),h(325,1194,1389),
    h(398,1194,1389,[D(1339,1301,1)]),h(589,1194,1389,[],9,'ext'),
    v(1194,535,589,[],9,'ext'),
    v(735,315,482),h(482,735,1005,[W(797,857),D(919,877,1)]),
    v(926,366,482),v(1005,315,482),h(318,735,1005,[D(969,927,-1)],9),
    v(1011,212,315),h(289,1011,1194,[D(1012,1054,-1)]),h(482,1005,1194,[D(1012,1055,1),W(1073,1137)],9),
    h(491,1140,1194,[D(1190,1150,-1)],6),
    h(606,458,664),v(664,606,1096,[W(628,690),D(768,726,-1),W(781,840,1.52),W(855,913,1.52),D(928,969,-1),W(989,1049)],9,'ext'),
    h(775,458,664,[D(497,535,-1)]),h(847,458,664),h(919,458,664,[D(497,535,1)]),
    h(1089,458,664,[D(496,535,-1)],9,'ext')
  ]
};
const lowerShell=PB([459,391],[690,301],[975,301],[975,197],[1195,197],[1195,585],[1031,585],[1031,530],[690,530],[690,1079],[459,1214]);
const lowerWing=PB([1195,101],[1399,21],[1399,585],[1195,585]);
const upperShell=PA([453,400],[686,310],[968,310],[968,207],[1189,207],[1189,111],[1394,30],[1394,594],[1189,594],[1189,537],[727,537],[727,1063],[664,1101],[453,1094]);
const balconySlab=PA([453,1094],[664,1094],[668,1098],[453,1223]);
const outsidePass=ab(1394,102,1430,632);
const foyer=rb(690,531,1030,567);
const floorsByLevel={pb:[lowerShell,lowerWing],pa:[upperShell,balconySlab,outsidePass]};
const upperSlabCells=[
  PA([453,400],[686,310],[968,310],[968,207],[1189,207],[1189,111],[1394,30],[1394,538],[453,538]),
  ab(453,538,727,594),ab(1189,538,1394,594),
  PA([453,594],[727,594],[727,1063],[664,1101],[453,1094])
];
const roofCellsUpper=[
  PA([453,400],[686,310],[968,310],[968,207],[1189,207],[1189,111],[1394,30],[1394,594],[1189,594],[1189,537],[727,537],[727,1063],[664,1101],[453,1094])
];
const rails=[
  [[727,540],[1189,540]],[[727,540],[727,1063]],
  [[453,1093],[453,1223]],[[453,1223],[668,1098]],
  [[1430,102],[1430,632]],[[1394,102],[1430,102]]
].map(p=>p.map(v=>from('pa',v)));
const thickColumns=rect=>rect.map(p=>rb(...p));
const columns=thickColumns([[680,520,690,533],[795,520,812,533],[908,520,925,533]]);
const oven={p:rb(938,259,967,294)};
const trees=[[1167,145,10,1.34],[1176,165,13,1.15],[1148,552,9,.62],[1174,559,12,.76],[1269,691,13,.84],[1291,687,12,.82]]
  .map(([x,y,r,h])=>({at:rp(x,y),r:m(r),h}));
const f=(...a)=>item('pb',...a),g=(...a)=>item('pa',...a);
const furnitureByLevel={
  pb:[
    f('sofa',672,337,715,478,180),f('sofa',542,452,584,551,90),f('coffee',576,379,610,444),f('chair',471,399,514,440,-90),
    f('island',844,336,891,478),f('cook',861,385,888,419),...Array.from({length:5},(_,i)=>f('stool',817,340+i*27,841,363+i*27)),
    f('counter',942,352,974,477),f('sink',946,390,971,413),f('fridge',936,313,970,351),
    f('queen',1108,232,1177,340,-90),f('side',1170,211,1191,231),f('side',1170,340,1191,359),f('console',988,237,1003,322),
    f('closet',1042,421,1066,498),f('closet',1066,496,1122,520),f('vanity',1166,376,1193,418),
    f('wc',1160,431,1191,457,90),f('shower',1134,468,1193,520),f('wc',1075,543,1099,564,-90),f('vanity',1101,542,1124,567),
    f('queen',554,605,624,706,180),f('side',532,605,552,628),f('side',625,605,648,628),f('closet',471,605,502,743),
    f('closet',470,756,502,811),f('vanity',532,785,576,812),f('wc',586,778,614,812,180),f('shower',628,757,680,812),
    f('twin',1229,136,1284,238,90),f('desk',1207,112,1253,136),f('counter',1360,54,1389,177),f('sink',1361,145,1387,166),
    f('twin',1229,475,1284,577,90),f('counter',1206,398,1232,470),f('sink',1207,434,1230,457),f('desk',1357,494,1387,561),
    f('shower',1206,248,1253,310),f('wc',1262,276,1290,310,180),f('vanity',1302,285,1329,310),f('laundry',1350,257,1385,297),
    f('shower',1206,322,1253,383),f('wc',1262,322,1290,355),f('vanity',1302,322,1329,347),f('laundry',1350,332,1385,376)
  ],
  pa:[
    g('queen',798,324,867,422,180),g('side',775,322,796,345),g('side',869,322,889,345),g('closet',742,322,771,478),
    g('vanity',970,322,997,370),g('wc',963,387,997,414,-90),g('shower',933,425,999,477),
    g('queen',1103,350,1173,455,-90),g('side',1161,345,1184,366),g('side',1161,438,1183,461),g('closet',1068,298,1187,325),
    g('closet',980,218,1009,308),g('vanity',1022,218,1072,250),g('wc',1088,218,1117,253),g('shower',1138,218,1188,284),
    g('queen',1259,477,1328,579),g('side',1236,553,1257,577),g('side',1331,553,1352,577),g('chair',1202,406,1236,440),g('side',1202,443,1223,463),
    g('shower',1199,331,1247,392),g('wc',1257,331,1283,366),g('vanity',1296,330,1322,354),g('laundry',1347,338,1383,378),
    g('twin',1224,147,1278,248,90),g('desk',1201,119,1249,145),g('counter',1354,61,1384,185),g('sink',1355,152,1381,175),
    g('shower',1199,257,1247,319),g('wc',1257,284,1283,319,180),g('vanity',1296,295,1322,319),g('laundry',1347,265,1383,306),
    g('queen',542,613,611,713,180),g('side',519,613,540,636),g('side',613,613,635,636),g('closet',464,613,495,768),
    g('closet',464,781,495,840),g('vanity',511,814,553,840),g('wc',564,808,589,841,180),g('shower',608,781,658,841),
    g('closet',464,854,495,913),g('vanity',511,853,553,879),g('wc',564,854,589,888),g('shower',608,854,658,913),
    g('queen',564,980,633,1080),g('side',541,1055,562,1078),g('side',636,1055,656,1078),g('closet',464,926,495,1080)
  ]
};
