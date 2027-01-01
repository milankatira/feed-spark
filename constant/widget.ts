/** Built from `widget/` on every deploy, and served by this app. */
export const WIDGET_SCRIPT_URL = 'https://feed-spark.milankatira.com/widget.umd.js';

/** The code people paste into their site. */
export const getEmbedCode = (projectId: string) => `<feed-spark-widget
  project-id="${projectId}"
></feed-spark-widget>

<script
  src="${WIDGET_SCRIPT_URL}"
></script>`;
