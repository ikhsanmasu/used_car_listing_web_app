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

  await expect("/", { includes: ["Daftar mobil bekas", "Terapkan"] });
  await expect("/?search=toyota+avanza", { includes: ["Avanza 1.3 G MT"], excludes: ["Brio RS"] });
  await expect("/?page=99", { includes: ["Avanza 1.3 G MT"] });
  await expect(`/listings/${published.id}`, { includes: [published.model, "Deskripsi"] });
  await expect(`/listings/${sold.id}`, { includes: ["TERJUAL"] });
  await expect(`/listings/${draft.id}`, { status: 404, includes: ["Listing tidak ditemukan"] });
  await expect("/listings/id-ngarang", { status: 404 });

  // --- auth + admin panel ---
  // Unauthed /admin now shows login modal inline (200) instead of redirecting.
  await expect("/admin", { includes: ["Masuk Admin"] });
  await expect("/admin", {
    includes: ["Masuk Admin"],
    init: { headers: { cookie: "admin_session=forged.token" } },
  });

  // Smoke still uses the standalone /admin/login page for form extraction
  // because parsing hidden fields from a modal'd admin page is fragile.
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
  const hiddenFrom = (html) =>
    [...html.matchAll(/<input[^>]*type="hidden"[^>]*>/g)]
      .map((match) => {
        const name = match[0].match(/name="([^"]+)"/)?.[1];
        const value = decodeAttr(match[0].match(/value="([^"]*)"/)?.[1] ?? "");
        return name ? [name, value] : null;
      })
      .filter(Boolean);
  const hiddenInputs = hiddenFrom(loginHtml);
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

    // --- mutations (create, invalid create, transition roundtrip) ---
    // PE form driver: pull the hidden $ACTION_* fields out of an SSR form and
    // repost them, like a browser with JS disabled.
    // Finds the <form> containing `marker` that sits after the `after` text
    // (used to pin the form to a specific table row).
    function formAfter(html, after, marker) {
      const rowIndex = html.indexOf(after);
      const markerIndex = html.indexOf(marker, rowIndex);
      const start = html.lastIndexOf("<form", markerIndex);
      const end = html.indexOf("</form>", markerIndex);
      if (rowIndex < 0 || markerIndex < 0 || start < 0 || end < 0) return null;
      return html.slice(start, end);
    }
    const postForm = async (path, formHtml, fields = {}, cookie) => {
      const data = new FormData();
      for (const [name, value] of hiddenFrom(formHtml)) data.append(name, value);
      for (const [name, value] of Object.entries(fields)) data.append(name, value);
      return fetch(`${BASE}${path}`, {
        method: "POST",
        body: data,
        redirect: "manual",
        headers: cookie ? { cookie } : {},
      });
    };

    const authedGet = async (path) => {
      const res = await fetch(`${BASE}${path}`, { headers: { cookie: cookieHeader } });
      return res.text();
    };

    // unauthenticated create attempt (action id replayed without a session)
    // → typed auth error from the action-level guard, nothing persisted
    const newPage = await authedGet("/admin/listings/new");
    const anonCreate = await postForm("/admin/listings/new", newPage, {
      make: "SmokeTest", model: "Anon", year: "2020", mileageKm: "10000",
      priceIdr: "120000000", transmission: "Manual", fuelType: "Bensin",
      location: "Jakarta", description: "should not persist",
    });
    const anonBody = await anonCreate.text();
    if (!anonBody.includes("Sesi berakhir")) {
      failures.push(`unauthenticated create: expected auth error, got status ${anonCreate.status}`);
    }

    // invalid create → inline Zod error, nothing persisted
    const badCreate = await postForm("/admin/listings/new", newPage, {
      make: "SmokeTest", model: "Bad Year", year: "1980", mileageKm: "10000",
      priceIdr: "120000000", description: "invalid year must be rejected",
    }, cookieHeader);
    if (!(await badCreate.text()).includes("Tahun minimal 1990")) {
      failures.push("invalid create: expected 'Tahun minimal 1990' inline error");
    }

    // valid create → 303, lands as DRAFT in the table
    const goodCreate = await postForm("/admin/listings/new", newPage, {
      make: "SmokeTest", model: "Check", year: "2020", mileageKm: "10000",
      priceIdr: "120000000", transmission: "Automatic", fuelType: "Diesel",
      location: "Yogyakarta", description: "temporary row created by smoke.mjs",
    }, cookieHeader);
    if (goodCreate.status !== 303) failures.push(`valid create: status ${goodCreate.status}, expected 303`);
    const tableAfterCreate = await authedGet("/admin");
    if (!tableAfterCreate.includes("SmokeTest")) failures.push("valid create: new row missing in /admin");

    // edit: drive the SSR form of the just-created row, change the price
    const created = await db.listing.findFirst({ where: { make: "SmokeTest" } });
    if (!created) {
      failures.push("edit: smoke-created row not found in DB");
    } else {
      const editPage = await authedGet(`/admin/listings/${created.id}/edit`);
      if (!editPage.includes("Ubah Listing") || !editPage.includes(created.model)) {
        failures.push("edit: form did not render with current values");
      }
      const edited = await postForm(`/admin/listings/${created.id}/edit`, editPage, {
        make: "SmokeTest", model: "Check", year: "2020", mileageKm: "10000",
        priceIdr: "123000000", transmission: "Automatic", fuelType: "Diesel",
        location: "Yogyakarta", description: "temporary row created by smoke.mjs",
      }, cookieHeader);
      if (edited.status !== 303) failures.push(`edit: status ${edited.status}, expected 303`);
      const tableAfterEdit = await authedGet("/admin");
      if (!tableAfterEdit.includes("123.000.000")) failures.push("edit: new price not visible in table");
    }

    // transition roundtrip on the DRAFT seed: DRAFT -> PUBLISHED -> DRAFT
    const table1 = await authedGet("/admin");
    const publishForm = formAfter(table1, draft.model, "Terbitkan");
    if (!publishForm) {
      failures.push("transition: no 'Terbitkan' form on the DRAFT row");
    } else {
      const pub = await postForm("/admin", publishForm, {}, cookieHeader);
      if (pub.status !== 303) failures.push(`publish: status ${pub.status}, expected 303`);
      const publicAfterPublish = await (await fetch(BASE)).text();
      if (!publicAfterPublish.includes(draft.model)) {
        failures.push("publish: listing did not appear on public site");
      }
      const table2 = await authedGet("/admin");
      const unpublishForm = formAfter(table2, draft.model, "Tarik ke draft");
      if (!unpublishForm) {
        failures.push("transition: no 'Tarik ke draft' form after publish");
      } else {
        const unpub = await postForm("/admin", unpublishForm, {}, cookieHeader);
        if (unpub.status !== 303) failures.push(`unpublish: status ${unpub.status}, expected 303`);
        const publicAfterUnpublish = await (await fetch(BASE)).text();
        if (publicAfterUnpublish.includes(draft.model)) {
          failures.push("unpublish: listing still visible on public site");
        }
      }
    }

    // SOLD row must offer no transition forms — scope the check to the
    // SOLD row's <tr> so markers from other rows don't trigger a false positive.
    const table3 = await authedGet("/admin");
    const soldRowIdx = table3.indexOf(sold.model);
    const soldTrStart = soldRowIdx >= 0 ? table3.lastIndexOf("<tr", soldRowIdx) : -1;
    const soldTrEnd = soldTrStart >= 0 ? table3.indexOf("</tr>", soldTrStart) : -1;
    const soldRowHtml = soldTrStart >= 0 && soldTrEnd >= 0 ? table3.slice(soldTrStart, soldTrEnd) : "";
    if (soldRowHtml.includes("Tandai terjual") || soldRowHtml.includes("Tarik ke draft")) {
      failures.push("SOLD row unexpectedly offers a transition");
    }

    // cleanup: remove smoke-created rows so runs stay idempotent
    await db.listing.deleteMany({ where: { make: "SmokeTest" } });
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
