import ms, { StringValue } from 'ms'
import { randomInt } from 'crypto'

export function isBrowserClosedError(error: unknown): boolean {
    const msg = (error instanceof Error ? error.message : String(error ?? '')).toLowerCase()
    if (!msg) return false
    return (
        msg.includes('has been closed') ||
        msg.includes('target closed') ||
        msg.includes('target page, context or browser') ||
        msg.includes('browser has disconnected') ||
        msg.includes('browser closed') ||
        msg.includes('connection closed') ||
        msg.includes('session closed') ||
        msg.includes('page closed') ||
        msg.includes('websocket connection closed')
    )
}

export default class Util {
    // Cryptographically secure random float between 0 and 1
    private cryptoRandom(): number {
        return randomInt(0, 1000000) / 1000000
    }

    // Cryptographically secure random integer between min and max (inclusive)
    private cryptoRandomInt(min: number, max: number): number {
        return randomInt(min, max + 1)
    }

    async wait(time: number | string): Promise<void> {
        if (typeof time === 'string') {
            time = this.stringToNumber(time)
        }

        return new Promise<void>(resolve => {
            setTimeout(resolve, time)
        })
    }

    /**
     * Timezone the account browses from (set from the exit IP when the browser starts). Microsoft's
     * day - and so the Daily Set key - follows it, not the server clock (GitHub runners are UTC).
     */
    static accountTimeZone: string | null = null

    // MM/DD/YYYY in the account's timezone (host timezone until one is known)
    getFormattedDate(ms = Date.now()): string {
        const timeZone = Util.accountTimeZone ?? undefined
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date(ms))
        const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? ''

