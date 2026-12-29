"use strict";

// Solo los seis envases de la portada se cargan en WebGL al arrancar.
const destacados=productos.length;
(()=>{
  function incorporar(id,nombre,url,formato,medidas,etiqueta,tema,es,en){
    const base=tema||id,referencia=fichas.findIndex(f=>f.id===base);
    const [w,h]=medidas;
    const fotos=referencia<0?[base+"-gal0","estudio",base+"-gal1"]:fichas[referencia].fotos;
    if(!es){
      const f=fichas[referencia];
      es=[[productos[referencia].nombre,"Gran formato"],...f.es.slice(1)];
      en=[[productos[referencia].nombre,"Large format"],...f.en.slice(1)];
    }
    const p={nombre,formato,url,detalle:es[1],en:en[1],notas:es[3],botella:h/w>2.65,
      limite:[0,0,w,h],etiqueta,plano:!etiqueta,tema:base,
      papel:["#ffdb93","#382044","#f50"],color:["#fff4de","#382044","#d83a20","#ffa639"]};
    productos.push(p);
    fichas.push({id,fotos,es,en});
    for(const lang of ["es","en"])for(const foto of fotos){
      textosFicha[lang].fotos[foto]??=lang==="es"?"Fotografía de producto":"Product photo";
    }
  }
  incorporar("negra","Negra","negra-ancestral-e-inolvidable","125 ml",[391,1438],[630,1337],null,
   [["Negra","con habanero"],"Habanero asado","Alto","El tostado intenso del habanero, la cebolla y el ajo deja un fondo de café y un final picante.","Agua, habanero, cebolla, vinagre blanco, ajo, aceite de girasol, sal virgen, azúcar de caña y café.","Pon unas gotas sobre tacos de setas o unas costillas a la brasa."],
   [["Negra","roast habanero"],"Roast habanero","Hot","Charred chilli, onion and garlic give way to a dark coffee finish.","Water, habanero, onion, white vinegar, garlic, sunflower oil, sea salt, cane sugar and coffee.","Use a few drops on mushroom tacos or grilled ribs."]);
  incorporar("llorona","Llorona","llorona-la-mas-picante","125 ml",[395,1447],[635,1344],null,
   [["Llorona","piña y chile"],"Piña y habanero","Alto","El dulzor de la piña da paso al picor del habanero y el chile güero.","Piña, chile amarillo, cebolla, agua, chile güero, vinagre de manzana, habanero, ajo, panela, sal virgen, orégano y comino.","Añade unas gotas a unos tacos de pescado y termina con cilantro fresco."],
   [["Llorona","pineapple"],"Pineapple & chilli","Hot","Sweet pineapple leads into habanero and güero chilli heat.","Pineapple, yellow chilli, onion, water, güero chilli, cider vinegar, habanero, garlic, panela, sea salt, oregano and cumin.","Add a few drops to fish tacos and finish with fresh coriander."]);
  incorporar("genial","Genial","genial-la-original-la-estrella","125 ml",[391,1438],[631,1345],null,
   [["Genial","con chipotle"],"Chipotle ahumado","Medio-bajo","Tomate, humo de chipotle y una pizca de canela para un picor suave.","Tomate, aceite de girasol, vinagre de manzana, cebolla blanca, chipotle, azúcar de caña, sal virgen, ajo, orégano, canela, comino y laurel.","Mézclala con mayonesa para acompañar una hamburguesa o unas patatas."],
   [["Genial","with chipotle"],"Smoked chipotle","Medium-low","Tomato, smoky chipotle and a pinch of cinnamon with gentle heat.","Tomato, sunflower oil, cider vinegar, white onion, chipotle, cane sugar, sea salt, garlic, oregano, cinnamon, cumin and bay leaf.","Stir into mayonnaise for burgers or fries."]);
  incorporar("fogosa","Fogosa","fogosa-apta-para-valientes","125 ml",[391,1451],[629,1337],null,
   [["Fogosa","doble chile"],"Chipotle y chile de agua","Alto","El chile de agua intensifica el picante sobre una base de tomate y chipotle ahumado.","Tomate, aceite de girasol, vinagre de manzana, cebolla blanca, chipotle, azúcar de caña, sal virgen, ajo, chile de agua, orégano, canela, comino y laurel.","Empieza con unas gotas en un guiso de alubias y ajusta al gusto."],
   [["Fogosa","two chillies"],"Smoky chilli","Hot","Chile de agua turns up the heat on a smoky tomato and chipotle base.","Tomato, sunflower oil, cider vinegar, white onion, chipotle, cane sugar, sea salt, garlic, chile de agua, oregano, cinnamon, cumin and bay leaf.","Stir a few drops into a bean stew and adjust to taste."]);
  incorporar("tecnica","Técnica","tecnica-la-todo-poderosa","125 ml",[391,1447],[625,1340],null,
   [["Técnica","fermentada"],"Chiles serranos","Medio-bajo","El vinagre de manzana y el hibisco realzan el punto ácido de los chiles fermentados.","Vinagre de manzana, chile serrano, morita, chile de agua, flor de hibisco, pimienta de Jamaica, hierbas aromáticas y sal virgen.","Pruébala con aguacate, en una vinagreta o sobre una tostada de atún."],
   [["Técnica","fermented"],"Serrano chillies","Medium-low","Apple cider vinegar and hibiscus lift the tang of fermented chillies.","Cider vinegar, serrano, morita, chile de agua, hibiscus, allspice, herbs and sea salt.","Try it on avocado, in vinaigrette or on a tuna tostada."]);
  incorporar("ruda","Ruda","ruda-me-llaman-el-cuerpo","125 ml",[391,1447],[634,1349],null,
   [["Ruda","fermentada"],"Serrano y morita","Medio","Una salsa con cuerpo que combina chiles fermentados, hibisco y pimienta de Jamaica.","Vinagre de manzana, serrano, chipotle, morita, sal virgen, chile de agua, habanero, Carolina Reaper, hibisco, pimienta de Jamaica y hierbas aromáticas.","Añade una cucharadita a unos huevos rancheros o a una quesadilla."],
   [["Ruda","fermented"],"Serrano & morita","Medium","A full-bodied blend of fermented chillies, hibiscus and allspice.","Cider vinegar, serrano, chipotle, morita, sea salt, chile de agua, habanero, Carolina Reaper, hibiscus, allspice and herbs.","Add a spoonful to huevos rancheros or a quesadilla."]);
  incorporar("macha","Macha Picona","macha-picona-caracter-ancestral","212 ml",[756,905],[312,814],null,
   [["Macha","Picona"],"Chile y cacahuete","Medio-alto","Tres chiles y cacahuete tostado le dan una textura densa y crujiente.","Jalapeño, aceite de girasol, vinagre de manzana, cacahuetes, chile morita, chile de árbol, ajo y sal virgen. Contiene cacahuetes.","Remueve el tarro y reparte una cucharada sobre arroz, fideos o verduras."],
   [["Macha","Picona"],"Chilli & peanut","Medium-high","Three chillies and roasted peanuts give this sauce a rich crunch.","Jalapeño, sunflower oil, cider vinegar, peanuts, morita, árbol chilli, garlic and sea salt. Contains peanuts.","Stir and spoon over rice, noodles or vegetables."]);
  incorporar("chocolate","Chocolate Chipotle","chocolate-chipotle","70 g",[1514,1352],null,null,
   [["Chocolate","chipotle"],"Chocolate negro","Medio-alto","Cacao de Perú al 75 %, chile ahumado y un toque cítrico de lima seca.","Cacao, azúcar de caña, manteca de cacao, chipotle, jalapeño, sal y lima deshidratada. Puede contener trazas de frutos secos, leche y gluten.","Deja que se funda un trocito junto a un café solo."],
   [["Chocolate","chipotle"],"Dark chocolate","Medium-high","Peruvian 75% dark chocolate with smoked chilli and a twist of dried lime.","Cocoa beans, cane sugar, cocoa butter, chipotle, jalapeño, salt and dried lime. May contain nuts, milk and gluten.","Let a square melt on your tongue with a black coffee."]);
  incorporar("chilicious","Chilicious","chilicious-pack-regalo-4-salsas-la-chipotlera","4 uds.",[1342,1046],null,null,
   [["Chilicious","Pack regalo"],"Caja de degustación","Variado","Cuatro sabores en una caja para probar el chipotle, el serrano y la salsa macha.","Incluye Genial, Ruda, Salá y Macha Picona. Contiene cacahuetes. Consulta la composición de cada envase en la tienda.","Sirve los cuatro en cuencos junto a tortillas calientes y verduras asadas."],
   [["Chilicious","Gift box"],"Tasting box","Mixed","Four flavours to explore chipotle, serrano and salsa macha.","Includes Genial, Ruda, Salá and Macha Picona. Contains peanuts. See the shop for each product’s ingredients.","Serve in four bowls with warm tortillas and roasted vegetables."]);
  for(const [id,nombre,formato,w,h,y0,y1] of [
    ["genial","Genial","700 ml",394,740,182,655],["fogosa","Fogosa","700 ml",393,740,185,656],
    ["marciana","Marciana","700 ml",394,740,180,653],["tecnica","Técnica","500 ml",192,883,291,671],
    ["ruda","Ruda","500 ml",192,883,290,670],["sala","Salá","550 g",393,740,180,652]
  ]){
    const sufijo=formato==="550 g"?"550gr":formato.replace(" ","");
    incorporar(id+"-xl",nombre+" XL",id+"-gran-formato-"+sufijo,formato,[w,h],[y0,y1],id);
  }
  productos.forEach((p,i)=>{
    p.tema??=fichas[i].id;
    p.miniatura="assets/envase-"+fichas[i].id+".webp";
  });
})();

function miniatura(p,diferir=false){
  const img=new Image();
  img.draggable=false;img.alt=p.nombre;
  if(p.archivo)img.addEventListener("error",()=>{img.src="assets/"+p.archivo},{once:true});
  img.decoding="async";
  if(diferir)p.cargar=()=>{img.src=p.miniatura;delete p.cargar};
  else img.src=p.miniatura;
  return img;
}
