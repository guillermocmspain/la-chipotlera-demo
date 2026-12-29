"use strict";

// El preloader y el menú comparten las siluetas, la caída y el cálculo de las pilas.
const chiles=(()=>{
  const formas={
    jalapeno:"M53 34Q54 20 69 11L64 4Q50 11 46 33L29 37Q21 39 18 51L19 76 25 101 39 125 55 140Q65 147 74 144L79 138 70 106 79 74 81 51Q81 42 73 39Z",
    serrano:"M66 31L62 13 54 3 48 9 56 19 58 31 43 36Q35 41 36 57L39 89 32 112 19 132 7 141Q3 147 13 147L31 141 51 126 67 106 79 76 83 48Q82 37 74 34Z",
    habanero:"M52 39L54 22 48 9 39 5 35 13 43 19 44 38 25 35 11 42Q2 48 3 65L7 87 18 104 22 121Q24 129 36 128L45 124 55 134Q62 139 71 129L78 113 91 93 98 68 94 51Q91 37 75 37L66 34Z",
    poblano:"M45 32L40 17 42 5 52 6 50 16 53 32 69 26 85 33Q94 39 91 54L85 82 73 102 59 123 34 145Q23 151 23 140L26 115 19 94 7 65 6 44Q10 30 23 29L33 27Z"
  };
  // Se mide una sola vez cada silueta. La superficie de la pila se calcula
  // al preparar la escena, sin ejecutar un motor de física durante la carga.
  function contorno(d){
    const trazo=document.createElementNS("http://www.w3.org/2000/svg","path");
    trazo.setAttribute("d",d);
    const longitud=trazo.getTotalLength();
    return Array.from({length:112},(_,i)=>{
      const p=trazo.getPointAtLength(longitud*i/112);
      return [p.x-50,p.y-77.5];
    });
  }
  const nombres=Object.keys(formas);
  let bordes;
  function componer(W,H,escala,cantidad,colores,semilla=132,centroLibre=false){
    bordes??=nombres.map(n=>contorno(formas[n]));
    const dx=Math.max(2,Math.round(escala/50));
    const suelo=new Float32Array(Math.ceil(W/dx)+2).fill(H-1);
    const piezas=[];
    const primera=centroLibre?0:semilla%4;
    // Se mantienen las mismas formas y posiciones si cambia la orientación.
    function azar(){semilla=(semilla*16807)%2147483647;return semilla/2147483647}
    for(let i=0;i<cantidad;i++){
      const forma=(primera+i*3+Math.floor(i/5))%4;
      const giro=(i%2?1:-1)*(26+azar()*105);
      const tam=escala*(.72+azar()*.41),ang=giro*Math.PI/180;
      const cos=Math.cos(ang)*tam/100,sin=Math.sin(ang)*tam/100;
      const puntos=bordes[forma].map(([x,y])=>[x*cos-y*sin,y*cos+x*sin]);
      const izq=Math.min(...puntos.map(p=>p[0])),der=Math.max(...puntos.map(p=>p[0]));
      let mejor=null;
      for(let j=0;j<36;j++){
        const x=2-izq+azar()*(W-der+izq-4);
        let y=H;
        for(const [u,v] of puntos){
          const k=Math.floor((x+u)/dx);
          y=Math.min(y,suelo[k]-v,suelo[k+1]-v);
        }
        // Un hueco central mantiene el número legible al crecer los laterales.
        if(puntos.some(([u,v])=>{
          const centro=centroLibre&&Math.abs(x+u-W/2)<Math.min(W*.32,H*.42);
          return y+v<(centro?H*.66:H*.06);
        }))continue;
        const puntuacion=y+Math.abs(x-W/2)*.07+azar()*tam*.42;
        if(!mejor||puntuacion>mejor.puntuacion)mejor={x,y,puntuacion};
      }
      if(!mejor)continue;
      const {x,y}=mejor;
      for(const [u,v] of puntos){
        const k=Math.floor((x+u)/dx);
        suelo[k]=Math.min(suelo[k],y+v);
        suelo[k+1]=Math.min(suelo[k+1],y+v);
      }
      piezas.push({x,y,tam,giro,nombre:nombres[forma],color:colores[(i+Math.floor(i/4))%colores.length]});
    }
    return piezas;
  }
  function dibujar({x,y,tam,giro,nombre,color},espera,vuelo){
    return `<svg viewBox="0 0 100 155" style="left:${x}px;top:${y}px;width:${tam}px;color:${color};--rot:${giro}deg;--desde:${-y-tam}px;--salto:${-tam*.075}px;animation-delay:${espera}ms;animation-duration:${vuelo}ms"><path fill="currentColor" d="${formas[nombre]}"/></svg>`;
  }
  return {componer,dibujar};
})();

