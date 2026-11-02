import {
  LegalEmail,
  LegalPage,
  LegalProse,
} from "@/components/azurro/LegalLayout"

export function Terms() {
  return (
    <LegalPage title="Terms">
      <LegalProse>
        <p>
          These terms cover your use of azurro.co.in. If your centre uses
          Azurro, the agreement we make with your centre covers the service
          itself.
        </p>
        <p>
          The information on this site describes our product in general terms.
          It isn&apos;t a promise about results at any particular centre.
        </p>
        <p>
          Everything on this site (text, design, images) belongs to Azurro.
          Don&apos;t copy it without asking.
        </p>
        <p>
          We provide this site as it is. To the extent the law allows,
          we&apos;re not liable for losses that come from using it.
        </p>
        <p>
          These terms are governed by the laws of India, and the courts of
          Bengaluru have jurisdiction.
        </p>
        <p>
          Questions: <LegalEmail />
        </p>
      </LegalProse>
    </LegalPage>
  )
}
