import{b as oe,c as ne,d as g,e as J,f as ie,g as Fe,i as Ve,k as se,l as Ie,p as ce,q as _e,r as K,u as Ee,x as Re}from"./chunk-LNXZYZ7N.js";var Ue=`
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
}`,le=`
uniform sampler2D environment;
uniform vec2 viewport,fit,offset;
uniform float clock;
vec3 plate(vec2 uv){return texture2D(environment,offset+uv*fit).rgb;}
float strip(float x,float at,float width){return 1.-smoothstep(width,width+.035,abs(x-at));}
`,je=le+`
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
}`,He=`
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
}`,Te=le+`
varying float height;
varying vec2 slope;
varying float shore;
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 reflected=vec2(uv.x,.235-uv.y)+slope*vec2(.085,.14);
 vec3 c=plate(reflected);
 c+=vec3(.36,.5,.69)*smoothstep(.41,.6,slope.y);
 gl_FragColor=vec4(c,.83*smoothstep(0.,.42,shore));
}`,Ge=`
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
}`,Oe=le+`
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
}`;function Ye(A,ve,De,de,pe){let s=document.querySelector("#glass"),F=new Re({canvas:A,context:ve,alpha:!0,antialias:!1}),N=new Ve,U=new Ee(2*Math.atan(.4)*180/Math.PI,1,.1,8);U.position.z=1.25;let V=document.createElement("canvas");V.width=1024,V.height=576;let fe=V.getContext("2d");fe.drawImage(De,0,0,1024,576);let y=new ie(V);y.generateMipmaps=!1,y.minFilter=ne,y.needsUpdate=!0;let z=document.querySelector(".frame img"),me=V.cloneNode(),S=new ie(me);S.generateMipmaps=!1,S.minFilter=ne;let a={atrium:{value:y},reveal:{value:0},approach:{value:0},frameScale:{value:1},clock:{value:0},environment:{value:y},viewport:{value:new g},fit:{value:new g},offset:{value:new g},cursor:{value:new g},hit:{value:new g},impact:{value:10},aspect:{value:1}},ue=84,f=new Ie(new _e(1,20,14),new K({vertexShader:Ue,fragmentShader:je,uniforms:a}),ue);f.frustumCulled=!1,N.add(f);let k=new se(new ce(5,1.5,128,40),new K({vertexShader:He,fragmentShader:Te,uniforms:a,side:oe,transparent:!0,depthWrite:!1}));k.position.y=-.462,k.frustumCulled=!1,k.renderOrder=-1,N.add(k);let j=new se(new ce(1,1,108,12),new K({vertexShader:Ge,fragmentShader:Oe,uniforms:a,side:oe,transparent:!0,depthWrite:!1}));j.frustumCulled=!1,N.add(j);let Q=139;function C(){return Q=Q*16807%2147483647,Q/2147483647}let We=Array.from({length:ue},(e,t)=>{let i=C(),r=C(),ze=[[.715,.435,.083],[.612,.325,.018],[.88,.75,.026],[.576,.545,.012],[.79,.215,.014],[.445,.75,.011]],[re,c,B]=ze[t]||[.48+.55*i,.71-.53*i+(r-.5)*.49,.001+Math.pow(C(),5)*.006];return{x:re,y:c,size:B,z:(C()-.5)*.46,phase:C()*Math.PI*2,speed:.42+C()*.72,drift:new J,velocity:new J}}),he=new Fe,I=new g,_=new g,H=new J,n=1,L=!1,u=1.25,Z=!0,m=!1,T=!1,G=0,$=0,E=0,P=0,p=0,w=!1,ee=0,R=0,v=de,D=de===0?1:0;function te(){let e=s.clientWidth,t=s.clientHeight;if(!e||!t)return;L=innerWidth<=740,n=e/t,U.aspect=n,U.updateProjectionMatrix();let i=Math.min(devicePixelRatio,u,Math.sqrt((u<1?52e4:144e4)/(e*t)));F.setSize(Math.round(e*i),Math.round(t*i),!1),F.getDrawingBufferSize(a.viewport.value);let r=a.fit.value;r.set(Math.min(1,n*941/1672),Math.min(1,1672/941/n)),a.offset.value.set((1-r.x)*(L?.78:innerWidth<=innerHeight?.51:.58),(1-r.y)*.5),a.aspect.value=n}function h(){!G&&Z&&!document.hidden&&!T&&(G=requestAnimationFrame(xe))}function O(){ee=performance.now()+750,h()}function xe(e){if(G=0,!Z||document.hidden||T)return;let t=Math.min(1,Math.max(0,scrollY/innerHeight)),i=s.closest(".immersive");if(i&&t>.78){P=0;return}let r=P?e-P:0;if(P=e,!m&&v===0&&r>0&&r<1e3&&(E=r>36?E+1:Math.max(0,E-.4),E>=8)){if(u<1){pe();return}E=0,u=.76,f.count=36,te()}let re=(w||e<ee||t>0)&&u>=1?15:32;if(!m&&v===0&&e-$<re){h();return}let c=Math.max(.001,Math.min(.055,(e-$)/1e3));$=e,m||(a.clock.value+=c,a.impact.value+=c,I.lerp(_,1-Math.exp(-c*5.7)),p+=((w?1:0)-p)*(1-Math.exp(-c*4.7)),R*=Math.exp(-c*3));let B=a.clock.value;D+=((v===0?1:0)-D)*(1-Math.exp(-c*9));let b=i?W(.01,.46,t):0;a.reveal.value=a.atrium.value===S?Math.max(W(.32,.89,p),W(.025,.25,t)):0,a.approach.value=W(.122,.31,t),a.frameScale.value=1.45-.45*Math.min(1,t/(1.22*.95));let Y=_;for(let x=0;x<f.count;x++){let o=We[x],X=B*o.speed+o.phase,d=(o.x-.5)*n,l=.5-o.y;L&&(d=(o.x-.608)*1.5*n,l=l*.83-.07),x===0&&L&&(d=.26*n,l=.04);let Se=o.z+.04*Math.cos(X)+b*.24,ke=1-Se/1.25,Ce=.008+.03*(.5-o.z);if(d+=Math.sin(X)*Ce+I.x*(o.z+.27)*.11,l+=Math.cos(X*1.17)*Ce+I.y*(o.z+.35)*.095,!m){H.set(Y.x*n-d,Y.y-l,0);let Ne=H.length();H.multiplyScalar(-R*Math.exp(-Ne*7)*35),o.velocity.addScaledVector(H,c).addScaledVector(o.drift,-42*c).multiplyScalar(Math.exp(-c*5)),o.drift.addScaledVector(o.velocity,c)}let Le=X*3+B*1.5,Pe=x?(.11+.08*Math.sin(o.phase))*(1-.5*p):0;d=(d+o.drift.x)*(1-p)+(Y.x*n+Pe*Math.cos(Le))*p,l=(l+o.drift.y)*(1-p)+(Y.y+Pe*Math.sin(Le))*p;let q=o.size*(L?.74:1)*(x===0?1+1.18*p:1-p*.66);x===0?(d+=(n*.22-d)*b,l+=(.1-l)*b,q+=.47*b*b):(d+=(d-.22*n)*b*.95,l+=(l-.1)*b*.95),q*=D*(1-W(.36,.72,t)),he.makeScale(q,q,q).setPosition(d*ke,l*ke,Se),f.setMatrixAt(x,he)}f.instanceMatrix.needsUpdate=!0,f.visible=D>.01&&t<.72,j.visible=u>=1&&v===0&&t<.6,a.cursor.value.set(I.x*n,I.y),k.visible=u>=1&&v===0&&!L&&n<1.97&&n>1.12,F.render(N,U),(!m&&(w||u>=1&&v===0&&t===0||e<ee)||Math.abs(D-(v===0?1:0))>.01)&&h()}function W(e,t,i){let r=Math.min(1,Math.max(0,(i-e)/(t-e)));return r*r*(3-2*r)}function ge(e){if(m||v!==0)return;let t=s.getBoundingClientRect(),i=(e.clientX-t.left)/t.width-.5,r=.5-(e.clientY-t.top)/t.height;R=Math.min(1,R+Math.hypot(i-_.x,r-_.y)*4),_.set(i,r),r<-.33&&(a.hit.value.set(i*n,Math.max(-.65,1.25+.5775/r)),a.impact.value=0),O()}function qe(e){e.button!==0||m||v!==0||(ge(e),z.complete||(z.loading="eager"),w=!0,s.setPointerCapture(e.pointerId))}function Ae(){w=!1,R=1,O()}let ae=new AbortController,M={signal:ae.signal,passive:!0};function ye(){me.getContext("2d").drawImage(z,0,0,1024,576),S.needsUpdate=!0,a.atrium.value=S,h()}z.complete&&z.naturalWidth&&ye(),z.addEventListener("load",ye,M),s.addEventListener("pointermove",ge,M),s.addEventListener("pointerdown",qe,M),s.addEventListener("lostpointercapture",Ae,M),window.addEventListener("scroll",()=>{!m&&v===0&&h()},M),document.addEventListener("visibilitychange",()=>{P=0,h()},M);let we=new ResizeObserver(()=>{te(),h()}),Me=new IntersectionObserver(([e])=>{P=0,Z=e.isIntersecting,h()});function be(){if(!T){T=!0,ae.abort(),cancelAnimationFrame(G),we.disconnect(),Me.disconnect(),f.dispose();for(let e of[k,f,j])e.geometry.dispose(),e.material.dispose();y.dispose(),S.dispose(),F.dispose(),ve.isContextLost()||F.forceContextLoss(),A.remove(),s.classList.remove("ready"),document.querySelector(".pause").hidden=!0}}return A.addEventListener("webglcontextlost",pe,{signal:ae.signal}),window.addEventListener("pagehide",e=>{e.persisted||be()},M),s.append(A),we.observe(s),Me.observe(s),te(),xe(performance.now()),s.classList.add("ready"),{dispose:be,pause(e){m=e,w=!1,O()},change(e,t){v=t,fe.drawImage(e,0,0,1024,576),y.needsUpdate=!0,w=!1,O()}}}export{Ye as start};
