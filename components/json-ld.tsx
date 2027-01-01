/** Structured data for search engines. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{
        // A "</script>" inside the data would end the tag early.
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
