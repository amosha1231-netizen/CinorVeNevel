package com.cinorvenevel.app;

import android.Manifest;
import android.content.Intent;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;

/**
 * Lets the web page keep the microphone and the audio alive while the app is in the background.
 * Android only lets an app record in the background when a foreground service (with a notification) is running.
 * The page calls start() once the microphone is open and stop() when the user stops.
 */
@CapacitorPlugin(
    name = "BackgroundAudio",
    permissions = { @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS }) }
)
public class BackgroundAudioPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        try {
            Intent i = new Intent(getContext(), BackgroundAudioService.class);
            ContextCompat.startForegroundService(getContext(), i);
            call.resolve(new JSObject().put("running", true));
        } catch (Exception e) {
            call.reject("לא הצלחתי להפעיל שירות רקע: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), BackgroundAudioService.class));
        call.resolve(new JSObject().put("running", false));
    }

    /** Android 13+ asks before showing the notification the service needs; the service still runs if the user declines. */
    @PluginMethod
    public void askNotifications(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != com.getcapacitor.PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "notifDone");
        } else {
            call.resolve();
        }
    }

    @com.getcapacitor.annotation.PermissionCallback
    private void notifDone(PluginCall call) {
        call.resolve();
    }
}
