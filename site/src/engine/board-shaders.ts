/* The programs with which the graphics processor draws the palette: see board.ts. They are written in GLSL, the language
   of WebGL. Distances are in px of the palette. x goes right, y towards the painter, z up. */

/** From the eye to the middle of the palette. Smaller makes the back look smaller than the front. */
export const FAR = 2300;
export const BOARD = 9, // thickness of the board
  CORNER = 20; // radius of its corners

/** A number as GLSL wants it, with a decimal point. */
const real = (n: number) => n.toFixed(1);

const COMMON = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D paint; uniform vec2 size; uniform float rise;
vec3 reflected(vec3 a){ return 1. + a*a - a*sqrt(a*a + 2.); } // from absorption, as in colour.ts
float high(vec2 p){ return textureLod(paint, p/size, 0.).a * rise; }
`;
const PLACE = `
uniform vec2 tilt; uniform vec3 view; // view: scale x, scale y, middle
vec4 place(vec3 p){
  float X=p.x-size.x*.5, Y=p.y-size.y*.5;
  float w=Y*tilt.y+p.z*tilt.x, v=-Y*tilt.x+p.z*tilt.y, d=${real(FAR)}-w;
  return vec4(X*${real(FAR)}*view.x, (v*${real(FAR)}-view.z*d)*view.y, (-w/900.)*d, d);
}`;
export const PAINT_VERTEX =
  COMMON +
  PLACE +
  `
in vec2 at; out vec2 p; out float z;
void main(){ p=at; z=high(at); gl_Position=place(vec3(at,z)); }`;

export const PAINT_FRAGMENT =
  COMMON +
  `
uniform vec2 tilt; uniform vec3 board;
in vec2 p; in float z; out vec4 result;

const vec3 KEY=normalize(vec3(-.62,-.50,.80)); // the window: behind the palette, to the left
const vec3 FILL=normalize(vec3(.75,.15,.62));

float hash(vec2 q){ return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }

// A bright rectangle seen in the reflection. 'soft' blurs its border.
float panel(vec3 r, vec3 dir, vec2 half_, float soft){
  vec3 a=normalize(cross(dir,vec3(0,0,1))), b=cross(a,dir);
  float f=dot(r,dir); if(f<=0.) return 0.;
  vec2 q=abs(vec2(dot(r,a),dot(r,b))/f);
  vec2 e=1.-smoothstep(half_-soft,half_+soft,q);
  return e.x*e.y;
}
void main(){
  vec2 inside=abs(p-size*.5)-size*.5+${real(CORNER)};
  float rim=length(max(inside,0.))-${real(CORNER)};
  if(rim>0.) discard;

  vec4 here=textureLod(paint,p/size,0.);
  float h=here.a*rise;
  // slope, from a wide and a narrow pair of points: the wide one gives form, the narrow one the bristle marks
  vec2 fine=vec2(high(p+vec2(1,0))-high(p-vec2(1,0)), high(p+vec2(0,1))-high(p-vec2(0,1)))*.5;
  vec2 wide=vec2(high(p+vec2(2.5,0))-high(p-vec2(2.5,0)), high(p+vec2(0,2.5))-high(p-vec2(0,2.5)))*.2;
  vec2 g=mix(wide,fine,.6);
  float cover=1.-exp(-here.a*9.);
  vec3 n=normalize(vec3(-g,1.));

  // soft shadow of the window
  float lit=1., len=length(KEY.xy); vec2 dir=KEY.xy/len; float climb=KEY.z/len;
  float s=1.5+hash(p)*.4;
  for(int i=0;i<26;i++){
    float over=high(p+dir*s)-(h+s*climb+.25);
    lit=min(lit, 1.-smoothstep(-.16*s,.16*s,over));
    s*=1.14; if(h+s*climb>62.) break;
  }
  // how much of the room each point sees
  float shut=0.;
  for(int i=0;i<8;i++){
    float a=(float(i)+hash(p+7.)*.6)*.7854; vec2 d=vec2(cos(a),sin(a));
    float e=max(0.,(high(p+d*5.)-h)/5.); float f=max(0.,(high(p+d*15.)-h)/15.);
    e=max(e,f); shut+=e/sqrt(1.+e*e);
  }
  float open=1.-shut/8.;

  // A flat, open piece of paint comes out at exactly its own colour, so that mixes can be judged.
  float key=max(0.,(dot(n,KEY)+.12)/(KEY.z+.12)), sky=(.5+.5*n.z)*open, fill=max(0.,dot(n,FILL))/FILL.z;
  vec3 light=vec3(1.,.985,.96)*key*lit*.58 + vec3(.97,1.,1.05)*sky*.30 + vec3(.98,1.01,1.04)*fill*open*.12;
  vec3 albedo=reflected(mix(board, here.rgb, cover)); // blended as the studio blends paint over a ground
  // light that enters pale paint comes out again nearby, so its shadows are not black
  light=mix(light, vec3(1.), .16*albedo*cover*open);
  vec3 c=albedo*light;

  // wet paint is glossy, the board is satin
  vec3 eye=normalize(vec3(0.,tilt.y,tilt.x)), r=reflect(-eye,n);
  float edge=pow(1.-max(0.,dot(n,eye)),5.), F=.045+.6*edge;
  float window=panel(r,KEY,vec2(.30,.42),.10), wall=panel(r,FILL,vec2(.7,.5),.35);
  float haze=.10*smoothstep(-.1,1.,r.z);
  float gloss=(window*9.*mix(.25,1.,lit)+wall*.55+haze)*F*open;
  float satin=(panel(r,KEY,vec2(.4,.5),.6)*1.2+haze)*F;
  float flatHaze=.10*smoothstep(-.1,1.,tilt.x)*.045; // what a flat piece would reflect: taken off, to keep its colour
  c+=vec3(1.,.99,.97)*(mix(satin,gloss,smoothstep(.1,.7,cover))-flatHaze);

  // the ground edge of the board catches light
  c*=1.+.10*smoothstep(-2.6,-.6,rim)*(1.-cover);

  c=max(c,0.);
  c=mix(c, .82+.18*(1.-exp(-(c-.82)/.18)), step(.82,c)); // highlights roll off
  vec3 o=mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c));
  o+=(hash(p*3.1)-.5)/255.;
  float a=1.-smoothstep(-1.1,0.,rim);
  result=vec4(o*a,a);
}`;

export const SIDE_VERTEX =
  COMMON +
  PLACE +
  `
in vec4 at; out vec2 n; out float t; void main(){
  n=at.zw; float i=float(gl_VertexID&1); t=i;
  gl_Position=place(vec3(at.xy,-i*${real(BOARD)})); }`;
export const SIDE_FRAGMENT = `#version 300 es
precision highp float; in vec2 n; in float t; uniform vec3 board; out vec4 result;
void main(){ vec3 r=1.+board*board-board*sqrt(board*board+2.), c=r*(.42+.2*max(0.,n.y)+.16*max(0.,-n.x))*(1.-.35*t)+.10*(1.-smoothstep(0.,.18,t)); result=vec4(1.055*pow(c,vec3(1./2.4))-.055,1.); }`;
