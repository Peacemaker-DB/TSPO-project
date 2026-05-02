import { chromium } from 'playwright';
import crypto from 'crypto';

function getArg(name, def = null) {
    const i = process.argv.indexOf(`--${name}`);

    if (i === -1) {
        return def;
    }

    return process.argv[i + 1] ?? def;
}

const url = getArg('url');
const limit = Math.max(1, Number(getArg('limit', 20)));
const headless = String(getArg('headless', 'true')) !== 'false';
const timeoutMs = Number(getArg('timeout', 120000));

if (!url) {
    console.error('Missing --url');
    process.exit(2);
}

function normalizeUrl(input) {
    let u = input.trim();

    if (!u.includes('/reviews')) {
        u = u.replace(/\/+$/, '') + '/reviews/';
    }

    return u;
}

function normalizeText(value) {
    if (!value) {
        return null;
    }

    const text = String(value)
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/\s*…\s*ещ[её]\s*$/iu, '')
        .trim();

    return text.length ? text : null;
}

function parseRatingFromText(text) {
    if (!text) {
        return null;
    }

    const normalized = String(text).replace(',', '.');

    const fromFiveMatch = normalized.match(/([1-5](?:\.\d+)?)\s*(?:из|\/)\s*5/i);

    if (fromFiveMatch) {
        return Number(fromFiveMatch[1]);
    }

    const ratingMatch = normalized.match(/оценк[а-я]*\s*([1-5](?:\.\d+)?)/i);

    if (ratingMatch) {
        return Number(ratingMatch[1]);
    }

    return null;
}

