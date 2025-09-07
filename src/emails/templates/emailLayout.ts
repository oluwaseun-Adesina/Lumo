export const emailLayout = (content: string) => `
  <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; color: #333; background: #f9f9f9; padding: 20px; border-radius: 8px;">
    <div style="text-align: center; padding: 10px 0;">
      <h1 style="color: #4CAF50; margin: 0;">Lumo</h1>
      <p style="font-size: 14px; color: #555;">Smart. Secure. Seamless.</p>
    </div>
    <div style="background: #fff; padding: 20px; border-radius: 8px; margin-top: 10px;">
      ${content}
    </div>
    <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #777;">
      <p>© ${new Date().getFullYear()} Lumo. All rights reserved.</p>
      <p>If you didn’t expect this email, please ignore it.</p>
    </div>
  </div>
`;
