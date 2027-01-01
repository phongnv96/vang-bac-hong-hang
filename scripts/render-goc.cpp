// Draws the pieces of public/goc: a path tracer over distance functions, run by hand when a picture has to change.
//   g++ -Ofast -march=native -std=c++17 -pthread scripts/render-goc.cpp -o /tmp/render-goc
//   /tmp/render-goc <rings|kieng|chain|baby> 1200 100 out.rgba   (size, samples; raw RGBA, straight alpha)
// The necklace is only seen near its pendant: let its chain fade out over the top quarter.
// Then trim it and lay it on a 640 x 640 square, sized by eye against the other three, and save it as webp with sharp.
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>
#include <thread>
#include <atomic>
#include <functional>
#include <algorithm>
typedef float F; const F PI=3.14159265f;
struct V{F x,y,z;V(F a=0):x(a),y(a),z(a){}V(F a,F b,F c):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};}static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
static inline F len(V a){return sqrtf(dot(a,a));}static inline V nrm(V a){return a*(1/len(a));}
static inline F h2(F a,F b){return sqrtf(a*a+b*b);}static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;}static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
struct M{V a,b,c;V to(V p)const{return{dot(a,p),dot(b,p),dot(c,p)};}}; // rows: local axes
static M rot(F rx,F ry,F rz){auto R=[&](V p){F c=cosf(rx),s=sinf(rx);p={p.x,c*p.y-s*p.z,s*p.y+c*p.z};c=cosf(ry);s=sinf(ry);p={c*p.x+s*p.z,p.y,-s*p.x+c*p.z};c=cosf(rz);s=sinf(rz);return V(c*p.x-s*p.y,s*p.x+c*p.y,p.z);};return{R({1,0,0}),R({0,1,0}),R({0,0,1})};}
struct P{V c;F rad;M m;int mat;std::function<F(V)> d;};
static std::vector<P> S;static F stepK=0.9f;
static void add(V c,F rad,M m,int mat,std::function<F(V)> d){S.push_back({c,rad,m,mat,d});}
static F map(V p,int*id=nullptr){F best=1e9;for(size_t i=0;i<S.size();i++){const P&o=S[i];V q=p-o.c;F b=len(q)-o.rad;if(b>best)continue;F d=b>0.25f?b+0.02f:o.d(o.m.to(q));if(d<best){best=d;if(id)*id=i;}}return best;}
struct Rng{uint32_t s;F operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)*(1.0f/16777216);}};
static int env=0;
static F box(V d,V c,F w,F h,F soft){V u=nrm(cross(std::fabs(c.y)>.95f?V(1,0,0):V(0,1,0),c)),v=cross(c,u);F t=dot(d,c);if(t<=.05f)return 0;F x=std::fabs(dot(d,u)/t),y=std::fabs(dot(d,v)/t);return ss(w+soft,w-soft,x)*ss(h+soft,h-soft,y);}
static V sky(V d){F g=ss(-.75f,.85f,d.y*.75f+d.x*.45f-d.z*.1f);V dark=env?V(.012f,.013f,.019f):V(.040f,.017f,.010f),light=env?V(.36f,.38f,.44f):V(.46f,.36f,.25f);V c=dark*(1-g)+light*g;c=c*(1-.82f*box(d,nrm({.62f,.12f,.75f}),.13f,1.2f,.09f))*(1-.7f*box(d,nrm({-.55f,.1f,.85f}),.09f,1.2f,.07f));V w=env?V(.95f,.98f,1.06f):V(1.05f,.98f,.88f);
 auto L=[&](V p,F a,F b,F s,F k){c=c+w*(box(d,nrm(p),a,b,s)*k);};
 L({-.35f,1,.35f},.75f,.42f,.05f,5.f);L({-1,.25f,.55f},.32f,.75f,.05f,3.4f);L({1,.35f,.35f},.13f,.8f,.03f,8.f);L({.15f,.25f,1},.5f,.11f,.04f,2.6f);L({.75f,-.35f,.8f},.09f,.5f,.03f,3.2f);
 V red(1,.34f,.18f);c=c+(env?V(.5f,.55f,.8f):red)*(box(d,nrm({-.3f,-1,.3f}),.8f,.4f,.15f)*(env?.35f:.16f));return c;}
