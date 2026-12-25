import { createRoot } from 'react-dom/client';
import Widget from './Widget';
import styles from './widget.css?inline';

/** Lives in a shadow root, so the page and the widget cannot restyle each other. */
class FeedSparkWidget extends HTMLElement {
    connectedCallback() {
        const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
        shadow.innerHTML = `<style>${styles}</style><div></div>`;
        this.root = createRoot(shadow.lastChild);
        this.root.render(<Widget projectId={this.getAttribute('project-id')} />);
    }

    disconnectedCallback() {
        this.root?.unmount();
    }
}

if (!customElements.get('feed-spark-widget')) {
    customElements.define('feed-spark-widget', FeedSparkWidget);
}
