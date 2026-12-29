"use strict";

function crearCarrito(idioma){
  const $=s=>document.querySelector(s);
  const cesta=$("#cesta"),dialogo=$("#carrito"),anadir=$(".anadir"),lista=$("#carrito ul");
  const clave="chipotlera.carrito.1";
  const mensajes={
    es:{cantidad:"Cantidad de",titulo:"Mi carrito",anadir:"Añadir al carrito",hecho:"Añadido al carrito",ver:"Ver carrito",seguir:"Seguir explorando",quitar:"Eliminar",menos:"Quitar una unidad de",mas:"Añadir una unidad de",unidad:"unidad",unidades:"unidades",vacio:"Tu carrito está vacío.",cerrar:"Cerrar carrito"},
    en:{cantidad:"Quantity of",titulo:"My basket",anadir:"Add to basket",hecho:"Added to basket",ver:"View basket",seguir:"Keep exploring",quitar:"Remove",menos:"Remove one",mas:"Add one",unidad:"item",unidades:"items",vacio:"Your basket is empty.",cerrar:"Close basket"}
  };
  let temporizador,seleccion=-1,elegidas=1;
  function selector(p,inicial,alCambiar){
    const t=mensajes[idioma()],grupo=document.createElement("div");
    const menos=document.createElement("button"),mas=document.createElement("button"),campo=document.createElement("input");
    grupo.className="cantidad";
    campo.type="number";campo.inputMode="numeric";campo.min="1";campo.step="1";
    campo.setAttribute("aria-label",t.cantidad+" "+p.nombre);
    menos.type=mas.type="button";menos.textContent="−";mas.textContent="+";
    menos.setAttribute("aria-label",t.menos+" "+p.nombre);
    mas.setAttribute("aria-label",t.mas+" "+p.nombre);
    let cantidad=inicial;
    function cambiar(n,escribir=true){
      if(Number.isSafeInteger(n)&&n>0&&n!==cantidad){
        cantidad=n;alCambiar(n);
      }
      if(escribir)campo.value=cantidad;
      menos.disabled=cantidad===1;
      campo.style.width=Math.max(2.6,String(cantidad).length+1)+"ch";
    }
    campo.oninput=()=>cambiar(campo.valueAsNumber,false);
    campo.onblur=campo.onchange=()=>cambiar(campo.valueAsNumber);
    campo.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();campo.blur()}};
    campo.onfocus=()=>campo.select();
    menos.onclick=()=>cambiar(cantidad-1);mas.onclick=()=>cambiar(cantidad+1);
    cambiar(inicial);
    grupo.append(menos,campo,mas);
    return grupo;
  }
  function recuperar(){
    try{
      const valores=JSON.parse(localStorage.getItem(clave));
      return fichas.map(({id})=>Number.isSafeInteger(valores?.[id])&&valores[id]>0?valores[id]:0);
    }catch{return fichas.map(()=>0)}
  }
  let unidades=recuperar();
  function resumen(){
    const t=mensajes[idioma()],n=unidades.reduce((a,b)=>a+b,0);
    const total=n+" "+(n===1?t.unidad:t.unidades);
    cesta.hidden=!n;
    cesta.querySelector("span").textContent=n>99?"99+":n;
    cesta.setAttribute("aria-label",t.ver+" · "+total);
    document.body.classList.toggle("con-carrito",n>0);
    $(".resumen").textContent=n?total:"";
    $(".vacio").hidden=!!n;
  }
  function modificar(i,cantidad){
    unidades[i]=Math.max(0,cantidad);
    try{localStorage.setItem(clave,JSON.stringify(Object.fromEntries(fichas.map((f,k)=>[f.id,unidades[k]]))))}catch{}
    resumen();
  }
  function configurar(i){
    const t=mensajes[idioma()];
    if(i!==seleccion)elegidas=1;
    seleccion=i;
    if(i>=0)$("#unidades").replaceChildren(selector(productos[i],elegidas,n=>{
      elegidas=n;
      anadir.classList.remove("hecho");
      anadir.querySelector("span").textContent=t.anadir;
    }));
    clearTimeout(temporizador);
    anadir.classList.remove("hecho");
    anadir.querySelector("span").textContent=t.anadir;
    $("#nombre-carrito").textContent=t.titulo;
    $("#carrito .cerrar").setAttribute("aria-label",t.cerrar);
    $(".seguir").textContent=t.seguir;
    $(".vacio").textContent=t.vacio;
    resumen();
  }
  anadir.onclick=()=>{
    if(seleccion<0)return;
    const t=mensajes[idioma()];
    modificar(seleccion,unidades[seleccion]+elegidas);
    anadir.classList.add("hecho");
    anadir.querySelector("span").textContent=t.hecho;
    $("#aviso-cesta").textContent=productos[seleccion].nombre+" · "+t.hecho+" · "+unidades[seleccion];
    clearTimeout(temporizador);
    temporizador=setTimeout(()=>{
      anadir.classList.remove("hecho");anadir.querySelector("span").textContent=t.anadir;
    },1850);
  };
  function llenar(){
    const t=mensajes[idioma()];
    lista.replaceChildren();
    productos.forEach((p,i)=>{
      if(!unidades[i])return;
      const fila=document.createElement("li"),imagen=miniatura(p),titulo=document.createElement("div");
      const nombre=document.createElement("strong"),formato=document.createElement("small");
      imagen.alt="";nombre.textContent=p.nombre;formato.textContent=idioma()==="en"&&fichas[i].id==="chilicious"?"4 pcs":p.formato;
      titulo.append(nombre,formato);
      const quitar=document.createElement("button");
      quitar.type="button";quitar.textContent="×";
      quitar.setAttribute("aria-label",t.quitar+" "+p.nombre);
      quitar.onclick=()=>{
        modificar(i,0);
        const vecino=fila.nextElementSibling||fila.previousElementSibling;
        fila.remove();
        (vecino?.querySelector("input")||$(".seguir")).focus({preventScroll:true});
      };
      fila.append(imagen,titulo,selector(p,unidades[i],n=>modificar(i,n)),quitar);
      lista.append(fila);
    });
  }
  cesta.onclick=()=>{
    $("#puntero").classList.remove("activo");
    llenar();dialogo.showModal();
  };
  $("#carrito .cerrar").onclick=$(".seguir").onclick=()=>dialogo.close();
  dialogo.addEventListener("click",e=>{
    if(e.target!==dialogo)return;
    const r=dialogo.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialogo.close();
  });
  window.addEventListener("storage",e=>{
    if(e.key===clave){unidades=recuperar();resumen();if(dialogo.open)llenar()}
  });
  configurar(-1);
  return {configurar};
}
