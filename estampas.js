"use strict";

// Ilustración de cada etiqueta. Se dibuja una vez por tamaño de ventana.
const Estampas=(()=>{
  const lienzo=document.querySelector("#estampas");
  const capas=fichas.map(f=>{
    const capa=document.createElement("div");
    capa.className="estampa "+f.id;
    lienzo.append(capa);
    return capa;
  });
  const estilos={"fuegos-del-barrio":"Barrio",chicharrona:"Crujiente",chilichurri:"Bloque",brava:"Brava",sala:"Bloque",marciana:"Orbita",negra:"Brava",llorona:"Orbita",genial:"Brava",fogosa:"Brava",tecnica:"Orbita",ruda:"Bloque",macha:"Brava",chocolate:"Barrio",chilicious:"Brava"};
  const fuentes=productos.map(p=>estilos[p.tema]);
  const listas=[...new Set(fuentes)].map(f=>document.fonts.load('400 90px '+f));
  let visto=-1,seleccion=-1,centro=-1,encima=-1;
  function ilustrar(i,W=Math.round(1000*innerWidth/innerHeight)){
    const H=1000;
    const escala=Math.min(1,W/1180),f=productos[i].tema;
    const claro="#fff1cb";
    let semilla=137+61*i;
    const azar=()=>((semilla=Math.imul(1664525,semilla)+1013904223>>>0)/4294967296);
    const piezas=[];
    const grupo=(x,y,r,k,objeto,op=1)=>piezas.push('<g opacity="'+op+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+objeto+'</g>');
    const linea=(d,color,grosor)=>'<path d="'+d+'" stroke="'+color+'" stroke-width="'+grosor+'" fill="none" stroke-linecap="round"/>';
    const mancha=(d,color)=>'<path d="'+d+'" fill="'+color+'"/>';
    const estrella=mancha("M0 -59C3 -11 6 -4 39 0C6 3 3 11 0 59C-3 11 -6 3 -39 0C-6 -4 -3 -11 0 -59",claro);
    const chispa=linea("M0 -28V28M-14 0H14",claro,2.7);
    const rayo="M-5 -48 25 -48 4 -8 19 -8 -24 51 -8 6 -22 6Z";
    const planeta='<circle r="50" stroke="#c3d74a" stroke-width="4" fill="#382354"/>'+
      linea("M-49 -9C-118 6 -104 28 1 19C94 11 120 -17 49 -11","#c3d74a",6)+
      mancha("M-35-16Q-15-57 22-38Q-17-37-35-16","#c3d74a");
    const llama="M0 75C-65 59-66 3-37-33C-42-9-33-4-25-3C-43-64 4-64-4-109C40-75 18-51 31-23Q42-39 39-55C75 5 64 58 0 75Z";
    const brasas=mancha(llama,"#ff5628")+mancha("M-3 70Q-34 51-20 11L-12 25Q-14 2 0-19Q6 18 18 18L25 1Q38 49-3 70Z","#ffc83c");
    function rayos(x,y,radio,giro,color){
      for(let j=0;j<23;j++){
        const d=radio*(.5+azar()*.5),g=j%4===0?2.45:.95;
        grupo(x,y,giro+(j-11)*2.8,1,linea("M0 "+(-radio*.16)+"V"+(-d),color,g),.65);
      }
    }
    function cielo(densidad){
      for(let n=0;n<Math.round(densidad*W/1000);n++){
        const x=azar()*W,y=azar()*H;
        const intensidad=(x>.15*W&&x<.85*W&&y>190&&y<695) ? .43:1;
        const s=(.38+azar()*1.8)*Math.min(1,escala+.38);
        piezas.push('<circle cx="'+x+'" cy="'+y+'" r="'+s+'" fill="'+claro+'" opacity="'+((.3+azar()*.68)*intensidad)+'"/>');
      }
      for(const [x,y,t,a] of [[.055,.34,.64,-9],[.137,.16,.41,34],[.24,.103,.58,9],[.24,.69,.79,-6],[.346,.795,.32,37],[.883,.207,.75,12],[.952,.44,.43,30],[.785,.692,.84,-4],[.924,.923,.55,-8],[.654,.13,.31,22],[.078,.917,.32,31],[.719,.86,.27,-25],[.449,.191,.27,14]]){
        grupo(x*W,y*H,a,t*Math.max(.56,escala),t>.5?estrella:chispa,.92);
      }
    }
    if(["sala","genial","negra","chocolate"].includes(f)){
      cielo(155);
      rayos(-.025*W,660,Math.min(W*.25,446),56,"#8acaf0");
      rayos(W*1.04,799,Math.min(W*.26,475),-60,"#8acaf0");
      for(const [x,y,a,k] of [[.09,.52,28,.76],[.813,.094,33,.52],[.704,.678,-54,.45],[.175,.85,12,.67],[.917,.37,50,.9]]){
        grupo(W*x,y*H,a,k*Math.max(.55,escala),chispa,.87);
      }
    }else if(f==="marciana"){
      cielo(128);
      for(const [x,y,angulo,k] of [[.058,.216,-26,1.37],[.977,.651,28,1.04],[.755,.106,16,.65]]){
        grupo(W*x,H*y,angulo,k*Math.max(.44,escala),planeta,.9);
      }
      for(const [x,y] of [[.186,.725],[.941,.287],[.171,.158],[.055,.829]]){
        grupo(W*x,H*y,29,.7*escala,mancha(rayo,"#f1cc54"),.82);
      }
    }else if(f==="fuegos-del-barrio"||f==="fogosa"){
      cielo(46);
      for(const lado of [-1,1]){
        for(let j=0;j<4;j++){
          grupo(lado===1?W-18-j*87*escala:18+j*87*escala,978+10*j,lado*(j%2?17:-6),(1.72-j*.34)*Math.max(.5,escala),brasas,.93);
        }
      }
      grupo(.071*W,188,-17,.42*escala,brasas);
      grupo(.899*W,298,16,.49*escala,brasas);
    }else if(["brava","llorona","macha"].includes(f)){
      for(let j=0;j<48;j++){
        grupo(W*.5,498,j*7.5,1,mancha("M0 -70L-41 -2400H49Z","#fff4a8"),.42);
      }
      for(const lado of [0,1]){
        const x=W*lado;
        for(let j=0;j<3;j++){
          grupo(x+(lado?-1:1)*(.054*W+49*j*escala),203+16*j,25+lado*180,escala*(1.55-j*.32),mancha(rayo,j===1?"#ff4924":"#871722"),.9);
        }
      }
    }else if(["chilichurri","tecnica","ruda","chilicious"].includes(f)){
      for(const lado of [0,1]){
        const x=lado?W:0,signo=lado?-1:1,banda=Math.min(48,W*.034);
        piezas.push('<rect width="'+banda+'" height="1000" x="'+(x-lado*banda)+'" fill="#ffcc2b"/>');
        for(let j=0;j<18;j++)grupo(x+signo*banda*.48,15+j*59,180*lado,banda/111,mancha(rayo,"#dd4327"),.94);
        for(let j=0;j<5;j++)grupo(x+signo*.061*W,181+168*j,20+180*lado,escala*(j%2 ? .75:.43),mancha(rayo,j%2?"#f34724":"#ffbd23"),.88);
      }
    }else{
      for(const lado of [0,1]){
        const x=lado?W:0,signo=lado?-1:1;
        for(let k=0;k<7;k++){
          grupo(x+signo*W*.018,147+k*133,180*lado+17,.82*escala,mancha(rayo,"#542339"),.79);
        }
        for(const y of [145,888]){
          for(let k=0;k<60;k++){
            const a=azar()*6.283,d=azar()*W*.14;
            grupo(x+signo*W*.112+d*Math.cos(a),y+d*Math.sin(a)*.52,azar()*160,.3+azar(),mancha("M-4-2Q1-6 7-2L3 3L-2 2Z","#e84325"),.63);
          }
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none">'+piezas.join("")+'</svg>';
  }
  function mostrar(i){
    if(i===visto)return;
    if(visto>=0)capas[visto].classList.remove("activa");
    visto=i;
    if(i<0){delete document.body.dataset.sabor;return}
    if(!capas[i].childElementCount)capas[i].innerHTML=ilustrar(i);
    document.body.dataset.sabor=productos[i].tema;
    capas[i].classList.add("activa");
  }
  let redimension=0;
  window.addEventListener("resize",()=>{
    if(redimension)return;
    redimension=requestAnimationFrame(()=>{
      redimension=0;
      capas.forEach(c=>c.replaceChildren());
      if(visto>=0)capas[visto].innerHTML=ilustrar(visto);
    });
  });
  const tarjetas=new Map();
  return {
    tarjeta(el,i){
      const tema=productos[i].tema;
      if(!tarjetas.has(tema))tarjetas.set(tema,'url("data:image/svg+xml,'+encodeURIComponent(ilustrar(i,770))+'")');
      el.dataset.sabor=tema;
      el.style.setProperty("--motivo",tarjetas.get(tema));
      el.style.setProperty("--tipo",this.fuente(i));
    },
    // Prioridad de la ilustración: ficha, puntero o foco, tarro central.
    centrar(i){
      if(centro===i)return;
      centro=i;
      if(seleccion<0&&encima<0)mostrar(centro);
    },
    marcar(i){seleccion=i;encima=-1;lienzo.classList.remove("previa");mostrar(i<0?centro:i)},
    anticipar(i){lienzo.classList.add("previa");mostrar(i)},
    restaurar(i){if(i===undefined||i===visto){lienzo.classList.remove("previa");mostrar(seleccion<0?centro:seleccion)}},
    pasar(i){if(seleccion===-1){encima=i;mostrar(i)}},
    salir(i){if(seleccion===-1&&(i===undefined||encima===i)){encima=-1;mostrar(centro)}},
    fuente(i){return fichas[i].id==="chicharrona"?"Bloque":fuentes[i]},
    listas
  };
})();
