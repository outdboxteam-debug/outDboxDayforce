import os
import smtplib
import requests
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import List, Optional


def _send_via_brevo_api(
    api_key: str,
    mail_from: str,
    recipients: List[str],
    subject: str,
    html_content: str,
    reply_to: Optional[str] = None,
) -> bool:
    """Send an HTML email via Brevo's HTTP API (works without SMTP IP whitelisting)."""
    payload = {
        "sender": {"email": mail_from},
        "to": [{"email": r} for r in recipients],
        "subject": subject,
        "htmlContent": html_content,
    }
    if reply_to:
        payload["replyTo"] = {"email": reply_to}

    try:
        resp = requests.post(
            "https://api.brevo.com/v3/smtp/email",
            headers={"api-key": api_key, "Content-Type": "application/json"},
            json=payload,
            timeout=15,
        )
        if 200 <= resp.status_code < 300:
            print(f"Email sent via Brevo HTTP API to {recipients}")
            return True
        print(f"Brevo HTTP API error ({resp.status_code}): {resp.text}")
        return False
    except Exception as e:
        print(f"Failed to send email via Brevo HTTP API: {e}")
        return False


def _send_smtp_email(
    recipients: List[str],
    subject: str,
    html_content: str,
    reply_to: Optional[str] = None,
) -> bool:
    """Send an HTML email using configured SMTP settings (with optional Brevo HTTP API fallback)."""
    mail_server = os.environ.get("MAIL_SERVER", "smtp-relay.brevo.com")
    mail_port = int(os.environ.get("MAIL_PORT", 587))
    mail_username = os.environ.get("MAIL_USERNAME")
    mail_password = os.environ.get("MAIL_PASSWORD")
    mail_from = os.environ.get("MAIL_FROM")
    brevo_api_key = os.environ.get("BREVO_API_KEY")

    clean_recipients = [r.strip() for r in recipients if r and r.strip()]
    if not clean_recipients:
        print("No recipients found, skipping email.")
        return False

    if not mail_from:
        print("Missing MAIL_FROM, skipping email.")
        return False

    if all([mail_username, mail_password]):
        msg = MIMEMultipart()
        msg["From"] = mail_from
        msg["To"] = ", ".join(clean_recipients)
        msg["Subject"] = subject
        if reply_to:
            msg["Reply-To"] = reply_to
        msg.attach(MIMEText(html_content, "html"))

        try:
            with smtplib.SMTP(mail_server, mail_port, timeout=15) as server:
                server.starttls()
                server.login(mail_username, mail_password)
                server.sendmail(mail_from, clean_recipients, msg.as_string())
            print(f"Email sent successfully to {clean_recipients}")
            return True
        except Exception as e:
            print(f"Failed to send email via SMTP: {e}")
            if brevo_api_key:
                return _send_via_brevo_api(
                    brevo_api_key, mail_from, clean_recipients, subject, html_content, reply_to
                )
            return False

    if brevo_api_key:
        return _send_via_brevo_api(
            brevo_api_key, mail_from, clean_recipients, subject, html_content, reply_to
        )

    print("Missing SMTP/Brevo credentials, skipping email.")
    return False


def send_leave_email_background(leave_data: dict):
    """Send email notification in the background to the admins and the employee."""
    sender_email_1 = os.environ.get("SENDER_EMAIL_1")
    sender_email_2 = os.environ.get("SENDER_EMAIL_2")

    employee_name = leave_data.get("employeeName", "Unknown")
    employee_email = leave_data.get("email", "Unknown")
    leave_type = leave_data.get("type", "General")
    start_date = leave_data.get("startDate", "N/A")
    end_date = leave_data.get("endDate", "N/A")
    reason = leave_data.get("reason", "No reason provided")

    recipients = []
    if sender_email_1:
        recipients.append(sender_email_1)
    if sender_email_2:
        recipients.append(sender_email_2)
    if employee_email and employee_email != "Unknown":
        recipients.append(employee_email)

    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9;">
            <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">Leave Application Notification</h2>
            <p>Hello,</p>
            <p>A new leave application has been submitted by <strong>{employee_name} ({employee_email})</strong>. Below are the details:</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; width: 30%; background-color: #f1f1f1;">Employee Name</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">{employee_name}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background-color: #f1f1f1;">Employee Email</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">{employee_email}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background-color: #f1f1f1;">Leave Type</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">{leave_type}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background-color: #f1f1f1;">Start Date</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">{start_date}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background-color: #f1f1f1;">End Date</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">{end_date}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold; background-color: #f1f1f1;">Reason</td>
                    <td style="padding: 10px; border: 1px solid #ddd;">{reason}</td>
                </tr>
            </table>
            <p>Please review the request via the Dayforce website: <a href="https://dayforce.bhavanamsc2c.com">Dayforce</a>.</p>
        </div>
    </body>
    </html>
    """

    _send_smtp_email(
        recipients=recipients,
        subject=f"New Leave Application: {employee_name} ({employee_email})",
        html_content=html_content,
    )


def send_leave_status_email_background(leave_data: dict, status: str, approver: str = "an Admin"):
    """Send email notification to the employee when their leave is approved or rejected."""
    employee_name = leave_data.get("employeeName", "Unknown")
    employee_email = leave_data.get("email")
    leave_type = leave_data.get("type", "General")
    start_date = leave_data.get("startDate", "N/A")
    end_date = leave_data.get("endDate", "N/A")

    if not employee_email:
        print("No employee email found, skipping status email.")
        return

    status_color = "#27ae60" if status.lower() == "approved" else "#c0392b"
    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9;">
            <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">Leave Request Update</h2>
            <p>Hello <strong>{employee_name}</strong>,</p>
            <p>Your leave application for <strong>{leave_type}</strong> from <strong>{start_date}</strong> to <strong>{end_date}</strong> has been
            <strong style="color: {status_color};">{status.upper()}</strong> by <strong>{approver}</strong>.</p>
            <p>Please check your <a href="https://dayforce.bhavanamsc2c.com">Dayforce</a> for more details.</p>
        </div>
    </body>
    </html>
    """

    _send_smtp_email(
        recipients=[employee_email],
        subject=f"Leave Request {status.capitalize()}",
        html_content=html_content,
    )


def send_forgot_password_email(email: str, username: str, reset_link: str):
    """Send a forgot password email with a reset link."""
    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; background-color: #f9f9f9;">
            <h2 style="color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px;">Reset Your Password</h2>
            <p>Hello <strong>{username}</strong>,</p>
            <p>We received a request to reset the password for your account associated with <strong>{email}</strong>.</p>
            <p>If you made this request, please click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
                <a href="{reset_link}" style="background-color: #3498db; color: #fff; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
            </div>
            <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
            <p style="word-break: break-all;"><a href="{reset_link}">{reset_link}</a></p>
            <p>If you didn't request this, you can safely ignore this email.</p>
        </div>
    </body>
    </html>
    """

    reply_to = os.environ.get("MAIL_REPLY_TO") or os.environ.get("MAIL_FROM")
    _send_smtp_email(
        recipients=[email],
        subject="Password Reset Request",
        html_content=html_content,
        reply_to=reply_to,
    )
