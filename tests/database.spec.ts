import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { expect, test } from "@playwright/test";

test("admission migrations enforce reservations, review authorization and anonymous isolation", async () => {
  test.setTimeout(90_000);
  const db = new PGlite();
  const batch = "00000000-0000-4000-8000-000000000001";
  const owner = "00000000-0000-4000-8000-000000000002";
  const reviewer = "00000000-0000-4000-8000-000000000003";
  const reference = "CXA-FSE-000000000000000000000001";
  const params = [ "fse", batch, "demo@example.test", "digest-a", reference, "{}", '{"resume":"fixture/resume.pdf"}', 45000, "fixture" ];
  const submit = "select public.codexa_submit_application($1,$2,$3,$4,$5,$6,$7,$8,$9) as result";
  try {
    // Minimal Supabase platform-owned primitives for isolated Postgres tests.
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema storage;
      create table storage.buckets (id text primary key,name text,public boolean,file_size_limit integer,allowed_mime_types text[]);
    `);
    const folder = path.resolve("supabase/migrations");
    for (const file of (await readdir(folder)).sort()) await db.exec(await readFile(path.join(folder,file), "utf8"));

    await db.exec("set role anon");
    await expect(db.query("select * from public.codexa_applications")).rejects.toThrow(/permission denied/);
    await expect(db.query("select public.codexa_limit('test',1,60)")).rejects.toThrow(/permission denied/);
    await db.exec("reset role");
    const bucket = await db.query<{ public: boolean }>("select public from storage.buckets");
    expect(bucket.rows).toEqual([{ public: false }]);
    await db.exec("set role service_role");
    await db.query("insert into public.codexa_admission_admins(user_id,role) values($1,'owner'),($2,'reviewer')",[owner,reviewer]);
    await expect(db.query("select public.codexa_configure_admissions($1,'global',$2)",[reviewer,'{"accepting":true}'])).rejects.toThrow(/forbidden/);
    await db.query("select public.codexa_configure_admissions($1,'global',$2)",[owner,'{"accepting":true,"announcement":""}']);
    await db.query("select public.codexa_configure_admissions($1,'domain',$2)",[owner,'{"domain_code":"fse","enabled":true,"visible":true,"questions":[]}']);
    await db.query("select public.codexa_configure_admissions($1,'batch',$2)",[owner,JSON.stringify({
      id: batch, domain_code:"fse", name:"Test batch", opens_at:"2000-01-01", closes_at:"2099-01-01",
      enabled:true,seats:1,fee_minor:45000,required_documents:["resume"],
    })]);
    await expect(db.query(submit, params)).rejects.toThrow(/invalid_verification/);
    await db.query("select public.codexa_issue_email_challenge($1,$2)",["demo@example.test","digest-a"]);
    const accepted = await db.query<{result:{id:string;reference:string;replayed:boolean}}>(submit,params);
    expect(accepted.rows[0].result).toMatchObject({reference,replayed:false});
    expect((await db.query<{result:{replayed:boolean}}>(submit,params)).rows[0].result.replayed).toBe(true);
    await db.query("select public.codexa_issue_email_challenge($1,$2)",["other@example.test","digest-b"]);
    const other = [...params]; other[2]="other@example.test"; other[3]="digest-b";
    await expect(db.query(submit,other)).rejects.toThrow(/admission_closed/);
    const id = accepted.rows[0].result.id;
    await expect(db.query("select public.codexa_create_payment_order($1)",[id])).rejects.toThrow(/invalid_transition/);
    await expect(db.query("select public.codexa_review_application($1,$2,0,7,'selected')",[owner,reference])).rejects.toThrow(/invalid_transition/);
    await db.query("select public.codexa_review_application($1,$2,0,3,'under_review')",[reviewer,reference]);
    await expect(db.query("select public.codexa_review_application($1,$2,0,4,'under_review')",[reviewer,reference])).rejects.toThrow(/stale_revision/);
    const audit = await db.query("select action from public.codexa_admission_audit where application_id=$1",[id]);
    expect(audit.rows).toEqual([{action:"review"}]);
  } finally { await db.close(); }
});
