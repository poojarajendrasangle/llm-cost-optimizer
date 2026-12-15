import { NextResponse } from "next/server";
// TODO: validate email, rate limit per IP, insert into DB, send Resend email with /r/<id> link.
export async function POST() { return NextResponse.json({ ok: false, message: "Not implemented" }, { status: 501 }); }
