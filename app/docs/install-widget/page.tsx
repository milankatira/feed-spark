import Link from 'next/link';
import { CodeSnippet } from '@/components/Home/code-snippet';
import { JsonLd } from '@/components/json-ld';
import { Logo } from '@/components/logo';
import { Footer } from '@/components/marketing/footer';
import { Button } from '@/components/ui/button';
import { pageMetadata, siteConfig } from '@/config/metadata';
import { getEmbedCode, WIDGET_SCRIPT_URL } from '@/constant/widget';

const PATH = '/docs/install-widget';
const TITLE = 'How to add a feedback widget to your website';
const DESCRIPTION =
  'Add a feedback button to any website with two HTML tags. Copy-paste steps for plain HTML, Next.js and WordPress, plus fixes when the widget does not show.';

export const metadata = pageMetadata({
  title: `${TITLE} | FeedSpark`,
  description: DESCRIPTION,
  path: PATH,
});

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'TechArticle',
      headline: TITLE,
      description: DESCRIPTION,
      url: siteConfig.url + PATH,
      author: {
        '@type': 'Person',
        name: 'Milan Katira',
        url: 'https://milankatira.com',
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: siteConfig.name,
          item: siteConfig.url,
        },
        { '@type': 'ListItem', position: 2, name: 'Install the widget' },
      ],
    },
  ],
};

const NEXT_CODE = `import Script from "next/script";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <feed-spark-widget project-id="YOUR_PROJECT_ID" />
        <Script src="${WIDGET_SCRIPT_URL}" />
      </body>
    </html>
  );
}`;

const code = 'rounded bg-foreground/10 px-1.5 py-0.5 text-[0.9em]';

export default function InstallWidgetPage() {
  return (
    <div className='flex min-h-svh flex-col'>
      <JsonLd data={STRUCTURED_DATA} />
      <header className='mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4 sm:px-6'>
        <Link
          href='/'
          className='inline-flex min-h-11 items-center rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-ring'
        >
          <Logo />
        </Link>
        <Button asChild className='rounded-full'>
          <Link href='/sign-up'>Start for free</Link>
        </Button>
      </header>

      <main className='mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-10 sm:px-6 [&_h2]:mb-3 [&_h2]:mt-14 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h3]:mb-1 [&_h3]:mt-6 [&_h3]:font-medium [&_p]:text-pretty [&_p]:leading-relaxed [&_p]:text-muted-foreground'>
        <h1 className='text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl'>
          {TITLE}
        </h1>
        <p className='mt-5 text-lg'>
          FeedSpark adds a feedback button to the corner of your page. Visitors
          open it to report a bug, ask for a feature or leave a rating, without
          an account. You need two HTML tags and no build step.
        </p>

        <h2>Before you start</h2>
        <p>
          <Link href='/sign-up' className='text-foreground underline'>
            Create a free account
          </Link>{' '}
          and make a form. Open the form and go to its Code tab. The snippet
          there already has your project ID, so you can copy it as it is.
        </p>

        <h2>Plain HTML</h2>
        <p className='mb-5'>
          Paste the snippet just before the closing body tag, on every page that
          should show the button.
        </p>
        <CodeSnippet code={getEmbedCode('YOUR_PROJECT_ID')} />

        <h2>Next.js</h2>
        <p className='mb-5'>
          Put both tags in your root layout to show the button on every page.
          The script waits until the page is interactive, so it doesn’t hold up
          the first load.
        </p>
        <CodeSnippet code={NEXT_CODE} label='app/layout.jsx' />
        <p className='mt-4'>
          In TypeScript, <code className={code}>feed-spark-widget</code> is an
          unknown element until you add it to React’s{' '}
          <code className={code}>JSX.IntrinsicElements</code>.
        </p>

        <h2>WordPress</h2>
        <p>
          Add the plain HTML snippet to your theme’s footer, or use a plugin
          that inserts code there. WordPress removes script tags from posts when
          your role isn’t allowed to add them, so the footer is the safer place.
        </p>

        <h2>If the button doesn’t show</h2>
        <h3>The project ID doesn’t match a form</h3>
        <p>
          The button stays hidden when there is no form with that ID, and the
          browser console says so. Copy the snippet from the Code tab again.
        </p>
        <h3>A content security policy blocks it</h3>
        <p>
          Allow <code className={code}>{siteConfig.url}</code> in{' '}
          <code className={code}>script-src</code>, and{' '}
          <code className={code}>https://feed-spark.vercel.app</code> in{' '}
          <code className={code}>connect-src</code>. Forms that take screenshots
          also need{' '}
          <code className={code}>https://upload.uploadcare.com</code> there. The
          widget styles itself with an inline style tag, so{' '}
          <code className={code}>style-src</code> needs{' '}
          <code className={code}>&apos;unsafe-inline&apos;</code>.
        </p>

        <h2>Will it change how my site looks?</h2>
        <p>
          No. The widget lives in its own shadow root, so your styles and its
          styles can’t affect each other. You set its colors and corners in the
          form’s theme.
        </p>

        <Button asChild size='lg' className='mt-12 h-12 rounded-full px-7'>
          <Link href='/sign-up'>Create your widget</Link>
        </Button>
      </main>
      <Footer />
    </div>
  );
}
