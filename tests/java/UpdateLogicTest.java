package com.flavio26.cookie;

/** Pruebas de UpdateLogic con el JDK normal (sin Android). Ejecuta: python tests/updater_logic.py */
public final class UpdateLogicTest {
    static int fails = 0;
    static void ok(boolean c, String m) { System.out.println((c ? "ok   " : "FALLO ") + m); if (!c) fails++; }
    public static void main(String[] a) {
        ok(UpdateLogic.isNewer("v1.1.0", "1.0.0"), "1.1.0 > 1.0.0");
        ok(UpdateLogic.isNewer("v1.10.0", "1.9.9"), "1.10.0 > 1.9.9 (numérico, no texto)");
        ok(UpdateLogic.isNewer("v2.0.0", "1.99.99"), "2.0.0 > 1.99.99");
        ok(!UpdateLogic.isNewer("v1.1.0", "1.1.0"), "misma versión no actualiza");
        ok(!UpdateLogic.isNewer("v1.0.9", "1.1.0"), "versión vieja no actualiza");
        ok(!UpdateLogic.isNewer("basura", "1.1.0"), "tag inválido no actualiza");
        ok(UpdateLogic.isNewer("v1.2", "1.1.5"), "1.2 > 1.1.5");
        ok(UpdateLogic.trustedUrl("https://github.com/flavio26/cookie-cat/releases/download/v1.2.0/Cookie-1.2.0.apk"), "URL propia aceptada");
        ok(!UpdateLogic.trustedUrl("http://github.com/flavio26/cookie-cat/releases/download/v1.2.0/Cookie-1.2.0.apk"), "HTTP rechazado");
        ok(!UpdateLogic.trustedUrl("https://github.com/otro/cookie-cat/releases/download/v1/x.apk"), "otro repo rechazado");
        ok(!UpdateLogic.trustedUrl("https://github.com/flavio26/cookie-cat/releases/download/../../evil.apk"), "ruta con .. rechazada");
        String sums = "2B672DF0A8E6B2D5B840B223059114CCB8B0A55BBBD1B045183BACFDDAB476E8  Cookie-1.0.0.apk\nabc  otro.txt\n";
        ok("2b672df0a8e6b2d5b840b223059114ccb8b0a55bbbd1b045183bacfddab476e8".equals(UpdateLogic.expectedSha(sums, "Cookie-1.0.0.apk")), "lee la huella del APK");
        ok(UpdateLogic.expectedSha(sums, "Cookie-9.apk") == null, "sin huella -> null");
        ok(UpdateLogic.hex(new byte[] {0, 15, (byte) 255}).equals("000fff"), "hex");
        ok(UpdateLogic.notes(new String(new char[900]).replace('\0', 'x')).length() == 448, "notas recortadas");
        if (fails > 0) { System.out.println(fails + " fallos"); System.exit(1); }
        System.out.println("OK");
    }
}
