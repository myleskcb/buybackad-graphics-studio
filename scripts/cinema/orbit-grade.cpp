// clang++ -O3 -std=c++17 -I/opt/homebrew/include -L/opt/homebrew/lib scripts/cinema/orbit-grade.cpp -lwebp -o "$GRADE"
// Grade the rear plane, locate the physical centre and measure the finished turn.
#include <webp/decode.h>
#include <webp/encode.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <vector>
#include <cstdio>
#include <stdexcept>
using namespace std;
namespace fs=std::filesystem;
using RGB=array<double,3>;
struct Frame {
  vector<unsigned char> bytes;
  int w=0,h=0,l=0,r=0,t=0,b=0;
  unsigned char *pixels;
  Frame(const fs::path &file, bool tight=false){
    ifstream in(file,ios::binary);
    if(!in)throw runtime_error(file.string());
    bytes.resize(fs::file_size(file));
    in.read((char*)bytes.data(),bytes.size());
    pixels=WebPDecodeRGBA(bytes.data(),bytes.size(),&w,&h);
    if(!pixels)throw runtime_error(file.string());
    l=w;r=-1;t=h;b=-1;
    for(int y=0;y<h;y++)for(int x=0;x<w;x++){
      if(at(x,y)[3]<8)continue;
      t=min(t,y);b=max(b,y);l=min(l,x);r=max(r,x);
    }
    if(l>=r||b<=t||(!tight && (b-t<.64*h||l<1||r>=w-1)))throw runtime_error("invalid bounds "+file.string());
  }
  Frame(const Frame&)=delete;
  ~Frame(){ WebPFree(pixels); }
  unsigned char *at(int x,int y){return pixels+4*(w*y+x);}
  double center(){
    int a=0,c=w-1,y=t+(b-t)*.73;
    while(a<c && at(a,y)[3]<128)a++;
    while(c>a && at(c,y)[3]<128)c--;
    return (a+c+1-w)*.5;
  }
  RGB sample(){
    RGB mean{};int n=0;
    for(int y=t+.69*(b-t);y<t+.81*(b-t);++y)for(int x=w*.29;x<w*.71;x++){
      auto p=at(x,y);if(p[3]<250)continue;
      for(int c=0;c<3;c++)mean[c]+=p[c];
      n++;
    }
    if(!n)throw runtime_error("missing rear sample");
    for(auto &a:mean)a/=n;return mean;
  }
  void write(const fs::path &file,bool crop=false){
    unsigned char *data=nullptr;
    auto len=WebPEncodeRGBA(crop?at(l,t):pixels,crop?r-l+1:w,crop?b-t+1:h,w*4,95,&data);
    if(!len)throw runtime_error("encode");
    ofstream out(file,ios::binary);out.write((const char*)data,len);
    WebPFree(data);if(!out)throw runtime_error(file.string());
  }
};
// A finish match takes a separate output tree. Keep the white point, the
// entrance pupils and the original screen. Never grade an encoded film.
static int matchFinish(const fs::path& src,const fs::path& dest, int target){
  if(fs::equivalent(src.parent_path(),dest.parent_path()))throw runtime_error("use separate trees");
  bool still=fs::is_regular_file(src);
  auto file=[&](const fs::path& root,int n){
    char s[16];snprintf(s,sizeof(s),"%03d.webp",n);
    return still ? root : root/s;
  };
  Frame rear(file(src,60),still);
  auto rgb=rear.sample();
  double delta=0;
  for(int c=0;c<3;c++)delta=max(delta,abs(rgb[c]-((target>>(16-8*c))&255)));
  if(delta<7.)return 0;
  fs::create_directories(still?dest.parent_path():dest);
  for(int i=still?60:0;i<(still?61:120);i++){
    auto path=file(src,i),out=file(dest,i);
    // The display is visible over the front half. Ease in behind the rail.
    double k=clamp(cos((i-60)*M_PI/60)*3.2,0.,1.);
    if(k<=.001){fs::copy_file(path,out,fs::copy_options::overwrite_existing);continue;}
    Frame frame(path,still);
    unsigned char curve[3][256];
    for(int c=0;c<3;c++){
      double from=clamp(rgb[c],1.,254.),to=(target>>(16-8*c))&255;
      for(int j=0;j<256;j++){
        double w=j<from ? j/from : (255.-j)/(255.-from);
        curve[c][j]=clamp(int(round(j+(to-from)*w*k)),0,255);
      }
    }
    for(int j=0;j<frame.w*frame.h;j++){
      auto p=frame.pixels+j*4;
      if(!p[3])continue;
      double w=clamp((max({p[0],p[1],p[2]})-13.)/19.,0.,1.);
      for(int c=0;c<3;c++)p[c]=round(p[c]+w*(curve[c][p[c]]-p[c]));
    }
    frame.write(out);
  }
  return 0;
}
int main(int argc,char **argv) {
  if(argc==5 && string(argv[1])=="--match")
    return matchFinish(argv[2],argv[3],stoi(argv[4],nullptr,16));
  if(argc!=4) return 1;
  const fs::path src=argv[1],out=argv[2];
  const string id=src.filename();
  auto frame=[](int i){char s[12];snprintf(s,sizeof(s),"%03d.webp",i);return string(s);};
  Frame back(src/frame(60)),front(src/frame(0));
  const auto rgb=back.sample();
  RGB gains{1,1,1};
  const int color=strtol(argv[3],nullptr,16);
  const int height=back.b-back.t+1, width=back.r-back.l+1;
  if(color)for(int c=0;c<3;c++)gains[c]=clamp(double((color>>(16-c*8))&255)/max(1.,rgb[c]),.36,1.65);
  const bool glass=stoi(id)<=16 && id.substr(0,3)!="16e";
  const bool pro=id.find("-pro")!=string::npos;
  const bool slim=id.substr(0,3)=="16-";
  const double shelfW=width*(pro?.48:slim?.20:.405),shelfH=width*(pro?.495:slim?.407:.405);
  double swing=(front.center()-back.center())/2,offset=(front.center()+back.center())/2;
  const int dy=0;
  cerr<<id<<" offset "<<offset<<" swing "<<swing<<" vertical "<<dy<<endl;
  fs::create_directories(out);
  for(int i=0;i<120;i++){
    double yaw=(i-60)*M_PI/60,ct=cos(yaw),st=sin(yaw);
    int dx=abs(swing)>1.5?round(offset-swing*ct):0;
    double weight=clamp(.5+ct*1.5,0.,1.);
    fs::path source=src/frame(i),dest=out/frame(i);
    if(!dx&&!dy&&!(weight>0&&color)&&!(glass&&ct>.26)){
      if(fs::exists(dest))fs::remove(dest);
      fs::create_hard_link(source,dest);continue;
    }
    if(fs::exists(dest))fs::remove(dest);
    Frame im(source);
    if(im.l-dx<0||im.r-dx>=im.w||im.t-dy<0||im.b-dy>=im.h)throw runtime_error("misaligned "+id);
    // A soft card reflected in the curved rectangular glass seat. The
    // projected mask follows the rear face. Black optics stay untouched.
    unsigned char lut[3][256];
    for(int c=0;c<3;c++)for(int j=0;j<=255;j++){
      double a=weight*clamp((j-20.)/55.,0.,1.);
      lut[c][j]=clamp(int(round(j*(1+a*(gains[c]-1)))),0,255);
    }
    double x0=im.w*.5+dx+st*height*.031-ct*(width*.449-shelfW*.5);
    double y0=back.t+width*.051+shelfH*.5;
    double rad=min(shelfW,shelfH)*(slim?.48:.24);
    for(int y=im.t;y<=im.b;y++)for(int x=im.l;x<=im.r;x++){
      auto p=im.at(x,y);if(!p[3])continue;
      if(color)for(int c=0;c<3;c++)p[c]=lut[c][p[c]];
      if(!glass||ct<=.26||abs(y-y0)>shelfH*.5)continue;
      double u=(x-x0)/ct,v=y-y0;
      double a=max(0.,abs(u)-shelfW*.5+rad),b=max(0.,abs(v)-shelfH*.5+rad);
      double edge=clamp((rad-sqrt(a*a+b*b))/5.,0.,1.);
      if(!edge)continue;
      double d=u/shelfW+v*.29/shelfH-st*.94;
      double glint=.043*edge*exp(-9*d*d)*clamp((ct-.26)*2,0.,1.)*clamp((double(p[1])-18.)/52.,0.,1.);
      for(int c=0;c<3;c++)p[c]+=round((249-p[c])*glint);
    }
    if(dx){
      vector<unsigned char> moved(im.w*im.h*4);
      for(int y=im.t;y<=im.b;y++)
        copy_n(im.at(im.l,y),(im.r-im.l+1)*4,moved.data()+4*((y-dy)*im.w+im.l-dx));
      copy(moved.begin(),moved.end(),im.pixels);
    }
    im.write(dest);
  }
  Frame after(out/frame(60)),before(out/frame(0));
  auto end=after.sample();
  after.write(out/"back.webp",true);
  cout<<"{\"swing\":"<<abs(before.center()-after.center())*.5<<",\"w\":"<<width<<",\"h\":"<<height
    <<",\"rgb\":["<<round(end[0])<<","<<round(end[1])<<","<<round(end[2])<<"]}"<<endl;
}
