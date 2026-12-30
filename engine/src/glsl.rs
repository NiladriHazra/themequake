//! Shader source shared by every effect. GLSL is what the GPU runs.
pub const HEAD: &str = r##"#version 300 es
precision highp float;
uniform vec2 R;       // pixels
uniform float t;      // 0 to 1, the whole transition
uniform float T;      // seconds, for idle motion
uniform float D;      // 1 when the page is going dark
uniform vec2 O;       // where it was clicked, page space
uniform sampler2D A;  // the page as it was
uniform sampler2D B;  // the page as it will be
uniform sampler2D N;  // noise
uniform vec3 K[5];    // web anchors
out vec4 o;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
#define ss smoothstep
// Page space: y runs -1 to 1, x runs -aspect to aspect.
vec2 page(){return (gl_FragCoord.xy*2.-R)/R.y;}
vec2 uvOf(vec2 p){return p*vec2(R.y/R.x,1.)*.5+.5;}
vec3 was(vec2 p){return texture(A,uvOf(p)).rgb;}
vec3 next(vec2 p){return texture(B,uvOf(p)).rgb;}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(N,(i+f+.5)/256.).r;}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s/.9375;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float bolt(vec2 p,vec2 a,vec2 b,float s){
  vec2 d=b-a;float L=length(d);d/=L;vec2 q=p-a;
  float x=dot(q,d),y=dot(q,vec2(-d.y,d.x)),k=sat(x/L);
  float off=((vn(vec2(x*2.6+s,s))-.5)*.62+(vn(vec2(x*8.+s,9.+s))-.5)*.2+(vn(vec2(x*26.,s))-.5)*.06)*sqrt(k*(1.-k))*1.7;
  float e=max(max(-x,x-L),0.);
  return .0045/(length(vec2(y-off,e))+.0015);
}
"##;
pub const VERT: &str = r##"#version 300 es
layout(location=0) in vec3 pos;layout(location=1) in vec2 tex;layout(location=2) in vec3 nor;layout(location=3) in vec2 ab;
uniform vec2 R;out vec2 uv;out vec3 n;out vec2 e;out vec3 w;
void main(){uv=tex;n=nor;e=ab;w=pos;float q=1.-pos.z/3.2;gl_Position=vec4(pos.x*R.y/R.x,pos.y,-pos.z*.1*q,q);}"##;
pub const FULL: &str = r##"#version 300 es
layout(location=0) in vec3 pos;void main(){gl_Position=vec4(pos.xy,.9,1.);}"##;
pub const VARY: &str = r##"in vec2 uv;in vec3 n;in vec2 e;in vec3 w;
"##;
