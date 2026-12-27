import{b as ee,c as te,d as u,e as O,f as ae,g as Se,i as ke,k as re,l as Ee,p as oe,q as Pe,r as T,u as _e,x as Ce}from"./chunk-LNXZYZ7N.js";var We=`
uniform float clock;
varying vec3 N,P;
varying float lens;
void main(){
 lens=gl_InstanceID==0?1.:0.;
 float phase=instanceMatrix[3].x*31.+clock*1.6;
 vec3 axis=normalize(vec3(.4*sin(phase),1.,.24*cos(phase)));
 float a=dot(normal,axis);
 float stretch=.047*cos(phase);
 vec3 surface=position*(1.+stretch*(3.*a*a-1.));
 vec3 corrected=normal-6.*a*stretch*(axis-a*normal);
 vec4 eye=modelViewMatrix*instanceMatrix*vec4(surface,1.);
 N=normalMatrix*mat3(instanceMatrix)*corrected;
 P=eye.xyz;
 gl_Position=projectionMatrix*eye;
}`,ne=`
uniform sampler2D environment;
uniform vec2 viewport,fit,offset;
uniform float clock;
vec3 plate(vec2 uv){return texture2D(environment,offset+uv*fit).rgb;}
float strip(float x,float at,float width){return 1.-smoothstep(width,width+.035,abs(x-at));}
`,Ae=ne+`
uniform sampler2D atrium;
uniform float reveal,approach,frameScale;
varying vec3 N,P;
varying float lens;
void main(){
 vec3 n=normalize(N), eye=normalize(P);
 vec2 screen=gl_FragCoord.xy/viewport;
 vec3 ray=refract(eye,n,1./1.333);
 vec3 back=normalize(ray*2.*abs(dot(ray,n))+n);
 vec3 exitRay=refract(ray,-back,1.333);
 vec3 mirror=reflect(eye,n);
 float edge=pow(1.-max(0.,dot(-eye,n)),3.);
 vec2 bend=exitRay.xy*.56;
 vec3 c=plate(screen+bend);
 c.rb=vec2(plate(screen+bend*1.014).r,plate(screen+bend*.986).b);
 // The largest drop is an optical window onto the following scene.
 // As the camera advances, its curved image converges with the HTML frame.
 if(lens>.5 && reveal>.0){
    vec3 right=normalize(cross(eye,vec3(0.,1.,0.)));
    vec3 up=cross(right,eye);
    vec2 polar=vec2(dot(n,right),dot(n,up));
    vec2 preview=vec2(.714,.515)+polar*vec2(.263,.468)*(1.+.13*edge);
    vec2 frame=offset+fit*((screen-.5)/frameScale+.5);
    vec2 uv=mix(preview,frame,approach);
    vec3 view=texture2D(atrium,uv).rgb;
    c=mix(c,view,reveal*(.97-.85*edge));
 }
 vec3 sky=plate(.5+mirror.xy*.48);
 sky+=vec3(.48,.62,.75)*strip(mirror.y+.4*mirror.x,.6,.05);
 c=mix(c,sky,.15+edge*.79);
 c+=vec3(.25,.36,.45)*strip(exitRay.y-.24*exitRay.x,-.74,.045);
 c+=vec3(.68,.87,1.)*pow(max(dot(mirror,normalize(vec3(.65,.7,.33))),0.),14.);
 c+=vec3(1.)*pow(max(dot(mirror,normalize(vec3(-.67,.67,.34))),0.),90.);
 c+=vec3(.39,.5,.57)*edge;
 gl_FragColor=vec4(c,.95);
}`,Ne=`
uniform float clock,aspect,impact;
uniform vec2 hit;
varying float height;
varying vec2 slope;
varying float shore;
void main(){
 vec3 p=position;
 vec2 v=p.xy;
 vec2 d=v-hit;
 float r=length(d);
 float a=117.*v.y+clock*1.8+1.6*sin(v.x*11.+clock);
 float b=69.*v.y+19.*v.x-clock*1.4;
 float ripple=cos(65.*r-impact*9.)*exp(-abs(r-impact*.14)*9.)*exp(-impact*1.3);
 height=.0038*sin(a)+.0023*cos(b)+.01*ripple;
 slope=vec2(cos(a)*.09-sin(b)*.05,.44*cos(a)-.16*sin(b))+normalize(d+.0001)*.52*ripple;
 shore=uv.y;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v.x,height,v.y,1.);
}`,Ue=ne+`
varying float height;
varying vec2 slope;
varying float shore;
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 reflected=vec2(uv.x,.235-uv.y)+slope*vec2(.085,.14);
 vec3 c=plate(reflected);
 c+=vec3(.36,.5,.69)*smoothstep(.41,.6,slope.y);
 gl_FragColor=vec4(c,.83*smoothstep(0.,.42,shore));
}`,qe=`
uniform float clock,aspect;
uniform vec2 offset,fit,cursor;
varying vec3 normalView;
varying vec2 ribbon;
vec3 curve(float s){
 float a=1.-s;
 return a*a*a*vec3(.39,.115,0.)+3.*a*a*s*vec3(.47,.49,.11)+
 3.*a*s*s*vec3(.98,.225,-.12)+s*s*s*vec3(.96,.82,.04);
}
vec3 path(float s,float v){
 vec3 p=curve(s);
 float t=clock*1.1;
 float envelope=sin(s*3.141593);
 vec2 across=normalize((curve(s+.001)-curve(s-.001)).yx*vec2(-1.,1.));
 float wave=sin(s*16.-t)+.34*sin(s*32.-2.1*t);
 float twist=sin(s*13.-t*.52);
 p.xy+=across*envelope*(.015*wave+v*(.053+.008*wave)*twist);
 p.z+=envelope*(.043*sin(v*2.7+wave)+.013*sin(s*21.+v*4.-t));
 p.xy=((p.xy-offset)/fit-.5)*vec2(aspect,1.);
 vec2 d=p.xy-cursor;
 p.xy+=d*.24*exp(-dot(d,d)*34.);
 p.xy*=1.-p.z/1.25;
 return p;
}
void main(){
 float s=uv.x,v=uv.y*2.-1.;
 vec3 p=path(s,v);
 normalView=normalize(cross(path(s+.001,v)-path(s-.001,v),path(s,v+.002)-path(s,v-.002)));
 ribbon=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,Ge=ne+`
