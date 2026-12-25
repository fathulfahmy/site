import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { copyText, isAppleTouchDevice } from '../src/modules/contact/lib/clipboard.ts'
import {
  EMAILJS_RATE_LIMIT_MS,
  type EmailJsSdk,
  EmailJsSdkLoadError,
  EmailJsTimeoutError,
  describeContactSendError,
  describeMissingConfigMessage,
  describeRateLimitMessage,
  isPlaceholderEmailJsValue,
  readEmailJsConfig,
  sendContactEmail,
} from '../src/modules/contact/lib/emailjs.ts'
import {
  DEFAULT_MAIL_BODY,
  DEFAULT_MAIL_SUBJECT,
  buildMailtoHref,
  normalizeMailLines,
} from '../src/modules/contact/lib/mailto.ts'
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  type ContactFormValues,
  EMPTY_CONTACT_FORM,
  contactCharCount,
  getFirstInvalidField,
  isHoneypotFilled,
  isValidEmail,
  toContactPayload,
  validateContactField,
  validateContactForm,
} from '../src/modules/contact/lib/validation.ts'

const CONTACT_EMAIL = 'contact@fathulfahmy.com'

function filled(overrides: Partial<ContactFormValues> = {}): ContactFormValues {
  return {
    email: 'visitor@example.com',
    subject: 'Project enquiry',
    message: 'Hello Fathul, I would like to talk about a project.',
    company: '',
    ...overrides,
  }
}

describe('contact validation: email', () => {
  it('accepts ordinary and tagged addresses', () => {
    for (const email of [
      'name@example.com',
      'first.last+tag@sub.example.co.uk',
      'USER_123@Example-Domain.io',
      'a@b.co',
      '  name@example.com  ',
    ]) {
      assert.equal(isValidEmail(email), true, email)
    }
  })

  it('rejects malformed addresses', () => {
    for (const email of [
      '',
      '   ',
      'name',
      'name@',
      '@example.com',
      'name@example',
      'name@example.c',
      'name@example..com',
      'name@example.com.',
      'name @example.com',
      'name@ example.com',
      'name@@example.com',
      'name@-example.com',
      'name@example-.com',
      '.name@example.com',
      'name.@example.com',
      'na..me@example.com',
      'name@example.123',
      'name@example.c0m',
    ]) {
      assert.equal(isValidEmail(email), false, email)
    }
  })

  it('enforces the RFC length bounds after trimming', () => {
    const local = 'a'.repeat(64)
    assert.equal(isValidEmail(`${local}@example.com`), true)
    assert.equal(isValidEmail(`${'a'.repeat(65)}@example.com`), false)
    const longLocal = 'a'.repeat(64)
    const longDomain = `${'b'.repeat(60)}.${'b'.repeat(60)}.${'b'.repeat(60)}.${'c'.repeat(60)}.com`
    const longEmail = `${longLocal}@${longDomain}`
    assert.ok(longEmail.length > CONTACT_LIMITS.emailMax)
    assert.equal(isValidEmail(longEmail), false)

    const shortLocal = 'a'.repeat(64)
    const shortDomain = `${'b'.repeat(60)}.${'b'.repeat(60)}.${'b'.repeat(50)}.com`
    assert.ok(`${shortLocal}@${shortDomain}`.length <= CONTACT_LIMITS.emailMax)
    assert.equal(isValidEmail(`${shortLocal}@${shortDomain}`), true)
  })

  it('returns required, format and max-length messages', () => {
    assert.equal(validateContactField('email', '   '), 'Enter your email address.')
    assert.equal(
      validateContactField('email', 'not-an-email'),
      'Enter a valid email address, like name@example.com.',
    )
    assert.equal(
      validateContactField('email', `${'a'.repeat(250)}@example.com`),
      `Email address must be ${CONTACT_LIMITS.emailMax} characters or fewer.`,
    )
    assert.equal(validateContactField('email', '  name@example.com  '), undefined)
  })
})

