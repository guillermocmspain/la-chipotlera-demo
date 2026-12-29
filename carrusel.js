"use strict";

(()=>{
  const $=s=>document.querySelector(s);
  const root=document.documentElement;
  const pista=$("#pista"),puntero=$("#puntero"),panel=$("#panel");
  const movil=$("#movil"),reducido=matchMedia("(prefers-reduced-motion: reduce)");
  const hayDialogo=()=>panel.open||$("#carrito").open;
  const N=destacados, tau=2*Math.PI;
  const traducciones={
    es:{inicio:"Inicio",productos:"Productos",historia:"Historia",telefono:"Llámanos",correo:"Escríbenos",lugar:"La huerta",mapa:"Cómo llegar",visitar:"Para visitar la huerta, llámanos antes de venir.",menu:"Menú",ver:"Descubrir producto",destacados:"Destacados",seguir:"Continuar el recorrido",recetas:"Recetario",contacto:"Contacto",pausa:"Pausar el movimiento",anterior:"Anterior",siguiente:"Siguiente",cerrar:"Cerrar",nombre:"Sabor de guerrilla"},
    en:{inicio:"Home",productos:"Products",historia:"Our story",telefono:"Call us",correo:"Email us",lugar:"The farm",mapa:"Directions",visitar:"Please call us before visiting the farm.",menu:"Menu",ver:"Discover product",destacados:"Featured",seguir:"Resume browsing",recetas:"Recipes",contacto:"Contact",pausa:"Pause motion",anterior:"Previous",siguiente:"Next",cerrar:"Close",nombre:"Guerrilla flavour"}
  };
  let lang="es",pausa=reducido.matches,pos=innerWidth<=innerHeight?1:1.31,objetivo=pos,reloj=0,antes=0;
  let bloqueo=0,arrastre=null,impedir=0,teclado=false,sobre=null,ultimoActivo=-1;
  let w,h,paso,vertical,raf=0,radio=0;
  const limitar=(v,a,b)=>Math.max(a,Math.min(v,b));
  const mod=(x,n=N)=>((x%n)+n)%n;
  const distancia=(x,y)=>mod(x-y+N/2)-N/2;
  const pasoSuave=v=>v*v*(3-2*v);
  const lerp=(a,b,t)=>a+(b-a)*t;
  function color(rgb){return [1,3,5].map(i=>parseInt(rgb.slice(i,i+2),16))}
  const paletas=productos.map(p=>p.color.map(color));
  const coloresActuales=[];
  // Cada vista tiene su propio desplazamiento. Filtrar los cambios muy
  // pequeños mantiene la cabecera quieta al soltar la rueda o el dedo.
  let ancla=0,ultimoDesplazamiento=-Infinity;
  function mostrarMenu(y){
    ancla=y;
    document.body.classList.remove("menu-oculto");
    document.body.classList.toggle("menu-compacto",y>48);
  }
  function desplazar(y){
    ultimoDesplazamiento=performance.now();
    if(y<48){mostrarMenu(y);return}
    document.body.classList.add("menu-compacto");
    if(y-ancla>18){
      document.body.classList.add("menu-oculto");
      ancla=y;
    }else if(ancla-y>7)mostrarMenu(y);
  }
  const ficha=$("#ficha");
  window.addEventListener("scroll",()=>{if(!detalle.activa)desplazar(scrollY)},{passive:true});
  ficha.addEventListener("scroll",()=>{if(detalle.activa)desplazar(ficha.scrollTop)},{passive:true});
  window.addEventListener("pointermove",e=>{
    if(e.pointerType==="mouse"&&e.clientY<=9&&document.body.classList.contains("menu-oculto"))mostrarMenu(detalle.activa?ficha.scrollTop:scrollY);
  },{passive:true});
  $("header").addEventListener("focusin",()=>mostrarMenu(detalle.activa?ficha.scrollTop:scrollY));
  const detalle=crearDetalle({
    mostrarMenu,
    idioma:()=>lang,
    detener(){
      esconder();arrastre=null;objetivo=pos;
      if(raf)cancelAnimationFrame(raf);
      raf=0;antes=0;teclado=false;
    },
    reanudar(){
      bloqueo=performance.now()+1800;
      recorridoWeb.cambiar();
      antes=0;animar(performance.now());
    }
  });
  const catalogo=crearDestacados({solicitar,salir:esconder,activa:()=>detalle.activa,reducido});
  const recorridoWeb=crearRecorrido({catalogo,detalle,medir,mostrarMenu,esconder,solicitar,reducido,idioma:()=>lang,repetirEntrada});
  const interior=()=>document.body.classList.contains("interior");
  function paleta(){
    const a=mod(Math.floor(pos)),b=(a+1)%N;
    const t=pasoSuave(mod(avanceVisual(),1));
    ["--papel","--tinta","--vivo","--letras"].forEach((key,j)=>{
      const rgb=paletas[a][j].map((c,k)=>Math.round(lerp(c,paletas[b][j][k],t)));
      // El matiz del envase enfocado sustituye gradualmente al del carrusel.
      const pesos=catalogo.matices;
      const base=[247,242,231,57,38,67,211,58,27,249,148,65];
      for(let k=0;k<3;k++)rgb[k]=Math.round(lerp(rgb[k],base[j*3+k],pasoSuave(catalogo.avance)));
      for(let i=0;i<pesos.length;i++)if(pesos[i]>0&&catalogo.avance<.99){
        for(let k=0;k<3;k++)rgb[k]=Math.round(lerp(rgb[k],paletas[i][j][k],pesos[i]));
      }
      coloresActuales[j]="rgb("+rgb.join(",")+")";
      root.style.setProperty(key,coloresActuales[j]);
    });
  }
  function activo(anunciar=false){
    const i=mod(Math.round(avanceVisual()));
    Estampas.centrar(!catalogo.desplegando&&!interior()&&document.body.dataset.pagina==="inicio"?i:-1);
    if(i===ultimoActivo&&!anunciar)return;
    ultimoActivo=i;
    const p=productos[i];
    movil.href=p.a.href;
    movil.querySelector("span").textContent=p.nombre;
    movil.style.setProperty("--tipo",Estampas.fuente(i));
    movil.setAttribute("aria-label",traducciones[lang].ver+" · "+p.nombre);
    if(vertical&&!catalogo.desplegando&&!hayDialogo()&&movil.matches(":hover,:focus-visible"))Estampas.pasar(i);
    if(anunciar)$("#estado").textContent=p.a.getAttribute("aria-label");
  }
  function estadoPausa(){
    const t=traducciones[lang];
    $("#pausa").setAttribute("aria-pressed",String(pausa));
    $("#pausa").setAttribute("aria-label",pausa?t.seguir:t.pausa);
    $("#pausa").title=pausa?t.seguir:t.pausa;
  }
  function idioma(id) {
    lang=id;root.lang=id;
    const t=traducciones[id];
    document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===id)));
    document.querySelectorAll("[data-i]").forEach(b=>b.textContent=t[b.dataset.i]);
    for(const k of ["anterior","siguiente"])$("#"+k).setAttribute("aria-label",t[k]);
    $(".cerrar").setAttribute("aria-label",t.cerrar);
    document.title="La Chipotlera • "+t.nombre;
    pista.setAttribute("aria-label",id==="es"?"Productos de La Chipotlera":"La Chipotlera products");
    pista.setAttribute("aria-roledescription",id==="es"?"Carrusel":"Carousel");
    document.querySelectorAll(".idiomas").forEach(el=>el.setAttribute("aria-label",id==="es"?"Idioma":"Language"));
    productos.forEach(p=>p.a.setAttribute("aria-label",p.nombre+" · "+(id==="es"?p.detalle:p.en)));
    estadoPausa();activo(true);catalogo.idioma(id);detalle.cambiarIdioma();if(!detalle.activa)detalle.idiomaCarrito();
    recorridoWeb.textos();
  }
  const curva=[[-2,26],[-1.42,19],[-.65,20],[-.34,12],[0,-3],[.4,-9],[.76,3],[1.3,18],[2,24]];
  function inclinacion(d){
    // Interpolación de Hermite para que el balanceo no se interrumpa entre dos posiciones.
    const u=curva.findIndex(p=>p[0]>=d);
    if(u<0)return 24;if(!u)return 26;
    const [xa,a]=curva[u-1],[xb,b]=curva[u];
    const [x0,c]=curva[Math.max(0,u-2)],[x3,e]=curva[Math.min(curva.length-1,u+1)];
    const t=(d-xa)/(xb-xa);
    return lerp(a,b,pasoSuave(t))+(xb-xa)*t*(1-t)*((1-t)*(b-c)/(xb-x0)-t*(e-a)/(x3-xa));
  }

  function medir(){
    w=pista.clientWidth;h=pista.clientHeight;vertical=w<=h;
    paso=vertical?Math.min(w*.665,h*.458):Math.min(w*.307,h*.608);
    radio=h*.06;
    productos.forEach(p=>{
      const [x,y,x1,y1]=p.limite;
      const relacion=(x1-x)/(y1-y);
      const alto=vertical?(p.botella?Math.min(h*.461,w*1.16):Math.min(h*.365,w*.719)):
        (p.botella?Math.min(h*.63,paso*1.63):Math.min(h*.435,paso*.842));
      p.ancho=alto*relacion;p.alto=alto;
      p.a.style.width=p.ancho+"px";p.a.style.height=alto+"px";
    });
    if(!interior())montarEnvases();
    catalogo.medir(w,h);detalle.medir();solicitar();
  }
  function girar(p){
    if(detalle.activa||reducido.matches||p.girando||!p.pintar)return;
    p.girando=true;p.inicio=performance.now();
    solicitar();
  }
  function avanceVisual(){
    return vertical ? pos-.092*Math.sin(tau*pos) : pos;
  }
  function mostrar(p,i,ahora){
    // Los productos del catálogo no se desplazan durante el carrusel.
    if(i>=N&&!catalogo.desplegando&&p.pose&&!p.pose.visible&&!p.girando&&p.a.tabIndex===-1){
      p.a.style.opacity="0";p.a.style.pointerEvents="none";return;
    }
    const d=distancia(i,avanceVisual()),z=Math.abs(d);
    const escalaInicio=vertical ? .58+.42*Math.exp(-1.05*d*d) : .532+.55*Math.exp(-.50*Math.pow(z,2.52));
    if(i<N && !catalogo.desplegando && vertical && z<.118 && p.fuera && !arrastre && reloj>.5 && !pausa)girar(p);
    if(z<.118 || z>.39)p.fuera=z>.39;
    const mov=reducido.matches?0:1;
    const offset=Math.sin(reloj*1.02+i*1.81)*mov;
    const estado={
      x:w*.5+d*paso,
      y:h*(vertical ? .477 : .548)+(vertical ? .039 : .076)*h*Math.tanh(d*3.4)+offset*radio*.24,
      roll:(vertical ? .69 : 1)*inclinacion(d)+1.55*offset,
      escala:escalaInicio,
      blur:pasoSuave(limitar((z-.53)/1.07,0,1))*Math.min(3,w*.00193)
    };
    catalogo.ficha(p,i,estado,reloj);
    const {x,y,roll,escala,blur:desenfoque}=estado;
    const a=p.a;
    a.style.transform="translate3d("+(x-p.ancho/2).toFixed(2)+"px,"+(y-p.alto/2).toFixed(2)+"px,0) rotate("+roll.toFixed(2)+"deg) scale("+escala.toFixed(5)+")";
    const blur=desenfoque.toFixed(1);
    if(p.blur!==blur){
      a.style.filter=blur>0?"blur("+blur+"px)":"none";
      p.blur=blur;
    }
    const oculto=(i>=N&&!catalogo.desplegando)||Math.abs(x-w/2)>w/2+p.ancho*.85||y+escala*p.alto*.58<0||y-escala*p.alto*.58>h;
    const soloCatalogo=i>=N&&catalogo.avance<.72;
    if(a.tabIndex!==(soloCatalogo?-1:0))a.tabIndex=soloCatalogo?-1:0;
    if(soloCatalogo!==a.hasAttribute("aria-hidden")){
      if(soloCatalogo)a.setAttribute("aria-hidden","true");else a.removeAttribute("aria-hidden");
    }
    a.style.opacity=oculto?"0":"1";
    a.style.pointerEvents=oculto?"none":"auto";
    a.style.zIndex=String(10-Math.round(z*3));
    p.pose={x:x/w,y:y/h,escala,roll,blur:desenfoque,visible:!oculto,colores:[...coloresActuales]};
    if(p.girando){
      const f=limitar((ahora-p.inicio)/1090,0,1);
      // Acelera al enseñar el reverso y se frena al volver al frontal.
      const avance=1-Math.pow(1-f,3)*(1+3*f);
      p.angulo=f>=1?0:tau*avance;
      p.velocidad=tau/1.09*12*f*(1-f)*(1-f);
      p.pintar(p.angulo);
      if(f>=1)p.girando=false;
    }
  }
  function solicitar(){
    if(!detalle.activa&&!raf&&!document.hidden&&!interior())raf=requestAnimationFrame(animar);
  }
  function animar(ahora){
    raf=0;
    const dt=antes?Math.min(.08,(ahora-antes)*.001):0;antes=ahora;
    if(detalle.activa||interior())return;
    const automatico=!root.classList.contains("cargando")&&!hayDialogo()&&!arrastre&&!pausa&&!teclado;
    if(catalogo.desplegando)objetivo=pos;
    if(automatico&&!catalogo.desplegando){
      reloj+=dt;
      if(ahora>bloqueo)objetivo+=dt/6.7;
    }
    if(reducido.matches||Math.abs(objetivo-pos)<.00004)pos=objetivo;
    else pos+=(objetivo-pos)*(1-Math.exp(-dt/(arrastre ? .046 : .235)));
    if(Math.abs(pos)>1000){const vueltas=Math.trunc(pos/N)*N;pos-=vueltas;objetivo-=vueltas;}
    const animando=catalogo.sincronizar(dt,distancia,avanceVisual());
    paleta();
    productos.forEach((p,i)=>mostrar(p,i,ahora));
    activo();
    if(animando||(automatico&&!catalogo.desplegando)||
       Math.abs(objetivo-pos)>.00003||productos.some(p=>p.girando))solicitar();
    else antes=0;
  }

  function esperar(ms=2350){bloqueo=performance.now()+ms;solicitar()}
  function enfocar(i,ms=3800){
    objetivo=pos+distancia(i,pos);esperar(ms);
    $("#estado").textContent=productos[mod(i)].a.getAttribute("aria-label");
  }
  function siguiente(signo){
    if(catalogo.desplegando){catalogo.ir(false);return}
    enfocar(Math.round(objetivo)+signo);
  }
  function esconder(){puntero.classList.remove("activo");sobre=null;Estampas.salir()}
  function seguir(e,p){
    if(detalle.activa||arrastre||hayDialogo()||e.pointerType==="touch"||(catalogo.desplegando&&performance.now()-ultimoDesplazamiento<90))return;
    if(!catalogo.desplegando||catalogo.avance>.75)Estampas.pasar(productos.indexOf(p));
    if(catalogo.desplegando){
      if(catalogo.avance>.71&&sobre!==p){
        sobre=p;catalogo.resaltar(productos.indexOf(p));girar(p);
      }
      return;
    }
    if(vertical){
      if(sobre!==p){sobre=p;girar(p);esperar(1350)}
      return;
    }
    if(sobre!==p){
      puntero.querySelector("span").textContent=p.nombre;
      puntero.style.setProperty("--tipo",Estampas.fuente(productos.indexOf(p)));
      sobre=p;girar(p);esperar(1350);puntero.classList.add("activo");
    }
    const x=Math.min(e.clientX+15,w-puntero.offsetWidth-10);
    puntero.style.transform="translate3d("+x+"px,"+Math.max(4,e.clientY-puntero.offsetHeight*.52)+"px,0)";
  }
  function entrada(p,i){
    const a=document.createElement("a");
    a.className="producto";a.draggable=false;
    a.href=detalle.ruta(i);
    pista.append(a);p.a=a;
    function eventos(el){
      el.addEventListener("pointermove",e=>seguir(e,p));
      el.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!e.buttons&&(!catalogo.desplegando||performance.now()-ultimoDesplazamiento>140)&&(reloj>0||catalogo.desplegando))seguir(e,p)});
      el.addEventListener("pointerleave",()=>{
        if(sobre===p)esconder();
        catalogo.quitar(i);
      });
      el.addEventListener("click",e=>{
        if(performance.now()<impedir){e.preventDefault();return}
        if(e.metaKey||e.ctrlKey||e.shiftKey)return;
        e.preventDefault();detalle.abrir(i);
      });
    }
    eventos(a);
    catalogo.rotulo(p,i,eventos);
    a.addEventListener("focus",()=>{
      if(!teclado)return;
      if(catalogo.desplegando){catalogo.enfocar(i);catalogo.resaltar(i,true)}else enfocar(i);
      Estampas.pasar(i);
      girar(p);
    });
    a.addEventListener("blur",()=>{catalogo.quitar(i,true);Estampas.salir(i)});
    if(i>=destacados){
      const foto=miniatura(p,true);
      foto.alt="";
      a.append(foto);
      if(!p.plano)p.pintar=Envase.adicional(p,a,foto);
      return;
    }
  }
  let pendientes;
  function montarEnvases(){
    if(pendientes)return;
    pendientes=productos.slice(0,N).map(p=>Envase(p,p.a).then(pintar=>{
      p.pintar=pintar;
      if(detalle.activa)detalle.medir();
    }).catch(()=>{
      const foto=miniatura(p);foto.alt="";p.a.replaceChildren(foto);
    }));
  }
  productos.forEach(entrada);
  idioma("es");
  document.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>idioma(b.dataset.lang));
  $("#pausa").onclick=()=>{pausa=!pausa;estadoPausa();bloqueo=0;solicitar()};
  $("#anterior").onclick=()=>siguiente(-1);
  $("#siguiente").onclick=()=>siguiente(1);
  movil.onpointerenter=e=>{if(e.pointerType==="mouse")Estampas.pasar(ultimoActivo)};
  movil.onfocus=()=>Estampas.pasar(ultimoActivo);
  movil.onpointerleave=movil.onblur=()=>Estampas.salir();
  movil.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();detalle.abrir(ultimoActivo)}};
  $("#carrito").addEventListener("close",()=>esperar(1400));
  panel.addEventListener("close",()=>{Estampas.restaurar();esperar(2300)});
  window.addEventListener("keydown",e=>{
    if(interior()||detalle.activa||hayDialogo()||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==="Tab")teclado=true;
    if(["ArrowRight","ArrowLeft"].includes(e.key)&&!catalogo.desplegando){
      e.preventDefault();siguiente(e.key==="ArrowRight"?1:-1);
    }
    if(e.key===" "&&!catalogo.desplegando&&e.target===document.body){e.preventDefault();catalogo.ir(!e.shiftKey)}
  });
  document.addEventListener("focusin",e=>{if(!pista.contains(e.target)){teclado=false;solicitar()}});
  window.addEventListener("pointerdown",()=>{teclado=false;solicitar()},true);
  window.addEventListener("wheel",e=>{
    if(interior()||detalle.activa||e.ctrlKey||hayDialogo()||catalogo.desplegando)return;
    if(!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
    e.preventDefault();
    let delta=e.deltaX||e.deltaY;
    delta*=e.deltaMode===1?18:e.deltaMode===2?h:1;
    if(!delta)return;
    objetivo=pos+limitar(objetivo-pos+limitar(delta/412,-.75,.75),-3.5,3.5);
    esperar(1700);
  },{passive:false});
  pista.addEventListener("pointerdown",e=>{
    if(detalle.activa||catalogo.desplegando||!e.isPrimary||e.button!==0)return;
    arrastre={x:e.clientX,y:e.clientY,id:e.pointerId,base:pos,v:0,ultimo:performance.now(),activo:false};
    objetivo=pos;
  });
  pista.addEventListener("pointermove",e=>{
    const d=arrastre;
    if(!d||e.pointerId!==d.id||catalogo.desplegando)return;
    const dx=d.x-e.clientX,dy=d.y-e.clientY;
    if(!d.activo&&Math.hypot(dx,dy)<6)return;
    if(!d.activo)esconder();
    if(!d.activo&&Math.abs(dy)>Math.abs(dx)){
      impedir=performance.now()+240;arrastre=null;solicitar();return;
    }
    d.activo=true;pista.setPointerCapture(e.pointerId);pista.classList.add("arrastre");
    const ahora=performance.now();
    const meta=d.base+dx/paso;
    d.v=lerp(d.v,(meta-objetivo)/Math.max(8,ahora-d.ultimo),.58);
    objetivo=meta;d.ultimo=ahora;solicitar();
  });
  function soltar(e){
    if(!arrastre||e.pointerId!==arrastre.id)return;
    if(arrastre.activo){
      impedir=performance.now()+260;
      if(performance.now()-arrastre.ultimo<90)objetivo+=limitar(arrastre.v*145,-1.7,1.7);
      if(vertical)objetivo=Math.round(objetivo);
    }
    pista.classList.remove("arrastre");arrastre=null;esperar();
  }
  window.addEventListener("pointerup",soltar);
  window.addEventListener("pointercancel",soltar);
  window.addEventListener("blur",()=>{esconder();arrastre=null;pista.classList.remove("arrastre")});
  window.addEventListener("resize",medir);
  document.addEventListener("visibilitychange",()=>{antes=0;solicitar()});
  reducido.addEventListener("change",()=>{pausa=reducido.matches;estadoPausa();solicitar()});
  history.scrollRestoration="manual";
  const cargaDirecta=productos.some((p,i)=>detalle.ruta(i)===location.hash);
  if(cargaDirecta)$("#inicio").style.visibility="hidden";
  recorridoWeb.cambiar();
  const inicio=[...(pendientes||[]),document.fonts.load("110px Italiana"),document.fonts.load("400 48px Bodoni")];
  const portada=$(".portada-historia img");
  if(portada)inicio.push(portada.decode());
  function repetirEntrada(){
    precarga(pendientes||[],()=>esperar(550));
  }
  window.addEventListener("pageshow",e=>{
    if(e.persisted&&!detalle.activa&&!hayDialogo()&&!reducido.matches)repetirEntrada();
  });
  precarga(inicio,()=>esperar(550));
  Promise.allSettled(inicio).then(()=>{
    medir();solicitar();
    requestAnimationFrame(()=>{
      if(cargaDirecta)$("#inicio").style.visibility="";
      detalle.iniciar();
    });
  });
})();
