import { mkdir, readFile, writeFile } from 'node:fs/promises';

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let manifest = await readFile(manifestPath, 'utf8');

for (const permission of [
  'android.permission.RECORD_AUDIO',
  'android.permission.MODIFY_AUDIO_SETTINGS',
]) {
  if (manifest.includes(`android:name="${permission}"`)) continue;
  const applicationTag = /\s*<application\b/;
  if (!applicationTag.test(manifest)) {
    throw new Error('Android manifest has no <application> element; refusing to modify it.');
  }
  manifest = manifest.replace(
    applicationTag,
    `\n    <uses-permission android:name="${permission}" />\n\n    <application`
  );
}
await writeFile(manifestPath, manifest, 'utf8');

// Capacitor 9 native offline TTS bridge. The Android system voice engine is
// used directly, so word pronunciation does not depend on network/API access.
const javaDir = 'android/app/src/main/java/com/ogrengokids/app';
await mkdir(javaDir, { recursive: true });
await writeFile(`${javaDir}/NativeTtsPlugin.java`, "package com.ogrengokids.app;\n\nimport android.speech.tts.TextToSpeech;\nimport android.speech.tts.UtteranceProgressListener;\nimport java.util.Locale;\nimport java.util.UUID;\nimport java.util.concurrent.ConcurrentHashMap;\nimport com.getcapacitor.JSObject;\nimport com.getcapacitor.Plugin;\nimport com.getcapacitor.PluginCall;\nimport com.getcapacitor.PluginMethod;\nimport com.getcapacitor.annotation.CapacitorPlugin;\n\n@CapacitorPlugin(name = \"NativeTTS\")\npublic class NativeTtsPlugin extends Plugin {\n  private TextToSpeech engine;\n  private boolean ready = false;\n  private final ConcurrentHashMap<String, PluginCall> pending = new ConcurrentHashMap<>();\n\n  @Override\n  public void load() {\n    engine = new TextToSpeech(getContext(), status -> {\n      ready = status == TextToSpeech.SUCCESS;\n      if (ready) {\n        engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {\n          @Override public void onStart(String id) {}\n          @Override public void onDone(String id) {\n            PluginCall call = pending.remove(id);\n            if (call != null) call.resolve();\n          }\n          @Override public void onError(String id) {\n            PluginCall call = pending.remove(id);\n            if (call != null) call.reject(\"Android speech engine could not speak this text.\");\n          }\n        });\n      }\n    });\n  }\n\n  @PluginMethod\n  public void speak(PluginCall call) {\n    String text = call.getString(\"text\", \"\").trim();\n    String language = call.getString(\"lang\", \"en-US\");\n    double rate = call.getDouble(\"rate\", 0.92);\n    double pitch = call.getDouble(\"pitch\", 1.0);\n    if (text.isEmpty()) {\n      call.reject(\"Speech text is empty.\");\n      return;\n    }\n    if (!ready || engine == null) {\n      call.reject(\"Android text-to-speech engine is not ready. Install an English voice in Android Text-to-speech settings.\");\n      return;\n    }\n    Locale locale = Locale.forLanguageTag(language);\n    int languageStatus = engine.setLanguage(locale);\n    if (languageStatus == TextToSpeech.LANG_MISSING_DATA || languageStatus == TextToSpeech.LANG_NOT_SUPPORTED) {\n      call.reject(\"The selected English voice is not installed. Download an English voice in Android Text-to-speech settings.\");\n      return;\n    }\n    engine.setSpeechRate((float) Math.max(0.65, Math.min(1.15, rate)));\n    engine.setPitch((float) Math.max(0.75, Math.min(1.35, pitch)));\n    String id = UUID.randomUUID().toString();\n    pending.put(id, call);\n    int result = engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, id);\n    if (result == TextToSpeech.ERROR) {\n      pending.remove(id);\n      call.reject(\"Android text-to-speech playback failed.\");\n    }\n  }\n\n  @PluginMethod\n  public void stop(PluginCall call) {\n    if (engine != null) engine.stop();\n    for (PluginCall pendingCall : pending.values()) pendingCall.reject(\"Speech stopped.\");\n    pending.clear();\n    call.resolve();\n  }\n\n  @Override\n  protected void handleOnDestroy() {\n    if (engine != null) {\n      engine.stop();\n      engine.shutdown();\n      engine = null;\n    }\n    for (PluginCall call : pending.values()) call.reject(\"Speech engine closed.\");\n    pending.clear();\n  }\n}\n", 'utf8');

const activityPath = `${javaDir}/MainActivity.java`;
const activity = `package com.ogrengokids.app;

import android.os.Bundle;
import android.graphics.Color;
import androidx.core.view.WindowCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(NativeTtsPlugin.class);
    super.onCreate(savedInstanceState);

    // Keep WebView content inside the system bars on Android 15+ as well.
    WindowCompat.setDecorFitsSystemWindows(getWindow(), true);
    getWindow().setStatusBarColor(Color.WHITE);
    getWindow().setNavigationBarColor(Color.WHITE);

    if (bridge != null && bridge.getWebView() != null) {
      bridge.getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    }
  }
}
`;
await writeFile(activityPath, activity, 'utf8');
console.log('Android audio configured: native offline TTS registered; Capacitor BridgeWebChromeClient preserved.');
