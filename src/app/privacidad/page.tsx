import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Política de privacidad", description: "Cómo JDTOX recoge, usa y protege tus datos." };

export default function Privacidad() {
  return (
    <LegalPage title="Política de privacidad">
      <h2>Qué datos recogemos</h2>
      <p>Los que nos das en el formulario de registro: nombre, correo, WhatsApp (opcional), el plan y la forma de pago que te interesan, y lo que quieras contarnos sobre tus metas.</p>
      <h2>Para qué los usamos</h2>
      <p>Solo para contactarte, agendar tu llamada de bienvenida y prestarte el servicio que elijas. No vendemos ni alquilamos tus datos.</p>
      <h2>Con quién los compartimos</h2>
      <p>Con los proveedores que necesitamos para operar (plataforma de membresías y pagos, correo y videollamadas), que los tratan bajo sus propias obligaciones de confidencialidad. Proveedores: [POR CONFIRMAR].</p>
      <h2>Cookies</h2>
      <p>Este sitio no usa cookies de analítica ni de publicidad. Solo guarda en tu navegador si ya viste la animación de entrada, durante la sesión. Si en el futuro añadimos analítica, te pediremos tu consentimiento antes.</p>
      <h2>Tus derechos</h2>
      <p>Puedes pedirnos acceder, corregir o borrar tus datos escribiendo a jdtoxoficial@gmail.com. Respondemos en un plazo razonable.</p>
      <h2>Responsable</h2>
      <p>JDTOX, Miami, Florida. Razón social: [POR CONFIRMAR].</p>
    </LegalPage>
  );
}
