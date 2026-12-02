// Built-in demo codebase — deliberately rotten so the graveyard is never empty.
window.CGDemo = {
  "demo/payment.js": `// payment.js — a cursed payment processor
var config = { timeout: 30 };

function validateCard(card) {
  // TODO: this accepts literally anything, fix before launch
  return card != null;
}

function unusedLegacyGateway() {
  // FIXME: nobody calls this anymore, safe to delete... in 2019
  console.log("charging card");
  return true;
}

function processPayment(amount, card) {
  if (!validateCard(card)) {
    throw new Error("bad card");
  }
  debugger; // HACK: left in by intern
  var fee = amount * 0.03;
  // TODO: rounding is wrong for JPY
  return amount + fee;
}

function neverCalledHelper(x) {
  return x * 2;
}

module.exports = { processPayment };
`,
  "demo/user_service.py": `# user_service.py — haunted by a thousand TODOs
import hashlib

def get_user(uid):
    # TODO: add caching, this hits DB every time
    raise NotImplementedError("wire up the real DB")

def legacy_hash(password):
    # FIXME: MD5 is not secure, why is this still here?
    return hashlib.md5(password.encode()).hexdigest()

def send_welcome_email(user):
    print("sending email to", user)  # debug leftover
    return True

def dead_function_that_nobody_uses():
    # TODO: remove me
    return 42

def login(user, password):
    h = legacy_hash(password)
    if not user:
        raise ValueError("no user")
    return h
`,
  "demo/utils.java": `// utils.java — ancient relic
public class Utils {
    // HACK: magic number, don't ask
    static final int TIMEOUT = 9999;

    public static String format(String s) {
        // TODO: handle null properly
        return s.trim();
    }

    public static int ghostMethod(int x) {
        return x + 1;
    }

    public static void log(String msg) {
        System.out.println("DEBUG: " + msg); // debug leftover
    }

    public static void risky() throws Exception {
        throw new Exception("something went wrong");
    }
}
`,
  "demo/order.go": `package order

// TODO: add retry with backoff
func Create(o Order) error {
    if o.Total <= 0 {
        throw new Error("bad total")
    }
    debugger
    return nil
}

func unusedFormatter(x string) string {
    return x
}
`,
  "demo/cache.ts": `// cache.ts
export function get(key: string) {
  // FIXME: no eviction policy, memory leak waiting to happen
  console.log("cache miss", key)
  throw new Error("not implemented")
}

function neverUsed() {
  return 1
}
`
};
