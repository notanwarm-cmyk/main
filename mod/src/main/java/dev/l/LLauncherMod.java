package dev.l;

import net.fabricmc.api.ClientModInitializer;
import net.minecraft.client.MinecraftClient;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.*;

public class LLauncherMod implements ClientModInitializer {
    public static final Set<String> USERS = ConcurrentHashMap.newKeySet();

    @Override
    public void onInitializeClient() {
        String api = System.getProperty("llauncher.api");
        if (api == null || api.isEmpty()) return;
        String me0 = System.getProperty("llauncher.user");
        HttpClient http = HttpClient.newHttpClient();
        Thread t = new Thread(() -> {
            while (true) {
                try {
                    String me = (me0 != null && !me0.isEmpty()) ? me0 : MinecraftClient.getInstance().getSession().getUsername();
                    http.send(HttpRequest.newBuilder(URI.create(api + "/ping"))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString("{\"name\":\"" + me + "\"}"))
                        .timeout(Duration.ofSeconds(8)).build(), HttpResponse.BodyHandlers.discarding());
                    String body = http.send(HttpRequest.newBuilder(URI.create(api + "/online"))
                        .timeout(Duration.ofSeconds(8)).build(), HttpResponse.BodyHandlers.ofString()).body();
                    Set<String> s = new HashSet<>();
                    Matcher m = Pattern.compile("\"([^\"]+)\"").matcher(body);
                    while (m.find()) s.add(m.group(1).toLowerCase());
                    s.add(me.toLowerCase());
                    USERS.clear();
                    USERS.addAll(s);
                } catch (Exception ignored) {}
                try { Thread.sleep(30000); } catch (InterruptedException e) { return; }
            }
        }, "LLauncher-Registry");
        t.setDaemon(true);
        t.start();
    }
}
