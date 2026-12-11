import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description: string;
  canonicalPath?: string;
}

export function usePageSEO({ title, description, canonicalPath = '/' }: SEOProps) {
  useEffect(() => {
    const fullTitle = `${title} | Zulu Technologies`;
    document.title = fullTitle;

    const setMeta = (selector: string, attr: string, value: string, createTag?: { tag: string; nameAttr: string; nameVal: string }) => {
      let el = document.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
      if (!el && createTag) {
        el = document.createElement(createTag.tag) as HTMLMetaElement;
        el.setAttribute(createTag.nameAttr, createTag.nameVal);
        document.head.appendChild(el);
      }
      if (el) {
        el.setAttribute(attr, value);
      }
    };

    setMeta('meta[name="description"]', 'content', description, {
      tag: 'meta',
      nameAttr: 'name',
      nameVal: 'description',
    });

    setMeta('meta[property="og:title"]', 'content', fullTitle, {
      tag: 'meta',
      nameAttr: 'property',
      nameVal: 'og:title',
    });

    setMeta('meta[property="og:description"]', 'content', description, {
      tag: 'meta',
      nameAttr: 'property',
      nameVal: 'og:description',
    });

    setMeta('meta[property="og:type"]', 'content', 'website', {
      tag: 'meta',
      nameAttr: 'property',
      nameVal: 'og:type',
    });

    setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image', {
      tag: 'meta',
      nameAttr: 'name',
      nameVal: 'twitter:card',
    });

    setMeta('meta[name="twitter:title"]', 'content', fullTitle, {
      tag: 'meta',
      nameAttr: 'name',
      nameVal: 'twitter:title',
    });

    setMeta('meta[name="twitter:description"]', 'content', description, {
      tag: 'meta',
      nameAttr: 'name',
      nameVal: 'twitter:description',
    });

    const canonicalUrl = `${window.location.origin}${canonicalPath}`;
    setMeta('link[rel="canonical"]', 'href', canonicalUrl, {
      tag: 'link',
      nameAttr: 'rel',
      nameVal: 'canonical',
    });
  }, [title, description, canonicalPath]);
}