describe('contact validation: subject', () => {
  it('requires 3–120 trimmed characters', () => {
    assert.equal(validateContactField('subject', '  '), 'Enter a subject.')
    assert.equal(validateContactField('subject', 'ab'), 'Subject must be at least 3 characters.')
    assert.equal(validateContactField('subject', '  a  '), 'Subject must be at least 3 characters.')
    assert.equal(validateContactField('subject', 'abc'), undefined)
    assert.equal(validateContactField('subject', '  abc  '), undefined)
    assert.equal(validateContactField('subject', 'x'.repeat(120)), undefined)
    assert.equal(validateContactField('subject', 'x'.repeat(120) + '   '), undefined)
    assert.equal(
      validateContactField('subject', 'x'.repeat(121)),
      'Subject must be 120 characters or fewer.',
    )
  })
})

describe('contact validation: message', () => {
  it('requires 10–2000 trimmed characters', () => {
    assert.equal(validateContactField('message', ''), 'Enter a message.')
    assert.equal(validateContactField('message', ' \n '), 'Enter a message.')
    assert.equal(
      validateContactField('message', '123456789'),
      'Message must be at least 10 characters.',
    )
    assert.equal(
      validateContactField('message', '  123456789  '),
      'Message must be at least 10 characters.',
    )
    assert.equal(validateContactField('message', '1234567890'), undefined)
    assert.equal(validateContactField('message', ' 1234567890 '), undefined)
    assert.equal(validateContactField('message', 'm'.repeat(2000)), undefined)
    assert.equal(
      validateContactField('message', 'm'.repeat(2001)),
      'Message must be 2000 characters or fewer.',
    )
  })
})

describe('contact form validation', () => {
  it('reports every invalid field in visual order', () => {
    const errors = validateContactForm({ ...EMPTY_CONTACT_FORM })
    assert.deepEqual(Object.keys(errors), ['email', 'subject', 'message'])
    assert.equal(errors.email, 'Enter your email address.')
    assert.equal(errors.subject, 'Enter a subject.')
    assert.equal(errors.message, 'Enter a message.')
    assert.equal(getFirstInvalidField(errors), 'email')
  })

  it('reports only the failing fields and picks the first invalid one', () => {
    const errors = validateContactForm(
      filled({ email: 'visitor@example.com', subject: 'ab', message: 'short' }),
    )
    assert.deepEqual(Object.keys(errors), ['subject', 'message'])
    assert.equal(getFirstInvalidField(errors), 'subject')
  })

  it('passes a complete form and ignores the honeypot for field validation', () => {
    assert.deepEqual(validateContactForm(filled()), {})
    assert.deepEqual(validateContactForm(filled({ company: 'Acme Corp' })), {})
    assert.equal(getFirstInvalidField({}), undefined)
    assert.deepEqual(CONTACT_FIELDS, ['email', 'subject', 'message'])
  })

  it('detects a filled honeypot only when it has non-whitespace content', () => {
    assert.equal(isHoneypotFilled(filled()), false)
    assert.equal(isHoneypotFilled(filled({ company: '   ' })), false)
    assert.equal(isHoneypotFilled(filled({ company: 'Acme' })), true)
  })

  it('builds a trimmed payload with exactly the three EmailJS params', () => {
    const payload = toContactPayload(
      filled({
        email: '  visitor@example.com ',
        subject: '  Project enquiry  ',
        message: '  Hello there, a message.  ',
        company: 'Acme',
      }),
    )
    assert.deepEqual(payload, {
      email: 'visitor@example.com',
      subject: 'Project enquiry',
      message: 'Hello there, a message.',
    })
    assert.deepEqual(Object.keys(payload), ['email', 'subject', 'message'])
  })

  it('counts trimmed characters for the visible counters', () => {
    assert.equal(contactCharCount(''), 0)
    assert.equal(contactCharCount('  hello  '), 5)
    assert.equal(contactCharCount('hello world'), 11)
  })
})

