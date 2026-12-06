import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

def send_leave_email_background(leave_data: dict):
    """
    Sends email notification in the background to the admins and the employee.
    """
    mail_server = os.environ.get("MAIL_SERVER", "smtp.hostinger.com")
    mail_port = int(os.environ.get("MAIL_PORT", 587))
    mail_username = os.environ.get("MAIL_USERNAME")
    mail_password = os.environ.get("MAIL_PASSWORD")
    mail_from = os.environ.get("MAIL_FROM")
    
    sender_email_1 = os.environ.get("SENDER_EMAIL_1")
    sender_email_2 = os.environ.get("SENDER_EMAIL_2")
    
    if not all([mail_username, mail_password, mail_from]):
        print("Missing SMTP credentials, skipping email.")
        return

    # Extract employee details
    employee_name = leave_data.get("employeeName", "Unknown")
    employee_email = leave_data.get("email", "Unknown")
    leave_type = leave_data.get("type", "General")
    start_date = leave_data.get("startDate", "N/A")
    end_date = leave_data.get("endDate", "N/A")
    reason = leave_data.get("reason", "No reason provided")

    # Define recipients
    recipients = []
    if sender_email_1: recipients.append(sender_email_1)
    if sender_email_2: recipients.append(sender_email_2)
    if employee_email: recipients.append(employee_email)

    if not recipients:
        print("No recipients found, skipping email.")
        return

    # HTML Template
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

    msg = MIMEMultipart()
    msg['From'] = mail_from
    msg['To'] = ", ".join(recipients)
    msg['Subject'] = f"New Leave Application: {employee_name + ' (' + employee_email + ')'}"

    msg.attach(MIMEText(html_content, 'html'))

    try:
        server = smtplib.SMTP(mail_server, mail_port)
        server.starttls()
        server.login(mail_username, mail_password)
        server.sendmail(mail_from, recipients, msg.as_string())
        server.quit()
        print(f"Leave email sent successfully to {recipients}")
    except Exception as e:
        print(f"Failed to send email: {e}")

def send_leave_status_email_background(leave_data: dict, status: str, approver: str = "an Admin"):
    """
    Sends email notification to the employee when their leave is approved or rejected.
    """
    mail_server = os.environ.get("MAIL_SERVER", "smtp.hostinger.com")
    mail_port = int(os.environ.get("MAIL_PORT", 587))
    mail_username = os.environ.get("MAIL_USERNAME")
    mail_password = os.environ.get("MAIL_PASSWORD")
    mail_from = os.environ.get("MAIL_FROM")
    
    if not all([mail_username, mail_password, mail_from]):
        print("Missing SMTP credentials, skipping status email.")
        return

    employee_name = leave_data.get("employeeName", "Unknown")
    employee_email = leave_data.get("email")
    leave_type = leave_data.get("type", "General")
    start_date = leave_data.get("startDate", "N/A")
    end_date = leave_data.get("endDate", "N/A")

    if not employee_email:
        print("No employee email found, skipping status email.")
        return

    # Determine color based on status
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

    msg = MIMEMultipart()
    msg['From'] = mail_from
    msg['To'] = employee_email
    msg['Subject'] = f"Leave Request {status.capitalize()}"

    msg.attach(MIMEText(html_content, 'html'))

    try:
        server = smtplib.SMTP(mail_server, mail_port)
        server.starttls()
        server.login(mail_username, mail_password)
        server.sendmail(mail_from, [employee_email], msg.as_string())
        server.quit()
        print(f"Leave status email sent successfully to {employee_email}")
    except Exception as e:
        print(f"Failed to send status email: {e}")

def send_forgot_password_email(email: str, username: str, reset_link: str):
    """
    Sends a forgot password email with a reset link.
    """
    mail_server = os.environ.get("MAIL_SERVER", "smtp.hostinger.com")
    mail_port = int(os.environ.get("MAIL_PORT", 587))
    mail_username = os.environ.get("MAIL_USERNAME")
    mail_password = os.environ.get("MAIL_PASSWORD")
    mail_from = os.environ.get("MAIL_FROM")
    
    if not all([mail_username, mail_password, mail_from]):
        print("Missing SMTP credentials, skipping forgot password email.")
        return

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

    msg = MIMEMultipart()
    msg['From'] = mail_from
    msg['Reply-To'] = "noreply@bhavanamsc2c.com"
    msg['To'] = email
    msg['Subject'] = "Password Reset Request"

    msg.attach(MIMEText(html_content, 'html'))

    try:
        server = smtplib.SMTP(mail_server, mail_port)
        server.starttls()
        server.login(mail_username, mail_password)
        server.sendmail(mail_from, [email], msg.as_string())
        server.quit()
        print(f"Forgot password email sent successfully to {email}")
    except Exception as e:
        print(f"Failed to send forgot password email: {e}")
