const express = require('express')
const { connect } = require("puppeteer-real-browser")

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())

let browser = null
let page = null

async function startBrowser() {
  const res = await connect({
    headless: 'new',
    turnstile: true,
    disableXvfb: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
  })
  browser = res.browser
  page = res.page
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => undefined })
  })
}

async function solve(domain, siteKey, action) {
  await page.setRequestInterception(true)
  page.removeAllListeners("request")

  page.on("request", req => {
    const t = req.resourceType()
    if (t === "image" || t === "media" || t === "font") req.abort().catch(() => {})
    else req.continue().catch(() => {})
  })

  await page.goto(domain, { waitUntil: "networkidle2", timeout: 30000 })

  const hasRecaptcha = await page.waitForFunction(() => {
    return typeof grecaptcha !== 'undefined' && typeof grecaptcha.execute === 'function'
  }, { timeout: 15000 }).then(() => true).catch(() => false)

  if (!hasRecaptcha) {
    await page.evaluate(key => {
      return new Promise((res, rej) => {
        const s = document.createElement('script')
        s.src = 'https://www.google.com/recaptcha/api.js?render=' + key
        s.onload = () => {
          const i = setInterval(() => {
            if (typeof grecaptcha !== 'undefined' && typeof grecaptcha.execute === 'function') {
              clearInterval(i)
              res()
            }
          }, 100)
          setTimeout(() => { clearInterval(i); rej() }, 10000)
        }
        document.head.appendChild(s)
      })
    }, siteKey)
  }

  const token = await page.evaluate((key, act) => {
    return new Promise((res, rej) => {
      grecaptcha.ready(() => grecaptcha.execute(key, { action: act }).then(res).catch(rej))
    })
  }, siteKey, action)

  return token
}

app.post('/solve', async (req, res) => {
  const { domain, siteKey, action } = req.body

  if (!domain || !siteKey) return res.status(400).json({ error: "domain and siteKey required" })

  try {
    if (!browser) await startBrowser()
    const start = Date.now()
    const token = await solve(domain, siteKey, action || "submit")
    res.json({ token, time: (Date.now() - start) / 1000 })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/health', (req, res) => res.json({ status: "ok" }))

app.listen(port, () => console.log(`recaptcha solver running on port ${port}`))
