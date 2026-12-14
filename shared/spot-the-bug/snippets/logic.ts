// Logic bugs: code that runs, but does the wrong thing. One flaw per snippet.
import type { Snippet } from "../types";

export const LOGIC_SNIPPETS: Snippet[] = [
  {
    id: "log-mutable-default",
    kind: "logic",
    lang: "python",
    title: "Tagging",
    context: "Adds a tag to an item. Each item should get its own tag list.",
    code: `
      def add_tag(item, tag, tags=[]):
          tags.append(tag)
          item["tags"] = tags
          return item

      a = add_tag({"name": "a"}, "red")
      b = add_tag({"name": "b"}, "blue")   # b["tags"] == ["red", "blue"]?!
    `,
    bug: "def add_tag(item, tag, tags=[]):",
    explanation: "The default list is created once, when the function is defined, so every call without tags shares (and grows) the same list.",
    fix: "def add_tag(item, tag, tags=None):  # then: tags = [] if tags is None else tags"
  },
  {
    id: "log-float-cents",
    kind: "logic",
    lang: "javascript",
    title: "Cart total",
    context: "Prices are in euros (e.g. 19.99). The payment API wants a whole number of cents.",
    code: `
      function totalInCents(items) {
        let total = 0;
        for (const item of items) {
          total += item.price * item.quantity;
        }
        return total * 100;
      }
    `,
    bug: ["total += item.price * item.quantity;", "return total * 100;"],
    explanation: "Floating point can't store 19.99 exactly, so the result is 1998.9999999999998 instead of 1999 and the payment API rejects it. Convert each price to whole cents first.",
    fix: "total += Math.round(item.price * 100) * item.quantity;  // and return total"
  },
  {
    id: "log-loop-lte",
    kind: "logic",
    lang: "java",
    title: "Sum",
    context: "Adds up all the values in an array.",
    code: `
      static int sum(int[] values) {
          int total = 0;
          for (int i = 0; i <= values.length; i++) {
              total += values[i];
          }
          return total;
      }
    `,
    bug: "i <= values.length",
    explanation: "Valid indexes run from 0 to length - 1. With <= the last iteration reads values[length] and throws ArrayIndexOutOfBoundsException.",
    fix: "for (int i = 0; i < values.length; i++) {"
  },
  {
    id: "log-async-foreach",
    kind: "logic",
    lang: "javascript",
    title: "Reminder emails",
    context: "Sends every user a reminder, then reports how many went out.",
    code: `
      async function sendReminders(users) {
        let sent = 0;
        users.forEach(async (user) => {
          await mailer.send(user.email, "Your trial ends tomorrow");
          sent++;
        });
        console.log(\`Sent \${sent} reminders\`);
        return sent;
      }
    `,
    bug: "users.forEach(async",
    explanation: "forEach doesn't wait for async callbacks, so the function logs and returns 0 before any email is sent, and send errors go unhandled.",
    fix: "for (const user of users) {"
  },
  {
    id: "log-var-closure",
    kind: "logic",
    lang: "javascript",
    title: "Tab buttons",
    context: "Clicking the n-th button should open the n-th tab.",
    code: `
      function attachHandlers(buttons) {
        for (var i = 0; i < buttons.length; i++) {
          buttons[i].addEventListener("click", function () {
            selectTab(i);
          });
        }
      }
    `,
    bug: "for (var i = 0;",
    explanation: "var gives the whole function one shared i. By the time anyone clicks, the loop has finished and every button calls selectTab(buttons.length).",
    fix: "for (let i = 0; i < buttons.length; i++) {"
  },
  {
    id: "log-floor-division",
    kind: "logic",
    lang: "python",
    title: "Average rating",
    context: "Shows a product's average star rating, e.g. 4.5.",
    code: `
      def average_rating(ratings: list[int]) -> float:
          if not ratings:
              return 0.0
          return sum(ratings) // len(ratings)
    `,
    bug: "sum(ratings) // len(ratings)",
    explanation: "// is floor division: ratings of 4 and 5 average to 4, not 4.5.",
    fix: "return sum(ratings) / len(ratings)"
  },
  {
    id: "log-java-string-eq",
    kind: "logic",
    lang: "java",
    title: "Admin check",
    context: "Roles are loaded from the database as strings.",
    code: `
      public boolean isAdmin(User user) {
          String role = user.getRole();
          return role != null && role == "admin";
      }
    `,
    bug: `role == "admin"`,
    explanation: "== compares object identity, not text. A role string read from the database is a different object than the literal, so real admins get false.",
    fix: `return "admin".equals(user.getRole());`
  },
  {
    id: "log-go-nil-map",
    kind: "logic",
    lang: "go",
    title: "Word counter",
    context: "Counts how often each word appears.",
    code: `
      type Counter struct {
          counts map[string]int
      }

      func (c *Counter) Add(word string) {
          c.counts[word]++
      }

      func main() {
          var c Counter
          c.Add("hello")
          fmt.Println(c.counts)
      }
    `,
    bug: ["var c Counter", "c.counts[word]++"],
    explanation: "The zero value of a map is nil. Reading from it works, but writing panics: \"assignment to entry in nil map\".",
    fix: "c := Counter{counts: map[string]int{}}"
  },
  {
    id: "log-go-defer-loop",
    kind: "logic",
    lang: "go",
    title: "Batch import",
    context: "Processes thousands of files one after another.",
    code: `
      func processAll(paths []string) error {
          for _, p := range paths {
              f, err := os.Open(p)
              if err != nil {
                  return err
              }
              defer f.Close()
              if err := process(f); err != nil {
                  return err
              }
          }
          return nil
      }
    `,
    bug: "defer f.Close()",
    explanation: "defer runs when the function returns, not at the end of each loop pass, so every file stays open until the end and a big batch fails with \"too many open files\".",
    fix: "err = process(f); f.Close()  // close inside the loop (or move the body into its own function)"
  },
  {
    id: "log-sql-not-in-null",
    kind: "logic",
    lang: "sql",
    title: "Customers without orders",
    context: "orders.customer_id is NULL for guest checkouts.",
    code: `
      -- Customers who have never placed an order
      SELECT c.id, c.name
      FROM customers c
      WHERE c.id NOT IN (SELECT o.customer_id FROM orders o);
    `,
    bug: "NOT IN",
    explanation: "If the subquery returns a single NULL, x NOT IN (…, NULL) is never true, so the query returns no customers at all as soon as one guest order exists.",
    fix: "WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);"
  },
  {
    id: "log-sql-count-star",
    kind: "logic",
    lang: "sql",
    title: "Orders per customer",
    context: "Lists every customer with their number of orders (0 if none).",
    code: `
      SELECT c.name, COUNT(*) AS order_count
      FROM customers c
      LEFT JOIN orders o ON o.customer_id = c.id
      GROUP BY c.id, c.name
      ORDER BY order_count DESC;
    `,
    bug: "COUNT(*)",
    explanation: "A customer without orders still produces one joined row (with NULLs), and COUNT(*) counts it: they show 1 order instead of 0.",
    fix: "SELECT c.name, COUNT(o.id) AS order_count"
  },
  {
    id: "log-js-getmonth",
    kind: "logic",
    lang: "javascript",
    title: "Date format",
    context: "Formats a date as DD/MM/YYYY.",
    code: `
      function formatDate(d) {
        const day = String(d.getDate()).padStart(2, "0");
        const month = String(d.getMonth()).padStart(2, "0");
        return \`\${day}/\${month}/\${d.getFullYear()}\`;
      }
    `,
    bug: "d.getMonth()",
    explanation: "getMonth() counts from 0, so January prints as 00 and December as 11.",
    fix: `const month = String(d.getMonth() + 1).padStart(2, "0");`
  },
  {
    id: "log-list-multiply",
    kind: "logic",
    lang: "python",
    title: "Game board",
    context: "Creates an empty size × size grid.",
    code: `
      def new_board(size):
          row = [0] * size
          return [row] * size

      board = new_board(3)
      board[0][0] = 1   # sets the first cell of every row
    `,
    bug: "return [row] * size",
    explanation: "Multiplying a list copies the reference, not the row: all rows are the same list object, so changing one changes them all.",
    fix: "return [[0] * size for _ in range(size)]"
  },
  {
    id: "log-remove-while-iterating",
    kind: "logic",
    lang: "python",
    title: "Remove inactive users",
    context: "Drops every inactive user from the list.",
    code: `
      def remove_inactive(users: list[dict]) -> list[dict]:
          for user in users:
              if not user["active"]:
                  users.remove(user)
          return users
    `,
    bug: ["for user in users:", "users.remove(user)"],
    explanation: "Removing from a list while looping over it shifts the remaining items left, so the item right after each removed one is skipped. Two inactive users in a row: one survives.",
    fix: `return [u for u in users if u["active"]]`
  },
  {
    id: "log-binary-search",
    kind: "logic",
    lang: "java",
    title: "Binary search",
    context: "Finds target in a sorted array, or returns -1.",
    code: `
      static int indexOf(int[] sorted, int target) {
          int lo = 0, hi = sorted.length - 1;
          while (lo <= hi) {
              int mid = lo + (hi - lo) / 2;
              if (sorted[mid] == target) return mid;
              if (sorted[mid] < target) lo = mid;
              else hi = mid - 1;
          }
          return -1;
      }
    `,
    bug: "lo = mid;",
    explanation: "When lo and hi are next to each other, mid equals lo, and lo = mid changes nothing: the loop spins forever.",
    fix: "if (sorted[mid] < target) lo = mid + 1;"
  },
  {
    id: "log-map-parseint",
    kind: "logic",
    lang: "typescript",
    title: "Port list",
    context: "Parses \"80, 443, 8080\" into [80, 443, 8080].",
    code: `
      function parsePorts(csv: string): number[] {
        return csv
          .split(",")
          .map(s => s.trim())
          .filter(s => s.length > 0)
          .map(parseInt);
      }
    `,
    bug: ".map(parseInt)",
    explanation: "map passes (value, index), and parseInt reads the index as the radix: parseInt(\"443\", 1) is NaN, parseInt(\"8080\", 2) is NaN. The result is [80, NaN, NaN].",
    fix: ".map(s => parseInt(s, 10));"
  },
  {
    id: "log-js-sort-numbers",
    kind: "logic",
    lang: "javascript",
    title: "High scores",
    context: "Returns the n highest scores, best first.",
    code: `
      function topScores(scores, n) {
        return [...scores]
          .sort()
          .reverse()
          .slice(0, n);
      }
      // topScores([90, 100, 85], 2)
    `,
    bug: ".sort()",
    explanation: "sort() without a compare function sorts as text, so \"100\" comes before \"85\" and \"90\": the result is [90, 85], not [100, 90].",
    fix: ".sort((a, b) => a - b)"
  },
  {
    id: "log-c-sizeof-pointer",
    kind: "logic",
    lang: "c",
    title: "Reset player name",
    context: "Clears a player's 64-byte name field.",
    code: `
      #include <string.h>

      #define NAME_LEN 64

      struct player {
          char name[NAME_LEN];
          int score;
      };

      void reset_name(char *name) {
          memset(name, 0, sizeof(name));
      }
    `,
    bug: "sizeof(name)",
    explanation: "Inside the function name is a pointer, so sizeof(name) is 8 (the pointer's size), not 64. Only the first 8 bytes are cleared.",
    fix: "memset(name, 0, NAME_LEN);"
  },
  {
    id: "log-c-assign-in-if",
    kind: "logic",
    lang: "c",
    title: "Quota check",
    context: "Returns 1 when the user has used their whole quota.",
    code: `
      int quota_reached(int used, int limit) {
          if (used = limit) {
              return 1;
          }
          return 0;
      }
    `,
    bug: "used = limit",
    explanation: "= assigns instead of comparing, so the condition is just limit: every user with a non-zero limit is reported as over quota.",
    fix: "if (used >= limit) {"
  },
  {
    id: "log-rust-underflow",
    kind: "logic",
    lang: "rust",
    title: "Remaining budget",
    context: "Shows how much of the monthly budget is left (0 when overspent).",
    code: `
      fn remaining(budget: u32, spent: u32) -> u32 {
          budget - spent
      }

      fn main() {
          println!("{}", remaining(100, 120));
      }
    `,
    bug: "budget - spent",
    explanation: "u32 can't go below zero: overspending panics with \"attempt to subtract with overflow\" in debug builds and wraps to about 4.29 billion in release builds.",
    fix: "budget.saturating_sub(spent)"
  },
  {
    id: "log-csharp-replace",
    kind: "logic",
    lang: "csharp",
    title: "URL slug",
    context: "Turns \"Hello World\" into \"hello-world\".",
    code: `
      public static string Slugify(string title)
      {
          var slug = title.Trim().ToLowerInvariant();
          slug.Replace(" ", "-");
          return slug;
      }
    `,
    bug: `slug.Replace(" ", "-");`,
    explanation: "Strings are immutable: Replace returns a new string, and this code throws it away. The slug still contains spaces.",
    fix: `slug = slug.Replace(" ", "-");`
  },
  {
    id: "log-bash-gt",
    kind: "logic",
    lang: "bash",
    title: "Queue alert",
    context: "Warns when more than 10 jobs are waiting.",
    code: `
      #!/usr/bin/env bash
      count=$(ls /var/spool/jobs | wc -l)
      if [ "$count" > 10 ]; then
        echo "Queue is backing up: $count jobs"
      fi
    `,
    bug: `[ "$count" > 10 ]`,
    explanation: "Inside [ ], > is a redirect: it creates a file named 10 and the test is always true. Numbers are compared with -gt.",
    fix: `if [ "$count" -gt 10 ]; then`
  },
  {
    id: "log-bash-empty-var",
    kind: "logic",
    lang: "bash",
    title: "Build cleanup",
    context: "Usage: cleanup.sh <project-name>. Deletes that project's build output.",
    code: `
      #!/usr/bin/env bash
      set -eo pipefail

      project=$1
      workspace="/srv/builds/$project"

      echo "Cleaning $workspace"
      rm -rf "$workspace"/*
    `,
    bug: ["project=$1", "set -eo pipefail"],
    explanation: "Run without an argument, project is empty and workspace becomes /srv/builds/, so the script wipes every project's builds. Fail when the argument is missing.",
    fix: "project=${1:?usage: cleanup.sh <project-name>}"
  },
  {
    id: "log-php-strpos",
    kind: "logic",
    lang: "php",
    title: "Admin area",
    context: "Returns true for any path under /admin.",
    code: `
      function isAdminPath(string $path): bool {
          if (strpos($path, '/admin')) {
              return true;
          }
          return false;
      }
    `,
    bug: "if (strpos($path, '/admin'))",
    explanation: "For /admin/users strpos returns 0 (found at the start), and 0 is falsy, so exactly the paths that start with /admin return false.",
    fix: "return str_starts_with($path, '/admin');"
  },
  {
    id: "log-ts-falsy-zero",
    kind: "logic",
    lang: "typescript",
    title: "Price label",
    context: "Shows the price, or \"Price on request\" when there is none.",
    code: `
      function displayPrice(price?: number): string {
        if (!price) {
          return "Price on request";
        }
        return \`€\${price.toFixed(2)}\`;
      }
    `,
    bug: "if (!price)",
    explanation: "0 is falsy too, so free items show \"Price on request\" instead of €0.00.",
    fix: "if (price === undefined) {"
  },
  {
    id: "log-java-integer-eq",
    kind: "logic",
    lang: "java",
    title: "Fully reserved",
    context: "True when every item of a product in stock is reserved.",
    code: `
      boolean fullyReserved(String sku) {
          Integer inStock = stock.get(sku);
          Integer reserved = reservations.get(sku);
          if (inStock == null || reserved == null) return false;
          return inStock == reserved;
      }
    `,
    bug: "return inStock == reserved;",
    explanation: "== on Integer objects compares references. Java caches -128 to 127, so it works in tests, then quietly returns false once both counts are 200.",
    fix: "return inStock.equals(reserved);"
  },
  {
    id: "log-reduce-no-initial",
    kind: "logic",
    lang: "javascript",
    title: "Cart total",
    context: "Adds up the cart. An empty cart should total 0.",
    code: `
      function cartTotal(items) {
        return items
          .map(item => item.price * item.qty)
          .reduce((sum, value) => sum + value);
      }
    `,
    bug: ".reduce((sum, value) => sum + value)",
    explanation: "reduce without a starting value throws \"Reduce of empty array with no initial value\" when the cart is empty.",
    fix: ".reduce((sum, value) => sum + value, 0);"
  }
];
