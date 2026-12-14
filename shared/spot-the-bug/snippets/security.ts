// Security bugs. Each snippet has exactly one flaw; `bug` is text from the line(s) that count as finding it.
import type { Snippet } from "../types";

export const SECURITY_SNIPPETS: Snippet[] = [
  {
    id: "sec-sqli-fstring",
    kind: "security",
    lang: "python",
    title: "User lookup",
    context: "Looks up a user by the name typed into the search box.",
    code: `
      def find_user(db, username):
          cursor = db.cursor()
          query = f"SELECT id, name, email FROM users WHERE name = '{username}'"
          cursor.execute(query)
          row = cursor.fetchone()
          if row is None:
              return None
          return {"id": row[0], "name": row[1], "email": row[2]}
    `,
    bug: `query = f"SELECT`,
    explanation: "The username is pasted straight into the SQL, so a name like ' OR '1'='1 changes the query (SQL injection). Pass it as a parameter instead.",
    fix: `cursor.execute("SELECT id, name, email FROM users WHERE name = %s", (username,))`,
    cwe: "CWE-89"
  },
  {
    id: "sec-xss-insert-html",
    kind: "security",
    lang: "javascript",
    title: "Comment list",
    context: "Renders the comments visitors posted under an article.",
    code: `
      function renderComments(list, comments) {
        list.replaceChildren();
        for (const c of comments) {
          const item = document.createElement("li");
          const author = document.createElement("strong");
          author.textContent = c.author;
          item.append(author, ": ");
          item.insertAdjacentHTML("beforeend", c.body);
          list.append(item);
        }
      }
    `,
    bug: "insertAdjacentHTML",
    explanation: "The comment body is parsed as HTML, so a comment containing <img src=x onerror=…> runs script for every reader (stored XSS). The author line does it right with textContent.",
    fix: "item.append(c.body);",
    cwe: "CWE-79"
  },
  {
    id: "sec-prototype-pollution",
    kind: "security",
    lang: "javascript",
    title: "Settings merge",
    context: "Deep-merges the JSON a user saves into the default settings.",
    code: `
      function merge(target, source) {
        for (const key of Object.keys(source)) {
          const value = source[key];
          if (value && typeof value === "object") {
            target[key] = merge(target[key] ?? {}, value);
          } else {
            target[key] = value;
          }
        }
        return target;
      }
      // settings = merge(defaults, JSON.parse(req.body))
    `,
    bug: ["for (const key of Object.keys(source))", "target[key] = merge("],
    explanation: "JSON.parse turns \"__proto__\" into a normal key, so merging {\"__proto__\": {\"isAdmin\": true}} writes into Object.prototype and every object in the app gains isAdmin (prototype pollution).",
    fix: `for (const key of Object.keys(source).filter(k => !["__proto__", "constructor", "prototype"].includes(k))) {`,
    cwe: "CWE-1321"
  },
  {
    id: "sec-command-injection",
    kind: "security",
    lang: "python",
    title: "Ping tool",
    context: "Admin page that pings a host to check it's up.",
    code: `
      import subprocess

      def ping(host: str) -> str:
          if not host:
              raise ValueError("host required")
          result = subprocess.run(f"ping -c 1 {host}", shell=True,
                                  capture_output=True, text=True, timeout=5)
          return result.stdout
    `,
    bug: "subprocess.run(",
    explanation: "With shell=True the host goes through a shell, so \"8.8.8.8; cat /etc/passwd\" runs a second command (command injection). Pass an argument list without a shell.",
    fix: `result = subprocess.run(["ping", "-c", "1", "--", host], capture_output=True, text=True, timeout=5)`,
    cwe: "CWE-78"
  },
  {
    id: "sec-strcat-overflow",
    kind: "security",
    lang: "c",
    title: "Greeting",
    context: "Prints a greeting for a name that comes from the network.",
    code: `
      #include <stdio.h>
      #include <string.h>

      void greet(const char *name) {
          char buf[32];
          strcpy(buf, "Hello, ");
          strcat(buf, name);
          puts(buf);
      }
    `,
    bug: "strcat(buf, name);",
    explanation: "strcat doesn't know buf holds only 32 bytes. A name longer than 24 characters writes past the end of the stack buffer (buffer overflow).",
    fix: `snprintf(buf, sizeof buf, "Hello, %s", name);`,
    cwe: "CWE-120"
  },
  {
    id: "sec-off-by-one-bounds",
    kind: "security",
    lang: "c",
    title: "User table",
    context: "Adds a user to a fixed-size table and refuses when it's full.",
    code: `
      #define MAX_USERS 16

      struct user users[MAX_USERS];
      int user_count = 0;

      int add_user(struct user u) {
          if (user_count > MAX_USERS)
              return -1;
          users[user_count++] = u;
          return 0;
      }
    `,
    bug: "if (user_count > MAX_USERS)",
    explanation: "When user_count is 16 the check passes and users[16] is written: one past the end of the array (out-of-bounds write).",
    fix: "if (user_count >= MAX_USERS)",
    cwe: "CWE-787"
  },
  {
    id: "sec-timing-compare",
    kind: "security",
    lang: "python",
    title: "Webhook signature",
    context: "Checks that an incoming webhook was signed with our shared secret.",
    code: `
      import hashlib
      import hmac

      def verify_webhook(secret: bytes, body: bytes, signature: str) -> bool:
          expected = hmac.new(secret, body, hashlib.sha256).hexdigest()
          return expected == signature
    `,
    bug: "return expected == signature",
    explanation: "== stops at the first different character, so response times leak how much of a guessed signature is right (timing attack). Compare in constant time.",
    fix: "return hmac.compare_digest(expected, signature)",
    cwe: "CWE-208"
  },
  {
    id: "sec-jwt-decode",
    kind: "security",
    lang: "javascript",
    title: "Auth middleware",
    context: "Reads the logged-in user from the Bearer token.",
    code: `
      const jwt = require("jsonwebtoken");

      function currentUser(req) {
        const header = req.headers.authorization || "";
        const token = header.replace(/^Bearer /, "");
        const payload = jwt.decode(token);
        if (!payload || payload.exp * 1000 < Date.now()) return null;
        return { id: payload.sub, role: payload.role };
      }
    `,
    bug: "jwt.decode(token)",
    explanation: "jwt.decode only reads the token; it never checks the signature. Anyone can craft a token with role \"admin\".",
    fix: `const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });`,
    cwe: "CWE-347"
  },
  {
    id: "sec-idor-invoice",
    kind: "security",
    lang: "python",
    title: "Invoice download",
    context: "Logged-in customers can view their own invoices.",
    code: `
      @app.get("/invoices/<int:invoice_id>")
      @login_required
      def get_invoice(invoice_id):
          invoice = Invoice.query.get_or_404(invoice_id)
          return jsonify(invoice.to_dict())
    `,
    bug: "Invoice.query.get_or_404(invoice_id)",
    explanation: "Any logged-in user can read any invoice by changing the number in the URL; nothing checks who owns it (insecure direct object reference).",
    fix: "invoice = Invoice.query.filter_by(id=invoice_id, owner_id=current_user.id).first_or_404()",
    cwe: "CWE-639"
  },
  {
    id: "sec-open-redirect",
    kind: "security",
    lang: "javascript",
    title: "Login redirect",
    context: "After logging in, sends the user back to the page they came from.",
    code: `
      app.post("/login", async (req, res) => {
        const user = await authenticate(req.body.email, req.body.password);
        if (!user) return res.status(401).render("login", { error: "Wrong email or password" });
        await regenerateSession(req);
        req.session.userId = user.id;
        const next = req.query.next || "/dashboard";
        res.redirect(next);
      });
    `,
    bug: ["const next = req.query.next", "res.redirect(next)"],
    explanation: "?next=https://evil.example sends freshly logged-in users to an attacker's look-alike site (open redirect). Only allow paths on your own site.",
    fix: `const next = /^\\/(?!\\/)/.test(req.query.next ?? "") ? req.query.next : "/dashboard";`,
    cwe: "CWE-601"
  },
  {
    id: "sec-yaml-load",
    kind: "security",
    lang: "python",
    title: "Theme settings",
    context: "Reads a settings file that users upload with their theme.",
    code: `
      import yaml

      def load_settings(path):
          with open(path, encoding="utf-8") as f:
              data = yaml.load(f, Loader=yaml.Loader)
          return {
              "theme": data.get("theme", "dark"),
              "language": data.get("language", "en"),
          }
    `,
    bug: "yaml.load(f, Loader=yaml.Loader)",
    explanation: "The full YAML loader can build arbitrary Python objects, so an uploaded file with !!python/object/apply runs code on the server (unsafe deserialization).",
    fix: "data = yaml.safe_load(f)",
    cwe: "CWE-502"
  },
  {
    id: "sec-md5-password",
    kind: "security",
    lang: "php",
    title: "Sign-up",
    context: "Stores a new account's password.",
    code: `
      function register(PDO $db, string $email, string $password): void {
          $hash = md5($password);
          $stmt = $db->prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)");
          $stmt->execute([$email, $hash]);
      }
    `,
    bug: "md5($password)",
    explanation: "MD5 is fast and unsalted: a leaked table is cracked in minutes with a GPU or a lookup table. Use a slow, salted password hash.",
    fix: "$hash = password_hash($password, PASSWORD_DEFAULT);",
    cwe: "CWE-916"
  },
  {
    id: "sec-cookie-httponly",
    kind: "security",
    lang: "javascript",
    title: "Session cookie",
    context: "Configures the login session for an Express app.",
    code: `
      app.use(session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
          httpOnly: false,
          secure: true,
          sameSite: "lax",
          maxAge: 1000 * 60 * 60 * 8,
        },
      }));
    `,
    bug: "httpOnly: false",
    explanation: "Without HttpOnly, page scripts can read the session cookie, so any XSS bug becomes a full account takeover.",
    fix: "httpOnly: true,",
    cwe: "CWE-1004"
  },
  {
    id: "sec-mass-assignment",
    kind: "security",
    lang: "javascript",
    title: "Edit profile",
    context: "Lets users change their display name and bio.",
    code: `
      app.patch("/api/profile", requireLogin, async (req, res) => {
        const user = await User.findById(req.session.userId);
        Object.assign(user, req.body);
        await user.save();
        res.json({ name: user.name, bio: user.bio });
      });
    `,
    bug: "Object.assign(user, req.body)",
    explanation: "Every field in the request is copied onto the user, so sending {\"role\": \"admin\"} or {\"credits\": 99999} just works (mass assignment).",
    fix: "Object.assign(user, { name: req.body.name, bio: req.body.bio });",
    cwe: "CWE-915"
  },
  {
    id: "sec-insecure-random",
    kind: "security",
    lang: "java",
    title: "Password reset token",
    context: "Generates the token in a password-reset link.",
    code: `
      import java.util.Random;

      public class ResetTokens {
          private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
          private final Random random = new Random();

          public String newToken() {
              StringBuilder sb = new StringBuilder(24);
              for (int i = 0; i < 24; i++) {
                  sb.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
              }
              return sb.toString();
          }
      }
    `,
    bug: ["import java.util.Random;", "private final Random random = new Random();"],
    explanation: "java.util.Random is predictable: after seeing a few tokens an attacker can compute the next ones and reset other people's passwords. Use SecureRandom.",
    fix: "private final SecureRandom random = new SecureRandom();",
    cwe: "CWE-338"
  },
  {
    id: "sec-tls-skip-verify",
    kind: "security",
    lang: "go",
    title: "HTTP client",
    context: "Shared client for calling the payment provider's API.",
    code: `
      func newClient() *http.Client {
          return &http.Client{
              Timeout: 10 * time.Second,
              Transport: &http.Transport{
                  TLSClientConfig: &tls.Config{InsecureSkipVerify: true},
                  MaxIdleConns:    10,
              },
          }
      }
    `,
    bug: "InsecureSkipVerify: true",
    explanation: "Certificate checks are off, so anyone on the network path can impersonate the payment provider and read or change the traffic (man-in-the-middle).",
    fix: "TLSClientConfig: &tls.Config{MinVersion: tls.VersionTLS12},",
    cwe: "CWE-295"
  },
  {
    id: "sec-tar-extractall",
    kind: "security",
    lang: "python",
    title: "Theme installer",
    context: "Unpacks a theme archive that a user uploaded.",
    code: `
      import pathlib
      import tarfile

      def install_theme(upload_path: str, themes_dir: str) -> None:
          dest = pathlib.Path(themes_dir)
          dest.mkdir(parents=True, exist_ok=True)
          with tarfile.open(upload_path) as tar:
              tar.extractall(dest)
    `,
    bug: "tar.extractall(dest)",
    explanation: "Archive entries like ../../home/app/.ssh/authorized_keys or symlinks are extracted outside the themes folder (path traversal, a.k.a. Zip Slip).",
    fix: `tar.extractall(dest, filter="data")`,
    cwe: "CWE-22"
  },
  {
    id: "sec-cors-reflect",
    kind: "security",
    lang: "javascript",
    title: "CORS headers",
    context: "Lets the company's own front-end call this API with cookies.",
    code: `
      app.use((req, res, next) => {
        const origin = req.headers.origin;
        res.setHeader("Access-Control-Allow-Origin", origin || "*");
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST");
        next();
      });
    `,
    bug: `"Access-Control-Allow-Origin", origin`,
    explanation: "Every origin is echoed back and credentials are allowed, so any website can make logged-in requests to this API and read the answers.",
    fix: `if (ALLOWED_ORIGINS.includes(origin)) res.setHeader("Access-Control-Allow-Origin", origin);`,
    cwe: "CWE-942"
  },
  {
    id: "sec-hardcoded-keys",
    kind: "security",
    lang: "python",
    title: "S3 client",
    context: "Creates the client used to upload invoices to S3.",
    code: `
      import os
      import boto3

      def s3_client():
          return boto3.client(
              "s3",
              region_name=os.environ.get("AWS_REGION", "eu-west-1"),
              aws_access_key_id="AKIAIOSFODNN7EXAMPLE",
              aws_secret_access_key="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
          )
    `,
    bug: ["aws_access_key_id=", "aws_secret_access_key="],
    explanation: "The keys are in the source code, so everyone with repo access (and every leak of it) gets them. Let boto3 read credentials from the environment or an IAM role.",
    fix: "return boto3.client(\"s3\", region_name=os.environ.get(\"AWS_REGION\", \"eu-west-1\"))",
    cwe: "CWE-798"
  },
  {
    id: "sec-format-string",
    kind: "security",
    lang: "c",
    title: "Login log",
    context: "Logs each login with the username the client sent.",
    code: `
      #include <stdio.h>

      void log_login(const char *user) {
          char line[128];
          snprintf(line, sizeof line, "login: %s\\n", user);
          printf(line);
      }
    `,
    bug: "printf(line);",
    explanation: "The username ends up as the format string, so a name like %x%x%n reads or writes memory (format string attack).",
    fix: `fputs(line, stdout);`,
    cwe: "CWE-134"
  },
  {
    id: "sec-malloc-overflow",
    kind: "security",
    lang: "c",
    title: "Array allocator",
    context: "Allocates a zeroed array of `count` items; count comes from a file header.",
    code: `
      #include <stdlib.h>
      #include <string.h>

      void *alloc_items(size_t count, size_t size) {
          if (count == 0 || size == 0)
              return NULL;
          void *p = malloc(count * size);
          if (!p)
              return NULL;
          memset(p, 0, count * size);
          return p;
      }
    `,
    bug: "malloc(count * size)",
    explanation: "count * size can wrap around to a small number, so a huge count gets a tiny buffer and later writes overflow it (integer overflow). calloc checks the multiplication.",
    fix: "void *p = calloc(count, size);",
    cwe: "CWE-190"
  },
  {
    id: "sec-php-include",
    kind: "security",
    lang: "php",
    title: "Page router",
    context: "Shows pages/home.php, pages/about.php or pages/contact.php.",
    code: `
      <?php
      $page = $_GET['page'] ?? 'home';

      include __DIR__ . '/partials/header.php';
      include __DIR__ . '/pages/' . $page . '.php';
      include __DIR__ . '/partials/footer.php';
    `,
    bug: "'/pages/' . $page",
    explanation: "?page=../../config includes any .php file on the server, and on some setups other files too (local file inclusion). Check the page against a list.",
    fix: "include __DIR__ . '/pages/' . (in_array($page, ['home', 'about', 'contact'], true) ? $page : 'home') . '.php';",
    cwe: "CWE-98"
  },
  {
    id: "sec-rust-get-unchecked",
    kind: "security",
    lang: "rust",
    title: "Slot reader",
    context: "Returns a value from a table; the index comes from a network packet.",
    code: `
      fn read_slot(slots: &[u32], index: usize) -> u32 {
          if slots.is_empty() {
              return 0;
          }
          unsafe { *slots.get_unchecked(index) }
      }
    `,
    bug: "get_unchecked(index)",
    explanation: "get_unchecked skips the bounds check, so an index past the end reads whatever memory follows (out-of-bounds read).",
    fix: "slots.get(index).copied().unwrap_or(0)",
    cwe: "CWE-125"
  },
  {
    id: "sec-path-combine",
    kind: "security",
    lang: "csharp",
    title: "Export download",
    context: "Downloads a report from the exports folder by file name.",
    code: `
      public IActionResult Download(string name)
      {
          var baseDir = Path.Combine(_env.ContentRootPath, "exports");
          var fullPath = Path.Combine(baseDir, name);
          if (!System.IO.File.Exists(fullPath))
              return NotFound();
          return PhysicalFile(fullPath, "application/octet-stream");
      }
    `,
    bug: "var fullPath = Path.Combine(baseDir, name);",
    explanation: "name=../appsettings.json walks out of the folder, and an absolute name like C:\\secrets.txt makes Path.Combine ignore baseDir entirely (path traversal).",
    fix: "var fullPath = Path.GetFullPath(Path.Combine(baseDir, name)); if (!fullPath.StartsWith(baseDir + Path.DirectorySeparatorChar)) return NotFound();",
    cwe: "CWE-22"
  },
  {
    id: "sec-pg-superuser",
    kind: "security",
    lang: "sql",
    title: "App database role",
    context: "A least-privilege PostgreSQL role for the web shop.",
    code: `
      CREATE ROLE shop_app LOGIN PASSWORD :'app_password';
      GRANT CONNECT ON DATABASE shop TO shop_app;
      GRANT USAGE ON SCHEMA public TO shop_app;
      GRANT SELECT, INSERT, UPDATE ON orders TO shop_app;
      GRANT SELECT ON products TO shop_app;
      ALTER ROLE shop_app SUPERUSER;
    `,
    bug: "SUPERUSER",
    explanation: "SUPERUSER bypasses every permission above, so a single SQL injection in the shop can read every database and even run programs on the server.",
    fix: "-- (remove the line: the grants above are all the app needs)",
    cwe: "CWE-250"
  },
  {
    id: "sec-csrf-get-delete",
    kind: "security",
    lang: "python",
    title: "Delete account",
    context: "The button on the settings page that deletes your account.",
    code: `
      @app.route("/account/delete", methods=["GET", "POST"])
      @login_required
      def delete_account():
          current_user.delete()
          logout_user()
          return redirect(url_for("goodbye"))
    `,
    bug: `methods=["GET", "POST"]`,
    explanation: "Accepting GET means <img src=\"https://site/account/delete\"> on any page deletes the visitor's account (cross-site request forgery). Use POST with a CSRF token.",
    fix: `@app.route("/account/delete", methods=["POST"])`,
    cwe: "CWE-352"
  },
  {
    id: "sec-gcm-fixed-nonce",
    kind: "security",
    lang: "python",
    title: "Encrypt a message",
    context: "Encrypts messages with AES-GCM before storing them.",
    code: `
      from Crypto.Cipher import AES

      def encrypt(key: bytes, data: bytes) -> bytes:
          cipher = AES.new(key, AES.MODE_GCM, nonce=b"\\x00" * 12)
          ciphertext, tag = cipher.encrypt_and_digest(data)
          return cipher.nonce + tag + ciphertext
    `,
    bug: "nonce=b",
    explanation: "Reusing the same nonce with one key breaks GCM: XOR-ing two ciphertexts reveals the plaintexts, and attackers can forge tags. Every message needs a fresh random nonce.",
    fix: "cipher = AES.new(key, AES.MODE_GCM, nonce=get_random_bytes(12))",
    cwe: "CWE-323"
  }
];
