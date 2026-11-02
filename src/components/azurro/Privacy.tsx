import {
  LegalEmail,
  LegalPage,
  LegalSection,
} from "@/components/azurro/LegalLayout"

export function Privacy() {
  return (
    <LegalPage title="Privacy">
      <LegalSection label="Who we are">
        <p>
          Azurro (&quot;we&quot;, &quot;us&quot;) helps sports centres compare
          what was booked with what was played. Contact: <LegalEmail />.
        </p>
      </LegalSection>

      <LegalSection label="What we collect on this website">
        <p>
          When you fill in the form on our site, we collect your name, phone
          number and business name, the city where you operate, how many centres
          and grounds you run, your answers to the form&apos;s questions, and
          anything you choose to add in the notes field. Those questions cover
          what brought you here, how often you are at your centres, how you
          record bookings, how customers pay, and whether your grounds have
          CCTV. We also store a random id for that form and the last step you
          reached, so an unfinished form still reaches us as one entry.
        </p>
      </LegalSection>

      <LegalSection label="Why we collect it">
        <p>
          Only to call you back about Azurro, once, as the form says. We
          don&apos;t sell it, rent it or use it for advertising.
        </p>
      </LegalSection>

      <LegalSection label="Where it goes">
        <p>
          Your answers are saved in Airtable as you fill in the form, and a
          Telegram message is sent to us when you finish, so we can call you.
          Our website is hosted by Cloudflare. These providers may store data
          outside India.
        </p>
      </LegalSection>

      <LegalSection label="How long we keep it">
        <p>
          Up to 12 months after we last spoke, unless you become a customer. Ask
          us to delete it sooner and we will.
        </p>
      </LegalSection>

      <LegalSection label="Cookies">
        <p>
          We don&apos;t use advertising or tracking cookies, and this site
          doesn&apos;t set any cookies of its own. The pages load Bebas Neue and
          JetBrains Mono from Google Fonts.
        </p>
      </LegalSection>

      <LegalSection label="If your centre uses Azurro">
        <p>
          Your camera video stays at your centre. The PC there turns it into
          counts, and only the counts reach us, plus one still per camera taken
          during setup to mark the edges of each ground. Booking and payment
          records you enter are processed on your behalf, to run your reports.
          We don&apos;t sell any of it.
        </p>
      </LegalSection>

      <LegalSection label="Your rights">
        <p>
          You can ask us what we hold about you, ask us to correct it, or ask us
          to delete it. Email <LegalEmail /> and we&apos;ll reply within 30
          days.
        </p>
      </LegalSection>

      <LegalSection label="Questions or complaints">
        <p>
          <LegalEmail />
        </p>
      </LegalSection>
    </LegalPage>
  )
}
