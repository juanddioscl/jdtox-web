import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Términos y condiciones", description: "Términos y condiciones de las membresías y mentorías JDTOX." };

export default function Terminos() {
  return (
    <LegalPage title="Términos y condiciones">
      <h2>Objeto</h2>
      <p>JDTOX ofrece membresías y mentorías de vida saludable: acompañamiento educativo sobre hábitos, alimentación, jugos naturales y ejercicio, por videollamada y en línea, desde Miami para personas de cualquier idioma y lugar.</p>
      <h2>Planes</h2>
      <p>Plan Nutricional 1, Plan Premium y Plan Deluxe, con pago mensual, trimestral o anual. El contenido de cada plan y su precio son los publicados en jdtox.com al momento de la compra.</p>
      <h2>Requisitos</h2>
      <p>Ser mayor de 18 años o contar con autorización escrita del padre, madre o tutor; tener celular, internet y una aplicación de videollamada; y dar información verdadera sobre hábitos y restricciones alimentarias.</p>
      <h2>Pagos y cancelación</h2>
      <p>La membresía se activa con el pago confirmado. Precios en dólares de Estados Unidos (USD). Recibes el comprobante por correo. Ningún pago se solicita por canales distintos a los oficiales. Política de cancelación y reembolsos: [POR CONFIRMAR].</p>
      <h2>Agenda</h2>
      <p>Puedes reprogramar una sesión avisando con al menos 24 horas de anticipación.</p>
      <h2>Salud</h2>
      <p>El servicio es educativo y no sustituye el consejo, diagnóstico ni tratamiento médico. JDTOX no promete pérdida de peso ni resultados médicos. Revisa alergias e intolerancias antes de consumir cualquier ingrediente y consulta a tu médico antes de empezar un programa de ejercicio.</p>
      <h2>Canales oficiales</h2>
      <p>jdtox.com, jdtoxoficial@gmail.com y el WhatsApp oficial [POR CONFIRMAR]. Razón social y dirección: [POR CONFIRMAR].</p>
    </LegalPage>
  );
}
