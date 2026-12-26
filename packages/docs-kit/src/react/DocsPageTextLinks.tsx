'use client';

import {
  HStack,
  Link as TextLink,
  VisuallyHidden,
} from '@mainset/react/elements';
import React from 'react';
import { useHref } from 'react-router';

import { useDocs } from './docs-context.js';
import { CopyIcon, FileTextIcon, FilesIcon } from './icons.js';

const COPIED__DURATION_MS = 2000;

/** Copies what is at {url}. NOTE: nothing for a host that answers with a page instead */
async function copyText(url: string) {
  const text = fetch(url).then((response) => {
    const contentType = response.headers.get('Content-Type') ?? '';

    if (!response.ok || contentType.startsWith('text/html')) {
      throw new Error(`[docs-kit] no text at ${url}`);
    }

    return response.text();
  });

  // NOTE: Safari lets a page write to the clipboard during a click only, so it gets the promise
  // of the text, not the text
  if (typeof ClipboardItem === 'undefined') {
    await navigator.clipboard.writeText(await text);
  } else {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/plain': text.then(
          (content) => new Blob([content], { type: 'text/plain' }),
        ),
      }),
    ]);
  }
}

interface DocsPageTextLinksProps {
  /** The router path of the page's Markdown */
  pagePath: string;
  /** The router path of the section's `llms-full.txt` */
  fullSectionPath: string;
}

/** Under a page's title: the page and its section as text, to give to an AI agent */
function DocsPageTextLinks({
  pagePath,
  fullSectionPath,
}: DocsPageTextLinksProps) {
  const { ui } = useDocs();
  const pageHref = useHref(pagePath);
  const fullSectionHref = useHref(fullSectionPath);
  const [isCopied, setIsCopied] = React.useState(false);

  React.useEffect(() => {
    if (!isCopied) return undefined;

    const timeout = window.setTimeout(
      () => setIsCopied(false),
      COPIED__DURATION_MS,
    );

    return () => window.clearTimeout(timeout);
  }, [isCopied]);

  const linkProps = {
    lnkUnderline: 'hover',
    txtColor: 'muted',
    className: 'msd-article__action',
  } as const;

  return (
    <HStack layGapSize="base" className="msd-article__actions">
      <TextLink
        {...linkProps}
        lnkAs="button"
        type="button"
        onClick={() => {
          copyText(pageHref).then(
            () => setIsCopied(true),
            (error: unknown) => console.error(error),
          );
        }}
      >
        <CopyIcon /> {isCopied ? ui.copiedCode : ui.copyPage}
      </TextLink>
      <TextLink {...linkProps} href={pageHref}>
        <FileTextIcon /> {ui.viewAsMarkdown}
      </TextLink>
      <TextLink {...linkProps} href={fullSectionHref}>
        <FilesIcon /> {ui.allPagesInOneFile}
      </TextLink>
      {/* NOTE: outside the button: inside, it would take the button's name away */}
      <VisuallyHidden role="status">{isCopied && ui.copiedCode}</VisuallyHidden>
    </HStack>
  );
}

export { DocsPageTextLinks };
export type { DocsPageTextLinksProps };