struct Mat{V f0;F rough;V diff;};
static Mat mats[]={{{1.f,.765f,.375f},.10f,{0,0,0}},{{.955f,.95f,.945f},.10f,{0,0,0}},{{1.f,.80f,.47f},.09f,{0,0,0}},{{.045f,.045f,.045f},.12f,{.86f,.80f,.74f}},{{.93f,.925f,.92f},.3f,{0,0,0}},{{.96f,.965f,.97f},.03f,{0,0,0}}};
static V normal(V p){const F e=.0009f;V a(e,-e,-e),b(-e,-e,e),c(-e,e,-e),d(e,e,e);return nrm(a*map(p+a)+b*map(p+b)+c*map(p+c)+d*map(p+d));}
static bool march(V o,V d,V&p,int&id,F tmax){F t=0;for(int i=0;i<260;i++){p=o+d*t;F h=map(p,&id);if(h<.00035f)return true;t+=h*stepK;if(t>tmax)return false;}return false;}
static void basis(V n,V&u,V&v){u=nrm(cross(std::fabs(n.x)>.7f?V(0,1,0):V(1,0,0),n));v=cross(n,u);}
static V trace(V o,V d,Rng&r,bool&hit){V T(1),L(0);hit=false;for(int b=0;b<7;b++){V p;int id;if(!march(o,d,p,id,b?6.f:16.f)){if(b)L=L+T*sky(d);break;}if(!b)hit=true;V n=normal(p);if(dot(n,d)>0)n=n-d*(1.02f*dot(n,d));n=nrm(n);const Mat&m=mats[S[id].mat];V u,v;basis(n,u,v);
  F a=m.rough*m.rough,x=r(),ph=2*PI*r(),ct=sqrtf((1-x)/(1+(a*a-1)*x)),st=sqrtf(std::max(0.f,1-ct*ct));V h=nrm(u*(st*cosf(ph))+v*(st*sinf(ph))+n*ct);F c=cl(-dot(d,h),0,1),k=powf(1-c,5);V fr=m.f0+(V(1)-m.f0)*k;
  if(m.diff.x>0&&r()>.5f){T=T*m.diff*(V(1)-fr)*2.f;F q=r(),f=2*PI*r(),s=sqrtf(q);d=nrm(u*(s*cosf(f))+v*(s*sinf(f))+n*sqrtf(1-q));}
  else{if(m.diff.x>0)T=T*2.f;V w=d+h*(2*c);if(dot(w,n)<=0)w=w-n*(1.6f*dot(w,n));d=nrm(w);T=T*fr;}
  o=p+n*.003f;}
 F mx=std::max(L.x,std::max(L.y,L.z));if(mx>12)L=L*(12/mx);return L;}
// ---- shapes
static F band(V p,F R,F t,F h){F x=h2(p.x,p.z)-R,y=p.y;F tt=t*(x>0?sqrtf(std::max(.12f,1-.55f*(y/h)*(y/h))):1.f);F r=t*.72f;F ax=std::fabs(x)-tt+r,ay=std::fabs(y)-h+r;return h2(std::max(ax,0.f),std::max(ay,0.f))+std::min(std::max(ax,ay),0.f)-r;}
static F link(V p,F le,F r1,F r2){p.y-=cl(p.y,-le,le);return h2(h2(p.x,p.y)-r1,p.z)-r2;}
static F bell(V p,F R){F d=std::fabs(len(p)-R+.016f)-.016f;F slot=std::max(std::fabs(p.x)-.019f,p.y+.05f);F hole=std::max(h2(p.x,p.y+.085f)-.042f,-p.z);d=std::max(d,-std::min(slot,hole));F rim=h2(h2(p.x,p.z)-R-.002f,p.y-.014f)-.017f;F rim2=h2(h2(p.x,p.z)-R*.985f,p.y-.055f)-.008f;return std::min(d,std::min(rim,rim2));}
static F ell(V p,V e){V a(p.x/e.x,p.y/e.y,p.z/e.z),b(p.x/(e.x*e.x),p.y/(e.y*e.y),p.z/(e.z*e.z));F k=len(a);return k<1e-4f?-std::min(e.x,std::min(e.y,e.z)):k*(k-1)/len(b);}
static F tor(V p,F R,F r){return h2(h2(p.x,p.y)-R,p.z)-r;}
static F smin(F a,F b,F k){F h=std::max(k-std::fabs(a-b),0.f)/k;return std::min(a,b)-h*h*k*.25f;}
// a brilliant that faces +z
static F gem(V p,F R){F a=atan2f(p.y,p.x),q=h2(p.x,p.y),w=PI/4;F d=a-w*roundf(a/w),e=a+w/2-w*roundf((a+w/2)/w);F x=q*cosf(d),y=q*cosf(e);
 return std::max(std::max(std::max(x-R,(x-R)*.60f+p.z*.80f),std::max((y-R*1.02f)*.47f+p.z*.883f,p.z-R*.36f)),std::max((x-R)*.70f-p.z*.714f,(y-R*1.02f)*.76f-p.z*.65f));}