        return `${part('month')}/${part('day')}/${part('year')}`
    }

    shuffleArray<T>(array: T[]): T[] {
        for (let i = array.length - 1; i > 0; i--) {
            const j = this.cryptoRandomInt(0, i)

            const a = array[i]
            const b = array[j]

            if (a === undefined || b === undefined) continue

            array[i] = b
            array[j] = a
        }

        return array
    }

    randomNumber(min: number, max: number): number {
        return this.cryptoRandomInt(min, max)
    }

    chunkArray<T>(arr: T[], numChunks: number): T[][] {
        const chunkSize = Math.ceil(arr.length / numChunks)
        const chunks: T[][] = []

        for (let i = 0; i < arr.length; i += chunkSize) {
            const chunk = arr.slice(i, i + chunkSize)
            chunks.push(chunk)
        }

        return chunks
    }

    stringToNumber(input: string | number): number {
        if (typeof input === 'number') {
            return input
        }
        const value = input.trim()

        const milisec = ms(value as StringValue)

        if (milisec === undefined) {
            throw new Error(
                `The input provided (${input}) cannot be parsed to a valid time! Use a format like "1 min", "1m" or "1 minutes"`
            )
        }

        return milisec
    }

    normalizeString(string: string): string {
        return string
            .normalize('NFD')
            .trim()
            .toLowerCase()
            .replace(/[^\x20-\x7E]/g, '')
            .replace(/[?!]/g, '')
    }

    getEmailUsername(email: string): string {
        return email.split('@')[0] ?? 'Unknown'
    }

    randomDelay(min: string | number, max: string | number): number {
        const minMs = typeof min === 'number' ? min : this.stringToNumber(min)
        const maxMs = typeof max === 'number' ? max : this.stringToNumber(max)
        return Math.floor(this.randomNumber(minMs, maxMs))
    }

    serverActionAcknowledged(response: unknown): boolean {
        const text = typeof response === 'string' ? response : String(response ?? '')
        return /^\d+:true\s*$/m.test(text)
    }

    // Human-like typing delay (300-750ms per keystroke - slow one-finger typist)
    humanTypingDelay(): number {
        // 30% chance of a longer pause (simulating thinking/looking for key)
        if (this.cryptoRandom() < 0.30) {
            return this.randomNumber(1500, 3000)
        }
        // 12% chance of very long pause (hesitation before hitting the next key)
        if (this.cryptoRandom() < 0.12) {
            return this.randomNumber(3000, 6000)
        }
        // 10% chance of a fast key-burst (humans occasionally type several keys quickly)
        if (this.cryptoRandom() < 0.10) {
            return this.randomNumber(90, 200)
        }
        return this.randomNumber(300, 750)
    }

    // Human-like page load delay (20-45 seconds - simulating slow internet)
    humanPageLoadDelay(): number {
        return this.randomNumber(20000, 45000)
    }

    // Human-like form input delay (3-6 seconds before/after inputs - slow form filling)
    humanFormInputDelay(): number {
        return this.randomNumber(3000, 6000)
    }

    // Human-like scroll delay (2-4 seconds between scrolls - slow scrolling)
    humanScrollDelay(): number {
        return this.randomNumber(2000, 4000)
    }

    // Human-like click delay (1500-3000ms before clicking - slow deliberate clicking)
    humanClickDelay(): number {
        return this.randomNumber(1500, 3000)
    }

    // Human-like hover delay (400-800ms before hovering)
    humanHoverDelay(): number {
        return this.randomNumber(400, 800)
    }

    // Human-like activity delay (8-15 seconds between activities - slow transitions)
    humanActivityDelay(): number {
        return this.randomNumber(8000, 15000)
    }

    // Human-like navigation delay (10-20 seconds after navigation - slow internet)
    humanNavigationDelay(): number {
        return this.randomNumber(10000, 20000)
    }

    // Random distraction pause (5-15 seconds occasionally)
    humanDistractionPause(): number {
        return this.randomNumber(5000, 15000)
    }

    // Check if should take a distraction break (15% chance)
    shouldTakeDistractionBreak(): boolean {
        return this.cryptoRandom() < 0.15
    }

    // Human-like reading time based on content length
    humanReadingTime(contentLength: number): number {
        // Average reading speed: 200-300 words per minute
        // Assume ~5 characters per word
        const words = contentLength / 5
        const readingTimeMs = (words / 250) * 60 * 1000 // 250 wpm average
        return this.randomNumber(Math.max(2000, readingTimeMs * 0.8), readingTimeMs * 1.2)
    }

    // Human-like search query delay (varies by query length)
    humanSearchQueryDelay(queryLength: number): number {
        // Longer queries take more time to "think" about
        const baseDelay = Math.min(queryLength * 30, 500)
        return this.randomNumber(baseDelay, baseDelay + 500)
    }

    // Natural typing with variable speed
    async typeHumanLike(page: any, selector: string, text: string): Promise<void> {
        const element = await page.locator(selector)
        await element.click()

        for (const char of text) {
            await page.keyboard.type(char, { delay: this.humanTypingDelay() })
        }
    }

    // Realistic keystrokes for login fields: short key holds, uneven gaps, small pauses after @ . _ -
    // 'code' types a 6-digit code in two chunks like someone reading it off another screen
    // Only 'text' gets the occasional corrected typo - passwords and codes never do
    async typeLikeHuman(page: any, text: string, kind: 'text' | 'secret' | 'code' = 'text'): Promise<void> {
        const chars = [...text]

        for (let i = 0; i < chars.length; i++) {
            const char = chars[i] as string

            if (kind === 'text' && /[a-y]/.test(char) && this.cryptoRandom() < 0.02) {
                await page.keyboard.type(String.fromCharCode(char.charCodeAt(0) + 1), {
                    delay: this.randomNumber(40, 110)
                })
                await this.wait(this.randomNumber(250, 650))
                await page.keyboard.press('Backspace', { delay: this.randomNumber(40, 100) })
                await this.wait(this.randomNumber(150, 350))
            }

            // delay here is the key hold time (keydown -> keyup), not the gap between keys
            await page.keyboard.type(char, { delay: this.randomNumber(35, 110) })
            if (i === chars.length - 1) break

            let gap = this.randomNumber(70, 220)
            if (kind === 'secret') gap += this.randomNumber(30, 120)
            if ('@._-'.includes(char)) gap += this.randomNumber(120, 400)
            if (kind === 'code' && chars.length === 6 && i === 2) gap += this.randomNumber(500, 1300)
            if (this.cryptoRandom() < 0.05) gap += this.randomNumber(300, 900)
            await this.wait(gap)
        }
    }
}
