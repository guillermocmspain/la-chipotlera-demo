"use strict";

// Textos de la selección, en el mismo orden que los perfiles de productos.js.
const fichas = [
  {
    id:"fuegos-del-barrio", fotos:["gal1","estudio","gal6"],
    es:[
      ["Fuegos","del Barrio"],"Salsa picante","Bajo",
      "La Chipotlera y La Pegatina se juntan en una botella. Primero llega el tomate, luego el humo del chipotle y, al final, una chispa de canela.",
      "Tomate, aceite de girasol, vinagre de manzana, cebolla blanca, chile chipotle, azúcar de caña, sal virgen, ajo, orégano, canela, comino y laurel.",
      "Prueba unas gotas sobre tacos de pollo asado, con cebolla morada y un gajo de lima. También le va bien a una quesadilla recién hecha."
    ],
    en:[
      ["Fuegos","del Barrio"],"Hot sauce","Mild",
      "La Chipotlera and La Pegatina share a bottle. Tomato comes first, followed by smoky chipotle and a hint of cinnamon.",
      "Tomato, sunflower oil, apple cider vinegar, white onion, chipotle chilli, cane sugar, sea salt, garlic, oregano, cinnamon, cumin and bay leaf.",
      "Try a few drops on roast chicken tacos with red onion and a squeeze of lime, or on a quesadilla straight off the griddle."
    ]
  },
  {
    id:"chicharrona",fotos:["gal1","estudio","gal2"],
    es:[
      ["Chicharrona","Chile crujiente"],"Chile en aceite","Medio-bajo",
      "Al hundir la cuchara se oye el crujido. El jalapeño tostado perfuma el aceite y deja un picor suave que se queda un rato en la boca.",
      "Chile jalapeño, aceite de girasol y sal.",
      "Remueve el tarro para recoger aceite y trocitos de chile a la vez. Añade una cucharada justo antes de servir sobre huevos fritos, una crema de calabaza o una pizza."
    ],
    en:[
      ["Chicharrona","Chilli crisp"],"Chilli oil","Medium-low",
      "You hear the crunch as the spoon goes in. Toasted jalapeños infuse the oil and leave a gentle, lingering heat.",
      "Jalapeño chilli, sunflower oil and salt.",
      "Stir so you scoop up both the oil and the crunchy bits. Spoon over fried eggs, squash soup or pizza just before serving."
    ]
  },
  {
    id:"chilichurri",fotos:["gal10","estudio","gal6"],
    es:[
      ["Chilichurri","con chipotle"],"Chimichurri","Medio-bajo",
      "Perejil, orégano y ajo para empezar. El vinagre de manzana aporta frescura y los chiles chipotle y morita le dan al chimichurri su fondo ahumado.",
      "Aceite de girasol, vinagre de manzana, perejil, pimentón dulce, orégano, ajo, chipotle, chile morita, sal, tomillo y pimienta negra.",
      "Agita bien el tarro antes de servir. Pruébalo con unas verduras a la brasa, sobre un corte de carne o en un bocadillo de berenjena asada."
    ],
    en:[
      ["Chilichurri","with chipotle"],"Chimichurri","Medium-low",
      "Parsley, oregano and garlic lead the way. Cider vinegar brings freshness, while chipotle and morita chillies lend this chimichurri a smoky finish.",
      "Sunflower oil, apple cider vinegar, parsley, sweet paprika, oregano, garlic, chipotle, morita chilli, salt, thyme and black pepper.",
      "Shake the jar well before serving. Spoon it over grilled vegetables or steak, or try it in a roasted aubergine sandwich."
    ]
  },
  {
    id:"brava",fotos:["gal1","brava3","estudio"],
    es:[
      ["Brava","con chipotle"],"Salsa brava","Bajo",
      "El tomate y la cebolla hacen de base. El chipotle ahumado y el pimentón dulce ponen el acento en esta brava de picor suave.",
      "Tomate, cebolla, agua, vinagre de manzana, aceite de oliva virgen, harina de garbanzo, sal virgen, chile chipotle, ajo, panela, pimentón dulce y especias.",
      "Sirve sobre patatas doradas, crujientes por fuera y tiernas por dentro. Para un contraste fresco, añade un poco de alioli al lado."
    ],
    en:[
      ["Brava","with chipotle"],"Brava sauce","Mild",
      "Tomato and onion make up the base. Smoked chipotle and sweet paprika give this gently spicy brava its character.",
      "Tomato, onion, water, apple cider vinegar, virgin olive oil, chickpea flour, sea salt, chipotle chilli, garlic, raw cane sugar, sweet paprika and spices.",
      "Serve over golden potatoes, crisp on the outside and tender within. Add a little aioli on the side for contrast."
    ]
  },
  {
    id:"sala",fotos:["sala4","sala3","estudio"],
    es:[
      ["Salá","con chipotle"],"Sal ahumada","Medio-bajo",
      "Dos ingredientes bastan para llevar el aroma de la leña a la mesa. La sal se deshace enseguida y queda el toque ahumado del chipotle.",
      "Sal virgen y chile chipotle.",
      "Espolvorea una pizca sobre un tomate maduro con aceite de oliva. También funciona al terminar unas mazorcas asadas o en el borde de un vaso de margarita."
    ],
    en:[
      ["Salá","with chipotle"],"Smoked salt","Medium-low",
      "Two ingredients bring the aroma of a wood fire to the table. The salt dissolves quickly, leaving the smoky warmth of chipotle.",
      "Sea salt and chipotle chilli.",
      "Sprinkle a pinch over ripe tomato with olive oil. Use it to finish grilled corn or to rim a margarita glass."
    ]
  },
  {
    id:"marciana",fotos:["marciana2","estudio","marciana3"],
    es:[
      ["Marciana","Salsa verde"],"Tomatillo verde","Medio-bajo",
      "El tomatillo verde tiene un punto dulce y otro ácido. El cilantro le da frescor y el chile serrano deja un picor suave al final.",
      "Tomatillo verde, cilantro, chile serrano, sal virgen, ajo, comino y goma xantana.",
      "Échala sobre unos tacos de pescado recién hechos o úsala para preparar chilaquiles verdes con huevo."
    ],
    en:[
      ["Marciana","Salsa verde"],"Green tomatillo","Medium-low",
      "Green tomatillos balance sweetness with a little tang. Coriander adds freshness and serrano chilli brings a gentle heat to the finish.",
      "Green tomatillo, coriander, serrano chilli, sea salt, garlic, cumin and xanthan gum.",
      "Spoon it over freshly made fish tacos or use it for green chilaquiles topped with a fried egg."
    ]
  }
];
const textosFicha={
  es:{origen:["Hecho en","Segovia"],volver:"Volver",bajar:"Ver el producto al completo",ingredientes:"Ingredientes",titulos:["Sabor","Ingredientes","Cómo disfrutarlo"],picor:"Picor",mas:"Ver más información",menos:"Ver menos",comprar:"Ver en tienda",otros:"Otros sabores",inicio:"Volver al inicio",tienda:"Tienda",galeria:"Galería",prev:"Foto anterior",next:"Foto siguiente",
    fotos:{gal1:"Chiles rojos preparados para ahumar",gal2:"Jalapeños en la huerta",gal6:"Chiles en el ahumadero",gal10:"Cosecha de chiles verdes",sala4:"Detalle de la sal con chipotle",sala3:"Tarro de Salá en la mano",brava3:"Botella de Brava",estudio:"Detalle del envase"}},
  en:{origen:["Made in","Segovia, Spain"],volver:"Back",bajar:"See the whole product",ingredientes:"Ingredients",titulos:["Flavour","Ingredients","Serving ideas"],picor:"Heat",mas:"More information",menos:"Show less",comprar:"View in shop",otros:"More flavours",inicio:"Back to home",tienda:"Shop",galeria:"Gallery",prev:"Previous photo",next:"Next photo",
    fotos:{gal1:"Red chillies ready to be smoked",gal2:"Chillies on the plant",gal6:"Chillies in the smokehouse",gal10:"Harvesting green chillies",sala4:"Close-up of chipotle salt",sala3:"A jar of Salá in hand",brava3:"A bottle of Brava",estudio:"Packaging detail"}}
};
Object.assign(textosFicha.es.fotos,{marciana2:"Tomatillos recién cosechados",marciana3:"Salsa verde a cucharadas"});
Object.assign(textosFicha.en.fotos,{marciana2:"Freshly picked tomatillos",marciana3:"A spoonful of salsa verde"});

