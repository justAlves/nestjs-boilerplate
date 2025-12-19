export function forgotPasswordTemplate(code: string) {
  return `
    <html lang="pt-BR">
      <body style="margin:0;padding:0;background:#0b0818;color:#f1ecff;font-family:'Segoe UI',Helvetica,Arial,sans-serif;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:radial-gradient(circle at 15% 25%,rgba(140,82,255,0.24),transparent 45%),radial-gradient(circle at 80% 5%,rgba(93,38,255,0.28),transparent 40%),linear-gradient(135deg,#0b0818,#140f2e);padding:32px 16px;box-sizing:border-box;">
          <tr>
            <td align="center">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:520px;background:rgba(26,18,54,0.88);border:1px solid rgba(255,255,255,0.08);border-radius:16px;backdrop-filter:blur(4px);padding:32px;box-sizing:border-box;box-shadow:0 12px 40px rgba(8,4,25,0.35);">
                <tr>
                  <td align="center" style="padding-bottom:12px;">
                    <div style="display:inline-block;padding:10px 14px;border-radius:999px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.05);font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#cbb8ff;">Recuperação de acesso</div>
                  </td>
                </tr>
                <tr>
                  <td style="text-align:center;color:#f1ecff;font-size:24px;font-weight:700;letter-spacing:-0.02em;padding-bottom:8px;">Esqueceu sua senha?</td>
                </tr>
                <tr>
                  <td style="text-align:center;color:#d7cffc;font-size:15px;line-height:22px;padding:0 8px 24px;">
                    Use o código abaixo para continuar. Ele expira em poucos minutos.
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-bottom:24px;">
                    <div style="display:inline-block;padding:14px 22px;border-radius:14px;background:linear-gradient(135deg,#a46bff,#7c3aed);color:#0c061a;font-size:22px;font-weight:800;letter-spacing:0.12em;text-align:center;min-width:200px;box-shadow:0 10px 30px rgba(126,70,255,0.35);">
                      ${code}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-bottom:12px;">
                    <a href="https://example.com/reset-password?code=${code}" style="display:inline-block;padding:14px 22px;border-radius:12px;background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fdfbff;text-decoration:none;font-weight:700;letter-spacing:0.04em;box-shadow:0 10px 24px rgba(116,66,255,0.45);">
                      Recuperar senha
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="text-align:center;color:#c5b8f2;font-size:13px;line-height:20px;padding-top:8px;">
                    Se o botão não funcionar, copie e cole este link no navegador:<br />
                    <span style="color:#e4dbff;">https://example.com/reset-password?code=${code}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `.trim();
}
