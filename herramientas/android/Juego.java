package com.ultimojuramento.juego;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Abre el juego, que va entero dentro de la app: no usa internet. */
public class Juego extends Activity{
  static final String SITIO="https://juego.local/";
  WebView web;

  @Override protected void onCreate(Bundle b){
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if(Build.VERSION.SDK_INT>=28)getWindow().getAttributes().layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    abrir();
  }
  void abrir(){
    WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags&android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE)!=0);
    web=new WebView(this);web.setBackgroundColor(Color.rgb(13,12,12));web.setOverScrollMode(View.OVER_SCROLL_NEVER);web.setVerticalScrollBarEnabled(false);
    WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setUserAgentString(s.getUserAgentString()+" JuramentoApp/1");
    web.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onConsoleMessage(ConsoleMessage m){Log.i("Juramento",m.message()+" ("+m.sourceId()+":"+m.lineNumber()+")");return true;}
    });
    web.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
      @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
        String ruta=r.getUrl().getPath();ruta=ruta==null||ruta.isEmpty()?"":ruta.substring(1);
        try{return new WebResourceResponse(tipo(ruta),ruta.endsWith(".html")||ruta.endsWith(".js")?"utf-8":null,getAssets().open(ruta));}
        catch(IOException e){return new WebResourceResponse("text/plain","utf-8",404,"No existe",null,new ByteArrayInputStream(new byte[0]));}
      }
      // Si Android cierra la parte gráfica por falta de memoria, el juego vuelve a empezar
      @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){web.destroy();abrir();return true;}
    });
    setContentView(web);web.requestFocus();web.loadUrl(SITIO+"jugar.html");
  }
  static String tipo(String r){return r.endsWith(".html")?"text/html":r.endsWith(".js")?"text/javascript":r.endsWith(".ogg")?"audio/ogg":r.endsWith(".woff2")?"font/woff2":"application/octet-stream";}

  @Override public void onWindowFocusChanged(boolean si){super.onWindowFocusChanged(si);if(si)pantallaCompleta();}
  void pantallaCompleta(){
    if(Build.VERSION.SDK_INT>=30){
      getWindow().setDecorFitsSystemWindows(false);WindowInsetsController c=getWindow().getInsetsController();
      if(c!=null){c.hide(WindowInsets.Type.systemBars());c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);}
    }else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }
  @Override protected void onPause(){web.onPause();super.onPause();}
  @Override protected void onResume(){super.onResume();web.onResume();}
  @Override protected void onDestroy(){web.destroy();super.onDestroy();}

  // El botón B del mando también llega como "atrás": el juego ya lo atiende
  @Override public boolean dispatchKeyEvent(KeyEvent e){return e.getKeyCode()==KeyEvent.KEYCODE_BACK&&(e.getFlags()&KeyEvent.FLAG_FALLBACK)!=0||super.dispatchKeyEvent(e);}
  @Override public void onBackPressed(){web.evaluateJavascript("Tactil.atras()",r->{if(!"true".equals(r))moveTaskToBack(true);});}
}
