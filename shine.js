// 光るカード。絵の上に、かたむきで動く虹・ラメ・つやを重ねる / The holographic card: rainbow, glitter and gloss that follow the tilt
//   SHINE(canvas) → { show(絵の img), tilt(x, y)：かたむき（-1〜1）, stop() }。WebGL が使えないときは null
window.SHINE = (cv) => {
  const gl = cv.getContext('webgl', { alpha: false }); if (!gl) return null;
  const F = `precision highp float; uniform vec2 R,L; uniform float T; uniform sampler2D I;
float r1(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*45758.5453);}
vec3 rainbow(float x){return .62+.38*cos(6.28318*(x+vec3(0.,.33,.67)));}
float ray(vec2 v){v=abs(v);return exp(-9.*v.x-120.*v.y)+exp(-120.*v.x-9.*v.y);}
void main(){vec2 u=gl_FragCoord.xy/R,p=(u-.5)*vec2(1.,R.y/R.x);vec3 c=texture2D(I,u).rgb;float dim=1.-.78*smoothstep(.45,.95,dot(c,vec3(.3,.55,.15))); // 明るい所は、光をひかえめに
 float way=p.x*.8+p.y*.55,bend=.05*sin(p.y*7.+T*.4)+.04*sin(p.x*9.-T*.3);
 float w=pow(.5+.5*sin((way*1.7+bend+L.x*.8-L.y*.55)*6.28318),2.5);vec3 q=rainbow(way*1.3+bend*2.+L.x*.7+L.y*.45);
 c=1.-(1.-c)*(1.-q*w*.5*dim);
 float fine=.5+.5*sin((p.x*.55-p.y*.83)*190.);c+=fine*w*.05*dim;
 vec2 cell=p*62.,id=floor(cell),at=fract(cell)-.5;float a=r1(id),face=abs(fract(a*7.+L.x*1.3+L.y*.9+T*.05)-.5)*2.;
 float dot_=smoothstep(.42,.1,length(at+(vec2(r1(id+3.),r1(id+8.))-.5)*.4));c+=dot_*pow(face,14.)*step(.45,a)*mix(vec3(1.),rainbow(a*3.+L.x),.5)*.95*dim;
 for(int k=0;k<2;k++){vec2 s=p*(k==0?3.1:5.3)+float(k)*4.1,j=floor(s);float b=r1(j+1.7);vec2 o=fract(s)-.5-(vec2(r1(j),r1(j+5.))-.5)*.5;if(b>.55)c+=ray(o)*pow(.5+.5*sin(T*(1.+b)+b*30.+L.x*5.+L.y*4.),4.);}
 float gloss=exp(-5.*dot(p-L*vec2(.42,.6),p-L*vec2(.42,.6)));c+=gloss*.14*dim;
 gl_FragColor=vec4(min(c,1.),1.);}`;
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [gl.FRAGMENT_SHADER, F]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } gl.attachShader(p, x); }
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(p, n), R = at('R'), L = at('L'), T = at('T'), tex = gl.createTexture(); let x = 0, y = 0, raf = 0, on = true, ready = false;
  const draw = (now) => { if (!on) return; if (ready) { const w = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2)), h = Math.round(cv.clientHeight * Math.min(devicePixelRatio || 1, 2)); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(R, cv.width, cv.height); gl.uniform2f(L, x, y); gl.uniform1f(T, now / 1000 % 600); gl.drawArrays(gl.TRIANGLES, 0, 3); } raf = requestAnimationFrame(draw); }; raf = requestAnimationFrame(draw);
  return {
    show(img) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); ready = true; },
    tilt(a, b) { x = a; y = b; }, stop() { on = false; cancelAnimationFrame(raf); },
  };
};
