/**
 * Character-level split utility, written for this project rather than pulled
 * from a paid plugin.
 *
 * Contract:
 *  - Every character becomes <span class="sp-char">, grouped into
 *    <span class="sp-word"> so words never break mid-word.
 *  - Whitespace survives as a real text node between word spans, so the
 *    visual line still wraps and copies correctly.
 *  - Inline markup inside the heading (an <em>, a <span>) is preserved: the
 *    walker recurses into elements instead of flattening textContent.
 *  - Accessibility: the original, unsplit string is written to aria-label on
 *    the heading, and every generated word span is aria-hidden. A screen
 *    reader reads one clean sentence, never a stream of letters.
 *  - Nothing here sets opacity. Hiding is a separate, explicit step
 *    (`prime`), so a script that dies before animating can never leave a
 *    headline invisible.
 */

export interface Split {
  el: HTMLElement;
  chars: HTMLElement[];
  words: HTMLElement[];
}

const SPLIT_FLAG = 'gateSplit';

function collapse(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function walk(container: HTMLElement, chars: HTMLElement[], words: HTMLElement[]): void {
  const kids = Array.from(container.childNodes);

  for (const kid of kids) {
    if (kid.nodeType === Node.TEXT_NODE) {
      const raw = kid.textContent ?? '';
      if (raw === '') continue;

      const frag = document.createDocumentFragment();
      // Split on whitespace but keep the separators.
      for (const part of raw.split(/(\s+)/)) {
        if (part === '') continue;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(' '));
          continue;
        }
        const word = document.createElement('span');
        word.className = 'sp-word';
        word.setAttribute('aria-hidden', 'true');
        for (const ch of Array.from(part)) {
          const c = document.createElement('span');
          c.className = 'sp-char';
          c.textContent = ch;
          word.appendChild(c);
          chars.push(c);
        }
        words.push(word);
        frag.appendChild(word);
      }
      container.replaceChild(frag, kid);
      continue;
    }

    if (kid.nodeType === Node.ELEMENT_NODE) {
      walk(kid as HTMLElement, chars, words);
    }
  }
}

/** Split `el` in place. Idempotent: a second call returns the first result. */
export function split(el: HTMLElement): Split {
  const cached = el.dataset[SPLIT_FLAG];
  if (cached === 'done') {
    return {
      el,
      chars: Array.from(el.querySelectorAll<HTMLElement>('.sp-char')),
      words: Array.from(el.querySelectorAll<HTMLElement>('.sp-word')),
    };
  }

  const label = collapse(el.textContent ?? '');
  const chars: HTMLElement[] = [];
  const words: HTMLElement[] = [];

  try {
    walk(el, chars, words);
  } catch {
    // Leave the heading exactly as authored if anything goes wrong.
    return { el, chars: [], words: [] };
  }

  if (label !== '' && !el.hasAttribute('aria-label')) {
    el.setAttribute('aria-label', label);
  }
  el.dataset[SPLIT_FLAG] = 'done';

  return { el, chars, words };
}

/**
 * Hide the characters ahead of an entrance. Called only immediately before
 * the animation is scheduled, and always paired with `release`.
 */
export function prime(chars: HTMLElement[], lift = '0.42em'): void {
  for (const c of chars) {
    c.style.opacity = '0';
    c.style.transform = `translate3d(0, ${lift}, 0)`;
  }
}

/** Force characters to their final state. The safety net, idempotent. */
export function release(el: HTMLElement): void {
  for (const c of Array.from(el.querySelectorAll<HTMLElement>('.sp-char'))) {
    c.style.opacity = '';
    c.style.transform = '';
    c.style.willChange = 'auto';
  }
}
