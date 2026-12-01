import { sendContactMail } from "@/libs/sendContactMail";
import { ContactFormValues } from "@/shared/forms/ContactFormValues";
import { NextRequest, NextResponse } from "next/server";

type EmailPayload = ContactFormValues & {
  recaptchaToken?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<EmailPayload>;

    if (
      !body.firstName?.trim() ||
      !body.lastName?.trim() ||
      !body.email?.trim() ||
      !EMAIL_REGEX.test(body.email) ||
      !body.message?.trim()
    ) {
      return NextResponse.json(
        { error: "Invalid form payload." },
        { status: 400 }
      );
    }

    if (process.env.RECAPTCHA_SECRET_KEY) {
      if (!body.recaptchaToken) {
        return NextResponse.json(
          { error: "Missing reCAPTCHA token." },
          { status: 400 }
        );
      }

      const verifyRes = await fetch(
        "https://www.google.com/recaptcha/api/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: process.env.RECAPTCHA_SECRET_KEY,
            response: body.recaptchaToken,
          }),
        }
      );
      const verifyData = (await verifyRes.json()) as { success?: boolean };

      if (!verifyData.success) {
        return NextResponse.json(
          { error: "reCAPTCHA verification failed." },
          { status: 403 }
        );
      }
    }

    await sendContactMail({
      firstName: body.firstName.trim(),
      lastName: body.lastName.trim(),
      email: body.email.trim(),
      phone: body.phone?.trim(),
      service: body.service,
      message: body.message.trim(),
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("Error in /api/email:", error);
    return NextResponse.json(
      { error: "Failed to send message." },
      { status: 500 }
    );
  }
}