// Las siluetas y el contador comparten el ritmo de carga de las texturas iniciales.
const precarga=(()=>{
  const capa=document.querySelector("#carga");
  const reducido=matchMedia("(prefers-reduced-motion: reduce)");
  const contador=capa.querySelector("span");
  const lluvia=capa.querySelector(".lluvia");
  const colores=["#d94708","#426236","#9d1517","#ed8d05","#dc0921","#345534"];
  const duracion=1640;
  let fin=true,alSalir;
  function apilar(){
    if(fin||reducido.matches)return;
    const W=lluvia.clientWidth,H=lluvia.clientHeight;
    if(!W||!H)return;
    const escala=Math.min(W*.225,H*.195);
    const cantidad=Math.min(40,Math.round(2.9*W/escala));
    const piezas=chiles.componer(W,H,escala,cantidad,colores,132,true);
    lluvia.innerHTML=piezas.map((pieza,i)=>{
      const espera=i/Math.max(1,piezas.length-1)*(duracion-610);
      return chiles.dibujar(pieza,espera+inicio-performance.now(),465*Math.sqrt(pieza.y/H)+145);
    }).join("");
  }
  // El tiempo arranca en el primer fotograma visible, incluso si se abre
  // en una pestaña de fondo o se vuelve con los archivos ya descargados.
  let inicio=0,limite,limpieza,marco,esperaSalida,version=0;
  function ocultar(){
    capa.hidden=true;
    lluvia.replaceChildren();
    capa.classList.remove("lista");
  }
  function salir(inmediato=false){
    if(fin)return;
    fin=true;
    clearTimeout(limite);
    clearTimeout(esperaSalida);
    cancelAnimationFrame(marco);
    window.removeEventListener("resize",apilar);
    document.documentElement.classList.remove("cargando");
    if(inmediato||reducido.matches)ocultar();
    else{
      capa.classList.add("lista");
      limpieza=setTimeout(ocultar,620);
    }
    alSalir?.();
  }
  window.addEventListener("pagehide",()=>{
    salir(true);
    clearTimeout(limpieza);
    ocultar();
  });
  return (promesas,reanudar)=>{
    if(!fin)return;
    fin=false;
    const turno=++version;
    clearTimeout(limpieza);
    alSalir=reanudar;
    capa.classList.remove("lista");
    capa.hidden=false;
    document.documentElement.classList.add("cargando");
    contador.textContent="0%";
    capa.setAttribute("aria-valuenow","0");
    let hechas=0,anterior=0;
    const listas=Promise.allSettled(promesas);
    for(const tarea of promesas)Promise.resolve(tarea).then(()=>hechas++,()=>hechas++);
    function actualizar(ahora){
      if(fin||turno!==version)return;
      const t=reducido.matches?1:Math.max(0,Math.min(1,(ahora-inicio)/duracion));
      const progreso=hechas===promesas.length?1:hechas/promesas.length;
      const n=Math.floor(100*t*(.75+.25*progreso));
      if(n!==anterior){
        contador.textContent=n+"%";
        capa.setAttribute("aria-valuenow",n);
        anterior=n;
      }
      if(n===100)esperaSalida=setTimeout(()=>salir(),reducido.matches?0:90);
      else if(t<1)marco=requestAnimationFrame(actualizar);
      else listas.then(()=>{
        if(!fin&&turno===version)marco=requestAnimationFrame(actualizar);
      });
    }
    marco=requestAnimationFrame(ahora=>{
      inicio=ahora;
      apilar();
      window.addEventListener("resize",apilar);
      limite=setTimeout(()=>salir(),8500);
      actualizar(ahora);
    });
  };
})();