describe('mailto builder', () => {
  it('falls back to sensible defaults when subject and message are empty', () => {
    assert.equal(
      buildMailtoHref({ subject: '', message: '' }, CONTACT_EMAIL),
      'mailto:contact@fathulfahmy.com?subject=Hello%20Fathul&body=Hi%20Fathul%2C%0D%0A%0D%0A',
    )
    assert.equal(
      buildMailtoHref({ subject: '   ', message: ' \n ' }, CONTACT_EMAIL),
      'mailto:contact@fathulfahmy.com?subject=Hello%20Fathul&body=Hi%20Fathul%2C%0D%0A%0D%0A',
    )
  })

  it('encodes the subject and body from the current form values', () => {
    const href = buildMailtoHref(
      { subject: 'Freelance project: "site" & API?', message: 'Line one\nLine two' },
      CONTACT_EMAIL,
    )
    assert.ok(href.startsWith('mailto:contact@fathulfahmy.com?subject='))
    assert.ok(href.includes('subject=Freelance%20project%3A%20%22site%22%20%26%20API%3F'))
    assert.ok(href.includes('body=Line%20one%0D%0ALine%20two'))
    assert.equal(href.includes('\n'), false)
    assert.equal(href.includes(' '), false)
    assert.equal(href.includes('#'), false)
  })

  it('round-trips through URLSearchParams with CRLF newlines and reserved characters', () => {
    const subject = 'Re: budget #2 — 50% + more?'
    const message = 'Hi Fathul,\n\nBudget is $500 & timeline is Q1.\n100% remote?\n\nThanks!'
    const url = new URL(buildMailtoHref({ subject, message }, CONTACT_EMAIL))
    assert.equal(url.protocol, 'mailto:')
    assert.equal(url.pathname, CONTACT_EMAIL)
    assert.equal(url.searchParams.get('subject'), subject)
    assert.equal(url.searchParams.get('body'), normalizeMailLines(message))
    assert.ok(url.searchParams.get('body')?.includes('\r\n'))
  })

  it('normalises every newline style to CRLF in the encoded body', () => {
    assert.equal(normalizeMailLines('a\nb\r\nc\rd'), 'a\r\nb\r\nc\r\nd')
    const href = buildMailtoHref(
      { subject: 'Hi', message: 'one\r\ntwo\rthree\nfour' },
      CONTACT_EMAIL,
    )
    const body = decodeURIComponent(href.split('&body=')[1] ?? '')
    assert.equal(body, 'one\r\ntwo\r\nthree\r\nfour')
    assert.equal(href.split('%0D%0A').length - 1, 3)
  })

  it('collapses newlines/tabs in a subject to single spaces and trims both fields', () => {
    const url = new URL(
      buildMailtoHref(
        { subject: '  Hello\n\nthere\tfriend  ', message: '  padded message  ' },
        CONTACT_EMAIL,
      ),
    )
    assert.equal(url.searchParams.get('subject'), 'Hello there friend')
    assert.equal(url.searchParams.get('body'), 'padded message')
  })

  it('encodes long messages, emoji and percent signs without truncating', () => {
    const message = `${'Long sentence with 100% & symbols. '.repeat(120).trim()} 🚀 fin`
    const href = buildMailtoHref({ subject: 'Long one', message }, CONTACT_EMAIL)
    const url = new URL(href)
    assert.equal(url.searchParams.get('body'), message)
    assert.ok(href.includes('%F0%9F%9A%80'))
    assert.ok(href.includes('100%25'))
    assert.ok(href.includes('%26'))
    assert.ok(href.length > message.length)
  })

  it('never throws on lone UTF-16 surrogates', () => {
    const href = buildMailtoHref(
      { subject: 'Bad \uD800 surrogate', message: 'Text \uDC00 here' },
      CONTACT_EMAIL,
    )
    const url = new URL(href)
    assert.equal(url.searchParams.get('subject'), 'Bad \uFFFD surrogate')
    assert.equal(url.searchParams.get('body'), 'Text \uFFFD here')
  })

  it('exports the documented defaults', () => {
    assert.equal(DEFAULT_MAIL_SUBJECT, 'Hello Fathul')
    assert.equal(DEFAULT_MAIL_BODY, 'Hi Fathul,\n\n')
  })
})

