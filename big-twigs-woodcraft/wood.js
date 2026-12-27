// Solid wood: every surface is coloured by where it sits inside the log, so the
// rings on the cut face run straight on into the finished piece.
export const WOODS = {
  maple: { name: 'Manitoba maple', note: 'Pale and warm, often with red streaks.', pale: '#eec488', dark: '#b87438', heart: '#d99a58', streak: 1, rings: 13, bark: ['#a28a72', '#3d2e26'], style: 0 },
  birch: { name: 'Paper birch', note: 'Light and even, with a quiet grain.', pale: '#f6dcb0', dark: '#cf9a5e', heart: '#dca068', streak: 0, rings: 17, bark: ['#f6f1e6', '#3b2f2b'], style: 1 },
  oak: { name: 'Bur oak', note: 'Brown and strong, with a bold grain.', pale: '#dcb27a', dark: '#82502a', heart: '#b17c45', streak: 0, rings: 15, bark: ['#8f8780', '#2f2723'], style: 2 },
  ash: { name: 'Green ash', note: 'Light, with wide open grain lines.', pale: '#f0d9b2', dark: '#a87440', heart: '#cfa06a', streak: 0, rings: 10, bark: ['#ada291', '#473d34'], style: 3 },
};

export const NOISE = `
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;

export const WOOD = NOISE + `
uniform vec3 uPale,uDark,uHeart;uniform float uStreak,uRings;
vec3 wood(vec3 p,float tone){
 vec2 c=p.yz-vec2(.05,-.07)-.05*vec2(vn(vec3(p.x*.9,1.,4.))-.5,vn(vec3(p.x*.9,7.,2.))-.5);
 float r=length(c)+.075*(vn(vec3(p.x*.7,p.yz*2.4))-.5)+.018*(vn(vec3(p.x*2.,p.yz*8.))-.5);
 float t=r*uRings+.9*vn(vec3(floor(r*uRings*.33),3.,1.)),f=fract(t),w=fwidth(t);
 float late=smoothstep(.35,.93,f)*(1.-smoothstep(.95,1.,f));
 late=mix(late,.36,smoothstep(.35,1.1,w));
 float fib=vn(vec3(p.x*5.,p.yz*95.)),fw=fwidth(p.x*5.)+length(fwidth(p.yz*95.));
 fib=mix(fib,.5,smoothstep(.7,2.2,fw));
 float big=vn(vec3(p.x*1.3,p.yz*5.));
 vec3 col=mix(uPale,uHeart,smoothstep(.42,.2,r+.12*(big-.5)));
 col=mix(col,uDark,late*(.55+.35*big));
 col*=.9+.2*fib;
 float st=smoothstep(.52,.72,vn(vec3(p.x*1.1+3.,p.yz*6.+9.)))*smoothstep(.5,.12,r);
 col=mix(col,vec3(.55,.09,.05),st*.55*uStreak);
 return col*mix(1.,.42,tone);
}`;
