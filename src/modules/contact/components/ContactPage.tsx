import { useState } from 'react'

import { PageHeader } from '@/components/PageHeader'
import { Container, Section } from '@/components/layout'
import { contactIntro } from '@/content/site'

import { type ContactFormValues, EMPTY_CONTACT_FORM } from '../lib/validation.ts'
import { ContactForm } from './ContactForm'
import { DirectEmail } from './DirectEmail'

export function ContactPage() {
  const [values, setValues] = useState<ContactFormValues>(() => ({ ...EMPTY_CONTACT_FORM }))

  return (
    <>
      <PageHeader title="Contact" lede={contactIntro} />

      <Section aria-labelledby="contact-form-heading" className="pt-10 md:pt-12 lg:pt-14">
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 id="contact-form-heading" className="text-h2 font-semibold text-text">
                Send a message
              </h2>
              <p className="mt-3 max-w-[32ch] text-[0.95rem] leading-relaxed text-muted">
                Include a few details about the project, role or question.
              </p>
            </div>
            <div className="lg:col-span-8">
              <ContactForm values={values} onValuesChange={setValues} />
            </div>
          </div>
        </Container>
      </Section>

      <Section
        aria-labelledby="direct-email-heading"
        className="border-t-2 border-border bg-surface"
      >
        <Container>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <h2 id="direct-email-heading" className="text-h2 font-semibold text-text">
                Email me directly
              </h2>
              <p className="mt-3 max-w-[32ch] text-[0.95rem] leading-relaxed text-muted">
                For direct inquiries, use the address below.
              </p>
            </div>
            <div className="lg:col-span-8">
              <DirectEmail values={values} />
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
