
using System;
using System.Runtime.InteropServices;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
public class ExileWindow {
 [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr w, out uint pid);
 [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr w,IntPtr dc,uint flags);
 [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr w,out Rectangle r);
 [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
 public static int Owner(IntPtr w){uint p; GetWindowThreadProcessId(w,out p);return (int)p;}
 public static byte[] Capture(IntPtr w,int owner){
   Rectangle r;
   if(w==IntPtr.Zero || GetForegroundWindow()!=w || Owner(w)!=owner || !GetClientRect(w,out r) || r.Width<640 || r.Height<360 || r.Width>9000 || r.Height>5000)return null;
   using(var bmp=new Bitmap(r.Width,r.Height,PixelFormat.Format32bppRgb)){
     using(var g=Graphics.FromImage(bmp)){
       var dc=g.GetHdc();
       try{if(!PrintWindow(w,dc,3))return null;}finally{g.ReleaseHdc(dc);}
     }
     if(GetForegroundWindow()!=w || Owner(w)!=owner)return null;
     int width=Math.Min(2400,r.Width);
     using(var scaled=new Bitmap(bmp,width,width*r.Height/r.Width)){
       int visible=0;
       for(int y=0;y<scaled.Height;y+=32)for(int x=0;x<width;x+=32)if(scaled.GetPixel(x,y).GetBrightness()>.09)visible++;
       if(visible<40)return null;
       using(var mem=new MemoryStream()){scaled.Save(mem,ImageFormat.Jpeg);return mem.ToArray();}
     }
   }
 }
}

class MapReader {
 static readonly Windows.Media.Ocr.OcrEngine ocr=Windows.Media.Ocr.OcrEngine.TryCreateFromUserProfileLanguages();
 static Windows.Media.Ocr.OcrResult Read(byte[] bytes){
  using(var stream=new Windows.Storage.Streams.InMemoryRandomAccessStream()){
   using(var writer=new Windows.Storage.Streams.DataWriter(stream)){
    writer.WriteBytes(bytes);
    writer.StoreAsync().AsTask().GetAwaiter().GetResult();
    writer.DetachStream();
   }
   stream.Seek(0);
   var decoder=Windows.Graphics.Imaging.BitmapDecoder.CreateAsync(stream).AsTask().GetAwaiter().GetResult();
   using(var bitmap=decoder.GetSoftwareBitmapAsync().AsTask().GetAwaiter().GetResult()){
    return ocr.RecognizeAsync(bitmap).AsTask().GetAwaiter().GetResult();
   }
  }
 }
 [DllImport("user32.dll")] static extern bool IsIconic(IntPtr w);
 static IntPtr GameWindow(){
   foreach(var p in System.Diagnostics.Process.GetProcesses()){
     using(p)try{
       if(!System.Text.RegularExpressions.Regex.IsMatch(p.ProcessName,@"^PathOfExile2?(_x64)?(Steam|EGS)?$",System.Text.RegularExpressions.RegexOptions.IgnoreCase))continue;
       var w=p.MainWindowHandle;
       if(w!=IntPtr.Zero&&!IsIconic(w)&&ExileWindow.Owner(w)==p.Id&&String.Equals(Path.GetFileName(Path.GetDirectoryName(p.MainModule.FileName)),"Path of Exile 2",StringComparison.OrdinalIgnoreCase))return w;
     }catch(Exception){}
   }
   return IntPtr.Zero;
 }
 // The collapsed World screen shows blue waypoint cores but no zone labels.
 static int World(byte[] image){
  using(var bitmap=new Bitmap(new MemoryStream(image)))
  using(var scaled=new Bitmap(bitmap,960,540)){
   var dots=new System.Collections.Generic.List<Point>();
   for(int y=52;y<455;y+=2)for(int x=65;x<900;x+=2){
     var c=scaled.GetPixel(x,y);
     if(c.B<165||c.B-c.R<65||c.B-c.G<20||c.G<80)continue;
     bool distinct=true;
     foreach(var p in dots)if(Math.Abs(x-p.X)<26&&Math.Abs(y-p.Y)<26){distinct=false;break;}
     if(distinct)dots.Add(new Point(x,y));
   }
   if(dots.Count<2)return -1;
   string title=Header(bitmap, .443,.005,.114,.037);
   if(!title.Contains("WORLD")){
     // Small caps sometimes defeat OCR. Require the parchment tab,
     // red close seal, and several widely separated blue waypoints.
     int gold=0,red=0,min=960,max=0;
     foreach(var p in dots){min=Math.Min(min,p.X);max=Math.Max(max,p.X);}
     for(int y=8;y<21;y++)for(int x=428;x<532;x++){
       var c=scaled.GetPixel(x,y);
       if(c.R>165&&c.G>132&&c.R-c.B>36)gold++;
     }
     for(int y=9;y<21;y++)for(int x=601;x<616;x++){
       var c=scaled.GetPixel(x,y);
       if(c.R>70&&c.R>c.G*1.7&&c.R>c.B*1.7)red++;
     }
     if(dots.Count<4||max-min<190||gold<470||red<8)return -1;
   }
   string act=Header(bitmap,.478,.051,.044,.027).Replace("1","I").Replace("L","I");
   switch(act){case "ACTI":return 1;case "ACTII":case "ACT2":return 2;case "ACTIII":case "ACT3":return 3;case "ACTIV":case "ACT4":return 4;case "ACTV":case "ACT5":return 5;case "ACTVI":case "ACT6":return 6;}
   return 0;
  }
 }
 static string Header(Bitmap b,double x,double y,double w,double h){
   using(var crop=new Bitmap((int)(72*w*b.Width/(h*b.Height)),72))
   using(var g=Graphics.FromImage(crop))
   using(var ms=new MemoryStream()){
     g.DrawImage(b,new Rectangle(0,0,crop.Width,72),new Rectangle((int)(x*b.Width),(int)(y*b.Height),(int)(w*b.Width),(int)(h*b.Height)),GraphicsUnit.Pixel);
     crop.Save(ms,ImageFormat.Png);
     return System.Text.RegularExpressions.Regex.Replace(Read(ms.ToArray()).Text.ToUpperInvariant(),"[^A-Z1-6]","");
   }
 }
 static string[] markers=new string[0];
 // Send only indices into the local objective list. A label by itself is insufficient.
 static string MapEvidence(byte[] image){
   var hits=new System.Collections.Generic.HashSet<int>();
   if(markers.Length==0)return "";
   using(var im=Image.FromStream(new MemoryStream(image))){
     foreach(var line in Read(image).Lines){
       if(line.Words.Count==0)continue;
       var p=line.Words[0].BoundingRect;
       if(p.Y<im.Height*.08||p.Y>im.Height*.86||p.X<im.Width*.06||p.X>im.Width*.82)continue;
       var t=System.Text.RegularExpressions.Regex.Replace(line.Text.ToLowerInvariant(),"[^a-z0-9]","");
       for(int i=0;i<markers.Length;i++){
         string m=markers[i];
         if(m.Length<4||!t.Contains(m))continue;
         foreach(string suffix in new string[]{"defeated","slain","completed","claimed","collected"}){
           if(t==m+suffix||t=="the"+m+suffix||t==suffix+m||t==suffix+"the"+m)hits.Add(i);
         }
       }
     }
   }
   return hits.Count>0?":"+String.Join(",",hits):"";
 }
 static string Frame(string[] zones,bool manual){
  var hwnd=ExileWindow.GetForegroundWindow();
  if(manual){WindowStream.Close();hwnd=GameWindow();if(hwnd==IntPtr.Zero)return "waiting";}
  int owner=ExileWindow.Owner(hwnd);
  if(owner<=0)return "waiting";
  using(var proc=System.Diagnostics.Process.GetProcessById(owner)){
    if(!System.Text.RegularExpressions.Regex.IsMatch(proc.ProcessName,@"^PathOfExile2?(_x64)?(Steam|EGS)?$",System.Text.RegularExpressions.RegexOptions.IgnoreCase))return "waiting";
    if(!String.Equals(Path.GetFileName(Path.GetDirectoryName(proc.MainModule.FileName)),"Path of Exile 2",StringComparison.OrdinalIgnoreCase))return "waiting";
  }
  byte[] image=null;
  try{image=WindowStream.Get(hwnd);}catch{WindowStream.Close();}
  if(image==null)image=ExileWindow.Capture(hwnd,owner);
  if(ExileWindow.Owner(hwnd)!=owner||(!manual&&ExileWindow.GetForegroundWindow()!=hwnd))return "waiting";
  if(image==null)return "blank";
  int world=-1;
  try{world=World(image);}catch(Exception){}
  if(world>=0&&(manual||ExileWindow.GetForegroundWindow()==hwnd)){
    if(manual)WindowStream.Close();
    string evidence="";
    try{evidence=MapEvidence(image);}catch(Exception){}
    if(!manual&&ExileWindow.GetForegroundWindow()!=hwnd)return "waiting";
    return (manual?"snapshot ":"world ")+world+evidence+" "+Convert.ToBase64String(image);
  }
  if(manual){
    WindowStream.Close();
    string names="";
    try{names=String.Join(",",Match(image,zones));}catch(Exception){}
    return "manual "+names+" "+Convert.ToBase64String(image);
  }
  var hits=Match(image,zones);
  if(hits.Count<3||ExileWindow.GetForegroundWindow()!=hwnd)return "watching";
  return "frame "+String.Join(",",hits)+" "+Convert.ToBase64String(image);
 }
 static System.Collections.Generic.List<int> Match(byte[] image,string[] zones){
   var hits=new System.Collections.Generic.List<int>();
   double left=1,right=0;
   double width,height;
   using(var im=Image.FromStream(new MemoryStream(image))){width=im.Width;height=im.Height;}
   var result=Read(image);
   foreach(var line in result.Lines){
     if(line.Words.Count<1)continue;
     var first=line.Words[0].BoundingRect;
     var last=line.Words[line.Words.Count-1].BoundingRect;
     double x=(first.X+last.X+last.Width)/(2*width);
     if(x>.79 || x<.035 || first.Y<height*.06 || first.Y>height*.94)continue;
     var text=System.Text.RegularExpressions.Regex.Replace(line.Text.ToLowerInvariant(),"[^a-z0-9]","");
     if(text.Contains("travelto")||text.Contains("returnto"))continue;
     for(int i=0;i<zones.Length;i++){
       if(zones[i].Length<4||!text.Contains(zones[i])||hits.Contains(i))continue;
       hits.Add(i);left=Math.Min(x,left);right=Math.Max(x,right);
     }
   }
   if(right-left<.14)hits.Clear();
   return hits;
 }
 [MTAThread] static void Main(string[] args){
   ExileWindow.SetProcessDPIAware();
   if(args.Length==1&&args[0]=="--world"){
     using(var ms=new MemoryStream()){
       Console.OpenStandardInput().CopyTo(ms);
       Console.WriteLine(World(ms.ToArray()));
     }
     return;
   }
   if(args.Length==1){Console.WriteLine(String.Join(",",Match(File.ReadAllBytes(args[0]),Console.ReadLine().Split(','))));return;}
   string line=Console.ReadLine();
   if(line==null)return;
   var config=line.Split('|');
   string[] zones=config[0].Split(',');
   if(config.Length>1)markers=config[1].Split(',');
   while((line=Console.ReadLine())!=null){
     try{var result=Frame(zones,line=="capture");if(result=="waiting")WindowStream.Close();Console.WriteLine(result);}catch(Exception){WindowStream.Close();Console.WriteLine("error");}
   }
 }
}
[ComImport,Guid("3628E81B-3CAC-4C60-B7F4-23CE0E0C3356"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IItemInterop{
 IntPtr CreateForWindow(IntPtr window, ref Guid iid);
}
class WindowStream {
 [DllImport("d3d11.dll")] static extern int D3D11CreateDevice(IntPtr a,int driver,IntPtr software,uint flags,IntPtr levels,int count,uint sdk,out IntPtr dev,out int level,out IntPtr context);
 [DllImport("d3d11.dll")] static extern int CreateDirect3D11DeviceFromDXGIDevice(IntPtr dxgi,out IntPtr obj);
 static Windows.Graphics.DirectX.Direct3D11.IDirect3DDevice device;
 static Windows.Graphics.Capture.Direct3D11CaptureFramePool pool;
 static Windows.Graphics.Capture.GraphicsCaptureSession session;
 static IntPtr current;
 public static void Close(){
   if(session!=null)session.Dispose();
   if(pool!=null)pool.Dispose();
   session=null;pool=null;current=IntPtr.Zero;
 }
 static void Start(IntPtr hwnd){
   if(device==null){
     IntPtr native,context,dxgi,obj;
     int level;
     Marshal.ThrowExceptionForHR(D3D11CreateDevice(IntPtr.Zero,1,IntPtr.Zero,32,IntPtr.Zero,0,7,out native,out level,out context));
     Marshal.Release(context);
     var iid=new Guid("54EC77FA-1377-44E6-8C32-88FD5F44C84C");
     Marshal.ThrowExceptionForHR(Marshal.QueryInterface(native,ref iid,out dxgi));
     Marshal.Release(native);
     Marshal.ThrowExceptionForHR(CreateDirect3D11DeviceFromDXGIDevice(dxgi,out obj));
     Marshal.Release(dxgi);
     device=(Windows.Graphics.DirectX.Direct3D11.IDirect3DDevice)Marshal.GetObjectForIUnknown(obj);
     Marshal.Release(obj);
   }
   var factory=(IItemInterop)System.Runtime.InteropServices.WindowsRuntime.WindowsRuntimeMarshal.GetActivationFactory(typeof(Windows.Graphics.Capture.GraphicsCaptureItem));
   var id=new Guid("79C3F95B-31F7-4EC2-A464-632EF5D30760");
   var ptr=factory.CreateForWindow(hwnd,ref id);
   var item=(Windows.Graphics.Capture.GraphicsCaptureItem)Marshal.GetObjectForIUnknown(ptr);
   Marshal.Release(ptr);
   pool=Windows.Graphics.Capture.Direct3D11CaptureFramePool.CreateFreeThreaded(device,Windows.Graphics.DirectX.DirectXPixelFormat.B8G8R8A8UIntNormalized,2,item.Size);
   session=pool.CreateCaptureSession(item);
   session.IsCursorCaptureEnabled=false;
   session.StartCapture();current=hwnd;
 }
 public static byte[] Get(IntPtr w){
   if(current!=w){Close();Start(w);System.Threading.Thread.Sleep(200);}
   using(var f=pool.TryGetNextFrame()){
    if(f==null)return null;
    using(var sw=Windows.Graphics.Imaging.SoftwareBitmap.CreateCopyFromSurfaceAsync(f.Surface).AsTask().GetAwaiter().GetResult())
    using(var ms=new Windows.Storage.Streams.InMemoryRandomAccessStream()){
     if(sw.PixelWidth!=f.ContentSize.Width||sw.PixelHeight!=f.ContentSize.Height){Close();return null;}
     var encoder=Windows.Graphics.Imaging.BitmapEncoder.CreateAsync(Windows.Graphics.Imaging.BitmapEncoder.JpegEncoderId,ms).AsTask().GetAwaiter().GetResult();
     encoder.SetSoftwareBitmap(sw);
     if(sw.PixelWidth>2400){
       encoder.BitmapTransform.ScaledWidth=2400;
       encoder.BitmapTransform.ScaledHeight=(uint)(2400*sw.PixelHeight/sw.PixelWidth);
     }
     encoder.FlushAsync().AsTask().GetAwaiter().GetResult();
     using(var reader=new Windows.Storage.Streams.DataReader(ms.GetInputStreamAt(0))){
       reader.LoadAsync((uint)ms.Size).AsTask().GetAwaiter().GetResult();
       var bytes=new byte[(int)ms.Size];reader.ReadBytes(bytes);return bytes;
     }
    }
   }
 }
}

