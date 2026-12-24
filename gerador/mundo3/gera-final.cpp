// Mundo 3 (função): gera fases em que usar a F é comprovadamente o menor código.
// Programa em texto, uma letra por tampinha: U R D L = setas, F = chama a função, ( n ... ) = R n ... R
#include <bits/stdc++.h>
using namespace std;
typedef unsigned char u8; const int GW=10,GH=8,N=80,GOAL=80,CR=81;
typedef array<u8,82> Map;
const char*AR="URDL"; const int DX[4]={0,1,0,-1},DY[4]={-1,0,1,0};
int di(char c){return c=='U'?0:c=='R'?1:c=='D'?2:3;} int op(int d){return(d+2)%4;}
struct Lv{int s,g;set<pair<int,int>>tw;struct W{char o;int x,y,len;};vector<W>wl;bool ed[N][4];bool to[N];
 void prep(){memset(ed,0,sizeof ed);memset(to,0,sizeof to);for(auto&t:tw)to[t.second*GW+t.first]=1;
  for(auto&w:wl)for(int k=0;k<w.len;k++){if(w.o=='h'){int x=w.x+k;ed[w.y*GW+x][0]=ed[(w.y-1)*GW+x][2]=1;}else{int y=w.y+k;ed[y*GW+w.x][3]=ed[y*GW+w.x-1][1]=1;}}}
 int mv(int c,int d)const{int x=c%GW+DX[d],y=c/GW+DY[d];if(x<0||y<0||x>=GW||y>=GH||ed[c][d])return CR;int n=y*GW+x;if(to[n])return CR;return n==g?GOAL:n;}
 Map arrow(int d)const{Map m;for(int c=0;c<N;c++)m[c]=mv(c,d);m[GOAL]=GOAL;m[CR]=CR;return m;}};
Map comp(const Map&a,const Map&b){Map r;for(int i=0;i<82;i++)r[i]=b[a[i]];return r;} // a depois b
struct It{string t;Map m;int c;};
bool rev(const string&a,const string&b){if(a.empty())return 0;char x=a.back(),y=b[0];const string s=AR;return s.find(x)!=string::npos&&s.find(y)!=string::npos&&di(x)==op(di(y));}
bool allcr(const Map&m){for(int i=0;i<N;i++)if(m[i]!=CR)return 0;return 1;}
// todas as sequências de itens com custo <= lim
void seqs(const vector<It>&it,int lim,vector<It>&out){vector<It>cur;Map id;for(int i=0;i<82;i++)id[i]=i;cur.push_back({"",id,0});size_t h=0;
 while(h<cur.size()){It c=cur[h++];for(auto&i:it){if(c.c+i.c>lim||rev(c.t,i.t))continue;Map m=comp(c.m,i.m);if(allcr(m))continue;cur.push_back({c.t+i.t,m,c.c+i.c});}}
 out.assign(cur.begin()+1,cur.end());}
void laços(const vector<It>&b,int lim,vector<It>&out){for(auto&x:b){if(x.c+3>lim)continue;Map m=x.m;for(int n=2;n<=9;n++){m=comp(m,x.m);if(allcr(m))break;out.push_back({"("+string(1,char('0'+n))+x.t+")",m,x.c+3});}}}
// menor programa principal com custo <= lim, dado o conjunto de itens (setas, talvez F, laços)
string busca(int s,const vector<It>&it,int lim){vector<vector<int>>q(lim+2);vector<int>dist(82,99),pr(82,-1),pi(82,-1);dist[s]=0;q[0].push_back(s);
 for(int c=0;c<=lim;c++)for(size_t h=0;h<q[c].size();h++){int u=q[c][h];if(dist[u]!=c)continue;if(u==GOAL){string r;while(u!=s){r=it[pi[u]].t+r;u=pr[u];}return r;}
  for(size_t k=0;k<it.size();k++){int v=it[k].m[u],nc=c+it[k].c;if(v==CR||nc>lim||dist[v]<=nc)continue;dist[v]=nc;pr[v]=u;pi[v]=k;q[nc].push_back(v);}}
 return "";}