const relatoMarca={
  es:{
    portada:"Nuestra historia",ubicacion:"Navas de Oro<br>Segovia",huerta:"Huerta de<br>La Retamilla",
    origen:"En la parcela familiar de Navas de Oro crecían tomates, berenjenas y judías. Beatriz Alonso y Luis García vendían la cosecha en su tienda de Madrid. Un día entraron unos cocineros con una pregunta.",
    pregunta:"¿Podéis cultivar<br>jalapeños en Segovia?",
    respuesta:"Era 2012. El equipo de Punto MX buscaba también chiles serranos y tomatillos frescos. En La Retamilla hicimos sitio entre las hortalizas para probar. Así empezó La Chipotlera.",
    titulo:"Descubre<br>nuestra<br>historia",tituloLargo:"De la huerta<br>a la mesa",
    mas:"Conoce nuestra historia",sigue:"Más sabores",tienda:"Ver todos los productos",visitar:"Cuéntanos cuándo quieres venir",contacto:"Contacto",ver:"Ver la historia",
    breves:[
      ["cosecha","Manos entre los chiles de La Retamilla","La huerta","Navas de Oro","Segovia","La tierra","En La Retamilla cultivamos chiles mexicanos al aire libre, entre los pinares de Segovia.","La cosecha","El jalapeño cambia de verde a rojo. Para ahumarlo, esperamos a que madure en la planta."],
      ["horno","Jalapeños en el horno chipotlero","El ahumado","Tres días y tres noches","Tiempo","La leña","Una brasa de encina mantiene el horno a baja temperatura. El humo va envolviendo los chiles.","El chipotle","El jalapeño pierde agua, se arruga y se vuelve de un rojo oscuro. Ya tenemos chipotle."],
      ["salsa","Una cucharada de salsa Fogosa","A la mesa","La Chipotlera","En la cocina","La salsa","Chiles, sal y tiempo. En el obrador, cada receta lleva el picante a un sitio distinto.","El primer bocado","Prueba la Brava con patatas recién fritas o unas gotas de Marciana en un taco de pescado."]
    ],
    capitulos:[
      ["fruto","Un chile recién cosechado en la huerta","Semillas de México","2016","El viaje","De México a Castilla","Volvimos de México con semillas de variedades que apenas se encontraban aquí. Al jalapeño y al serrano se sumaron el poblano y el güero.","En La Retamilla","Dejamos descansar la tierra entre cultivos. En verano, el sol y el aire seco de la campiña hacen que cada chile madure a su ritmo."],
      ["bandeja","Chiles rojos preparados para ahumar","El primer chipotle","Encina","La leña","La última cosecha","Al final de la temporada quedaban jalapeños rojos. Buscábamos una forma de conservarlos y encontramos la respuesta en una técnica mexicana.","Tres días y tres noches","Extendemos los chiles en el horno. El humo de encina los seca lentamente y al dulzor del fruto maduro se le suma el sabor de la madera."],
      ["sabores","Salsas de La Chipotlera con chiles frescos y secos","Nacen las salsas","Navas de Oro","El obrador","De la huerta al frasco","El chipotle nos dio una primera salsa y también una pregunta nueva. ¿Qué podíamos hacer con el resto de los chiles de la huerta?","Tiempo al tiempo","En el obrador hay fermentaciones que duran dos años. En la mesa bastan unas gotas para reconocer la fruta, la acidez o el humo."]
    ]
  },
  en:{
    portada:"Our story",ubicacion:"Navas de Oro<br>Segovia",huerta:"La Retamilla<br>farm",
    origen:"Tomatoes, aubergines and beans grew on the family plot in Navas de Oro. Beatriz Alonso and Luis García sold the harvest at their Madrid shop. One day a group of cooks came in with a question.",
    pregunta:"Can you grow<br>jalapeños in Segovia?",
    respuesta:"It was 2012. The team behind Punto MX also wanted fresh serrano peppers and tomatillos. We made room among the vegetables to give it a try. That was the start of La Chipotlera.",
    titulo:"Discover<br>our<br>story",tituloLargo:"From the field<br>to the table",
    mas:"Read our story",sigue:"More flavours",tienda:"See all products",visitar:"Tell us when you’d like to visit",contacto:"Contact",ver:"Read the story",
    breves:[
      ["cosecha","Hands among the peppers at La Retamilla","The farm","Navas de Oro","In Segovia","The soil","At La Retamilla we grow Mexican chillies in the open air, among the pine forests of Segovia.","The harvest","Jalapeños turn from green to red. Before we smoke them, we let them ripen on the plant."],
      ["horno","Jalapeños in the smoking oven","The smoke","Three days and nights","Time","The wood","Smouldering holm oak keeps the oven at a low temperature, bathing the chillies in smoke.","The chipotle","The jalapeño dries, wrinkles and turns a deep red. Now we have chipotle."],
      ["salsa","A spoonful of Fogosa sauce","At the table","La Chipotlera","In the kitchen","The sauce","Chillies, salt and time. Each recipe brings out a different side of the heat.","The first bite","Try Brava with freshly fried potatoes or a few drops of Marciana on a fish taco."]
    ],
    capitulos:[
      ["fruto","A freshly picked pepper on the farm","Mexican seeds","2016","The journey","Mexico to Castile","We came home from Mexico with seeds that were hard to find here. Poblano and güero joined the jalapeños and serranos.","At La Retamilla","We rest the soil between crops. In summer, the sunshine and dry air of the plains give each pepper time to ripen."],
      ["bandeja","Ripe red peppers ready for the smoker","Our first chipotle","Holm oak","The wood","The last harvest","At the end of the season we had ripe red jalapeños left over. We found a way to preserve them in a traditional Mexican technique.","Three days and nights","We spread the chillies out in the oven. Oak smoke dries them slowly, adding woody notes to the sweetness of the ripe fruit."],
      ["sabores","La Chipotlera sauces with fresh and dried chillies","Our first sauces","Navas de Oro","The kitchen","From field to bottle","Chipotle gave us our first sauce and a new question. What could we make with the other chillies from the farm?","Taking our time","Some of our ferments take two years. At the table a few drops are enough to taste the fruit, the tang and the smoke."]
    ]
  }
};

