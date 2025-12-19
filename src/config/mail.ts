import { Global, Injectable, Module } from '@nestjs/common';
import { SESClient, SendRawEmailCommand } from '@aws-sdk/client-ses';
import { createTransport } from 'nodemailer';
import { PROJECT_NAME } from '@common/constants/config';

@Global()
@Injectable()
export class Mail {
  private ses: SESClient;

  constructor() {
    this.ses = new SESClient({
      region: 'sa-east-1',
      credentials: {
        accessKeyId: process.env.MAIL_SERVICE_ID || '',
        secretAccessKey: process.env.MAIL_SERVICE_API_KEY || '',
      },
    });
  }

  async sendEmail({
    to,
    body,
    subject,
  }: {
    to: string[];
    body: string;
    subject: string;
  }): Promise<void> {
    try {
      const transporter = createTransport({
        SES: {
          ses: this.ses,
          aws: { SendRawEmailCommand },
        },
      });

      const mailOptions = {
        from: `${PROJECT_NAME} <mail@devvo.com.br>`,
        to,
        subject,
        html: body,
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          throw new Error(`Fail to send mail: ${error.message}`);
        } else {
          console.log('Mail successfully sent:', info.messageId);
        }
      });
    } catch (error) {
      throw new Error(`Falha ao enviar email: ${error.message}`);
    }
  }
}

@Global()
@Module({
  providers: [Mail],
  exports: [Mail],
})
export class MailModule {}
