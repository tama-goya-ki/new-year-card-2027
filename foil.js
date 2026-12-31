// きらきらの銀紙と、空の星 / Iridescent foil and the sparkling sky
//   虹の色は、薄い膜で色が変わる「虹彩」の計算。光の向きと時間で動く
//   FOIL(canvas, 絵の img) → { lit(x, y)：光の向き（-1〜1）, on(fn)：描くたびに呼ぶ, stop() }。WebGL が使えないときは null
window.FOIL = (cv, img) => {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); if (!gl) return null; const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = `precision highp float; uniform vec2 R; uniform float T; uniform vec2 L; uniform sampler2D I; uniform float A;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.45;}return s;}
vec3 iri(float x){return .66+.34*cos(6.2831*(x+vec3(.02,.36,.62)));}
float star(vec2 v,float s){v=abs(v)/s;return exp(-8.*v.x-95.*v.y)+exp(-95.*v.x-8.*v.y)+exp(-260.*dot(v,v));}
void main(){vec2 u=gl_FragCoord.xy/R,p=vec2(u.x-.5,(u.y-.5)*R.y/R.x);vec2 px=vec2(u.x*300.,(1.-u.y)*440.);
 if(abs(px.y-62.)<7.-min(px.x,300.-px.x)){gl_FragColor=vec4(0);return;}
 vec2 q=vec2(p.x*.82+p.y*.57,-p.x*.57+p.y*.82),w=vec2(f(q*1.5+vec2(T*.035,3.)),f(q*1.5+vec2(7.3,-T*.03)));
 float g=f(vec2(q.x*.7,q.y*2.1)+w*.95+L*.22),s=f(vec2(q.x*.9,q.y*17.)+w*.9+L*.5),x=g*1.9+s*.5+q.y*.7+dot(L,vec2(.45,.35))+T*.035;
 vec3 c=mix(iri(x),vec3(.6,.86,1.),.22);float b=.5+.5*sin((g*1.5+q.y*1.25+dot(L,vec2(.4,.3))+T*.03)*6.2831);b=smoothstep(.0,1.,b);float ln=smoothstep(.5,.8,s)*smoothstep(.15,.8,b);
 vec2 t=u;float ar=(R.x/R.y)/A;if(ar<1.)t.x=(t.x-.5)*ar+.5;else t.y=(t.y-.5)/ar+.5;vec3 m=texture2D(I,t).rgb;
 vec3 o=1.-(1.-m)*(1.-c*(.1+.34*b));o=mix(o,c,.34*b);o+=(ln*.26+pow(b,6.)*.12)*mix(vec3(1),c,.55);
 for(int k=0;k<2;k++){float z=k==0?3.4:7.;vec2 a=p*z+float(k)*5.7,i=floor(a),e=fract(a)-.5;float r=h(i+3.1);vec2 of=(vec2(h(i),h(i+9.7))-.5)*.6;float tw=pow(.5+.5*sin(T*(1.1+r*1.6)+r*40.+dot(L,vec2(6.,5.))),3.);if(r>.3)o+=star(e-of,k==0?.6+.4*r:.34)*tw*1.1;}
 float ed=min(u.x,1.-u.x);o*=mix(.78,1.,smoothstep(0.,.05,ed));o+=.1*smoothstep(.03,.05,ed)*smoothstep(.09,.05,ed);
 if(px.y<50.){float r=.5+.5*sin(px.x*.62832*2.);o*=.9+.2*r;} if(abs(px.y-62.)<1.1&&mod(px.x,11.)<6.)o=vec3(1);
 gl_FragColor=vec4(clamp(o,0.,1.),1.);}`;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, F]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } gl.attachShader(p, x); }
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(p, n), [R, T, L, A] = ['R', 'T', 'L', 'A'].map(U); let raf = 0, on = true, l = [0, 0], to = null, cb = null, t0 = 0;
  const load = () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.uniform1f(A, img.naturalWidth / img.naturalHeight); cv.style.visibility = ''; raf = requestAnimationFrame(draw); };
  function draw(now) {
    if (!on) return; if (!t0) t0 = now; const t = RM ? 4 : (now - t0) / 1000 + 4, z = to || (RM ? [0, 0] : [Math.sin(t * .7) * .6, Math.cos(t * .53) * .5]); l = l.map((v, i) => v + (z[i] - v) * .08);
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(R, cv.width, cv.height); gl.uniform1f(T, t); gl.uniform2f(L, l[0], l[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); if (cb) cb(); raf = requestAnimationFrame(draw);
  }
  cv.style.visibility = 'hidden'; if (img.complete && img.naturalWidth) load(); else img.addEventListener('load', () => { if (on) load(); }, { once: true });
  return { lit(x, y) { to = x === undefined ? null : [x, y]; }, on(fn) { cb = fn; }, stop() { on = false; cancelAnimationFrame(raf); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
};

// 空のきらきら。絵の上に、にじ色の光のすじ・星・細かいラメを足す。KIRA(canvas) → { stop() }。使えないときは null
window.KIRA = (cv) => {
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true }); if (!gl) return null; const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = `precision highp float; uniform vec2 R; uniform float T;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){float a=.55,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.45;}return s;}
float star(vec2 v,float s){v=abs(v)/s;return exp(-8.*v.x-95.*v.y)+exp(-95.*v.x-8.*v.y)+exp(-220.*dot(v,v));}
void main(){vec2 u=gl_FragCoord.xy/R,p=vec2(u.x-.5,(u.y-.5)*R.y/R.x);float fade=smoothstep(.0,.42,u.y);
 vec2 q=vec2(p.x*.82+p.y*.57,-p.x*.57+p.y*.82),w=vec2(f(q*1.3+vec2(T*.03,3.)),f(q*1.3+vec2(7.3,-T*.025)));
 float g=f(vec2(q.x*.6,q.y*1.8)+w*.95),s=f(vec2(q.x*.8,q.y*15.)+w*.9),x=g*1.9+s*.5+q.y*.7+T*.04;
 vec3 c=mix(.66+.34*cos(6.2831*(x+vec3(.02,.36,.62))),vec3(.6,.86,1.),.15);float b=.5+.5*sin((g*1.5+q.y*1.15+T*.035)*6.2831);b=smoothstep(.25,1.,b);float ln=smoothstep(.5,.8,s)*b;
 float k=(b*.34+ln*.2)*(.3+.7*fade);vec4 o=vec4(c*k,k*.7);float a=0.;
 for(int i=0;i<3;i++){float z=i==0?2.6:i==1?6.:11.;vec2 e=p*z+float(i)*5.7,j=floor(e);e=fract(e)-.5;float r=h(j+3.1);vec2 of=(vec2(h(j),h(j+9.7))-.5)*.6;float tw=pow(.5+.5*sin(T*(1.+r*1.7)+r*40.),3.);if(r>.3)a+=star(e-of,i==0?.55+.4*r:i==1?.42:.3)*tw;}
 vec2 d=p*72.,j=floor(d);float r=h(j+.7);if(r>.93){vec2 e=fract(d)-.5;a+=exp(-28.*dot(e,e))*pow(.5+.5*sin(T*(1.5+r*3.)+h(j)*60.),6.)*.9;}
 a=min(a*(.35+.65*fade),1.);o=o*(1.-a)+vec4(vec3(1.,.99,.95)*a,a);gl_FragColor=o;}`;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, F]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } gl.attachShader(p, x); }
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const R = gl.getUniformLocation(p, 'R'), T = gl.getUniformLocation(p, 'T'); let raf = 0, on = true, t0 = 0;
  const draw = (now) => { if (!on) return; if (!t0) t0 = now; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(R, cv.width, cv.height); gl.uniform1f(T, RM ? 5 : 5 + (now - t0) / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!RM) raf = requestAnimationFrame(draw); };
  const size = () => { const D = Math.min(devicePixelRatio || 1, 1.75); cv.width = Math.round(cv.clientWidth * D); cv.height = Math.round(cv.clientHeight * D); if (RM) draw(0); }; size(); addEventListener('resize', size); if (!RM) raf = requestAnimationFrame(draw);
  return { stop() { on = false; cancelAnimationFrame(raf); removeEventListener('resize', size); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
};