function crearRecorrido({catalogo,detalle,medir,mostrarMenu,esconder,solicitar,reducido,idioma,repetirEntrada}){
  const $=s=>document.querySelector(s),cuerpo=document.body;
  const campo=$("#campo"),visita=$("#visita"),panel=$("#panel"),menu=$("#menu");
  const enlaces=Array.from(panel.querySelectorAll(".rutas a"));
  const esFicha=()=>location.hash.startsWith("#producto/");
  const ruta=()=>enlaces.find(a=>a.hash===location.hash)?.hash.slice(1)||"inicio";
  const imagenes=new IntersectionObserver(entradas=>{
    for(const {target,isIntersecting} of entradas)if(isIntersecting){
      target.src=target.dataset.foto;
      imagenes.unobserve(target);
    }
  },{rootMargin:"55% 0px"});
  let pagina="",tarjetas=[],frame=0,cerrarPanel=0;

  function historia(completa){
    const t=relatoMarca[idioma()];
    const pasos=completa?t.capitulos:t.breves;
    imagenes.disconnect();
    campo.innerHTML=(completa?`
      <div class="portada-historia">
        <img src="assets/historia-chiles.webp" fetchpriority="high" alt="">
        <div><small>${t.ubicacion}</small><h2>${t.portada}</h2><small>${t.huerta}</small></div>
        <a href="#origen" class="flecha-historia" aria-label="${t.ver}">↓</a>
      </div>
      <section id="origen">
        <p>${t.origen}</p>
        <h3>${t.pregunta}</h3>
        <p>${t.respuesta}</p>
        <figure><img data-foto="assets/historia-finca.webp" alt="La Retamilla"><figcaption>La Retamilla &nbsp; ◆ &nbsp; Navas de Oro</figcaption></figure>
      </section>`:"")+`
      <section class="experiencia" aria-labelledby="tit-experiencia">
        <div class="cabecera-historia">
          <small>${t.ubicacion}</small>
          <h2 id="tit-experiencia">${completa?t.tituloLargo:t.titulo}</h2>
          <small>${t.huerta}</small>
        </div>
        <div class="capitulos">
          ${pasos.map(([foto,alt,titulo,dato,etiqueta,tema1,texto1,tema2,texto2],j)=>`
            <article class="capitulo">
              <div class="hoja">
                <figure><img data-foto="assets/historia-${foto}.webp" decoding="async" alt="${alt}"></figure>
                <div class="capitulo-texto">
                  <div class="numero-hoja" aria-hidden="true">0${j+1}</div>
                  <div class="tema"><h3>${titulo}</h3><div><small>${etiqueta}</small>${dato}</div></div>
                  <div class="parrafos"><p><small>${tema1}</small>${texto1}</p><p><small>${tema2}</small>${texto2}</p></div>
                </div>
              </div>
            </article>`).join("")}
        </div>
        <div class="paso-historia">
          <a data-ruta class="enlace-redondo" href="${completa?"#contacto":"#historia"}">${completa?t.visitar:t.mas} <b>↗</b></a>
        </div>
      </section>
      ${completa?"":`<div class="continuacion"><h2>${t.sigue}</h2><a href="#productos" data-ruta>${t.tienda} ↗</a></div>`}`;
    campo.querySelectorAll("[data-foto]").forEach(el=>imagenes.observe(el));
    tarjetas=Array.from(campo.querySelectorAll(".capitulo"));
    if(completa)$(".flecha-historia").onclick=e=>{
      e.preventDefault();
      $("#origen").scrollIntoView({behavior:reducido.matches?"instant":"smooth"});
    };
    dibujar();
  }

  // El navegador apila las hojas con sticky. Sólo la distancia a la siguiente
  // determina cuánto se inclina y se oscurece la que queda debajo.
  function dibujar(){
    frame=0;
    if(!tarjetas.length||campo.hidden||detalle.activa)return;
    const rects=tarjetas.map(el=>el.getBoundingClientRect());
    for(let i=0;i<rects.length-1;i++){
      const rect=rects[i];
      const x=reducido.matches?0:Math.min(1,Math.max(0,1-(rects[i+1].top-rect.top)/Math.max(1,rect.height)));
      const t=x*(1.55-.55*x);
      tarjetas[i].style.setProperty("--pila",t.toFixed(4));
    }
  }
  function mover(){if(!frame&&tarjetas.length)frame=requestAnimationFrame(dibujar)}
  addEventListener("scroll",mover,{passive:true});
  addEventListener("resize",mover);
  reducido.addEventListener("change",mover);
  new ResizeObserver(()=>{
    if(pagina==="inicio"&&!detalle.activa)catalogo.alturaHistoria();
    mover();
  }).observe(campo);

  function indicar(){
    for(const enlace of enlaces){
      if(enlace.hash===(detalle.activa?"#productos":"#"+pagina))enlace.setAttribute("aria-current","page");
      else enlace.removeAttribute("aria-current");
    }
    if(!detalle.activa){
      document.title=pagina==="inicio"?"La Chipotlera • "+(idioma()==="es"?"Sabor de guerrilla":"Guerrilla flavour"):
        panel.querySelector('[href="#'+pagina+'"] span').textContent+" · La Chipotlera";
    }
  }
  function textos(){
    if(!pagina)return;
    if(!campo.hidden)historia(pagina==="historia");
    indicar();
    const mapa=$("#visita iframe");
    if(!visita.hidden&&mapa.lang!==idioma()){
      mapa.lang=idioma();
      mapa.src="https://maps.google.com/maps?hl="+idioma()+"&q=Huerta+de+la+Retamilla%2C+Navas+de+Oro%2C+Segovia&z=15&output=embed";
    }
  }
  function cambiar(){
    if(detalle.activa)return;
    const destino=ruta();
    if(pagina===destino){
      indicar();mover();return;
    }
    const y=history.state?.altura||0;
    scrollTo({top:0,behavior:"instant"});
    Estampas.centrar(-1);
    esconder();
    pagina=destino;
    cuerpo.dataset.pagina=pagina;
    const esInterior=pagina==="historia"||pagina==="contacto";
    if(esInterior)campo.style.removeProperty("top");
    cuerpo.classList.toggle("interior",esInterior);
    $("#inicio").inert=esInterior;
    visita.hidden=pagina!=="contacto";
    $("#pie-pagina").hidden=!esInterior;
    campo.hidden=pagina!=="historia"&&pagina!=="inicio";
    if(campo.hidden){
      tarjetas=[];imagenes.disconnect();campo.replaceChildren();
    }
    textos();
    catalogo.vista(pagina);
    medir();
    scrollTo({top:y,behavior:"instant"});
    mostrarMenu(scrollY);
    solicitar();mover();
  }
  function navegar(hash){
    if(!detalle.activa){
      if(hash==="#"+pagina){
        scrollTo({top:0,behavior:reducido.matches?"instant":"smooth"});
        mostrarMenu(0);
        return;
      }
      history.replaceState({altura:scrollY},"",location.href);
      history.pushState(null,"",hash);
      cambiar();
    }else{
      history.replaceState(null,"",hash);
      detalle.salirAlMenu();
      scrollTo({top:0,behavior:"instant"});
    }
  }
  // Cada separador hace de suelo. La columna de texto queda libre, incluso al pasar el ratón.
  const lluviaMenu=panel.querySelector(".lluvia-menu");
  const tonosMenu=["#951d20","#365431","#ffab16","#aa102d","#496a30"];
  let lluviaInicio=0;
  function colocarChiles(){
    if(!panel.open||cerrarPanel)return;
    if(reducido.matches){lluviaMenu.replaceChildren();return}
    const caja=panel.getBoundingClientRect();
    const redes=panel.querySelector(".redes").getBoundingClientRect();
    const margen=caja.width*.035;
    const piezas=[];
    enlaces.forEach((enlace,i)=>{
      const fila=enlace.getBoundingClientRect();
      const texto=enlace.querySelector("span");
      // offsetLeft evita que la posición dependa de la animación de hover.
      let izq=fila.left-caja.left,der=fila.right-caja.left;
      const x=izq+texto.offsetLeft;
      const inicio=x-margen,fin=x+texto.offsetWidth+margen;
      if(redes.top<fila.bottom&&redes.bottom>fila.top)izq=Math.max(izq,redes.right-caja.left+margen);
      if(inicio-izq>der-fin)der=inicio;else izq=fin;
      const ancho=der-izq;
      if(ancho<34)return;
      const alto=fila.height-2;
      const tam=Math.min(alto*.5,caja.width*.139,ancho*.64);
      const n=Math.max(1,Math.min([5,3,4,4][i],Math.round(ancho/(tam*1.36))));
      const zona=Math.min(ancho,tam*Math.max(1.58,n*1.1));
      const origen=izq+(ancho-zona)*[.74,.81,.11,.44][i];
      const tanda=chiles.componer(zona,alto,tam,n,tonosMenu,718+i*23);
      tanda.forEach((pieza,j)=>{
        pieza.x+=origen;
        pieza.y+=fila.top-caja.top;
        pieza.color=tonosMenu[(i*2+j)%tonosMenu.length];
        const vuelo=360+395*Math.sqrt(pieza.y/caja.height);
        piezas.push(chiles.dibujar(pieza,82*j+34*i+lluviaInicio-performance.now(),vuelo));
      });
    });
    lluviaMenu.innerHTML=piezas.join("");
  }
  const medidasMenu=new ResizeObserver(colocarChiles);
  function cerrar(){
    if(!panel.open||cerrarPanel)return;
    if(reducido.matches){panel.close();return}
    panel.classList.add("saliendo");
    cerrarPanel=setTimeout(()=>panel.close(),380);
  }
  menu.onclick=()=>{
    esconder();indicar();
    menu.setAttribute("aria-expanded","true");
    panel.showModal();
    lluviaInicio=performance.now();
    // Se mide de nuevo al cambiar de orientación, tipografía o idioma.
    medidasMenu.observe(panel);
    for(const enlace of enlaces)medidasMenu.observe(enlace.querySelector("span"));
    medidasMenu.observe(panel.querySelector(".redes"));
    reducido.addEventListener("change",colocarChiles);
  };
  panel.querySelector(".cerrar").onclick=cerrar;
  panel.addEventListener("cancel",e=>{e.preventDefault();cerrar()});
  panel.addEventListener("close",()=>{
    medidasMenu.disconnect();
    reducido.removeEventListener("change",colocarChiles);
    lluviaMenu.replaceChildren();
    clearTimeout(cerrarPanel);cerrarPanel=0;
    panel.classList.remove("saliendo");
    menu.setAttribute("aria-expanded","false");
  });
  document.addEventListener("click",e=>{
    const a=e.target.closest("a[data-ruta]");
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    navegar(a.hash);
    if(a.hash==="#inicio"&&!reducido.matches){
      if(panel.open)panel.close();
      scrollTo({top:0,behavior:"instant"});
      repetirEntrada();
    }else cerrar();
  });
  function volver(){
    if(panel.open)cerrar();
    if(!esFicha())cambiar();
  }
  addEventListener("popstate",volver);
  addEventListener("hashchange",volver);
  return {cambiar,textos};
}

