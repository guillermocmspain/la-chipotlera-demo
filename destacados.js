"use strict";

// Un escenario para el logo y la transición de los envases al catálogo.
function crearDestacados({solicitar, salir, activa, reducido}) {
  const $=s=>document.querySelector(s), pista=$("#pista"), marcaFondo=$(".logo-fondo");
  const centro=$(".centro"), inicio=$("#inicio"), nombres=$("#nombres"), subir=$("#subir");
  const mandos=$(".controles"), movil=$("#movil");
  const acotar=x=>Math.min(1,Math.max(0,x));
  const mezcla=(a,b,t)=>a+(b-a)*t;
  function curva(t,inicio=0,fin=1){
    const u=acotar((t-inicio)/(fin-inicio));
    return u*u*(3-2*u);
  }
  let w,h,vertical,recorrido,centroY,objetivo=0,t=0,previo=-1;
  let columnas,altoFila,anchoCol,arranque,desfase=0,ultimoDesfase=-1;
  let activo=-1,tecla=false;
  const etiquetas=[];
  const toques=productos.map(()=>0);
  let tienda=false,interior=false,hueco=0;
  const campo=$("#campo");
  function vista(pagina){
    tienda=pagina==="productos";
    interior=pagina==="historia"||pagina==="contacto";
    recorrido=0;desfase=0;previo=-1;
    t=objetivo=tienda?1:0;
    activo=-1;toques.fill(0);
    nombreCentro(document.documentElement.lang);
  }
  function alturaHistoria(){
    if(interior||!altoFila)return;
    const filas=Math.ceil(productos.length/columnas);
    if(!tienda)campo.style.top=Math.round(recorrido+arranque+altoFila*Math.ceil(destacados/columnas))+"px";
    hueco=tienda?0:campo.offsetHeight;
    document.body.style.height=Math.ceil(recorrido+arranque+altoFila*filas+hueco+54)+"px";
    solicitar();
  }
  function cimaFila(i){
    return arranque+Math.floor(i/columnas)*altoFila+(i>=destacados?hueco:0);
  }
  function medir(ancho,alto){
    if(interior)return;
    const proporcion=recorrido?Math.max(0,scrollY-recorrido)/altoFila:0;
    w=ancho;h=alto;vertical=w<=h;
    recorrido=tienda?0:Math.round(h*.88);
    columnas=vertical?2:3;
    anchoCol=Math.min(.91*w,h*1.78)/columnas;
    const altoObjetivo=tienda?(vertical?.24:.35):(vertical?.275:.41);
    altoFila=Math.max(vertical?184:218,h*altoObjetivo);
    arranque=tienda?Math.max(vertical?168:132,h*(vertical?.275:.30)):Math.max(100,h*.18);
    alturaHistoria();
    nombres.style.setProperty("--columna",anchoCol+"px");
    nombres.style.setProperty("--fila",altoFila+"px");
    centroY=arranque*(tienda?.72:.50);
    previo=-1;
    if(proporcion>0&&!activa())window.scrollTo({top:recorrido+altoFila*proporcion,behavior:"instant"});
    leer();
  }
  function leer(){
    if(interior)return;
    const siguiente=tienda?1:acotar((scrollY/recorrido-.02)/.947);
    const offset=Math.max(0,scrollY-recorrido);
    if(Math.abs(objetivo-siguiente)>.001||desfase!==offset){
      salir();
      activo=-1;
    }
    objetivo=siguiente;desfase=offset;
    solicitar();
  }
  function ir(abajo){
    if(activa())return;
    window.scrollTo({top:abajo?recorrido:0,behavior:reducido.matches?"instant":"smooth"});
  }
  $("#explorar").onclick=()=>ir(true);
  subir.onclick=()=>ir(false);
  window.addEventListener("scroll",()=>{if(!activa())leer()},{passive:true});

  function sincronizar(dt){
    const factor=reducido.matches?1:1-Math.exp(-dt/.094);
    t=mezcla(t,objetivo,factor);
    if(Math.abs(t-objetivo)<.00065)t=objetivo;
    if(t!==previo||desfase!==ultimoDesfase){
      ultimoDesfase=desfase;
      const ascenso=curva(t,0,.92);
      const anchoInicial=w*(vertical?.96:.78), anchoFinal=w*(vertical?.82:.67);
      const inicioLogo=Math.min(h*(vertical?.65:.73),h*.935-anchoInicial*50/310);
      const finalLogo=Math.max(h*(vertical?.23:.24),18+anchoFinal*60/310);
      marcaFondo.style.setProperty("--logo-y",mezcla(inicioLogo,finalLogo,ascenso)+"px");
      marcaFondo.style.setProperty("--logo-ancho",mezcla(vertical?96:78,vertical?82:67,ascenso)+"%");
      marcaFondo.style.setProperty("--logo-opacidad",mezcla(.35,.085,ascenso));
      centro.style.translate="0 "+(-desfase)+"px";
      const ocultar=1-curva(t,0,.18);
      inicio.style.setProperty("--portada",ocultar);
      mandos.inert=movil.inert=t>.14;
      subir.inert=t<.86||(tienda&&desfase<40);
      subir.style.setProperty("--arriba",curva(t,.81,.99)*(tienda?curva(desfase,40,120):1));
      centro.style.top=centroY+"px";
      centro.style.opacity=curva(t,.58,.87);
      centro.style.transform="translate(-50%,-50%) scale("+mezcla(.93,1,curva(t,.53,.9))+")";
      const enCatalogo=t>.71;
      pista.classList.toggle("desplegada",enCatalogo);
      pista.setAttribute("aria-roledescription",enCatalogo?(document.documentElement.lang==="es"?"Catálogo":"Catalogue"):(document.documentElement.lang==="es"?"Carrusel":"Carousel"));
      previo=t;
    }
    let moviendo=false;
    for(let i=0;i<toques.length;i++){
      const destino=i===activo&&t>.78?1:0;
      toques[i]=mezcla(toques[i],destino,factor);
      if(Math.abs(toques[i]-destino)<.001)toques[i]=destino;
      else moviendo=true;
    }
    return moviendo||t!==objetivo;
  }

  function ficha(p,i,m){
    const nombre=etiquetas[i];
    if(!t){
      nombre.classList.remove("visible","elige");nombre.style.opacity="0";
      if(i>=destacados){m.y=h*1.65;m.escala=.4;m.roll=0;m.blur=0}
      return;
    }
    const fila=Math.floor(i/columnas),col=i%columnas;
    const celdas=Math.min(columnas,productos.length-fila*columnas);
    const x=w*.5+(col-(celdas-1)*.5)*anchoCol;
    const cima=cimaFila(i)-desfase;
    // La cuadrícula está transformada dentro de un escenario fijo, por lo que
    // usamos la posición final de la fila en vez del rectángulo inicial a 0,0.
    if(p.cargar&&cima<h+altoFila*.96&&cima>-altoFila*2)p.cargar();
    const progreso=curva(t,.025*(i%3),.87+.045*Math.min(fila,2));
    const tacto=toques[i];
    const alto=Math.min(altoFila*(p.botella ? .625:p.plano ? .48:.50),anchoCol*.69*p.alto/p.ancho);
    const escala=alto/p.alto*(1+.07*tacto);
    const y=cima+altoFila*.365-altoFila*.025*tacto;
    if(i>=destacados){m.x=x;m.y=h+altoFila*(fila+1);m.roll=0;m.blur=0}
    m.x=mezcla(m.x,x,progreso);
    m.y=mezcla(m.y,y,progreso);
    m.escala=mezcla(m.escala,escala,progreso);
    m.roll=mezcla(m.roll,0,progreso);
    m.blur*=1-curva(t,0,.62);
    const ver=curva(t,.62+.045*Math.min(fila,2),.98);
    nombre.style.transform="translate3d("+x+"px,"+(cima+altoFila*.739+12*(1-ver))+"px,0) translateX(-50%)";
    nombre.style.opacity=ver;
    nombre.classList.toggle("visible",ver>.4);
    nombre.classList.toggle("elige",tacto>.35);
  }

  function enfocar(i){
    const y=cimaFila(i)-desfase;
    if(y<0||y+altoFila>h+3){
      window.scrollTo({top:recorrido+Math.max(0,cimaFila(i)-(h-altoFila)/2),behavior:"instant"});
      leer();
    }
  }
  function rotulo(p,i,eventos){
    const el=document.createElement("span");
    el.className="rotulo";
    el.style.setProperty("--tipo",Estampas.fuente(i));
    if(p.nombre.length>13)el.classList.add("largo");
    const nombre=document.createElement("span");
    nombre.textContent=p.nombre;
    const tipo=document.createElement("small");
    el.append(nombre,tipo);nombres.append(el);etiquetas.push(el);
    eventos(el);
  }
  function nombreCentro(id){
    centro.querySelector("span").textContent=tienda?(id==="es"?"Productos":"Products"):(id==="es"?"Destacados":"Featured");
  }
  function idioma(id){
    etiquetas.forEach((el,i)=>el.lastChild.textContent=fichas[i][id][1]+" · "+(id==="en"&&fichas[i].id==="chilicious"?"4 pcs":productos[i].formato));
    nombreCentro(id);
    subir.setAttribute("aria-label",id==="es"?"Volver arriba":"Back to top");
    previo=-1;solicitar();
  }
  function resaltar(i,conTecla=false){
    if(t>.71&&activo!==i){activo=i;tecla=conTecla;solicitar()}
  }
  function quitar(i,conTecla=false){
    if(i===activo&&tecla===conTecla){activo=-1;solicitar()}
  }
  return {medir,vista,alturaHistoria,ir,sincronizar,ficha,rotulo,idioma,resaltar,quitar,enfocar,
    get avance(){return t},get desplegando(){return objetivo>0||t>0},
    get matices(){return toques}
  };
}