struct Sol{string f,p;int c=99;};
// menor programa SEM função, custo <= lim
string semF(const Lv&l,bool R,int lim,int corpo=6){vector<It>a;for(int d=0;d<4;d++)a.push_back({string(1,AR[d]),l.arrow(d),1});vector<It>it=a;
 if(R&&lim>=4){vector<It>b,l1;int m=min(lim-3,corpo);seqs(a,m,b);laços(b,lim,l1);for(auto&x:l1)it.push_back(x);
  if(lim>=8){vector<It>a2=a,b2,l2;for(auto&x:l1)if(x.c<=5)a2.push_back(x);seqs(a2,min(lim-3,6),b2);vector<It>b3;for(auto&x:b2)if(x.t.find('(')!=string::npos)b3.push_back(x);laços(b3,lim,l2);for(auto&x:l2)it.push_back(x);}}
 return busca(l.s,it,min(lim,12));}
// menor programa COM função (corpo até 6), custo total <= lim
Sol comF(const Lv&l,bool R,int lim,int corpo=4){Sol best;vector<It>a;for(int d=0;d<4;d++)a.push_back({string(1,AR[d]),l.arrow(d),1});
 vector<It>fi=a,fb;if(R){vector<It>b,l1;seqs(a,3,b);laços(b,6,l1);for(auto&x:l1)fi.push_back(x);}seqs(fi,6,fb);
 map<Map,int>vis;sort(fb.begin(),fb.end(),[](const It&x,const It&y){return x.c<y.c;});vector<It>am;if(R){vector<It>b;seqs(a,min(lim-2-3,corpo),b);laços(b,lim,am);}
 for(auto&f:fb){if(f.c<2)continue;int m=min(12,min(lim,best.c-1)-f.c);if(m<2)continue;if(vis.count(f.m))continue;vis[f.m]=1;
  vector<It>it=a;it.push_back({"F",f.m,1});if(R&&m>=4){vector<It>b,l1;seqs(it,min(m-3,corpo),b);vector<It>b2;for(auto&x:b)if(x.t.find('F')!=string::npos)b2.push_back(x);laços(b2,m,l1);for(auto&x:am)if(x.c<=m)it.push_back(x);for(auto&x:l1)it.push_back(x);}
  string p=busca(l.s,it,m);if(!p.empty()&&p.find('F')!=string::npos){int c=f.c+p.size();if(c<best.c){best.c=c;best.f=f.t;best.p=p;}}}
 return best;}
