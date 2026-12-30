(() => {
  // --- Metadata extraction ---
  function getMeta(names) {
    for (const name of names) {
      const el = document.querySelector(
        `meta[name="${name}"], meta[property="${name}"], meta[itemprop="${name}"]`
      );
      if (el?.content) return el.content.trim();
    }
    return null;
  }

  const title = getMeta(['og:title', 'twitter:title']) || document.title || 'Sans titre';
  const author = getMeta(['author', 'article:author', 'og:article:author', 'twitter:creator'])
    || document.querySelector('[rel="author"], .author, .byline, [class*="author"]')?.textContent?.trim()
    || null;
  const date = getMeta(['article:published_time', 'date', 'pubdate', 'publish_date'])
    || document.querySelector('time[datetime]')?.getAttribute('datetime')
    || document.querySelector('time')?.textContent?.trim()
    || null;
  const siteName = getMeta(['og:site_name']) || null;
  const url = document.location.href;

  // --- Content extraction ---
  function getMainContent() {
    const hostname = document.location.hostname;

    // Twitter / X
    if (hostname.includes('twitter.com') || hostname.includes('x.com')) {
      return extractTwitter();
    }

    // Substack / newsletters
    if (hostname.includes('substack.com') || document.querySelector('.post-content, .newsletter-content')) {
      const el = document.querySelector('.post-content, .available-content, .body.markup, .newsletter-content, article');
      if (el) return el;
    }

    // Standard article extraction — try in order of specificity
    const selectors = [
      'article [class*="content"]',
      'article',
      '[role="article"]',
      'main [class*="content"]',
      'main article',
      '.post-body',
      '.entry-content',
      '.article-body',
      '.article-content',
      '.story-body',
      '#article-body',
      '.post-content',
      'main',
      '#content',
      '.content',
    ];

    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.textContent.trim().length > 200) return el;
    }

    // Fallback: body
    return document.body;
  }

  function extractTwitter() {
    // Build a virtual container from tweet content
    const container = document.createElement('div');

    // Main tweet
    const tweetTexts = document.querySelectorAll('[data-testid="tweetText"]');
    const userNames = document.querySelectorAll('[data-testid="User-Name"]');

    if (tweetTexts.length === 0) {
      // Fallback for Twitter — grab the main content area
      const main = document.querySelector('main') || document.body;
      return main;
    }

    tweetTexts.forEach((tweet, i) => {
      const wrapper = document.createElement('div');

      // Try to get username
      if (userNames[i]) {
        const nameEl = document.createElement('p');
        nameEl.innerHTML = `<strong>${userNames[i].textContent.trim()}</strong>`;
        wrapper.appendChild(nameEl);
      }

      // Tweet text
      const p = document.createElement('div');
      p.innerHTML = tweet.innerHTML;
      wrapper.appendChild(p);

      // Separator between tweets
      if (i < tweetTexts.length - 1) {
        wrapper.appendChild(document.createElement('hr'));
      }

      container.appendChild(wrapper);
    });

    return container;
  }

  // --- Cleanup before conversion ---
  function cleanContent(element) {
    const clone = element.cloneNode(true);

    // Remove noise
    const noiseSelectors = [
      'script', 'style', 'noscript', 'iframe',
      'nav', 'header', 'footer',
      '[class*="sidebar"]', '[class*="related"]', '[class*="recommend"]',
      '[class*="comment"]', '[class*="share"]', '[class*="social"]',
      '[class*="newsletter-signup"]', '[class*="subscribe"]',
      '[class*="ad-"]', '[class*="advert"]', '[id*="ad-"]',
      '[class*="popup"]', '[class*="modal"]', '[class*="cookie"]',
      '[class*="promo"]', '[class*="banner"]',
      '[aria-hidden="true"]',
    ];

    for (const sel of noiseSelectors) {
      clone.querySelectorAll(sel).forEach(el => el.remove());
    }

    return clone;
  }

  // --- Convert ---
  const rawContent = getMainContent();
  const cleaned = cleanContent(rawContent);

  const turndownService = new TurndownService({
    headingStyle: 'atx',
    hr: '---',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    emDelimiter: '*',
    strongDelimiter: '**',
  });

  // Keep useful elements, strip the rest
  turndownService.remove(['button', 'form', 'input', 'select', 'textarea', 'svg']);

  // Better image handling
  turndownService.addRule('images', {
    filter: 'img',
    replacement: (content, node) => {
      const alt = node.alt || '';
      const src = node.src || node.getAttribute('data-src') || '';
      if (!src) return '';
      return `![${alt}](${src})`;
    }
  });

  // Clean up links — keep text, remove tracking
  turndownService.addRule('links', {
    filter: 'a',
    replacement: (content, node) => {
      const href = node.href || '';
      const text = content.trim();
      if (!text || !href) return text;
      if (href.startsWith('javascript:')) return text;
      return `[${text}](${href})`;
    }
  });

  let markdown = turndownService.turndown(cleaned.innerHTML);

  // Post-processing cleanup
  markdown = markdown
    .replace(/\n{3,}/g, '\n\n')           // Max 2 newlines
    .replace(/^\s+$/gm, '')                // Remove whitespace-only lines
    .replace(/\[(\s*)\]\([^)]*\)/g, '')    // Remove empty links
    .trim();

  return {
    title,
    author,
    date,
    siteName,
    url,
    markdown,
  };
})();
