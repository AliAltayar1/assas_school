import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const studentFile = new URL("./students.json", import.meta.url);
const user = {
  id: 1,
  username: "demo",
  first_name: "حساب",
  last_name: "تجريبي محلي",
  role: "school_admin",
  role_display: "تجربة محلية",
  permissions: ["students.view_student"],
};

function demoApi() {
  const sessions = new Set();
  return {
    name: "local-school-demo",
    configureServer(server) {
      server.middlewares.use("/api/v1", async (req, res) => {
        const { pathname, searchParams } = new URL(req.url, "http://127.0.0.1");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        function send(status, body) {
          res.statusCode = status;
          res.end(JSON.stringify(body));
        }
        const cookie = req.headers.cookie?.match(/(?:^|;\s*)school_demo=([\w-]+)/)?.[1];
        try {
          if (req.method === "GET" && pathname === "/auth/web/csrf/") {
            return send(200, { data: { csrf_token: "local-demo" } });
          }
          if (req.method === "POST" && pathname === "/auth/web/login/") {
            let body = "";
            for await (const chunk of req) {
              body += chunk;
              if (body.length > 4096) return send(413, { detail: "الطلب كبير جداً" });
            }
            const { identifier, password } = JSON.parse(body);
            if (identifier !== "demo" || password !== "demo") {
              return send(401, { detail: "بيانات الدخول التجريبية غير صحيحة" });
            }
            const session = randomUUID();
            sessions.add(session);
            res.setHeader("Set-Cookie", `school_demo=${session}; Path=/api/v1; HttpOnly; SameSite=Strict`);
            return send(200, { data: user });
          }
          if (!sessions.has(cookie)) return send(401, { detail: "سجّل الدخول بحساب التجربة" });
          if (req.method === "POST" && pathname === "/auth/web/logout/") {
            sessions.delete(cookie);
            res.setHeader("Set-Cookie", "school_demo=; Path=/api/v1; Max-Age=0; HttpOnly; SameSite=Strict");
            return send(200, { data: {} });
          }
          if (req.method !== "GET") return send(405, { detail: "وضع التجربة مخصص للقراءة" });
          if (pathname === "/auth/web/me/") return send(200, { data: user });
          if (pathname === "/dashboard/overview/" || pathname === "/students/students/") {
            const students = JSON.parse(await readFile(studentFile, "utf8"));
            if (pathname === "/dashboard/overview/") {
              return send(200, { data: { students_count: students.length, active_academic_year: "2026/2027" } });
            }
            const filtered = students.filter(student =>
              student.full_name.includes(searchParams.get("search") || "") &&
              (!searchParams.has("gender") || student.gender === searchParams.get("gender")) &&
              (!searchParams.has("is_active") || String(student.is_active) === searchParams.get("is_active"))
            );
            const size = Math.max(1, Number(searchParams.get("page_size")) || 20);
            const page = Math.max(1, Number(searchParams.get("page")) || 1);
            return send(200, { count: filtered.length, results: filtered.slice((page - 1) * size, page * size),
              next: page * size < filtered.length, previous: page > 1 });
          }
          const emptyLists = ["/audit-logs/", "/academics/academic-years/", "/academics/sections/",
            "/academics/grade-levels/", "/accounts/users/", "/students/enrollments/", "/students/guardian-links/"];
          if (emptyLists.includes(pathname)) return send(200, { count: 0, results: [] });
          return send(404, { detail: "هذه الشاشة خارج نطاق التجربة المحلية" });
        } catch {
          return send(400, { detail: "تعذرت قراءة بيانات التجربة. تحقق من تنسيق JSON." });
        }
      });
    },
    transformIndexHtml(html) {
      return html.replace(/<title>.*?<\/title>/, "<title>تجربة محلية | مدارس أساس</title>")
        .replace(/<link\s+[^>]*href="https:\/\/fonts\.[^>]*>/g, "");
    },
  };
}

export default defineConfig({
  plugins: [react(), demoApi()],
  define: { "import.meta.env.VITE_API_BASE_URL": JSON.stringify("/api/v1") },
  server: { host: "127.0.0.1", port: 5174, strictPort: true },
});