describe('EmailJS placeholder and config detection', () => {
  it('treats missing, malformed and obvious placeholder values as placeholders', () => {
    for (const value of [
      null,
      undefined,
      '',
      '   ',
      'your_service_id',
      'YOUR_TEMPLATE_ID',
      'your-public-key',
      'yourpublickey',
      'xxx',
      'service_xxx',
      'changeme',
      'change_me',
      'replace_me',
      'service_id',
      'template_id',
      'public_key',
      'service_placeholder',
      'template_dummy',
      'service_test',
      'service_example',
      '<public-key>',
      'service id',
      'service.id',
      'not-an-id!',
    ]) {
      assert.equal(isPlaceholderEmailJsValue(value), true, String(value))
    }
  })

  it('accepts realistic EmailJS-shaped IDs', () => {
    for (const value of [
      'service_9k2l3m4',
      'service_a1b2c3d',
      'template_x9y8z7w',
      'template_ab12cd3',
      'd8fJ2kLm9QpR4sTu7VwX',
      'A1b2C3d4E5f6G7h8I9j0',
      '  service_9k2l3m4  ',
    ]) {
      assert.equal(isPlaceholderEmailJsValue(value), false, value)
    }
  })

  it('reads a complete, non-placeholder env object (trimming values)', () => {
    assert.deepEqual(
      readEmailJsConfig({
        VITE_EMAILJS_SERVICE_ID: '  service_9k2l3m4  ',
        VITE_EMAILJS_TEMPLATE_ID: 'template_x9y8z7w',
        VITE_EMAILJS_PUBLIC_KEY: 'd8fJ2kLm9QpR4sTu7VwX',
      }),
      {
        serviceId: 'service_9k2l3m4',
        templateId: 'template_x9y8z7w',
        publicKey: 'd8fJ2kLm9QpR4sTu7VwX',
      },
    )
  })

  it('returns null when any variable is missing or a placeholder', () => {
    const valid = {
      VITE_EMAILJS_SERVICE_ID: 'service_9k2l3m4',
      VITE_EMAILJS_TEMPLATE_ID: 'template_x9y8z7w',
      VITE_EMAILJS_PUBLIC_KEY: 'd8fJ2kLm9QpR4sTu7VwX',
    }
    assert.equal(readEmailJsConfig({}), null)
    assert.equal(readEmailJsConfig(undefined), null)
    assert.equal(readEmailJsConfig({ ...valid, VITE_EMAILJS_SERVICE_ID: '' }), null)
    assert.equal(
      readEmailJsConfig({ ...valid, VITE_EMAILJS_TEMPLATE_ID: 'your_template_id' }),
      null,
    )
    assert.equal(readEmailJsConfig({ ...valid, VITE_EMAILJS_PUBLIC_KEY: 'YOUR_PUBLIC_KEY' }), null)
    assert.equal(readEmailJsConfig({ ...valid, VITE_EMAILJS_PUBLIC_KEY: 'changeme' }), null)
    assert.equal(readEmailJsConfig({ ...valid, VITE_EMAILJS_SERVICE_ID: undefined }), null)
  })
})

