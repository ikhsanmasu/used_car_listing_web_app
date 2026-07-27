// Production smoke test: boots the built app on a test port and asserts key
// routes over real HTTP. Markers must be single JSX text nodes — React splits
// interpolated text with <!-- --> comments, and the <head> meta description
// must not contain model names (both burned us during Phase 2 verification).
import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const PORT = 3210;
const BASE = `http://localhost:${PORT}`;

try {
  process.loadEnvFile();
} catch {
  // .env absent (e.g. CI) — rely on real environment variables
}

const db = new PrismaClient();
const [published, sold, draft] = await Promise.all([
  db.listing.findFirst({ where: { status: "PUBLISHED" }, orderBy: { createdAt: "desc" } }),
  db.listing.findFirst({ where: { status: "SOLD" } }),
  db.listing.findFirst({ where: { status: "DRAFT" } }),
]);
await db.$disconnect();

if (!published || !sold || !draft) {
  console.error("Seed data incomplete — run `npx prisma db seed` first.");
  process.exit(1);
}

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)],
  { stdio: "ignore", env: process.env }
);

const failures = [];

async function expect(path, { status = 200, includes = [], excludes = [], location, init } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { redirect: "manual", ...init });
  } catch (error) {
    failures.push(`${path}: request failed — ${error.message}`);
    return;
  }
  const body = await res.text();
  if (res.status !== status) failures.push(`${path}: status ${res.status}, expected ${status}`);
  if (location && !(res.headers.get("location") ?? "").includes(location)) {
    failures.push(`${path}: redirect to "${res.headers.get("location")}", expected "${location}"`);
  }
  for (const marker of includes) {
    if (!body.includes(marker)) failures.push(`${path}: missing "${marker}"`);
  }
  for (const marker of excludes) {
    if (body.includes(marker)) failures.push(`${path}: unexpectedly contains "${marker}"`);
  }
}

try {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(BASE, { redirect: "manual" });
      if (res.status === 200) break;
    } catch {
      // not up yet
    }
    if (i === 59) throw new Error("server did not become ready in 60s");
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  await expect("/", { includes: ["Mobil bekas pilihan", "Terapkan"] });
  await expect("/?search=toyota+avanza", { includes: ["Avanza 1.3 G MT"], excludes: ["Brio RS"] });
  await expect("/?page=99", { includes: ["Avanza 1.3 G MT"] });
  await expect(`/listings/${published.id}`, { includes: [published.model, "Deskripsi"] });
  await expect(`/listings/${sold.id}`, { includes: ["Terjual"] });
  await expect(`/listings/${draft.id}`, { status: 404, includes: ["Listing tidak ditemukan"] });
  await expect("/listings/id-ngarang", { status: 404 });

  // --- auth + admin panel ---
  await expect("/admin", { status: 307, location: "/admin/login" });
  await expect("/admin", {
    status: 307,
    init: { headers: { cookie: "admin_session=forged.token" } },
  });
  const loginRes = await fetch(`${BASE}/admin/login`, { redirect: "manual" });
  const loginHtml = await loginRes.text();
  if (loginRes.status !== 200 || !loginHtml.includes("Masuk Admin")) {
    failures.push(`/admin/login: status ${loginRes.status} or missing form`);
  }

  // Progressive enhancement: the SSR form carries hidden $ACTION_* fields that
  // let a plain POST execute the server action — forward them all verbatim.
  // Values are HTML-attribute-escaped, so decode entities before reposting
  // (posting an undecoded $ACTION_ ref makes the server 500).
  const decodeAttr = (value) =>
    value
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  const hiddenInputs = [...loginHtml.matchAll(/<input[^>]*type="hidden"[^>]*>/g)]
    .map((match) => {
      const name = match[0].match(/name="([^"]+)"/)?.[1];
      const value = decodeAttr(match[0].match(/value="([^"]*)"/)?.[1] ?? "");
      return name ? [name, value] : null;
    })
    .filter(Boolean);
  function loginFormData(password) {
    const data = new FormData();
    for (const [name, value] of hiddenInputs) data.append(name, value);
    data.append("password", password);
    return data;
  }

  await expect("/admin/login", {
    includes: ["Password salah"],
    init: { method: "POST", body: loginFormData("password-ngarang") },
  });

  const authedRes = await fetch(`${BASE}/admin/login`, {
    method: "POST",
    body: loginFormData(process.env.ADMIN_PASSWORD ?? ""),
    redirect: "manual",
  });
  const setCookie = authedRes.headers.getSetCookie().find((c) => c.startsWith("admin_session="));
  if (authedRes.status !== 303) {
    failures.push(`login with correct password: status ${authedRes.status}, expected 303`);
  }
  if (!setCookie) {
    failures.push("login with correct password: no admin_session cookie set");
  } else {
    const cookieHeader = setCookie.split(";")[0];
    await expect("/admin", {
      includes: ["Kelola Listing", draft.model],
      init: { headers: { cookie: cookieHeader } },
    });
    await expect(`/listings/${draft.id}`, {
      status: 404,
      init: { headers: { cookie: cookieHeader } },
    });
  }
} catch (error) {
  failures.push(error.message);
} finally {
  server.kill();
}

if (failures.length > 0) {
  console.error(`SMOKE FAIL (${failures.length}):`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log("SMOKE PASS — all route assertions green");
