import { emailLayout } from "./emailLayout";

// A beautiful and colorful welcome message
export const welcomeTemplate = (name: string) =>
  emailLayout(`
  <div style="font-family: Arial, sans-serif; color: #333;">
    <h2>Welcome to Lumo, ${name || "User"} 🎉</h2>
    <p>We’re excited to have you on board! 🚀</p>
    <p>With Lumo, you can:</p>
    <ul>
      <li>Manage your wallets securely</li>
      <li>Send and receive money instantly</li>
      <li>Create and track invoices</li>
      <li>Stay on top of your finances</li>
    </ul>
    <p>Get started by logging into your account and exploring your dashboard.</p>
    <br>
    <p>— The Lumo Team</p>
  </div>
`);