describe('sendContactEmail contract', () => {
  const config = {
    serviceId: 'service_9k2l3m4',
    templateId: 'template_x9y8z7w',
    publicKey: 'd8fJ2kLm9QpR4sTu7VwX',
  }
  const payload = {
    email: 'visitor@example.com',
    subject: 'Project enquiry',
    message: 'Hello Fathul, I would like to talk about a project.',
  }

  it('loads the SDK lazily and sends exactly the three template params with publicKey', async () => {
    let loaderCalls = 0
    const calls: Array<{ args: unknown[] }> = []
    const fakeSdk: EmailJsSdk = {
      send: async (...args) => {
        calls.push({ args })
        return { status: 200, text: 'OK' }
      },
    }
    await sendContactEmail(config, payload, {
      loadSdk: async () => {
        loaderCalls += 1
        return fakeSdk
      },
    })
    assert.equal(loaderCalls, 1)
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0]?.args, [
      'service_9k2l3m4',
      'template_x9y8z7w',
      { email: 'visitor@example.com', subject: 'Project enquiry', message: payload.message },
      { publicKey: 'd8fJ2kLm9QpR4sTu7VwX' },
    ])
    assert.deepEqual(Object.keys(calls[0]?.args[2] as object), ['email', 'subject', 'message'])
  })

  it('wraps SDK load failures in EmailJsSdkLoadError without attempting a send', async () => {
    let loaderCalls = 0
    const cause = new TypeError('Failed to fetch dynamically imported module')
    await assert.rejects(
      () =>
        sendContactEmail(config, payload, {
          loadSdk: async () => {
            loaderCalls += 1
            throw cause
          },
        }),
      (error: unknown) => {
        assert.ok(error instanceof EmailJsSdkLoadError)
        assert.equal(error.name, 'EmailJsSdkLoadError')
        assert.equal(error.cause, cause)
        return true
      },
    )
    assert.equal(loaderCalls, 1)
  })

  it('times out a hung send with EmailJsTimeoutError', async () => {
    const fakeSdk: EmailJsSdk = { send: () => new Promise(() => {}) }
    await assert.rejects(
      () => sendContactEmail(config, payload, { loadSdk: async () => fakeSdk, timeoutMs: 10 }),
      (error: unknown) => {
        assert.ok(error instanceof EmailJsTimeoutError)
        return true
      },
    )
  })

  it('propagates SDK rejections (e.g. a 429 response status) to the caller', async () => {
    const fakeSdk: EmailJsSdk = {
      send: async () => {
        throw { status: 429, text: 'Too Many Requests' }
      },
    }
    await assert.rejects(
      () => sendContactEmail(config, payload, { loadSdk: async () => fakeSdk }),
      (error: unknown) => {
        assert.equal((error as { status?: number }).status, 429)
        return true
      },
    )
  })
})

