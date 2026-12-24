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

int main(int ac,char**av){int I=atoi(av[1]),N=atoi(av[2]);string ln;int k=0,bad=0;while(getline(cin,ln)){if(k++%N!=I)continue;stringstream ss(ln);int i,nt,nw;string f,p;Lv l;ss>>i>>l.s>>l.g>>f>>p>>nt;for(int q=0;q<nt;q++){int x,y;ss>>x>>y;l.tw.insert({x,y});}ss>>nw;for(int q=0;q<nw;q++){Lv::W w;ss>>w.o>>w.x>>w.y>>w.len;l.wl.push_back(w);}l.prep();
 int custo=f.size()+p.size();bool R=i>=28;string mv=anda(f,p);int c=l.s;string er;for(size_t q=0;q<mv.size();q++){c=l.mv(c,di(mv[q]));if(c==CR){er="bate";break;}if(c==GOAL){if(q+1<mv.size())er="chega antes";break;}}if(c!=GOAL)er+=" nao chega";
 if(f.size()>6||p.size()>12)er+=" nao cabe";
 string a=semF(l,R,custo,7);Sol s;if(i<4){vector<It>it;for(int d=0;d<4;d++)it.push_back({string(1,AR[d]),l.arrow(d),1});Map m;for(int q=0;q<82;q++)m[q]=q;for(char ch:f)m=comp(m,it[di(ch)].m);it.push_back({"F",m,1});string b=busca(l.s,it,p.size()-1);if(!b.empty()){s.c=1;s.p=b;}a=semF(l,0,p.size(),1);}else s=comF(l,R,custo-1,R?4:0);
 if(!a.empty())er+=" sem F: "+a;if(s.c<custo)er+=" melhor: "+s.f+" | "+s.p;
 // quanto custa sem função? (só para mostrar a vantagem)
 string z=semF(l,R,12,6);bad+=!er.empty();printf("%2d meta %2d  sem F %s  %s\n",i+1,custo,z.empty()?"nao cabe":to_string(z.size()).c_str(),er.empty()?"ok":er.c_str());fflush(stdout);}
 return bad;}