varying vec3 normalView;
varying vec2 ribbon;
void main(){
 vec3 n=normalize(normalView);
 float rim=pow(1.-abs(n.z),2.);
 vec2 uv=gl_FragCoord.xy/viewport;
 vec3 c=plate(uv+.036*n.xy);
 vec3 reflection=plate(vec2(.82,.43)+.24*n.xy);
 float gloss=pow(abs(dot(n,normalize(vec3(.33,-.74,.64)))),24.);
 c=mix(c,reflection,.18+.57*rim)+vec3(.55,.75,.93)*(gloss+.37*rim);
 float falloff=smoothstep(0.,.26,ribbon.x)*(1.-smoothstep(.72,1.,ribbon.x));
 float soft=sin(3.141592*ribbon.y);
 gl_FragColor=vec4(c,falloff*soft*(.58+.22*rim));
}`;function Be(D,Y,Le,ie){let i=document.querySelector("#glass"),W=new Ce({canvas:D,context:Y,alpha:!0,antialias:!0}),se=Y.getExtension("WEBGL_debug_renderer_info"),f=se&&/swiftshader|llvmpipe|software/i.test(Y.getParameter(se.UNMASKED_RENDERER_WEBGL)),A=new ke,N=new _e(2*Math.atan(.4)*180/Math.PI,1,.1,8);N.position.z=1.25;let _=document.createElement("canvas");_.width=1024,_.height=576;let ce=_.getContext("2d");ce.drawImage(Le,0,0,1024,576);let h=new ae(_);h.generateMipmaps=!1,h.minFilter=te,h.needsUpdate=!0;let M=document.querySelector(".frame img"),le=_.cloneNode(),b=new ae(le);b.generateMipmaps=!1,b.minFilter=te;let o={atrium:{value:h},reveal:{value:0},approach:{value:0},frameScale:{value:1},clock:{value:0},environment:{value:h},viewport:{value:new u},fit:{value:new u},offset:{value:new u},cursor:{value:new u},hit:{value:new u},impact:{value:10},aspect:{value:1}},K=f?90:186,x=new Ee(new Pe(1,f?18:32,f?12:20),new T({vertexShader:We,fragmentShader:Ae,uniforms:o}),K);x.frustumCulled=!1,A.add(x);let z=new re(new oe(5,1.5,f?132:260,64),new T({vertexShader:Ne,fragmentShader:Ue,uniforms:o,side:ee,transparent:!0,depthWrite:!1}));z.position.y=-.462,z.frustumCulled=!1,z.renderOrder=-1,A.add(z);let U=new re(new oe(1,1,160,20),new T({vertexShader:qe,fragmentShader:Ge,uniforms:o,side:ee,transparent:!0,depthWrite:!1}));U.frustumCulled=!1,A.add(U);let X=139;function S(){return X=X*16807%2147483647,X/2147483647}let Fe=Array.from({length:K},(e,t)=>{let s=S(),a=S(),p=[[.715,.435,.083],[.612,.325,.018],[.88,.75,.026],[.576,.545,.012],[.79,.215,.014],[.445,.75,.011]],[P,d,r]=p[t]||[.48+.55*s,.71-.53*s+(a-.5)*.49,.001+Math.pow(S(),5)*.006];return{x:P,y:d,size:r,z:(S()-.5)*.46,phase:S()*Math.PI*2,speed:.42+S()*.72,drift:new O,velocity:new O}}),ve=new Se,C=new u,L=new u,q=new O,n=1,g=!1,de=f?1:1.55,J=!0,k=!1,G=!1,j=0,pe=0,Ve=0,v=0,E=!1,fe=0,F=0,m=ie,V=ie===0?1:0;function Q(){let e=i.clientWidth,t=i.clientHeight;if(!e||!t)return;g=innerWidth<=740,n=e/t,N.aspect=n,N.updateProjectionMatrix();let s=Math.min(devicePixelRatio,de,(f?1450:2360)/Math.max(e,t));W.setSize(Math.round(e*s),Math.round(t*s),!1),W.getDrawingBufferSize(o.viewport.value);let a=o.fit.value;a.set(Math.min(1,n*941/1672),Math.min(1,1672/941/n)),o.offset.value.set((1-a.x)*(g?.78:innerWidth<=innerHeight?.51:.58),(1-a.y)*.5),o.aspect.value=n}function y(){!j&&J&&!document.hidden&&!G&&(j=requestAnimationFrame(me))}function B(){fe=performance.now()+1450,y()}function me(e){if(j=0,!J||document.hidden||G)return;let t=Math.max(.001,Math.min(.055,(e-pe)/1e3));pe=e,t>.049&&!f&&++Ve===15&&(de=.95,Q()),k||(o.clock.value+=t,o.impact.value+=t,C.lerp(L,1-Math.exp(-t*5.7)),v+=((E?1:0)-v)*(1-Math.exp(-t*4.7)),F*=Math.exp(-t*3));let s=o.clock.value;V+=((m===0?1:0)-V)*(1-Math.exp(-t*9));let a=Math.min(1,Math.max(0,scrollY/innerHeight));if(!g&&a>.95&&i.closest(".immersive"))return;let p=i.closest(".immersive")?I(.01,.46,a):0;o.reveal.value=o.atrium.value===b?Math.max(I(.32,.89,v),I(.025,.25,a)):0,o.approach.value=I(.122,.31,a),o.frameScale.value=1.45-.45*Math.min(1,a/(1.22*.95));let P=L;for(let d=0;d<K;d++){let r=Fe[d],H=s*r.speed+r.phase,l=(r.x-.5)*n,c=.5-r.y;g&&(l=(r.x-.608)*1.5*n,c=c*.83-.07),d===0&&g&&(l=.26*n,c=.04);let ye=r.z+.04*Math.cos(H)+p*.24,we=1-ye/1.25,Me=.008+.03*(.5-r.z);if(l+=Math.sin(H)*Me+C.x*(r.z+.27)*.11,c+=Math.cos(H*1.17)*Me+C.y*(r.z+.35)*.095,!k){q.set(P.x*n-l,P.y-c,0);let De=q.length();q.multiplyScalar(-F*Math.exp(-De*7)*35),r.velocity.addScaledVector(q,t).addScaledVector(r.drift,-42*t).multiplyScalar(Math.exp(-t*5)),r.drift.addScaledVector(r.velocity,t)}let be=H*3+s*1.5,ze=d?(.11+.08*Math.sin(r.phase))*(1-.5*v):0;l=(l+r.drift.x)*(1-v)+(P.x*n+ze*Math.cos(be))*v,c=(c+r.drift.y)*(1-v)+(P.y+ze*Math.sin(be))*v;let R=r.size*(g?.74:1)*(d===0?1+1.18*v:1-v*.66);d===0?(l+=(n*.22-l)*p,c+=(.1-c)*p,R+=.47*p*p):(l+=(l-.22*n)*p*.95,c+=(c-.1)*p*.95),R*=V*(1-I(.36,.72,a)),ve.makeScale(R,R,R).setPosition(l*we,c*we,ye),x.setMatrixAt(d,ve)}x.instanceMatrix.needsUpdate=!0,x.visible=V>.01&&a<.72,U.visible=m===0&&a<.6,o.cursor.value.set(C.x*n,C.y),z.visible=m===0&&!g&&n<1.97&&n>1.12,W.render(A,N),(!k&&(E||!f&&m===0||e<fe)||Math.abs(V-(m===0?1:0))>.01)&&y()}function I(e,t,s){let a=Math.min(1,Math.max(0,(s-e)/(t-e)));return a*a*(3-2*a)}function ue(e){if(k||m!==0)return;let t=i.getBoundingClientRect(),s=(e.clientX-t.left)/t.width-.5,a=.5-(e.clientY-t.top)/t.height;F=Math.min(1,F+Math.hypot(s-L.x,a-L.y)*4),L.set(s,a),a<-.33&&(o.hit.value.set(s*n,Math.max(-.65,1.25+.5775/a)),o.impact.value=0),B()}function Ie(e){e.button!==0||k||m!==0||(ue(e),M.complete||(M.loading="eager"),E=!0,i.setPointerCapture(e.pointerId))}function Re(){E=!1,F=1,B()}let Z=new AbortController,w={signal:Z.signal,passive:!0};function he(){le.getContext("2d").drawImage(M,0,0,1024,576),b.needsUpdate=!0,o.atrium.value=b,y()}M.complete&&M.naturalWidth&&he(),M.addEventListener("load",he,w),i.addEventListener("pointermove",ue,w),i.addEventListener("pointerdown",Ie,w),i.addEventListener("lostpointercapture",Re,w),window.addEventListener("scroll",y,w),document.addEventListener("visibilitychange",y,w);let xe=new ResizeObserver(()=>{Q(),y()}),ge=new IntersectionObserver(([e])=>{J=e.isIntersecting,y()});function $(){if(!G){G=!0,Z.abort(),cancelAnimationFrame(j),xe.disconnect(),ge.disconnect(),x.dispose();for(let e of[z,x,U])e.geometry.dispose(),e.material.dispose();h.dispose(),b.dispose(),W.dispose(),D.remove(),i.classList.remove("ready"),document.querySelector(".pause").hidden=!0}}return D.addEventListener("webglcontextlost",$,{signal:Z.signal}),window.addEventListener("pagehide",e=>{e.persisted||$()},w),i.append(D),xe.observe(i),ge.observe(i),Q(),me(performance.now()),i.classList.add("ready"),{dispose:$,pause(e){k=e,E=!1,B()},change(e,t){m=t,ce.drawImage(e,0,0,1024,576),h.needsUpdate=!0,E=!1,B()}}}export{Be as start};
