import { readFile } from "node:fs/promises";
import path from "node:path";
const files = ["Venkatesan-D-PHP-Backend.pdf", "Venkatesan-D-Technical-Leadership.pdf", "Venkatesan-D-Applied-AI.pdf"];
import { NextResponse } from "next/server";
import { otpKey, verifyOtp } from "@/lib/otp-store";
import { logResumeLead } from "@/lib/resume-leads";
import { notifyOwnerOtpVerified } from "@/lib/owner-alerts";
import { normalizePhone, parseVisitorMeta } from "@/lib/request-meta";
import { checkRateLimit, getRateLimitClientKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = getRateLimitClientKey(request);
    const limit = checkRateLimit({
      namespace: "otp-verify",
      key: ip,
      maxRequests: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many verification attempts. Try again in ${limit.retryAfterSec}s.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
      );
    }

    const body = await request.json();
    const { name, email, phone, otp, meta: bodyMeta } = body;

    if (!email?.trim() || !phone?.trim() || !otp?.trim()) {
      return NextResponse.json({ error: "Email, mobile number, and OTP are required." }, { status: 400 });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPhone = normalizePhone(String(phone));
    const cleanOtp = String(otp).replace(/\D/g, "").trim();
    const cleanName = String(name ?? "").trim();

    if (cleanOtp.length !== 6) {
      return NextResponse.json({ error: "Please enter the complete 6-digit OTP." }, { status: 400 });
    }

    const key = otpKey(cleanPhone, cleanEmail);
    const entry = await verifyOtp(key, cleanOtp);

    if (!entry) {
      return NextResponse.json(
        { error: "Invalid or expired OTP. Please request a new one." },
        { status: 401 }
      );
    }

    const index = body.variant === 1 || body.variant === 2 ? body.variant : 0;
    const filename = files[index];
    const pdf = await readFile(path.join(process.cwd(), "private", "resumes", filename));
    const finalName = entry.name || cleanName || "Visitor";
    const meta = parseVisitorMeta(request, bodyMeta ?? entry.meta);

    const lead = await logResumeLead({
      name: finalName,
      email: entry.email,
      phone: entry.phone,
      meta,
    });

    void notifyOwnerOtpVerified({
      name: finalName,
      email: entry.email,
      phone: entry.phone,
      downloadNumber: lead.downloadNumber,
      meta,
    });

    return NextResponse.json({
      success: true,
      filename,
      pdf: pdf.toString("base64"),
      downloadNumber: lead.downloadNumber,
      whatsappUrl: lead.whatsappUrl,
      greeting: `Thanks ${finalName.split(" ")[0]}! Your resume download has started.`,
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (err) {
    console.error("[verify-otp]", err);
    return NextResponse.json({ error: "Verification failed. Please try again." }, { status: 500 });
  }
}
