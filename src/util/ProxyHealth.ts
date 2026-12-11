import { Impit } from 'impit'
import type { AccountProxy } from '../interface/Account'

// The account proxy is a tunnel to a home server that is switched off at night. When it is down every
// page fails with "can't connect", so check it before spending an account's login (and its legacy
// retry) on a dead connection.

const PROBE_URLS = ['https://www.bing.com/favicon.ico', 'https://rewards.bing.com/favicon.ico']
const PROBE_TIMEOUT_MS = 15_000

function proxyUrlOf(proxy: AccountProxy): string | null {
    if (!proxy?.url) return null
    const base = /^[a-z][a-z\d+.-]*:\/\//i.test(proxy.url) ? proxy.url : `http://${proxy.url}`
    const url = new URL(base)
    if (proxy.port) url.port = String(proxy.port)
    if (proxy.username) url.username = encodeURIComponent(proxy.username)
    if (proxy.password) url.password = encodeURIComponent(proxy.password)
    return url.toString().replace(/\/$/, '')
}

/** True when the account has no proxy, or a request through it reaches Bing. */
export async function isProxyUp(proxy: AccountProxy): Promise<boolean> {
    const proxyUrl = proxyUrlOf(proxy)
    if (!proxyUrl) return true

    const client = new Impit({ browser: 'chrome', proxyUrl, timeout: PROBE_TIMEOUT_MS })
    for (const url of PROBE_URLS) {
        try {
            const res = await client.fetch(url, { method: 'GET' })
            if (res.status > 0 && res.status < 500) return true
        } catch {
            // try the next probe
        }
    }
    return false
}
