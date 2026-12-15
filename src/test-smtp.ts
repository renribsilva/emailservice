import "dotenv/config";
import { SmtpProvider } from "./providers/smtp/smtp.provider.js";

async function main() {
  const provider = new SmtpProvider();

  try {
    await provider.verify();
    console.log("Conexão SMTP estabelecida com sucesso.");
  } catch (error) {
    console.error("Falha na conexão SMTP:", error);
    process.exitCode = 1;
  }
}

main();
