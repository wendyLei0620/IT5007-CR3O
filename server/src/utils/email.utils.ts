import nodemailer from 'nodemailer';
import { config } from 'dotenv';

config(); // Why load .env variables here?

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    tls: {
        rejectUnauthorized: false,
        secureProtocol: 'TLSv1_2_method'
    }
});

// // hardcoded Mailtrap configuration for testing
// const transporter = nodemailer.createTransport({
//     host: 'sandbox.smtp.mailtrap.io',  
//     port: 2525,                        
//     secure: false,
//     auth: {
//         user: 
//         pass: 
//     }
// });


/**
 * Send verification email
 * @param to recipient's email address
 * @param token verification token
 */
export async function sendVerificationEmail(to: string, token: string): Promise<void> {
    try {
        const verificationURL = `${process.env.BASE_URL}/verify-email?token=${encodeURIComponent(token)}`;
        
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to,
            subject: 'Verify Your Email Address',
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>Welcome!</h2>
                    <p>Please click the link below to verify your email address:</p>
                    <p>
                        <a href="${verificationURL}" 
                           style="background-color: #4CAF50; 
                                  color: white; 
                                  padding: 10px 20px; 
                                  text-decoration: none; 
                                  border-radius: 5px;">
                            Verify Email
                        </a>
                    </p>
                    <p>This link will expire in 1 hour.</p>
                </div>
            `
        });

        console.log('Email sent successfully:', info.messageId);
    } catch (error) {
        console.error('Failed to send verification email:', error);
        throw new Error('Unable to send verification email');
    }
}