int main(int c,char**v){const char*w=v[1];int N=atoi(v[2]),spp=atoi(v[3]);V eye,at;F fov=26;M I=rot(0,0,0);
 if(!strcmp(w,"rings")){F h=.20f,t=.072f;add({0,0,0},1.12f,I,0,[=](V p){return band(p,1.f,t,h);});
  add({.44f,.405f,1.06f},1.12f,rot(.401f,0,-.03f),0,[=](V p){return band(p,1.f,t,h);});
  eye={-1.3f,4.9f,7.4f};at={.33f,.14f,.60f};fov=21.4f;}
 if(!strcmp(w,"kieng")){stepK=.8f;M m=rot(-.30f,-.16f,0);auto W=[&](V q){return V(m.a.x*q.x+m.b.x*q.y+m.c.x*q.z,m.a.y*q.x+m.b.y*q.y+m.c.y*q.z,m.a.z*q.x+m.b.z*q.y+m.c.z*q.z);};
  F g=.30f;auto rad=[](F a){return .050f+.040f*ss(2.7f,.25f,std::fabs(a));};
  add({0,0,0},1.16f,m,0,[=](V p){F a=atan2f(p.x,-p.y),s=std::fabs(a);if(s>PI-g){F e=PI-g;V q(sinf(e)*(p.x>0?1:-1),-cosf(e),0);return len(p-q)-rad(e);}
    F q=h2(h2(p.x,p.y)-1.f,p.z)-rad(a);auto ring=[&](F at,F w,F k){F x=(s-at)/w;return std::fabs(x)<1?k*sqrtf(1-x*x*.98f):0.f;};
    return q-ring(1.18f,.022f,.020f)-ring(1.225f,.014f,.012f)-ring(1.135f,.014f,.012f)-ring(2.62f,.02f,.016f)-ring(2.57f,.012f,.010f);});
  for(int k=-1;k<=1;k+=2){F e=PI-g-.01f;add(W({k*sinf(e),-cosf(e),0}),.12f,I,0,[](V p){return len(p)-.082f;});}
  // carved leaves on both sides of a flower
  for(int k=-1;k<=1;k+=2)for(int i=0;i<9;i++){F a=k*(.235f+i*.098f),sz=1-.052f*i,r=rad(a);for(int u=-1;u<=1;u+=2){F R=1+u*r*.52f;V q(R*sinf(a),-R*cosf(a),r*.80f);M l=rot(0,0,a+k*u*.52f);M L;L.a=W(l.a);L.b=W(l.b);L.c=W(l.c);
     add(W(q),.10f,L,0,[=](V p){V e(.066f*sz,.026f*sz,.026f*sz);F t=1-.45f*p.x*k/e.x;p.y/=cl(t,.55f,1.3f);F d=ell(p,e)*.75f;return d+.006f*ss(.007f,0,std::fabs(p.y))*(p.z>0?1:0);});}
    V b(sinf(a+k*.049f),-cosf(a+k*.049f),0);add(W(b+V(0,0,rad(a)*1.0f+.006f)),.03f,I,0,[=](V p){return len(p)-.0165f*sz;});}
  V fc(0,-1,rad(0)+.018f);for(int y=0;y<2;y++)for(int i=0;i<(y?6:8);i++){F a=2*PI*i/(y?6:8)+(y?.3f:0),q=y?.056f:.110f;M l=rot(0,y?-.55f:-.28f,a);M L;L.a=W(l.a);L.b=W(l.b);L.c=W(l.c);V e=y?V(.050f,.036f,.022f):V(.072f,.047f,.024f);add(W(fc+V(q*cosf(a),q*sinf(a),y?.030f:0)),.10f,L,0,[=](V p){return ell(p,e)*.8f+.007f*ss(.008f,0,std::fabs(p.y))*(p.z>0?1:0);});}
  add(W(fc+V(0,0,.058f)),.06f,I,0,[](V p){return len(p)-.034f;});for(int i=0;i<7;i++){F a=2*PI*i/7;add(W(fc+V(.040f*cosf(a),.040f*sinf(a),.052f)),.03f,I,0,[](V p){return len(p)-.0125f;});}
  eye={0,.25f,8.4f};at={0,-.05f,0};fov=16.6f;}
 if(!strcmp(w,"baby")){env=1;F R=1.f,r=.058f,g=.34f; // open at the bottom
  M m=rot(0,.20f,0);auto at2=[&](F x,F y,F z){return V(m.a.x*x+m.b.x*y+m.c.x*z,m.a.y*x+m.b.y*y+m.c.y*z,m.a.z*x+m.b.z*y+m.c.z*z);};
  add({0,0,0},1.15f,m,1,[=](V p){F a=atan2f(p.x,-p.y);F s=std::fabs(a);if(s>g){F q=h2(h2(p.x,p.y)-R,p.z*.8f)-r;F gr=.007f*ss(.02f,.0f,std::fabs(std::fabs(p.z)-.030f))*(h2(p.x,p.y)>R?1:0);return q+gr;}V e(R*sinf(g)*(p.x>0?1:-1),-R*cosf(g),0);return len(p-e)-r;});
  for(int s=-1;s<=1;s+=2){V e=at2(s*R*sinf(g),-R*cosf(g),0);add(e,.12f,I,1,[](V p){return len(p)-.098f;});
   F an[]={g+.20f,g+.52f};for(int k=0;k<2;k++){F a=an[k];V q(s*R*sinf(a),-R*cosf(a),0);V top=at2(q.x,q.y,0);V rd=at2(s*sinf(a),-cosf(a),0);
    add(top+V(0,-.02f,0),.16f,rot(0,.42f+1.57f,0),1,[](V p){return h2(h2(p.x,p.y)-.098f,p.z)-.017f;});
    F B=.165f;V bc=top+V(0,-.118f-.052f-B-.03f-(k?0.f:.07f),0);
    if(!k)add(top+V(0,-.16f,0),.12f,rot(0,.42f,0),1,[](V p){return link(p,.008f,.045f,.015f);});
    add(bc+V(0,B+.035f,0),.08f,rot(0,k?.42f:2.f,0),1,[](V p){return h2(h2(p.x,p.y)-.044f,p.z)-.015f;});
    add(bc,B+.05f,rot(-.12f,-.35f*s,s*.05f),1,[=](V p){return bell(p,B);});add(bc+V(0,-.07f,0),.07f,I,4,[](V p){return len(p)-.06f;});}}
  eye={.0f,.55f,8.2f};at={0,-.23f,0};fov=20;}
 if(!strcmp(w,"chain")){ // a fine necklace: flower of stones, a drop, and small charms along the chain
  auto C=[](F t){F a=2*PI*t;F x=sinf(a),y=-cosf(a);F q=y<0?powf(std::fabs(x),1.40f)*(x<0?-1:1):x;return V(q*.98f,y*(y<0?1.32f:.8f),.04f*cosf(a*2));};
  std::vector<V> q;std::vector<F> L{0};int K=8000;for(int i=0;i<=K;i++){q.push_back(C(i/(F)K));if(i)L.push_back(L.back()+len(q[i]-q[i-1]));}auto At=[&](F s){int i=std::lower_bound(L.begin(),L.end(),s)-L.begin();return q[std::min(i,K)];};
  F T=L.back(),gap=.105f;int n=int((T-2*gap)/.0555f)&~1;for(int i=0;i<n;i++){F s0=gap+(T-2*gap)*(i+.5f)/n,e=.02f;V p=At(s0),tn=nrm(At(std::min(s0+e,T))-At(std::max(s0-e,0.f)));V side=nrm(cross(tn,V(0,0,1))),f=cross(side,tn);F a=(i&1)?1.1f:-.40f;V x=side*cosf(a)+f*sinf(a),z=cross(x,tn);add(p,.07f,M{x,tn,z},2,[](V p){return link(p,.0175f,.026f,.0120f);});}
  auto stone=[&](V p,F R,M m){V f=m.c;add(p,R*1.3f,m,2,[=](V p){F d=h2(h2(p.x,p.y)-R*1.09f,p.z)-R*.15f;for(int i=0;i<4;i++){F a=PI/4+i*PI/2;d=std::min(d,len(p-V(R*1.0f*cosf(a),R*1.0f*sinf(a),R*.16f))-R*.155f);}return d;});add(p,R*1.2f,m,5,[=](V p){return gem(p,R);});(void)f;};
  M t=rot(.0f,.10f,0);V c0(0,-1.365f,.06f);
  for(int i=0;i<6;i++){F a=PI/2+i*PI/3;M l=rot(0,0,a-PI/2);V o=c0+V(.150f*cosf(a),.150f*sinf(a),0);
   add(o,.15f,l,2,[](V p){F y=p.y/.082f;F w=.054f*sqrtf(std::max(0.f,1-y*y))*(1+.28f*y);F d2=std::fabs(p.y)<.082f?(std::fabs(p.x)-w):h2(p.x,std::fabs(p.y)-.082f);return (h2(d2*.80f,p.z)-.0125f);});
   stone(o+V(.008f*cosf(a),.008f*sinf(a),.004f),.033f,t);}
  for(int i=0;i<6;i++){F a=i*PI/3;add(c0+V(.128f*cosf(a),.128f*sinf(a),.012f),.03f,I,2,[](V p){return len(p)-.0165f;});}
  stone(c0+V(0,0,.03f),.072f,t);
  add(c0+V(0,-.262f,0),.06f,rot(0,1.2f,0),2,[](V p){return link(p,.014f,.024f,.0095f);});
  V dc=c0+V(0,-.395f,.01f);add(dc,.16f,t,2,[](V p){F s=1-.42f*ss(-.03f,.12f,p.y);p.x/=s;p.y*=.80f;return (h2(h2(p.x,p.y)-.082f,p.z)-.0145f)*.6f;});add(dc,.16f,t,5,[](V p){F s=1-.42f*ss(-.03f,.12f,p.y);p.x/=s;p.y*=.80f;return gem(p,.074f)*.55f;});
  F st[]={.30f,.46f,.62f,.78f};for(int k=-1;k<=1;k+=2)for(int i=0;i<4;i++){V p=At(k>0?st[i]:T-st[i]);F sc=1-.10f*i;V o=p+V(0,-.030f,.012f);add(o+V(0,-.022f,0),.05f,rot(0,1.2f,0),2,[](V p){return link(p,.010f,.020f,.008f);});
   if(i&1){add(o+V(0,-.080f*sc-.012f,0),.05f,I,2,[=](V p){F y=p.y*.82f;return ell(V(p.x*(1+4.f*std::max(p.y,0.f)),y,p.z),V(.026f*sc,.036f*sc,.026f*sc))*.7f;});}else stone(o+V(0,-.086f*sc-.008f,0),.037f*sc,t);}
  eye={.5f,-.2f,8.6f};at={0,-.93f,0};fov=13.2f;}
 V fw=nrm(at-eye),ri=nrm(cross(fw,V(0,1,0))),up=cross(ri,fw);F k=tanf(fov*PI/360);std::vector<unsigned char> out(N*N*4);std::atomic<int> row{0};
 auto work=[&]{for(int y;(y=row++)<N;)for(int x=0;x<N;x++){uint32_t q=(uint32_t)y*0x9E3779B1u^((uint32_t)x*0x85EBCA77u+0x27D4EB2Fu);q^=q>>15;q*=0x2C1B3C6Du;q^=q>>12;q*=0x297A2D39u;q^=q>>15;Rng r{q|1u};for(int i=0;i<4;i++)r();V s(0);int hits=0,n=0;for(int i=0;i<spp;i++){if(i==8&&!hits)break;n++;F u=((x+r())/N*2-1)*k,w2=(1-(y+r())/N*2)*k;bool h;V c=trace(eye,nrm(fw+ri*u+up*w2),r,h);if(h){hits++;s=s+c;}}
   auto tm=[](F a){a*=.92f;a=(a*(2.51f*a+.03f))/(a*(2.43f*a+.59f)+.14f);a=cl(a,0,1);return a<=.0031308f?12.92f*a:1.055f*powf(a,1/2.4f)-.055f;};if(hits)s=s*(1.f/hits);unsigned char*o=&out[(y*N+x)*4];o[0]=tm(s.x)*255+.5f;o[1]=tm(s.y)*255+.5f;o[2]=tm(s.z)*255+.5f;o[3]=255.f*hits/n+.5f;}};
 std::vector<std::thread> th;for(int i=0;i<7;i++)th.emplace_back(work);for(auto&t:th)t.join();FILE*f=fopen(v[4],"wb");fwrite(out.data(),1,out.size(),f);fclose(f);}
