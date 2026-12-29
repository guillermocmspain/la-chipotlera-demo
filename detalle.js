"use strict";

function crearDetalle({idioma,reanudar,detener,mostrarMenu}) {
  const $=s=>document.querySelector(s), panel=$("#ficha"),volver=$("#volver"),escena=$("#pista");
  const fondo=$(".fondo"), contenido=$(".contenido"),titulo=$("#nombre-producto");
  const fotos=$(".fotos"),cabecera=$("header"),mandos=$(".controles"),movil=$("#movil");
  const subir=$("#subir"),rotulos=$("#nombres");
  const carrito=crearCarrito(idioma),relato=$(".relato"),ampliar=$(".ampliar"),informacion=$("#informacion");
  const sabores=$(".sabores"),estampas=$("#estampas");
  let abierto=false,altoFinal=0,centroFinal=0;
  const reducir=matchMedia("(prefers-reduced-motion: reduce)");
  const tau=Math.PI*2;
  const limitar=x=>Math.max(0,Math.min(1,x));
  const mezcla=(a,b,t)=>a+(b-a)*t;
  function suave(a,b,x) {const t=limitar((x-a)/(b-a));return t*t*(3-2*t)}
  const avance=t=>t*t*t*(10+t*(6*t-15));
  const duracionEntrada=1.22;
  const ruta=i=>"#producto/"+fichas[i].id;
  const indiceURL=()=>fichas.findIndex((f,i)=>ruta(i)===location.hash);
  let actual=-1,viaje=0,sentido=1,scroll=0,raf=0,antes=0;
  let luz=0,metaLuz=0,marco=null,lista=[],listaFotos=0,arrastrando=null,estadoInicio=null;
  let fuenteRelacionada=null,ultimaMezcla=-1;
  const vistos=new IntersectionObserver(items=>{
    for(const entry of items)if(entry.isIntersecting){
      entry.target.classList.remove("pendiente");
      vistos.unobserve(entry.target);
    }
  },{root:panel,rootMargin:"0px 0px -6% 0px"});

  function iniciarFrame(){
    if(!raf&&actual>=0&&!document.hidden)raf=requestAnimationFrame(animar);
  }
  function textoAccion(){
    const t=textosFicha[idioma()];
    ampliar.querySelector("span").textContent=abierto?t.menos:t.mas;
    informacion.setAttribute("aria-label",t.mas);
  }
  function desplegar(abrir,mover=true){
    abierto=abrir;
    ampliar.setAttribute("aria-expanded",String(abrir));
    informacion.setAttribute("aria-hidden",String(!abrir));
    informacion.inert=!abrir;
    textoAccion();
    if(!mover)return;
    const final=relato.offsetTop+$(".acciones").offsetHeight+$(".pliegue").scrollHeight;
    const top=abrir?Math.max(panel.scrollTop,final-panel.clientHeight+30):recorridoActual();
    panel.scrollTo({top,behavior:reducir.matches?"instant":"smooth"});
  }
  ampliar.onclick=()=>desplegar(!abierto);
  function recorridoActual(){
    return Math.round(escena.clientHeight*(escena.clientWidth<=escena.clientHeight ? .395:.439));
  }
  // Reservar un hueco justo debajo de la silueta girada, incluida la inclinación.
  function encuadrar(){
    if(actual<0)return;
    const W=escena.clientWidth,H=escena.clientHeight;
    const vertical=W<=H, p=productos[actual], angulo=(p.plano?8:p.botella?15:20)*Math.PI/180;
    const espacio=$(".acciones").offsetHeight;
    const factor=Math.cos(angulo)+p.ancho/p.alto*Math.sin(angulo);
    const maximo=vertical?(p.botella?Math.min(W*1.09,H*.48):Math.min(W*.606,H*.394)):
      (p.botella?H*.685:Math.min(W*.39,H*.578));
    const margen=Math.max(16,Math.min(38,H*.039));
    const limite=H-espacio-2*margen;
    const base=vertical?H*.245:H*.065;
    altoFinal=Math.min(maximo,(limite-base)/factor);
    centroFinal=Math.min(limite-altoFinal*factor/2,H*(vertical ? .475:.447));
    const borde=centroFinal+altoFinal*factor/2;
    $(".presentacion").style.height=recorridoActual()+borde+margen+"px";
  }
  function atributos(interfaz){
    const t=textosFicha[idioma()];
    volver.querySelector("span").textContent=t.volver;
    volver.setAttribute("aria-label",t.inicio);
    $(".bajar").setAttribute("aria-label",t.bajar);
    $(".tienda").textContent=t.tienda;
    $(".al-inicio").textContent=t.inicio;
    $(".foto-atras").setAttribute("aria-label",t.prev);
    $(".foto-adelante").setAttribute("aria-label",t.next);
    fotos.setAttribute("aria-label",t.galeria);
    $(".familia").textContent=interfaz[1];
    $(".procedencia").textContent=t.origen.join("\n");
    carrito.configurar(actual);
    textoAccion();
    $(".formato").textContent=fichas[actual].id==="chilicious"&&idioma()==="en"?"4 pcs":productos[actual].formato;
    $(".picor").textContent=idioma()==="es"?t.picor+" "+interfaz[2].toLowerCase():interfaz[2]+" heat";
    const datos=[interfaz[3],interfaz[4],interfaz[5]];
    panel.querySelectorAll("dl div").forEach((el,k)=>{
      el.firstElementChild.textContent=t.titulos[k];
      el.lastElementChild.textContent=datos[k];
    });
    $(".comprar").textContent=t.comprar;
    $(".comprar").href="https://lachipotlera.es/producto/"+productos[actual].url+"/";
    $(".sabores h2").textContent=t.otros.replace(" ","\n");
    titulo.replaceChildren();lista=[];
    titulo.setAttribute("aria-label",interfaz[0].join(" "));
    for(const [j,linea] of interfaz[0].entries()){
      const div=document.createElement("span");
      div.className="linea";div.setAttribute("aria-hidden","true");
      for(const [k,l] of [...linea].entries()){
        const letra=document.createElement("span");
        letra.textContent=l===" "?"\u00a0":l;
        div.append(letra);
        lista.push({letra,demora:.385+j*.08+.14*k/linea.length});
      }
      titulo.append(div);
    }
    const p=productos[actual];
    document.title=p.nombre+" · La Chipotlera";
    ajustarTitulo();encuadrar();
  }

  function ajustarTitulo(){
    if(actual<0)return;
    const W=panel.clientWidth,H=panel.clientHeight;
    const tamanos=[];
    const corto=titulo.firstElementChild.textContent.length<=5;
    for(const l of titulo.children){
      l.style.fontSize="100px";l.style.maxWidth="none";
      const largo=l.getBoundingClientRect().width;
      const proporcion=corto?(l===titulo.firstElementChild?1.27:.717):1;
      const tope=proporcion*(W<=H?Math.min(.162*W,.112*H):Math.min(.133*W,.202*H));
      tamanos.push(Math.min(tope,100*W*(W<=H ? .905:.83)/Math.max(largo,1)));
      l.style.maxWidth="";
    }
    const mayor=Math.min(...tamanos)*(corto?1.85:1.32);
    Array.from(titulo.children).forEach((l,i)=>l.style.fontSize=Math.min(mayor,tamanos[i])+"px");
  }
  function cambiarFoto(i,instantanea=false){
    const item=fotos.children[i];
    if(!item)return;
    const left=item.offsetLeft-fotos.offsetLeft-(fotos.clientWidth-item.clientWidth)/2;
    fotos.scrollTo({left,behavior:instantanea||reducir.matches?"instant":"smooth"});
    if(instantanea)actualizarFoto();
  }
  function actualizarFoto(){
    const paso=fotos.children[1]?.offsetLeft-fotos.children[0]?.offsetLeft;
    if(!paso)return;
    listaFotos=Math.max(0,Math.min(2,Math.round(fotos.scrollLeft/paso)));
    $(".numero").textContent="0"+(listaFotos+1)+" / 03";
    $(".foto-atras").disabled=listaFotos===0;
    $(".foto-adelante").disabled=listaFotos===2;
  }
  function llenarFotos(){
    const p=productos[actual], t=textosFicha[idioma()];
    fotos.replaceChildren();
    for(const id of fichas[actual].fotos){
      const fig=document.createElement("figure");
      let img;
      if(id==="estudio"){
        fig.className="escaparate";
        fig.style.setProperty("--luz-estudio",p.papel[0]);
        fig.style.setProperty("--base-estudio",p.color[1]);
        img=miniatura(p);
      }else{
        img=new Image();img.draggable=false;img.src="assets/"+id+".jpg";
        if(id==="brava3")fig.className="vertical";
      }
      img.alt=t.fotos[id]+" · "+p.nombre;
      fig.append(img);fotos.append(fig);
    }
    cambiarFoto(1,true);
    const otras=$(".otras");otras.replaceChildren();
    // Cinco sugerencias diferentes, sin repetir el mismo sabor en otro tamaño.
    const sugeridos=new Set([p.tema]);
    for(let n=1;n<productos.length&&otras.children.length<5;n++){
      const i=(actual+n)%productos.length,p=productos[i];
      if(sugeridos.has(p.tema))continue;
      sugeridos.add(p.tema);
      const enlace=document.createElement("a"),nombre=document.createElement("span");
      enlace.href=ruta(i);
      Estampas.tarjeta(enlace,i);
      const img=miniatura(p);img.alt="";
      nombre.textContent=p.nombre;
      enlace.append(img,nombre);otras.append(enlace);
      enlace.addEventListener("click",e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey)return;
        e.preventDefault();
        abrir(i,img.getBoundingClientRect());
      });
    }
  }
  function cambiarIdioma(){
    if(actual<0)return;
    atributos(fichas[actual][idioma()]);
    for(const [j,img] of Array.from(fotos.querySelectorAll("img")).entries()){
      img.alt=textosFicha[idioma()].fotos[fichas[actual].fotos[j]]+" · "+productos[actual].nombre;
    }
    iniciarFrame();
  }

  // El mismo nodo y su textura pasan del carrusel al primer plano.
  function preparar(i,desde=null,inmediato=false){
    const previo=actual, p=productos[i];
    p.cargar?.();
    if(previo<0){
      detener();
      estadoInicio=productos.map(q=>({...q.pose,angulo:q.angulo||0}));
    }
    actual=i;sentido=1;viaje=inmediato||reducir.matches?1:0;antes=0;
    Estampas.marcar(i);
    scroll=0;luz=0;metaLuz=0;
    fuenteRelacionada=desde;ultimaMezcla=-1;
    const ancho=escena.clientWidth,alto=escena.clientHeight;
    marco={...estadoInicio[i]};
    if(previo>=0)marco.colores=productos[previo].color;
    if(desde){
      marco.x=(desde.x+desde.width/2)/ancho;
      marco.y=(desde.y+desde.height/2)/alto;
      marco.escala=Math.min(desde.width/p.ancho,desde.height/p.alto);
      marco.roll=0;marco.angulo=0;marco.blur=0;
    }
    if(!desde&&!marco.visible){
      marco.x=marco.x<0 ? .035:.965;
      marco.y=.56;marco.escala=.62;
    }
    // Completar la vuelta manteniendo el sentido y la velocidad angular del último fotograma.
    const velocidad=p.girando?p.velocidad||0:0;
    if(marco.angulo>.15)marco.angulo-=tau;
    marco.duracion=marco.angulo<0?Math.min(.87,2.8*-marco.angulo/Math.max(.001,velocidad*duracionEntrada)):.42;
    marco.tangente=velocidad*marco.duracion*duracionEntrada;
    if(marco.angulo>=0)marco.tangente=Math.min(marco.tangente,.28);
    document.body.classList.add("dentro");
    escena.inert=true;mandos.inert=true;movil.inert=true;subir.inert=true;
    productos.forEach((q,j)=>{
      q.a.style.zIndex=i===j?50:5;
      q.girando=false;
    });
    panel.hidden=false;volver.hidden=false;
    panel.scrollTop=0;mostrarMenu(0);contenido.style.transform="none";
    relato.classList.remove("lista");relato.inert=true;
    desplegar(false,false);
    atributos(fichas[i][idioma()]);
    llenarFotos();
    vistos.disconnect();
    panel.querySelectorAll(".revelar").forEach(el=>{
      el.classList.add("pendiente");vistos.observe(el);
    });
    panel.focus({preventScroll:true});
    dibujar();iniciarFrame();
  }

  function abrir(i,desde=null){
    if(i===actual){panel.scrollTop=0;sentido=1;iniciarFrame();return}
    const estado={producto:i,origen:actual<0||history.state?.origen===true};
    if(actual<0)history.pushState(estado,"",ruta(i));
    else history.replaceState(estado,"",ruta(i));
    preparar(i,desde);
  }
  function cerrar(){
    if(actual<0||sentido===-1)return;
    if(history.state?.origen)history.back();
    else {history.replaceState(null,"",location.pathname+location.search);invertir()}
  }
  function invertir(){
    sentido=-1;
    fuenteRelacionada=null;
    if(viaje===1){
      marco={...estadoInicio[actual],angulo:0,duracion:1,tangente:0};
      if(!marco.visible)Object.assign(marco,{x:.5,y:1.32,escala:.44});
    }
    panel.scrollTop=0;
    if(scroll>panel.clientHeight*.65)scroll=panel.clientHeight*.415;
    if(reducir.matches)viaje=0;
    iniciarFrame();
  }
  function finalizar(){
    actual=-1;
    Estampas.marcar(-1);
    $("#estampas").style.removeProperty("--intensidad");
    $("#estampas").style.removeProperty("--cielo");
    panel.hidden=true;volver.hidden=true;
    document.body.classList.remove("dentro","en-sabores");
    estampas.style.removeProperty("--neutro");
    mostrarMenu(window.scrollY);
    escena.inert=false;cabecera.inert=false;
    const desplegado=escena.classList.contains("desplegada");
    mandos.inert=movil.inert=desplegado;subir.inert=!desplegado;
    for(const el of [cabecera,fondo,mandos,movil,subir,rotulos,$("header h1")]){
      el.style.removeProperty("transform");el.style.removeProperty("opacity");
    }
    for(const q of productos){
      q.blur=null;q.angulo=0;q.girando=false;
      if(q.pintar)q.pintar(0);
    }
    document.title="La Chipotlera • "+(idioma()==="es"?"Sabor de guerrilla":"Guerrilla flavour");
    reanudar();
  }
  function animar(ahora){
    raf=0;if(actual<0)return;
    const dt=antes?Math.min(.08,(ahora-antes)/1000):0;antes=ahora;
    const transicion=sentido>0?duracionEntrada:.9;
    viaje=reducir.matches?(sentido>0?1:0):limitar(viaje+sentido*dt/transicion);
    if(!viaje&&sentido<0){finalizar();return}
    // Reservar el primer plano aun cuando el usuario deslice durante la entrada.
    const pedido=viaje<1&&sentido>0?0:panel.scrollTop;
    const lerp=1-Math.exp(-dt/.094);
    scroll=mezcla(scroll,pedido,reducir.matches?1:lerp);
    if(Math.abs(scroll-pedido)<.15)scroll=pedido;
    luz=mezcla(luz,metaLuz,lerp);
    if(Math.abs(luz-metaLuz)<.003)luz=metaLuz;
    dibujar();
    if(viaje<1||sentido<0||scroll!==pedido||luz!==metaLuz)iniciarFrame();
    else antes=0;
  }

  function dibujar(){
    const W=escena.clientWidth,H=escena.clientHeight;
    const vertical=W<=H,p=productos[actual];
    const t=viaje, a=avance(limitar(t/.93)), salida=suave(0,.50,t);
    const presencia=fuenteRelacionada?1:salida;
    fondo.style.transform="translate3d(0,"+presencia*69+"%,0)";
    fondo.style.opacity=1-presencia;
    const botones=1-suave(0,.23,t);
    mandos.style.opacity=movil.style.opacity="calc(var(--portada) * "+botones+")";
    subir.style.opacity="calc(var(--arriba,0) * "+botones+")";
    rotulos.style.opacity=botones;
    cabecera.style.setProperty("--espacio",fuenteRelacionada?1:suave(.055,.54,t));
    volver.style.opacity=fuenteRelacionada?1:suave(.39,.8,t);
    const proporcion=suave(0,.8,t);
    if(proporcion!==ultimaMezcla){
      ultimaMezcla=proporcion;
      const partes=["--papel","--tinta","--vivo","--letras"];
      for(let j=0;j<4;j++){
        const c=p.color[j];
        document.documentElement.style.setProperty(partes[j],proporcion===1?c:"color-mix(in srgb,"+c+" "+(100*proporcion).toFixed(2)+"%, "+marco.colores[j]+")");
      }
    }
    for(let j=0;j<productos.length;j++){
      if(j===actual)continue;
      const q=productos[j],m=estadoInicio[j];
      q.a.style.opacity=m.visible?1-presencia:0;
      if(presencia<1){
        const x=W*(m.x+(m.x<.5?-.14:.14)*presencia);
        const y=H*(m.y+.16*presencia);
        q.a.style.transform=pose(q,x,y,m.roll+(m.x<.5?-11:11)*presencia,m.escala*(1-.18*presencia));
      }
    }
    const recorrido=recorridoActual();
    const listo=viaje===1&&sentido===1&&scroll>=recorrido-1;
    if(relato.inert===listo){
      relato.inert=!listo;
      relato.classList.toggle("lista",listo);
    }
    const prog=limitar(scroll/(recorrido-1)),libre=Math.max(0,scroll-recorrido);
    $("#estampas").style.setProperty("--intensidad",1-.94*suave(.01,.29,libre/H));
    if(vertical)$("#estampas").style.setProperty("--cielo",1-.91*suave(.52,.98,prog));
    const giro=reducir.matches?0:prog;
    const alto0=p.botella?(vertical?Math.min(W*1.6,H*.94):Math.min(W*.75,H*1.17)):
      (vertical?Math.min(W*.87,H*.69):Math.min(W*.45,H*.897));
    const alto1=altoFinal;
    const cima=vertical ? .717:.67;
    const destino=mezcla(cima*H+alto0/2,centroFinal,prog)-libre;
    const x=mezcla(marco.x*W,W*.5,a);
    const y=mezcla(marco.y*H,destino,a)-H*.079*Math.sin(a*Math.PI);
    const escala=mezcla(marco.escala,mezcla(alto0,alto1,prog)/p.alto,a);
    const roll=mezcla(marco.roll,(p.plano?8:p.botella?15:20)*giro,a);
    p.a.style.opacity=1;
    p.a.style.filter=marco.blur>.05&&a<.995?"blur("+(1-a)*marco.blur+"px)":"none";
    p.a.style.transform=pose(p,x,y,roll,escala);
    const u=limitar(t/marco.duracion);
    const resto=(1-u)*(1-u)*(marco.angulo*(1+2*u)+marco.tangente*u);
    const arco=resto-giro*(tau+.13)+(marco.angulo<0?0:Math.sin(a*Math.PI)*.17);
    const iluminacion=luz*.72+Math.sin(a*Math.PI)*.76-.42*giro;
    if(p.pintar&&y>-alto0 && (arco!==p.angulo||p.nivel!==a||p.reflejo!==iluminacion)){
      p.pintar(arco,a,iluminacion);p.angulo=arco;p.nivel=a;p.reflejo=iluminacion;
    }
    contenido.style.transform="translate3d(0,"+(panel.scrollTop-scroll)+"px,0)";
    const fijo=vertical?Math.min(scroll,recorrido)*.28:Math.min(scroll,recorrido)*1.065;
    titulo.style.transform="translate3d(0,"+fijo+"px,0)";
    for(const {letra,demora} of lista){
      const e=1-Math.pow(1-limitar((t-demora)/.38),3);
      letra.style.transform="translateY("+((1-e)*116)+"%)";
      letra.style.opacity=limitar(e*2);
    }
    for(const el of [$(".procedencia"),$(".familia"),$(".bajar")]){
      if(el.classList.contains("bajar"))el.style.visibility=prog>=.46?"hidden":"";
      el.style.opacity=suave(.55,.95,t)*(el.classList.contains("bajar")?1-suave(.05,.46,prog):1);
      const dy=(vertical?0:Math.min(scroll,recorrido)*.84)+(1-suave(.5,1,t))*32;
      el.style.transform="translate3d(0,"+dy+"px,0)";
    }
    // La última foto da paso al papel neutro de las recomendaciones.
    const neutral=suave(.18,.50,libre/H)*(1-suave(.55,.95,(sabores.offsetTop-scroll)/H));
    estampas.style.setProperty("--neutro",neutral);
    document.body.classList.toggle("en-sabores",neutral>.51);
  }
  function pose(p,x,y,roll,k){
    return "translate3d("+(x-p.ancho/2)+"px,"+(y-p.alto/2)+"px,0) rotate("+roll+"deg) scale("+k+")";
  }

  function alCambiarURL(){
    const i=indiceURL();
    if(i===actual)return;
    if(i>=0)preparar(i);
    else if(actual>=0)invertir();
  }
  window.addEventListener("popstate",alCambiarURL);
  window.addEventListener("hashchange",alCambiarURL);
  window.addEventListener("keydown",e=>{
    if(actual<0||document.querySelector("dialog[open]"))return;
    if(e.key==="Escape"){e.preventDefault();cerrar()}
  });
  document.addEventListener("visibilitychange",()=>{antes=0;iniciarFrame()});
  panel.addEventListener("scroll",iniciarFrame,{passive:true});
  panel.addEventListener("pointermove",e=>{
    if(e.pointerType==="mouse"&&!reducir.matches&&scroll<escena.clientHeight){
      metaLuz=limitar(e.clientX/escena.clientWidth)*2-1;
      iniciarFrame();
    }
  },{passive:true});
  panel.addEventListener("pointerleave",()=>{metaLuz=0;iniciarFrame()});
  volver.onclick=cerrar;$(".al-inicio").onclick=cerrar;
  $(".bajar").onclick=()=>panel.scrollTo({top:recorridoActual(),behavior:reducir.matches?"instant":"smooth"});
  fotos.addEventListener("scroll",actualizarFoto,{passive:true});
  fotos.addEventListener("keydown",e=>{
    if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
    e.preventDefault();cambiarFoto(listaFotos+(e.key==="ArrowLeft"?-1:1));
  });
  $(".foto-atras").onclick=()=>cambiarFoto(listaFotos-1);
  $(".foto-adelante").onclick=()=>cambiarFoto(listaFotos+1);
  fotos.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="mouse"||e.button!==0)return;
    arrastrando={x:e.clientX,izquierda:fotos.scrollLeft};
    fotos.setPointerCapture(e.pointerId);fotos.classList.add("mover");
  });
  fotos.addEventListener("pointermove",e=>{
    if(arrastrando)fotos.scrollLeft=arrastrando.izquierda+arrastrando.x-e.clientX;
  });
  fotos.addEventListener("lostpointercapture",()=>{
    if(!arrastrando)return;
    arrastrando=null;actualizarFoto();fotos.classList.remove("mover");cambiarFoto(listaFotos);
  });
  function medir(){
    if(actual<0)return;
    ajustarTitulo();encuadrar();cambiarFoto(listaFotos,true);iniciarFrame();
  }
  Promise.allSettled(Estampas.listas).then(medir);
  return {
    ruta,abrir,cerrar,medir,cambiarIdioma,
    salirAlMenu(){if(actual>=0)finalizar()},
    idiomaCarrito(){carrito.configurar(actual)},
    get activa(){return actual>=0},
    iniciar(){
      history.scrollRestoration="manual";
      const i=indiceURL();
      if(i>=0&&actual!==i)preparar(i,null,true);
    }
  };
}