function makeFallbackId(author, reviewedAt, text) {
    return crypto
        .createHash('sha1')
        .update(`${author ?? ''}|${reviewedAt ?? ''}|${text ?? ''}`)
        .digest('hex');
}
async function gotoWithRetry(page, target, timeoutMs, attempts = 3) {
    let lastError = null;

    for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
            await page.goto(target, {
                waitUntil: 'domcontentloaded',
                timeout: timeoutMs,
            });

            return;
        } catch (error) {
            lastError = error;

            if (attempt < attempts) {
                await page.waitForTimeout(2500 * attempt);
            }
        }
    }

    throw lastError;
}
async function expandCollapsedReviews(page) {
    for (let round = 0; round < 5; round++) {
        const clicked = await page.evaluate(() => {
            const candidates = Array.from(document.querySelectorAll('button, span, div, a'));

            const expandButtons = candidates.filter((element) => {
                const text = (element.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();

                if (!text) {
                    return false;
                }

                const rect = element.getBoundingClientRect();

                if (rect.width <= 0 || rect.height <= 0) {
                    return false;
                }

                return text === 'ещё' || text === 'еще' || text === 'читать полностью';
            });

            let clickCount = 0;

            for (const element of expandButtons.slice(0, 30)) {
                try {
                    element.click();
                    clickCount++;
                } catch {
                    // Игнорируем элементы, которые нельзя кликнуть.
                }
            }

            return clickCount;
        });

        if (clicked === 0) {
            break;
        }

        await page.waitForTimeout(800);
    }
}
(async () => {
    const browser = await chromium.launch({
        headless,
        args: [
            '--disable-blink-features=AutomationControlled',
            '--no-sandbox',
            '--disable-dev-shm-usage',
        ],
    });

    const context = await browser.newContext({
        locale: 'ru-RU',
        viewport: {
            width: 1366,
            height: 900,
        },
        userAgent:
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
    });

    const page = await context.newPage();
    page.setDefaultTimeout(Math.min(timeoutMs, 120000));

    const target = normalizeUrl(url);

    await gotoWithRetry(page, target, timeoutMs);

    await page.waitForTimeout(3500);

    let stableRounds = 0;
    let prevTextCount = 0;

    for (let i = 0; i < 45; i++) {
        const textCount = await page.evaluate(() => {
            const reviewTextSelectors = [
                '[itemprop="reviewBody"]',
                '[class*="business-review-view__body-text"]',
                '[class*="business-review-view__body"]',
                '[class*="business-review-view__text"]',
                '[class*="orgpage-review-item-view__text"]',
            ];

            const nodes = [];

            for (const selector of reviewTextSelectors) {
                nodes.push(...document.querySelectorAll(selector));
            }

            const uniqueTexts = new Set(
                nodes
                    .map((node) => node.textContent?.replace(/\s+/g, ' ').trim())
                    .filter(Boolean)
            );

            return uniqueTexts.size;
        });

        if (textCount >= limit) {
            break;
        }

        if (textCount === prevTextCount) {
            stableRounds++;
        } else {
            stableRounds = 0;
        }

        prevTextCount = textCount;

        if (stableRounds >= 6) {
            break;
        }

        await page.evaluate(() => {
            const possibleScrollers = [
                '[class*="scroll__container"]',
                '[class*="scroll-content"]',
                '[class*="Scroller"]',
                '[class*="sidebar-view"]',
                '[class*="business-tab-wrapper"]',
            ];

            for (const selector of possibleScrollers) {
                const scroller = document.querySelector(selector);

                if (scroller && scroller.scrollHeight > scroller.clientHeight) {
                    scroller.scrollBy(0, 1400);
                    return;
                }
            }

            window.scrollBy(0, 1400);
        });

        await page.waitForTimeout(1300);
    }
    await expandCollapsedReviews(page);
    const items = await page.evaluate((maxItems) => {
        function clean(value) {
            if (!value) {
                return null;
            }

            const text = String(value)
                .replace(/\u00a0/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();

            return text.length ? text : null;
        }

        function pickText(root, selectors) {
            for (const selector of selectors) {
                const elements = Array.from(root.querySelectorAll(selector));

                for (const element of elements) {
                    const text = clean(element.innerText || element.textContent);

                    if (text) {
                        return text;
                    }
                }
            }

            return null;
        }

        function pickAttr(root, selectors, attr) {
            for (const selector of selectors) {
                const element = root.querySelector(selector);

                if (!element) {
                    continue;
                }

                const value = element.getAttribute(attr);

                if (value && value.trim()) {
                    return value.trim();
                }
            }

            return null;
        }

        function isVisibleEnough(element) {
            const rect = element.getBoundingClientRect();

            return rect.width > 100 && rect.height > 40;
        }

        function isNoiseText(text) {
            if (!text) {
                return true;
            }

            const t = text.toLowerCase();

            const noiseParts = [
                'оценка',
                'ответить',
                'поделиться',
                'пожаловаться',
                'показать полностью',
                'скрыть',
                'читать далее',
                'написать отзыв',
                'все отзывы',
                'сначала новые',
                'сначала старые',
                'по умолчанию',
                'сортировать',
                'яндекс',
                'карты',
            ];

            if (text.length < 12) {
                return true;
            }

            if (text.length > 5000) {
                return true;
            }

            return noiseParts.some((part) => t === part);
        }

        function textLooksLikeReview(text) {
            if (!text || isNoiseText(text)) {
                return false;
            }

            const lettersCount = (text.match(/[а-яёa-z]/gi) || []).length;

            if (lettersCount < 10) {
                return false;
            }

            const wordsCount = text.split(/\s+/).filter(Boolean).length;

            if (wordsCount < 3) {
                return false;
            }

            return true;
        }

        function nearestReviewCard(textElement) {
            const cardSelectors = [
                '[itemprop="review"]',
                '[class*="business-review-view"]',
                '[class*="orgpage-review-item-view"]',
            ];

            for (const selector of cardSelectors) {
                const card = textElement.closest(selector);

                if (card && isVisibleEnough(card)) {
                    return card;
                }
            }

            return textElement.parentElement;
        }

        const reviewTextSelectors = [
            '[itemprop="reviewBody"]',
            '[class*="business-review-view__body-text"]',
            '[class*="business-review-view__body"]',
            '[class*="business-review-view__text"]',
            '[class*="orgpage-review-item-view__text"]',
        ];

        const textElements = [];

        for (const selector of reviewTextSelectors) {
            textElements.push(...document.querySelectorAll(selector));
        }

        const uniqueCards = [];
        const seenCards = new Set();

        for (const textElement of textElements) {
            const text = clean(textElement.innerText || textElement.textContent);

            if (!textLooksLikeReview(text)) {
                continue;
            }

            const card = nearestReviewCard(textElement);

            if (!card) {
                continue;
            }

            if (seenCards.has(card)) {
                continue;
            }

            seenCards.add(card);
            uniqueCards.push({
                card,
                text,
            });
        }

        const out = [];

        for (const item of uniqueCards) {
            const card = item.card;
            const reviewText = item.text;

            const author =
                pickText(card, [
                    '[itemprop="author"] [itemprop="name"]',
                    '[class*="business-review-view__author"]',
                    '[class*="business-review-view__user"]',
                    '[class*="user-name"]',
                    '[class*="author"]',
                ]) || null;

            const reviewedAt =
                pickAttr(card, ['time'], 'datetime') ||
                pickText(card, [
                    'time',
                    '[class*="business-review-view__date"]',
                    '[class*="date"]',
                ]) ||
                null;

            const ratingRaw =
                pickAttr(
                    card,
                    [
                        '[aria-label*="из 5"]',
                        '[aria-label*="Оценка"]',
                        '[role="img"][aria-label]',
                    ],
                    'aria-label'
                ) ||
                pickText(card, [
                    '[class*="business-rating-badge-view"]',
                    '[class*="rating"]',
                ]) ||
                null;

            const href =
                pickAttr(card, ['a[href*="reviews"]', 'a[href*="review"]'], 'href') ||
                null;

            out.push({
                author_name: author,
                review_text: reviewText,
                reviewed_at: reviewedAt,
                rating_raw: ratingRaw,
                external_review_id: href,
            });

            if (out.length >= maxItems) {
                break;
            }
        }

        return out;
    }, limit);

    await browser.close();

    const normalized = items
        .map((item) => {
            const author = normalizeText(item.author_name);
            const text = normalizeText(item.review_text);
            const reviewedAt = normalizeText(item.reviewed_at);
            const rating = parseRatingFromText(normalizeText(item.rating_raw));
            const externalId = normalizeText(item.external_review_id);

            if (!text) {
                return null;
            }

            const fallbackId = makeFallbackId(author, reviewedAt, text);

            return {
                author_name: author,
                review_text: text,
                reviewed_at: reviewedAt,
                rating: Number.isFinite(rating) ? rating : null,
                external_review_id: externalId ?? `ym_${fallbackId}`,
                raw_payload: item,
            };
        })
        .filter(Boolean)
        .filter((item) => item.review_text && item.review_text.length >= 12);

    const seen = new Set();
    const deduped = [];

    for (const item of normalized) {
        const key = crypto
            .createHash('sha1')
            .update(`${item.external_review_id}|${item.review_text}`)
            .digest('hex');

        if (seen.has(key)) {
            continue;
        }

        seen.add(key);
        deduped.push(item);
    }

    process.stdout.write(
        JSON.stringify({
            ok: true,
            source: 'yandex_maps',
            count: deduped.length,
            items: deduped.slice(0, limit),
        })
    );
})().catch(async (error) => {
    console.error(error?.stack || error?.message || String(error));
    process.exit(1);
});

/*
ИНСТРУКЦИЯ ПРОВЕРКИ:

1. Перейти в папку parser-service:

   cd .\parser-service

2. Установить зависимости Node, если ещё не установлены:

   npm install playwright

3. Установить Chromium для Playwright:

   npx playwright install chromium

4. Запустить тест:

   node .\node-parsers\yandex-maps-parser.mjs --url "ССЫЛКА_НА_РЕСТОРАН_В_ЯНДЕКС_КАРТАХ" --limit 5 --headless true

5. Ожидаемый результат:
   JSON с полями:
   ok
   source
   count
   items

6. Каждый item должен иметь review_text.
   Элементы без review_text теперь отбрасываются.
*/