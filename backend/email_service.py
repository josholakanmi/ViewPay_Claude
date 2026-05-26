from __future__ import annotations
import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from dotenv import load_dotenv

load_dotenv()

SMTP_HOST     = os.getenv("SMTP_HOST",     "smtp.gmail.com")
SMTP_PORT     = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER     = os.getenv("SMTP_USER",     "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
FROM_EMAIL    = os.getenv("FROM_EMAIL",    "hello@viewpay.africa")
FROM_NAME     = "ViewPay Africa"


def _send(to: str, subject: str, html: str, plain: str = "") -> bool:
    if not SMTP_USER or not SMTP_PASSWORD:
        # Dev mode — log instead of sending
        print(f"\n[EMAIL — dev mode, not sent]\nTo: {to}\nSubject: {subject}\n{plain or '(html only)'}\n")
        return True
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"]    = f"{FROM_NAME} <{FROM_EMAIL}>"
        msg["To"]      = to
        if plain:
            msg.attach(MIMEText(plain, "plain"))
        msg.attach(MIMEText(html, "html"))
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
            s.ehlo()
            s.starttls()
            s.login(SMTP_USER, SMTP_PASSWORD)
            s.sendmail(FROM_EMAIL, [to], msg.as_string())
        return True
    except Exception as exc:
        print(f"[EMAIL ERROR] {exc}")
        return False


# ── HTML email builder ─────────────────────────────────────────────────────────

_BASE = """<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{subject}</title></head>
<body style="margin:0;padding:0;background:#03140C;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#03140C;padding:40px 20px;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

  <!-- Logo -->
  <tr><td style="padding-bottom:28px;" align="center">
    <table cellpadding="0" cellspacing="0"><tr>
      <td style="background:#CCFF00;border-radius:10px;padding:7px 11px;">
        <span style="color:#03140C;font-weight:900;font-size:13px;">VP</span></td>
      <td style="padding-left:10px;">
        <span style="color:#fff;font-size:17px;font-weight:700;letter-spacing:-0.5px;">ViewPay Africa</span></td>
    </tr></table>
  </td></tr>

  <!-- Card -->
  <tr><td style="background:#061A12;border:1px solid rgba(255,255,255,0.08);border-radius:24px;padding:44px 40px;">
    {body}
  </td></tr>

  <!-- Footer -->
  <tr><td style="padding:28px 0 0;text-align:center;">
    <p style="margin:0 0 6px;color:#7A998B;font-size:13px;">Built in Lagos. Built for Africa.</p>
    <p style="margin:0;color:#7A998B;font-size:12px;">
      <a href="https://viewpay.africa" style="color:#CCFF00;text-decoration:none;">viewpay.africa</a>
      &nbsp;·&nbsp;
      <a href="mailto:hello@viewpay.africa" style="color:#CCFF00;text-decoration:none;">hello@viewpay.africa</a>
    </p>
  </td></tr>

</table>
</td></tr></table>
</body></html>"""


def _row(label: str, value: str) -> str:
    return f"""<tr>
      <td style="padding:6px 0;color:#7A998B;font-size:13px;width:40%;">{label}</td>
      <td style="padding:6px 0;color:#fff;font-size:13px;font-weight:600;">{value}</td>
    </tr>"""


def _step(num: int, title: str, desc: str) -> str:
    return f"""<table cellpadding="0" cellspacing="0" style="margin-bottom:16px;width:100%;"><tr>
      <td style="width:32px;vertical-align:top;">
        <div style="width:28px;height:28px;border-radius:50%;background:rgba(204,255,0,0.12);
          border:1px solid rgba(204,255,0,0.3);text-align:center;line-height:28px;
          color:#CCFF00;font-weight:800;font-size:12px;">{num}</div>
      </td>
      <td style="padding-left:12px;vertical-align:top;">
        <p style="margin:4px 0 2px;color:#fff;font-size:14px;font-weight:700;">{title}</p>
        <p style="margin:0;color:#B0C4B9;font-size:13px;line-height:1.5;">{desc}</p>
      </td>
    </tr></table>"""


# ── Creator welcome email ──────────────────────────────────────────────────────

def send_creator_welcome(creator: dict) -> bool:
    first   = creator.get("firstName", "")
    middle  = creator.get("middleName", "") or ""
    last    = creator.get("lastName", "")
    full    = " ".join(filter(None, [first, middle, last]))
    email   = creator.get("email", "")
    phone   = creator.get("phone", "")
    state   = creator.get("state", "")
    niche   = creator.get("niche", "")
    bank    = creator.get("bankName", "")
    acc     = creator.get("accountNumber", "")
    tail    = f"···{acc[-4:]}" if acc else ""

    subject = f"Welcome to ViewPay Africa, {first}! Your creator application is under review"

    summary_rows = "".join([
        _row("Full Name",    full),
        _row("Email",        email),
        _row("Phone",        phone),
        _row("State",        state),
        _row("Creator Niche", niche),
        _row("Payout Bank",  f"{bank} {tail}"),
    ])

    steps_html = "".join([
        _step(1, "Application Review (within 24 hrs)",
              "Our compliance team verifies your identity and banking details."),
        _step(2, "Account Activation",
              "Once approved you receive a separate email with your login credentials."),
        _step(3, "Start Earning",
              "Browse campaigns, post content, earn ₦ per verified view — paid directly to your bank within 48 hours."),
    ])

    body = f"""
      <h1 style="margin:0 0 8px;color:#fff;font-size:30px;font-weight:800;letter-spacing:-1px;line-height:1.1;">
        Welcome, {first}! 🎉</h1>
      <p style="margin:0 0 28px;color:#B0C4B9;font-size:15px;line-height:1.6;">
        Your ViewPay Africa creator application has been received. Here's everything you need to know.</p>

      <table cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
        <tr><td style="background:rgba(204,255,0,0.1);border:1px solid rgba(204,255,0,0.25);
          border-radius:100px;padding:7px 16px;">
          <span style="color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">
            ● Application Under Review</span>
        </td></tr>
      </table>

      <p style="margin:0 0 12px;color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">
        Application Summary</p>
      <table width="100%" cellpadding="0" cellspacing="0"
        style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);
        border-radius:14px;padding:20px;margin-bottom:28px;">
        {summary_rows}
      </table>

      <p style="margin:0 0 16px;color:#fff;font-size:17px;font-weight:700;">What happens next</p>
      {steps_html}

      <table width="100%" cellpadding="0" cellspacing="0"
        style="background:rgba(204,255,0,0.06);border:1px solid rgba(204,255,0,0.15);
        border-radius:14px;padding:24px;margin-top:8px;">
        <tr><td>
          <p style="margin:0 0 6px;color:#CCFF00;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">
            Your Earning Potential</p>
          <p style="margin:0 0 4px;color:#fff;font-size:24px;font-weight:800;letter-spacing:-0.5px;">
            ₦684 – ₦6,840
            <span style="font-size:14px;font-weight:400;color:#B0C4B9;"> per 1,000 verified views</span></p>
          <p style="margin:6px 0 0;color:#B0C4B9;font-size:13px;">
            With your <strong style="color:#fff;">{niche}</strong> content,
            paid to <strong style="color:#fff;">{bank}</strong> within 48 hours.</p>
        </td></tr>
      </table>
    """

    html = _BASE.format(subject=subject, body=body)

    plain = f"""Welcome to ViewPay Africa, {first}!

Your creator application is under review.

Application Summary
-------------------
Full Name:      {full}
Email:          {email}
Phone:          {phone}
State:          {state}
Creator Niche:  {niche}
Payout Bank:    {bank} {tail}

What happens next:
1. Application Review (within 24 hours)
2. Account Activation — you'll get login credentials by email
3. Start Earning — ₦684–₦6,840 per 1,000 verified views

Questions? Reply to this email or visit viewpay.africa/contact

— The ViewPay Africa Team
hello@viewpay.africa
"""
    return _send(email, subject, html, plain)


# ── Brand welcome email ────────────────────────────────────────────────────────

def send_brand_welcome(brand: dict) -> bool:
    name    = brand.get("brandName", "")
    contact = brand.get("contactName", "")
    email   = brand.get("contactEmail", "")
    industry= brand.get("industry", "")

    subject = f"ViewPay Africa — {name}'s brand application is under review"

    body = f"""
      <h1 style="margin:0 0 8px;color:#fff;font-size:28px;font-weight:800;letter-spacing:-1px;line-height:1.1;">
        Application received, {contact.split()[0]}!</h1>
      <p style="margin:0 0 28px;color:#B0C4B9;font-size:15px;line-height:1.6;">
        <strong style="color:#fff;">{name}</strong>'s brand campaign application on ViewPay Africa has been received.
        Our team will review it within 24 hours.</p>

      <table width="100%" cellpadding="0" cellspacing="0"
        style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);
        border-radius:14px;padding:20px;margin-bottom:28px;">
        {"".join([_row("Brand", name), _row("Industry", industry), _row("Contact", contact), _row("Email", email)])}
      </table>

      <p style="margin:0 0 16px;color:#fff;font-size:17px;font-weight:700;">What happens next</p>
      {"".join([
          _step(1, "Application Review (within 24 hrs)", "Our team verifies your business registration and KYC details."),
          _step(2, "Account Activation", "You'll receive campaign dashboard access via a separate email."),
          _step(3, "Launch Your Campaign", "Set a budget, brief creators, and pay only for verified views — ₦684–₦6,840 per 1K views."),
      ])}
    """

    html = _BASE.format(subject=subject, body=body)

    plain = f"""Brand Application Received — {name}

Hi {contact},

Your ViewPay Africa brand application has been received and is under review.

Brand: {name}
Industry: {industry}
Contact: {contact} ({email})

Our team will reach out within 24 hours to activate your campaign account.

— The ViewPay Africa Team
hello@viewpay.africa
"""
    return _send(email, subject, html, plain)
