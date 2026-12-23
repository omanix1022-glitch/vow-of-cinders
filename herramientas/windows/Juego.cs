// Abre el juego en su propia ventana. Va entero dentro del .exe: no usa internet.
using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Programa{
  static Stream Recurso(string n){return Assembly.GetExecutingAssembly().GetManifestResourceStream(n);}
  public static byte[] Bytes(string n){using(Stream s=Recurso(n)){if(s==null)return null;MemoryStream m=new MemoryStream();s.CopyTo(m);return m.ToArray();}}
  public static readonly string Datos=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"VowOfCinders");

  [STAThread] static void Main(string[] a){
    AppDomain.CurrentDomain.AssemblyResolve+=(o,e)=>{byte[] b=Bytes(new AssemblyName(e.Name).Name+".dll");return b==null?null:Assembly.Load(b);};
    Application.EnableVisualStyles();
    Abrir(a);
  }
  static void Abrir(string[] a){Application.Run(new Ventana(a));}
}

class Ventana:Form{
  const string SITIO="https://juego.local/";
  readonly WebView2 web=new WebView2();readonly ZipArchive juego=new ZipArchive(new MemoryStream(Programa.Bytes("juego.zip")));readonly string[] args;
  bool completa;FormWindowState antes;

  public Ventana(string[] a){
    args=a;Text="Vow of Cinders";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);BackColor=Color.FromArgb(13,12,12);
    StartPosition=FormStartPosition.CenterScreen;ClientSize=new Size(1280,720);MinimumSize=new Size(640,400);
    web.Dock=DockStyle.Fill;web.DefaultBackgroundColor=BackColor;Controls.Add(web);
    if(Array.IndexOf(a,"--window")<0)Pantalla();
    Load+=(o,e)=>Empezar();Activated+=(o,e)=>web.Focus();
  }

  async void Empezar(){
    try{
      // La única pieza que no se puede cargar desde la memoria
      string dll=Path.Combine(Programa.Datos,"WebView2Loader.dll");byte[] b=Programa.Bytes("WebView2Loader.dll");Directory.CreateDirectory(Programa.Datos);
      if(!File.Exists(dll)||new FileInfo(dll).Length!=b.Length)File.WriteAllBytes(dll,b);
      CoreWebView2Environment.SetLoaderDllFolderPath(Programa.Datos);
      string extra=Environment.GetEnvironmentVariable("OATH_DEPURAR");
      CoreWebView2EnvironmentOptions op=new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required --force_high_performance_gpu"+(extra==null?"":" --remote-debugging-port="+extra));
      await web.EnsureCoreWebView2Async(await CoreWebView2Environment.CreateAsync(null,Path.Combine(Programa.Datos,"datos"),op));
    }catch(WebView2RuntimeNotFoundException){
      if(MessageBox.Show("Vow of Cinders needs Microsoft Edge WebView2, which is missing on this PC. Open the official download page?",Text,MessageBoxButtons.YesNo,MessageBoxIcon.Information)==DialogResult.Yes)
        System.Diagnostics.Process.Start("https://developer.microsoft.com/microsoft-edge/webview2/");
      Close();return;
    }catch(Exception e){MessageBox.Show("Vow of Cinders could not start.\n\n"+e.Message,Text,MessageBoxButtons.OK,MessageBoxIcon.Error);Close();return;}
    CoreWebView2 w=web.CoreWebView2;CoreWebView2Settings s=w.Settings;
    s.AreDefaultContextMenusEnabled=s.AreDevToolsEnabled=s.IsZoomControlEnabled=s.IsStatusBarEnabled=s.AreBrowserAcceleratorKeysEnabled=false;
    w.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);w.WebResourceRequested+=Servir;
    w.WebMessageReceived+=(o,e)=>{string m=e.TryGetWebMessageAsString();if(m=="salir")Close();else if(m=="pantalla")Pantalla();};
    w.NewWindowRequested+=(o,e)=>e.Handled=true;
    w.NavigationStarting+=(o,e)=>{if(!e.Uri.StartsWith(SITIO))e.Cancel=true;};
    w.NavigationCompleted+=(o,e)=>web.Focus();
    // Si se cierra la parte gráfica, el juego vuelve a empezar
    w.ProcessFailed+=(o,e)=>{if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)w.Reload();};
    w.Navigate(SITIO+"jugar.html");
  }

  void Servir(object o,CoreWebView2WebResourceRequestedEventArgs e){
    Uri u=new Uri(e.Request.Uri);if(u.Scheme!="https"&&u.Scheme!="http")return;
    CoreWebView2Environment env=web.CoreWebView2.Environment;ZipArchiveEntry z=u.Host=="juego.local"?juego.GetEntry(Uri.UnescapeDataString(u.AbsolutePath).TrimStart('/')):null;
    if(z==null){e.Response=env.CreateWebResourceResponse(null,404,"No existe","");return;}
    MemoryStream m=new MemoryStream();using(Stream s=z.Open())s.CopyTo(m);m.Position=0;
    e.Response=env.CreateWebResourceResponse(m,200,"OK","Content-Type: "+Tipo(z.Name)+"\r\nContent-Length: "+m.Length);
  }
  static string Tipo(string n){return n.EndsWith(".html")?"text/html; charset=utf-8":n.EndsWith(".js")?"text/javascript; charset=utf-8":n.EndsWith(".ogg")?"audio/ogg":n.EndsWith(".woff2")?"font/woff2":"application/octet-stream";}

  void Pantalla(){
    completa=!completa;
    if(completa){antes=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;WindowState=FormWindowState.Maximized;}
    else{FormBorderStyle=FormBorderStyle.Sizable;WindowState=antes;}
  }
}
