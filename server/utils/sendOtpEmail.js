
const sendOtpEmail = async (toEmail, otp, purpose = "verify your email address") => {
  try {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;

    if (!apiKey || !senderEmail) {
      throw new Error("Brevo credentials are missing from the environment.");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": apiKey,
        "content-type": "application/json"
      },
      body: JSON.stringify({
        sender: {
          name: "Campus Marketplace",
          email: senderEmail
        },
        to: [
          {
            email: toEmail
          }
        ],
        subject: "Your Campus Marketplace verification code",
        htmlContent: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; color: #222;">
            <h2 style="font-weight: 600;">Email verification</h2>
            <p>Use the following code to ${purpose}:</p>
            <div style="font-size: 32px; font-weight: 700; letter-spacing: 8px; padding: 20px 0;">
              ${otp}
            </div>
            <p>This code expires in 10 minutes.</p>
            <p style="color: #777; font-size: 13px;">
              If you did not request this code, you can safely ignore this email.
            </p>
          </div>
        `,
        textContent: `Your Campus Marketplace verification code is ${otp}. It expires in 10 minutes.`
      })
    });

    if (!response.ok) {
      const errorDetails = await response.text();
      console.error("Brevo API error:", response.status, errorDetails);
      throw new Error("Unable to send verification email.");
    }

    return true;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw error;
  }
};

module.exports = sendOtpEmail;
