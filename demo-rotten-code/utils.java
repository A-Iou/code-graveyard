// utils.java — ancient relic
public class Utils {
    // HACK: magic number, don't ask
    static final int TIMEOUT = 9999;

    public static String format(String s) {
        // TODO: handle null properly
        return s.trim();
    }

    public static int ghostMethod(int x) {
        // nobody calls this
        return x + 1;
    }

    public static void log(String msg) {
        System.out.println("DEBUG: " + msg); // debug leftover
    }

    public static void risky() throws Exception {
        throw new Exception("something went wrong");
    }
}
