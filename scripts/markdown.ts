import { Marked } from 'marked';
import { localPath } from '../src/content/validate.ts';

const escape = (value: string) => value.replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

export function compileMarkdown(markdown: string, assetBase = ''): string {
  const parser = new Marked({
    async:false,
    renderer:{
      html({text}) { return escape(text); },
      code({text,lang}) { return `<pre lang="${lang === 'es' ? 'es' : 'en'}"><code>${escape(text)}</code></pre>`; },
      link({href,tokens}) {
        const label = this.parser.parseInline(tokens);
        if (!/^https:\/\//.test(href) && !localPath(href) && !/^#[a-zA-Z0-9_-]+$/.test(href)) return label;
        return `<a href="${escape(href)}"${href.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
      },
      image({href,text,title}) {
        if (!localPath(href) || !/\.(svg|png|jpe?g|webp|gif)$/i.test(href) || !text.trim()) throw new Error('Lesson image needs a local path and alternative text.');
        const image = `<img src="${escape(assetBase+href.replace(/^assets\//,''))}" alt="${escape(text)}" loading="lazy">`;
        if (title !== 'wide') return image;
        return `<span class="wide-diagram" role="region" aria-label="Scrollable diagram" tabindex="0">${image}</span><span class="diagram-scroll-hint">Scroll sideways to see the full diagram.</span>`;
      },
    },
  });
  return parser.parse(markdown) as string;
}
