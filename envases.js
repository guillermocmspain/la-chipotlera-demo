"use strict";

const Envase=(()=>{
  // El perfil se ajusta a la fotografía. Cada anillo forma una sección de la superficie de revolución.
  const vert=`#version 300 es
    precision highp float;
    layout(location=0) in vec4 ring;
    layout(location=1) in float phi;
    uniform vec4 crop;
    out vec4 perfil;
    out float vista;
    void main() {
      float z=cos(phi);
      vec2 p=vec2(ring.w+ring.y*sin(phi),ring.x+ring.z*z);
      vec2 xy=(p-crop.xy)/(crop.zw-crop.xy);
      gl_Position=vec4((xy*2.-1.)*vec2(1.,-1.),-z*.6,1.);
      perfil=ring;
      vista=phi;
    }`;
  const frag=`#version 300 es
    precision highp float;
    uniform sampler2D foto, papel;
    uniform float giro, luz, detalle, foco;
    uniform vec2 faixa, sello;
    in float vista;
    in vec4 perfil;
    out vec4 salida;
    const float PI=3.14159265359;
    vec3 fuente(float a) {
      vec2 px=vec2(perfil.w+perfil.y*sin(a),perfil.x+perfil.z*cos(a));
      return texture(foto,px/vec2(textureSize(foto,0))).rgb;
    }
    void main() {
      float ang=mod(vista-giro+PI,2.*PI)-PI;
      float c=cos(vista), x=sin(vista);
      float y=(perfil.x-faixa.x)/(faixa.y-faixa.x);
      float imprime=smoothstep(-.003,.003,y)*(1.-smoothstep(.997,1.003,y));
      float desplazamiento=1.-cos(giro);
      vec3 base=fuente(vista);
      if (sello.y>.0 && y<.015) {
        float fix=1.-smoothstep(sello.y,sello.y+.038,abs(x-sello.x));
        float lado=smoothstep(sello.x-.22,sello.x+.22,x);
        vec3 reflejo=mix(fuente(asin(sello.x-.225)),fuente(asin(sello.x+.225)),lado);
        float cinta=1.-smoothstep(sello.y-.009,sello.y+.007,abs(ang-sello.x));
        base=mix(base,reflejo,fix);
        base=mix(base,fuente(clamp(ang,-.25,.25)),cinta);
      }
      vec3 cara=fuente(clamp(ang,-1.44,1.44));
      float k=.69+.31*max(0.,cos(ang));
      cara*=clamp((.69+.31*c)/k,.56,1.26);
      float parte=mod(ang+2.*PI,2.*PI);
      float u=(parte-1.315)/(2.*PI-2.*1.315);
      vec3 vuelta=texture(papel,vec2(clamp(u,0.,1.),clamp(y,0.,1.))).rgb;
      vuelta*=.65+.35*c+.07*sin(2.*vista);
      float trasera=smoothstep(1.295,1.33,abs(ang));
      vec3 tinta=mix(cara,vuelta,trasera);
      vec3 material=mix(base*luz,tinta*mix(luz,1.,trasera),imprime);
      float brillo=exp(-pow(abs((x-.46-.04*sin(giro))*6.),2.));
      material+=vec3(.98,.94,.87)*(.045*brillo+.018*pow(abs(x),9.))*(.4+desplazamiento*.46);
      material*=1.-.08*pow(abs(x),9.)*imprime;
      // Reflejos de dos ventanas sobre el vidrio curvo y luz rasante sobre el papel.
      // Se mueven en el espacio de la cámara mientras la etiqueta gira por debajo.
      float lateral=.095*sin(giro)+.22*foco;
      float linea1=exp(-pow(abs((x+.62-lateral)*13.),2.));
      float linea2=exp(-pow(abs((x-.72-lateral*.52)*20.),2.));
      float ventana=exp(-pow(abs((x+.36-lateral)*3.1),2.));
      float filo=pow(abs(x),10.);
      float intensidad=(.17*linea1+.116*linea2+.085*ventana+.065*filo);
      float rugoso=mix(1.,.34,imprime);
      float hombro=exp(-pow(abs((y+.05)*11.),2.));
      float flash=exp(-pow(abs((x-.23-.83*foco+.1*y)*4.8),2.));
      vec3 acabado=material*(1.025-.14*pow(abs(x),3.)-.025*x);
      acabado+=vec3(1.,.964,.922)*(intensidad*rugoso+.123*hombro*linea1+.068*flash);
      material=mix(material,acabado,detalle);
      salida=vec4(material,1.);
    }`;

  // Panel posterior de la maqueta, con los datos del producto y la paleta del frontal.
  function etiqueta(p) {
    const canvas=document.createElement("canvas");
    const w=1024, h=p.botella?1048:415;
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext("2d");
    const [base,oscuro,acento]=p.papel;
    function rect(c,x,y,an,al) {ctx.fillStyle=c;ctx.fillRect(x,y,an,al)}
    function letras(s,x,y,t,c=oscuro,align="left",g=800){
      ctx.fillStyle=c;ctx.textAlign=align;ctx.font=g+" "+t+"px Arial,sans-serif";ctx.fillText(s,x,y);
    }
    rect(base,0,0,w,h);
    rect(oscuro,0,0,w,h*.135);
    letras("LA CHIPOTLERA",512,h*.091,p.botella?57:37,base,"center",900);
    for(const x of [25,995]){
      rect(acento,x-18,0,36,h);
      for(let y=18;y<h;y+=49){
        ctx.fillStyle=base;ctx.beginPath();
        for(const [a,b] of [[2,-12],[-8,2],[-2,1],[-6,13],[9,-4],[2,-3],[7,-12]])ctx.lineTo(x+a,y+b);
        ctx.fill();
      }
    }
    const margen=p.botella?88:70;
    const salto=p.botella?70:39;
    letras(p.nombre.toUpperCase(),margen,h*.318,p.botella?72:54);
    letras(p.detalle,margen,h*.318+salto,p.botella?45:28);
    rect(oscuro,margen,h*.48,w-2*margen,p.botella?5:3);
    const lineas=p.notas.split(" ");
    let fila="",alt=h*.48+salto;
    for(const a of lineas){
      if((fila+a).length>(p.botella?35:53)){
        letras(fila,margen,alt,p.botella?39:25,oscuro,"left",600);fila="";alt+=salto*.86;
      }
      fila+=a+" ";
    }
    letras(fila,margen,alt,p.botella?39:25,oscuro,"left",600);
    rect(oscuro,0,h*.84,w,h*.16);
    letras("NAVAS DE ORO  •  SEGOVIA",margen,h*.94,p.botella?39:24,base);
    letras(p.formato,1024-margen,h*.942,p.botella?55:33,base,"right");
    // Unión vertical del papel en la trasera.
    rect("#00000028",924,0,3,h);rect("#ffffff55",927,0,3,h);
    return canvas;
  }

  function crear3D(gl,p,img,reverso) {
    const pr=gl.createProgram();
    function shader(tipo,texto){
      const sh=gl.createShader(tipo);
      gl.shaderSource(sh,texto); gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(pr,sh);gl.deleteShader(sh);
    }
    shader(gl.VERTEX_SHADER,vert);shader(gl.FRAGMENT_SHADER,frag);
    gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const u=n=>gl.getUniformLocation(pr,n);
    const perfil=p.forma, vertices=[], indices=[], n=128;
    for (let j=0;j<perfil.length;j++)for(let i=0;i<=n;i++) {
      vertices.push(...perfil[j],Math.PI*(i/n-.5));
      const a=j*(n+1)+i;
      if(j && i)indices.push(a-n-2,a-n-1,a-1,a-1,a-n-1,a);
    }
    const buffer=(tipo,v)=>{
      gl.bindBuffer(tipo,gl.createBuffer());gl.bufferData(tipo,v,gl.STATIC_DRAW);
    };
    buffer(gl.ARRAY_BUFFER,new Float32Array(vertices));
    buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,20,0);
    gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,20,16);
    function textura(k,imagen,s){
      gl.activeTexture(gl.TEXTURE0+k);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,imagen);
      for(const eje of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,eje,gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.uniform1i(u(s),k);
    }
    textura(0,img,"foto");textura(1,reverso,"papel");
    gl.uniform4fv(u("crop"),p.limite);
    gl.uniform2fv(u("faixa"),p.etiqueta);
    gl.uniform2fv(u("sello"),p.sello||[0,0]);
    gl.uniform1f(u("luz"),p.luz);
    const rotacion=u("giro"),detalle=u("detalle"),foco=u("foco");
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
    return (giro,nivel=0,reflejo=0)=>{
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(rotacion,giro);
      gl.uniform1f(detalle,nivel);
      gl.uniform1f(foco,reflejo);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
  }

  function crear2D(c,p,img,reverso) {
    const ctx=c.getContext("2d"),[l,t,r,b]=p.limite;
    ctx.setTransform(c.width/(r-l),0,0,c.height/(b-t),-l*c.width/(r-l),-t*c.height/(b-t));
    const borde=new Path2D();
    for(const [y,radio,curva,cx] of p.forma)borde.lineTo(cx+radio,y);
    for(const [y,radio,curva,cx] of p.forma.slice().reverse())borde.lineTo(cx-radio,y);
    borde.closePath();ctx.clip(borde);
    const [y0,y1]=p.etiqueta;
    const [,R,,X]=p.forma.find(f=>f[0]===y0);
    return giro=>{
      ctx.clearRect(l,t,r-l,b-t);
      ctx.drawImage(img,0,0);
      if (!giro)return;
      const pi=Math.PI;
      for(let x=-R+1;x<R;x++){
        const a=Math.asin(x/R);
        const angle=((a-giro+pi*5)%(pi*2))-pi;
        const altura=Math.cos(a);
        const y=y0+altura*(p.botella?10:21);
        const h=y1-y0+altura*(p.botella?6:23);
        if(Math.abs(angle)<1.31){
          ctx.drawImage(img,X+R*Math.sin(angle),y0+21*Math.cos(angle),1.5,h,X+x,y,1.18,h);
        }else{
          const pos=((angle+pi*2)%(2*pi)-1.31)/(2*pi-2.62);
          ctx.drawImage(reverso,pos*1022,0,2,reverso.height,X+x,y,1.18,h);
        }
      }
    };
  }
  // Descarga en paralelo, pero reparte el trabajo de WebGL entre fotogramas
  // para que la pantalla de carga pueda actualizarse entre dos envases.
  let turno=Promise.resolve();
  function siguienteEnvase(){
    turno=turno.then(()=>new Promise(resolve=>requestAnimationFrame(resolve)));
    return turno;
  }
  async function montar(p,a) {
    const img=new Image();
    const [l,t,r,b]=p.limite;
    // Las texturas contienen el rectángulo de la foto a escala 1:1, con
    // dieciséis píxeles de margen para el filtrado. Conservamos el perfil original.
    const margen=16,dx=l-margen,dy=t-margen;
    img.src="assets/giro-"+p.tema+".webp";
    let modelo=p;
    try{
      await img.decode();
      modelo={...p,
        limite:[margen,margen,r-dx,b-dy],
        etiqueta:p.etiqueta.map(y=>y-dy),
        forma:p.forma.map(([y,radio,curva,x])=>[y-dy,radio,curva,x-dx])
      };
    }catch{
      img.src="assets/"+p.archivo;
      await img.decode();
    }
    await siguienteEnvase();
    const back=etiqueta(p);
    let c=document.createElement("canvas");
    c.width=Math.floor(r-l);c.height=Math.floor(b-t);
    let pintar;
    try {
      const gl=c.getContext("webgl2",{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:"low-power"});
      if(gl)pintar=crear3D(gl,modelo,img,back);
    } catch(e){console.warn("Modo de compatibilidad",e.message)}
    if(!pintar){
      const replica=document.createElement("canvas");
      replica.width=c.width;replica.height=c.height;c=replica;
      pintar=crear2D(c,modelo,img,back);
    }
    c.addEventListener("webglcontextrestored",async()=>{p.pintar=await montar(p,a)});
    c.addEventListener("webglcontextlost",e=>e.preventDefault());
    c.setAttribute("aria-hidden","true");a.replaceChildren(c);
    pintar(0);return pintar;
  }
  // Los demás formatos reutilizan su frontal recortado y solo pintan
  // el giro cuando hace falta, sin abrir quince contextos WebGL más.
  montar.adicional=(p,a,img)=>{
    let canvas,ctx,dorso;
    const [, ,w,h]=p.limite;
    const [y0,y1]=p.etiqueta;
    return (angulo,nivel=0,reflejo=0)=>{
      if(!angulo||!img.complete||!img.naturalWidth){
        if(canvas){canvas.remove();canvas=ctx=dorso=null;img.style.display=""}
        return;
      }
      if(!canvas){
        canvas=document.createElement("canvas");
        canvas.width=w;canvas.height=h;
        ctx=canvas.getContext("2d");dorso=etiqueta(p);
        a.append(canvas);img.style.display="none";
      }
      ctx.clearRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
      const pi=Math.PI,r=w*.495,altura=y1-y0;
      const giro=((angulo+5*pi)%(2*pi))-pi;
      const intensidad=Math.min(1,Math.abs(giro)*1.45);
      ctx.globalAlpha=intensidad;
      for(let x=0;x<w;x+=2){
        const fase=Math.asin(Math.min(1,Math.max(-1,(x-w/2)/r)));
        const u=(fase-giro+5*pi)%(2*pi)-pi;
        const y=y0+Math.cos(fase)*h*.009;
        if(Math.abs(u)<1.32)ctx.drawImage(img,w/2+r*Math.sin(u),y0+Math.cos(u)*h*.009,2.4,altura,x,y,2,altura);
        else ctx.drawImage(dorso,((u+2*pi)%(2*pi)-1.32)/(2*pi-2.64)*1021,0,3,dorso.height,x,y,2,altura);
      }
      ctx.globalCompositeOperation="source-atop";
      const luz=ctx.createLinearGradient(0,0,w,0);
      luz.addColorStop(0,"#0006");luz.addColorStop(.21,"#0000");
      luz.addColorStop(.45+reflejo*.13,"#fff2");luz.addColorStop(.72,"#fff0");luz.addColorStop(1,"#0006");
      ctx.fillStyle=luz;ctx.fillRect(0,0,w,h);
      ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
    };
  };
  return montar;
})();