describe('contact failure messages', () => {
  it('uses a one-second rate-limit window', () => {
    assert.equal(EMAILJS_RATE_LIMIT_MS, 1000)
  })

  it('explains a missing/placeholder EmailJS config and points at the fallback', () => {
    const message = describeMissingConfigMessage(CONTACT_EMAIL)
    assert.match(message, /isn't connected/)
    assert.ok(message.includes(CONTACT_EMAIL))
    assert.match(message, /below/)
  })

  it('maps load, timeout, rate-limit, network, client, server and unknown errors', () => {
    const cases: Array<[unknown, RegExp]> = [
      [new EmailJsSdkLoadError(), /couldn't load/i],
      [Object.assign(new Error('x'), { name: 'ChunkLoadError' }), /couldn't load/i],
      [new EmailJsTimeoutError(), /took too long/i],
      [{ status: 429, text: 'Too Many Requests' }, /too quickly/i],
      [new Error('Too Many Requests'), /too quickly/i],
      [new TypeError('Failed to fetch'), /couldn't reach/i],
      [new Error('NetworkError when attempting to fetch resource.'), /couldn't reach/i],
      [new TypeError('Load failed'), /couldn't reach/i],
      [{ status: 0, text: '' }, /couldn't reach/i],
      [{ status: 400, text: 'Bad Request' }, /rejected the request/i],
      [{ status: 403, text: 'Forbidden' }, /rejected the request/i],
      [{ status: 500, text: 'Internal Server Error' }, /trouble right now \(error 500\)/i],
      [{ status: 503, text: 'Service Unavailable' }, /trouble right now \(error 503\)/i],
      [new Error('something odd'), /Something went wrong/],
      [null, /Something went wrong/],
      ['boom', /Something went wrong/],
    ]
    for (const [error, pattern] of cases) {
      const message = describeContactSendError(error, CONTACT_EMAIL)
      assert.match(message, pattern, String(error))
      assert.ok(message.includes(CONTACT_EMAIL), `fallback email missing for ${String(error)}`)
      assert.match(message, /below/, `fallback pointer missing for ${String(error)}`)
    }
  })

  it('produces the same wording for a client-side cooldown and a 429', () => {
    assert.equal(
      describeContactSendError({ status: 429, text: 'Too Many Requests' }, CONTACT_EMAIL),
      describeRateLimitMessage(CONTACT_EMAIL),
    )
  })
})

describe('isAppleTouchDevice', () => {
  it('detects iPhone, iPad and iPod user agents', () => {
    for (const userAgent of [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15',
      'Mozilla/5.0 (iPad; CPU OS 12_2 like Mac OS X) AppleWebKit/605.1.15',
      'Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
    ]) {
      assert.equal(isAppleTouchDevice(userAgent, 'iPhone', 5), true, userAgent)
    }
  })

  it('detects iPadOS reporting a Macintosh platform with touch support', () => {
    assert.equal(
      isAppleTouchDevice(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
        'MacIntel',
        5,
      ),
      true,
    )
    assert.equal(
      isAppleTouchDevice(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
        'MacIntel',
        0,
      ),
      false,
    )
  })

  it('does not match desktop Windows, Linux or Android devices', () => {
    assert.equal(
      isAppleTouchDevice(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0',
        'Win32',
        10,
      ),
      false,
    )
    assert.equal(
      isAppleTouchDevice(
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0',
        'Linux x86_64',
        0,
      ),
      false,
    )
    assert.equal(
      isAppleTouchDevice(
        'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/130.0.0.0',
        'Linux armv8l',
        5,
      ),
      false,
    )
  })
})

describe('legacy copy fallback', () => {
  async function runLegacyCopy(userAgent: string, platform: string, maxTouchPoints: number) {
    const calls: string[] = []
    const attributes: Record<string, string> = {}
    const textarea = {
      value: '',
      style: {} as Record<string, string>,
      tabIndex: 0,
      contentEditable: 'inherit',
      readOnly: false,
      setAttribute(name: string, value: string) {
        attributes[name] = value
        if (name === 'readonly') this.readOnly = true
      },
      select() {
        calls.push('select')
      },
      setSelectionRange() {
        calls.push('setSelectionRange')
      },
      remove() {
        calls.push('remove')
      },
      focus() {
        calls.push('focus')
      },
    }
    const selection = {
      removeAllRanges() {
        calls.push('removeAllRanges')
      },
      addRange() {
        calls.push('addRange')
      },
    }
    const fakeDocument = {
      activeElement: null,
      body: {
        appendChild() {
          calls.push('appendChild')
        },
      },
      createElement() {
        return textarea
      },
      createRange() {
        return {
          selectNodeContents() {
            calls.push('selectNodeContents')
          },
        }
      },
      execCommand(command: string) {
        calls.push(`execCommand:${command}`)
        return true
      },
    }
    const fakeWindow = {
      getSelection() {
        return selection
      },
    }
    const fakeNavigator = {
      userAgent,
      platform,
      maxTouchPoints,
      clipboard: undefined,
    }

    const keys = ['navigator', 'document', 'window', 'HTMLElement', 'SVGElement'] as const
    const saved = keys.map((key) => Object.getOwnPropertyDescriptor(globalThis, key))
    class FakeElement {}
    for (const [key, value] of [
      ['navigator', fakeNavigator],
      ['document', fakeDocument],
      ['window', fakeWindow],
      ['HTMLElement', FakeElement],
      ['SVGElement', FakeElement],
    ] as const) {
      Object.defineProperty(globalThis, key, { value, configurable: true, writable: true })
    }

    try {
      const outcome = await copyText('contact@fathulfahmy.com')
      return { outcome, calls, attributes, textarea }
    } finally {
      keys.forEach((key, index) => {
        const descriptor = saved[index]
        if (descriptor) Object.defineProperty(globalThis, key, descriptor)
        else Reflect.deleteProperty(globalThis, key)
      })
    }
  }

  it('uses a range selection on an editable textarea on iOS', async () => {
    const { outcome, calls, attributes, textarea } = await runLegacyCopy(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15',
      'iPhone',
      5,
    )

    assert.equal(outcome, 'copied')
    assert.equal(textarea.readOnly, false)
    assert.equal(attributes['contenteditable'], 'true')
    assert.equal('readonly' in attributes, false)
    assert.equal(textarea.style.fontSize, '16px')
    assert.deepEqual(calls, [
      'appendChild',
      'focus',
      'selectNodeContents',
      'removeAllRanges',
      'addRange',
      'setSelectionRange',
      'execCommand:copy',
      'remove',
    ])
  })

  it('keeps the readonly textarea selection on desktop browsers', async () => {
    const { outcome, calls, attributes, textarea } = await runLegacyCopy(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0',
      'Win32',
      10,
    )

    assert.equal(outcome, 'copied')
    assert.equal(textarea.readOnly, true)
    assert.equal(attributes.readonly, '')
    assert.equal('contenteditable' in attributes, false)
    assert.deepEqual(calls, [
      'appendChild',
      'select',
      'setSelectionRange',
      'execCommand:copy',
      'remove',
    ])
  })
})

describe('copyText fallback chain', () => {
  it('uses the Clipboard API when it succeeds', async () => {
    const calls: string[] = []
    const outcome = await copyText('contact@fathulfahmy.com', {
      writeClipboard: async (text) => {
        calls.push(`clipboard:${text}`)
      },
      legacyCopy: () => {
        calls.push('legacy')
        return true
      },
      selectFallback: () => calls.push('select'),
    })
    assert.equal(outcome, 'copied')
    assert.deepEqual(calls, ['clipboard:contact@fathulfahmy.com'])
  })

  it('falls back to execCommand when the Clipboard API rejects or throws', async () => {
    for (const writeClipboard of [
      () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
      () => {
        throw new Error('clipboard unavailable')
      },
    ]) {
      const calls: string[] = []
      const outcome = await copyText('contact@fathulfahmy.com', {
        writeClipboard,
        legacyCopy: (text) => {
          calls.push(`legacy:${text}`)
          return true
        },
        selectFallback: () => calls.push('select'),
      })
      assert.equal(outcome, 'copied')
      assert.deepEqual(calls, ['legacy:contact@fathulfahmy.com'])
    }
  })

  it('selects the visible text and reports manual copy when both copy paths fail', async () => {
    const selected: string[] = []
    const outcome = await copyText('contact@fathulfahmy.com', {
      writeClipboard: () => Promise.reject(new Error('Denied')),
      legacyCopy: () => false,
      selectFallback: (text) => selected.push(text),
    })
    assert.equal(outcome, 'manual')
    assert.deepEqual(selected, ['contact@fathulfahmy.com'])
  })

  it('treats a throwing legacy path as failure and still selects the text', async () => {
    const selected: string[] = []
    const outcome = await copyText('contact@fathulfahmy.com', {
      writeClipboard: () => Promise.reject(new Error('Denied')),
      legacyCopy: () => {
        throw new Error('execCommand exploded')
      },
      selectFallback: (text) => selected.push(text),
    })
    assert.equal(outcome, 'manual')
    assert.deepEqual(selected, ['contact@fathulfahmy.com'])
  })

  it('degrades to manual without a DOM, Clipboard API or callbacks', async () => {
    assert.equal(await copyText('contact@fathulfahmy.com'), 'manual')
    assert.equal(
      await copyText('contact@fathulfahmy.com', {
        writeClipboard: undefined,
        legacyCopy: undefined,
      }),
      'manual',
    )
  })

  it('uses the legacy path when no Clipboard API writer is available', async () => {
    const calls: string[] = []
    const outcome = await copyText('contact@fathulfahmy.com', {
      legacyCopy: (text) => {
        calls.push(text)
        return true
      },
    })
    assert.equal(outcome, 'copied')
    assert.deepEqual(calls, ['contact@fathulfahmy.com'])
  })
})
