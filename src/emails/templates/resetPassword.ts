import { emailLayout } from "./emailLayout";

export const resetPasswordTemplate = (name: string, resetUrl: string) =>
  emailLayout(`
  <div style="font-family: Arial, sans-serif; color: #333;">
    <h2>Hello ${name || "User"},</h2>
    <p>You requested a password reset. Click below to reset your password:</p>
    <p>
      <a href="${resetUrl}" 
         style="background-color: #4CAF50; color: white; padding: 10px 20px;
                text-decoration: none; border-radius: 5px;">
        Reset Password
      </a>
    </p>
    <p>This link will expire in 20 minutes.</p>
    <p>If you didn’t request this, you can safely ignore this email.</p>
    <br>
    <p>— The Lumo Team</p>
  </div>
`);
