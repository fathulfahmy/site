import { useState } from 'react'

import { PageHeader } from '@/components/PageHeader'
import { SectionLabel } from '@/components/SectionLabel'
import { Container, EditorialGrid, Section } from '@/components/layout'
import { contactIntro } from '@/content/site'

import { type ContactFormValues, EMPTY_CONTACT_FORM } from '../lib/validation.ts'
import { ContactForm } from './ContactForm'
import { DirectEmail } from './DirectEmail'

/**
 * `/contact` page body (spec §2.5): PageHeader → validated form → the
 * always-visible direct email block. Form values are owned here so the
 * direct-email mailto link updates live as the visitor types.
 */
export function ContactPage() {
  const [values, setValues] = useState<ContactFormValues>(() => ({ ...EMPTY_CONTACT_FORM }))

  return (
    <>
      <PageHeader eyebrow="Get in touch" title="Contact" lede={contactIntro} />

      <Section aria-labelledby="contact-form-heading">
        <Container>
          <EditorialGrid>
            <SectionLabel id="contact-form-heading" index="01" className="lg:col-span-3">
              Send a message
            </SectionLabel>
            <div className="lg:col-span-9">
              <ContactForm values={values} onValuesChange={setValues} />
            </div>
          </EditorialGrid>
        </Container>
      </Section>

      <Section aria-labelledby="direct-email-heading" className="border-t border-border">
        <Container>
          <EditorialGrid>
            <SectionLabel id="direct-email-heading" index="02" className="lg:col-span-3">
              Direct email
            </SectionLabel>
            <div className="lg:col-span-9">
              <DirectEmail values={values} />
            </div>
          </EditorialGrid>
        </Container>
      </Section>
    </>
  )
}
