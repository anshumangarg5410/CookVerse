export const getLoginNotificationEmail = ({ fullName, email, loginTime }) => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>New Login Alert</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; margin: 0; padding: 0; color: #1f2937; }
        .container { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 30px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
        .content { padding: 30px; line-height: 1.6; }
        .alert-box { background-color: #fff7ed; border-left: 4px solid #f97316; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .footer { background: #f3f4f6; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>CookVerse Security Alert</h1>
        </div>
        <div class="content">
          <p>Hi <strong>${fullName}</strong>,</p>
          <p>We detected a new login to your CookVerse account (<strong>${email}</strong>).</p>
          
          <div class="alert-box">
            <p style="margin: 0;"><strong>Time:</strong> ${loginTime}</p>
          </div>

          <p>If this was you, you can safely ignore this email.</p>
          <p>If you did not log in, please reset your password immediately to keep your account secure.</p>
          <p>Happy Cooking,<br><strong>The CookVerse Team</strong></p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} CookVerse. All rights reserved.
        </div>
      </div>
    </body>
    </html>
    `;
};

export const getPasswordChangedEmail = ({ fullName, email, changeTime }) => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Password Changed</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; margin: 0; padding: 0; color: #1f2937; }
        .container { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
        .content { padding: 30px; line-height: 1.6; }
        .info-box { background-color: #eff6ff; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .footer { background: #f3f4f6; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Changed Successfully</h1>
        </div>
        <div class="content">
          <p>Hi <strong>${fullName}</strong>,</p>
          <p>Your CookVerse account password for <strong>${email}</strong> was updated successfully.</p>
          
          <div class="info-box">
            <p style="margin: 0;"><strong>Timestamp:</strong> ${changeTime}</p>
          </div>

          <p>If you made this change, no further action is required.</p>
          <p>If you did NOT change your password, please contact support immediately to secure your account.</p>
          <p>Best regards,<br><strong>The CookVerse Team</strong></p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} CookVerse. All rights reserved.
        </div>
      </div>
    </body>
    </html>
    `;
};

export const getAccountDeletedEmail = ({ fullName, email, deletionTime }) => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Account Deleted</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; margin: 0; padding: 0; color: #1f2937; }
        .container { max-width: 600px; margin: 30px auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); }
        .header { background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); padding: 30px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 700; }
        .content { padding: 30px; line-height: 1.6; }
        .footer { background: #f3f4f6; padding: 20px; text-align: center; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Account Deleted</h1>
        </div>
        <div class="content">
          <p>Hi <strong>${fullName}</strong>,</p>
          <p>This is to confirm that your CookVerse account (<strong>${email}</strong>) has been permanently deleted on <strong>${deletionTime}</strong>.</p>
          <p>We are sad to see you go! All your saved preferences and account data have been removed from our database.</p>
          <p>If you ever decide to come back, you are always welcome to create a new account.</p>
          <p>Thank you for being part of CookVerse,<br><strong>The CookVerse Team</strong></p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} CookVerse. All rights reserved.
        </div>
      </div>
    </body>
    </html>
    `;
};