void expande(const string&p,size_t&k,const string&f,string&out){while(k<p.size()){char c=p[k];if(c==')'){k++;return;}if(c=='('){int n=p[k+1]-'0';size_t k0=k+2,k1=k0;for(int i=0;i<n;i++){k1=k0;expande(p,k1,f,out);}k=k1;}else if(c=='F'){size_t z=0;string o;expande(f,z,"",o);out+=o;k++;}else{out+=c;k++;}}}
string anda(const string&f,const string&p){string o;size_t k=0;expande(p,k,f,o);return o;}
mt19937 rg;int ri(int a,int b){return a+rg()%(b-a+1);}
template<class T>const T&pk(const vector<T>&v){return v[rg()%v.size()];}
struct Est{int de,ate;bool R,fix;int maxT,maxW;};
string gira(const string&s,int r,bool esp){string o;for(char c:s){if(string(AR).find(c)==string::npos){o+=c;continue;}int d=di(c);if(esp&&(d==1||d==3))d=op(d);o+=AR[(d+r)%4];}return o;}
int main(int ac,char**av){int nivel=atoi(av[1]);rg.seed(atoi(av[2])*1000+nivel);double seg=atof(av[3]);int i=nivel;
 bool fix=i<4,R=i>=28;
 vector<string>F,P;int minM=0,maxM=99,minC=0;
 // ---- moldes por etapa (depois são girados e espelhados)
 if(i==0){F={"RRR"};P={"FF"};}
 else if(i==1){F={"RRU"};P={"FF"};}
 else if(i==2){F={"RRU"};P={"FRF","FUF"};}
 else if(i==3){F={"RUR","RRU"};P={"FUFF","FFUF","FFRF"};}
 else if(i<9){F={"RRU","RUU","RUR","RRR"};P={"FaF"};}
 else if(i<15){F={"RRU","RUU","RUR","RRUU","RRRU"};P={"FaFb","aFbF","FabF"};}
 else if(i<22){F={"RRU","RUU","RUR","URRD","RURU"};P={"FaFbF"};}
 else if(i<28){F={"RRU","URRD","RRUR","RUUR","RDRU","RRUU"};P={"FaFbF","FaFbFc","aFbFcF","FabFcF"};minM=12;}
 else if(i<34){F={"(4R)","(5R)","(4R)U","(5R)U","U(4R)","(6R)"};P={"FaF","FabF"};}
 else if(i<41){F={"(4R)U","U(4R)","(3R)UU","(4R)UU","(5R)U","(3R)U"};P={"FaF","FaFb","FabF","aFbF","FaFbF"};}
 else if(i<46){F={"RRU","RUR","RU","URRD","(3R)U","(4R)"};P={"Fa(3bF)","(3Fa)bF","aF(3bF)","(3aF)bF","Fa(2bF)","F(3aF)"};}
 else{F={"RRU","RUR","RUU","URRD","(3R)U"};P={"Fa(3bF)","(3Fa)bF","aF(3bF)","(3aF)bF"};minM=15;}
 int cT=6,cW=3;
 struct Out{Lv l;string f,p;int obs;double nota;int m;};unique_ptr<Out>best;auto t0=chrono::steady_clock::now();int tent=0;
 while(chrono::duration<double>(chrono::steady_clock::now()-t0).count()<seg){tent++;
  string f=pk(F),p=pk(P);int r=ri(0,3);bool e=ri(0,1);if(i==0)r=0,e=0;f=gira(f,r,e);string q;for(char c:p)q+=(c>='a'&&c<='c')?AR[ri(0,3)]:c;if(fix){q="";for(char c:p)q+=c;q=gira(q,r,e);}p=q;
  string mv=anda(f,p);int M=mv.size();if(M<minM||M>maxM)continue;
  int x=0,y=0,x0=0,x1=0,y0=0,y1=0;set<pair<int,int>>vis={{0,0}};bool ok=1;for(char c:mv){x+=DX[di(c)];y+=DY[di(c)];if(!vis.insert({x,y}).second){ok=0;break;}x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);}
  if(!ok||x1-x0>=GW||y1-y0>=GH)continue;
  int sx=ri(-x0,GW-1-x1),sy=ri(-y0,GH-1-y1);Lv l;l.s=sy*GW+sx;l.g=(sy+y)*GW+sx+x;
  set<int>cel;set<pair<int,int>>are;{int c=l.s;cel.insert(c);for(char ch:mv){int d=di(ch),n=c+DY[d]*GW+DX[d];are.insert({c,d});are.insert({n,op(d)});c=n;cel.insert(c);}}
  int custo=f.size()+p.size();l.prep();bool bom=0;
  for(int v=0;v<14;v++){string walk;
   if(fix){vector<It>it;for(int d=0;d<4;d++)it.push_back({string(1,AR[d]),l.arrow(d),1});Map fm=it[0].m;{Map m;for(int c=0;c<82;c++)m[c]=c;for(char ch:f)m=comp(m,it[di(ch)].m);fm=m;}it.push_back({"F",fm,1});string b=busca(l.s,it,(int)p.size()-1);if(!b.empty())walk=anda(f,b);
     else{it.pop_back();b=busca(l.s,it,(int)p.size());if(!b.empty())walk=b;}}
   else{string a=semF(l,R,custo,5);if(!a.empty())walk=anda("",a);else{Sol s=comF(l,R,custo-1,R?3:0);if(s.c<custo)walk=anda(s.f,s.p);}}
   if(walk.empty()){bom=1;break;}
   if((int)l.tw.size()+(int)l.wl.size()>=cT+cW)break;
   // tapa o atalho sem encostar no caminho certo
   vector<pair<int,int>>ct;vector<pair<int,int>>ce;int c=l.s;for(char ch:walk){int d=di(ch),n=c+DY[d]*GW+DX[d];if(!are.count({c,d}))ce.push_back({c,d});if(!cel.count(n))ct.push_back({n%GW,n/GW});c=n;if(c==l.g)break;}
   bool t=!ct.empty()&&(int)l.tw.size()<cT,w=!ce.empty()&&(int)l.wl.size()<cW;if(!t&&!w)break;
   if(t&&(!w||ri(0,99)<72))l.tw.insert(pk(ct));
   else{auto[a,d]=pk(ce);int X=a%GW,Y=a/GW,len=ri(1,3);Lv::W wl;if(d==0||d==2){wl={'h',X-ri(0,len-1),d==0?Y:Y+1,len};if(wl.x<0||wl.x+len>GW)wl.x=X,wl.len=1;}else{wl={'v',d==3?X:X+1,Y-ri(0,len-1),len};if(wl.y<0||wl.y+len>GH)wl.y=Y,wl.len=1;}
    auto bate=[&](Lv::W&z){for(int k=0;k<z.len;k++){int q=z.o=='h'?z.y*GW+z.x+k:(z.y+k)*GW+z.x;if(are.count({q,z.o=='h'?0:3}))return true;}return false;};if(bate(wl)){if(d==0||d==2){wl.x=X;}else wl.y=Y;wl.len=1;if(bate(wl))break;}l.wl.push_back(wl);}
   l.prep();}
  if(!bom)continue;
  // enfeite: pelo menos 2 obstáculos, ao lado do caminho
  for(int k=0;k<60&&(int)(l.tw.size()+l.wl.size())<(i<4?1:2);k++){int c=*next(cel.begin(),ri(0,cel.size()-1));int X=c%GW+ri(-1,1),Y=c/GW+ri(-1,1);if(X<0||Y<0||X>=GW||Y>=GH||cel.count(Y*GW+X))continue;l.tw.insert({X,Y});}l.prep();
  int obs=l.tw.size()+l.wl.size();bool ab=0;for(auto&w:l.wl)for(auto&t:l.tw)(void)w,(void)t;
  // nota: poucos obstáculos, caminho longo nas fases avançadas, bem centrado
  double cx=(x0+x1)/2.0+sx,cy=(y0+y1)/2.0+sy;double alvo=i<9?7:i<15?9:i<22?12:i<28?14:i<34?12:i<41?15:18;
  double nota=obs*1.0+abs(M-alvo)*.45+(abs(cx-4.5)+abs(cy-3.5))*.12+ri(0,100)*.006;(void)ab;
  if(!best||nota<best->nota)best.reset(new Out{l,f,p,obs,nota,M});}
 if(!best){fprintf(stderr,"fase %d: nada em %d tentativas\n",i+1,tent);return 1;}
 auto&o=*best;printf("{\"i\":%d,\"s\":[%d,%d],\"g\":[%d,%d],\"f\":\"%s\",\"p\":\"%s\",\"passos\":%d,\"towers\":[",i,o.l.s%GW,o.l.s/GW,o.l.g%GW,o.l.g/GW,o.f.c_str(),o.p.c_str(),o.m);
 bool c=0;for(auto&t:o.l.tw){printf("%s[%d,%d]",c?",":"",t.first,t.second);c=1;}printf("],\"walls\":[");c=0;for(auto&w:o.l.wl){printf("%s{\"o\":\"%c\",\"x\":%d,\"y\":%d,\"len\":%d}",c?",":"",w.o,w.x,w.y,w.len);c=1;}printf("]}\n");}
