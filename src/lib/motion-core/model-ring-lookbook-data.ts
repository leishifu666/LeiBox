import type { LookbookLook } from './model-ring-lookbook';

// Generated studio portraits are embedded by the source builder. Production
// consumers can replace every image, product and hotspot through options.looks.
const apparel = ['S', 'M', 'L', 'XL'];
const shoes = ['40', '41', '42', '43', '44', '45'];
type Row = [string, number, [number, number][], [string, string, number, string[]][]];
const rows: Row[] = [
  ['Do Not Disturb', .0406, [[74,32],[30,47],[50,57]], [['Washed Boxy Tee','Top',44,apparel],['Ringer Long Sleeve','Top',38,apparel],['Studded Belt','Accessory',34,['One size']]]],
  ['Shuffle', .095, [[80,35],[41,67],[38,85]], [['Nylon Harrington','Outerwear',138,apparel],['Track Trousers','Bottom',88,apparel],['Silver Runners','Shoes',132,shoes]]],
  ['Repeat One', .0506, [[80,38],[27,74],[72,91]], [['Brushed Cardigan','Top',96,apparel],['Faded Baggy Jeans','Bottom',112,apparel],['Trail Runners','Shoes',128,shoes]]],
  ['Signal Lost', .0813, [[72,32],[42,62],[20,86]], [['Cobalt Track Jacket','Outerwear',112,apparel],['Cargo Trousers','Bottom',98,apparel],['Chrome Runners','Shoes',124,shoes]]],
  ['Off Grid', .0506, [[62,32],[45,74],[43,92]], [['Cable Knit Sweater','Top',124,apparel],['Utility Cargo','Bottom',102,apparel],['Canvas Skate Shoes','Shoes',72,shoes]]],
  ['Static', .0125, [[80,38],[72,66],[35,83]], [['Metallic Bomber','Outerwear',164,apparel],['Dirty Wash Jeans','Bottom',118,apparel],['Mesh Runners','Shoes',126,shoes]]],
  ['Side A', .0919, [[63,32],[29,69],[73,86]], [['Cropped Sweatshirt','Top',68,apparel],['Wide Cord Trousers','Bottom',96,apparel],['Leather Court Shoes','Shoes',110,shoes]]],
  ['Airplane Mode', .0462, [[20,34],[37,74],[56,90]], [['Panel Camp Shirt','Top',78,apparel],['Parachute Pants','Bottom',92,apparel],['White Trainers','Shoes',112,shoes]]],
  ['Slow Hours', .0619, [[72,36],[40,66],[40,90]], [['Knit Polo','Top',82,apparel],['Pleated Chinos','Bottom',90,apparel],['Suede Trainers','Shoes',138,shoes]]],
];

const tones=['#728176','#cd6633','#983f33','#2365a7','#ded8c4','#a7a8a8','#ead581','#93b3c9','#665044'];
const portraits=['__LEIBOX_LOOK_1__','__LEIBOX_LOOK_2__','__LEIBOX_LOOK_3__','__LEIBOX_LOOK_4__','__LEIBOX_LOOK_5__','__LEIBOX_LOOK_6__','__LEIBOX_LOOK_7__','__LEIBOX_LOOK_8__','__LEIBOX_LOOK_9__'];
function productIcon(kind: string,color: string){
  const shape=kind==='Bottom'?'<path d="M29 14h42l4 68H57L50 43l-7 39H25z"/>':kind==='Shoes'?'<path d="M20 48h25l12 13 22 6q7 3 5 13H15V67z"/>':kind==='Accessory'?'<path fill="none" stroke="currentColor" stroke-width="9" d="m20 38 60 24-9 14-50-23z"/><rect x="34" y="35" width="25" height="28" rx="3" fill="none" stroke="#222" stroke-width="4"/>':'<path d="m30 20 12-5q8 10 16 0l12 5 20 16-12 19-10-7v36H32V48l-10 7-12-19z"/>';
  return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="${color}" color="${color}" stroke="#0002" stroke-width="1">${shape}</g></svg>`);
}
export const demoLooks: readonly LookbookLook[] = rows.map(([name,,pins,pieces],index) => ({
  id: `look-${index+1}`, name, foot:0,
  image: portraits[index],
  pieces: pieces.map(([title,kind,price,sizes],p) => ({id:`piece-${index+1}-${p+1}`,name:title,kind,price,sizes,image:productIcon(kind,tones[index]),hotspot:pins[p]})),
}));
