import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { BlogPostBody } from "@/data/articles";
import { Exhibit } from "./Exhibit";
import styles from "./investigation.module.css";

const components: PortableTextComponents = {
  block: {
    h2: ({ children, value }) => <h2 id={value._key}>{children}</h2>,
    h3: ({ children, value }) => <h3 id={value._key}>{children}</h3>,
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={value.href}
        rel={value.sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer"}
        target="_blank"
      >
        {children}
      </a>
    ),
  },
  types: {
    image: ({ value }) => <Exhibit image={value} />,
  },
};

export function InvestigationBody({ body }: { body: Exclude<BlogPostBody, string> }) {
  return (
    <div className={`article-body ${styles.body}`}>
      <nav className={styles.shortcuts} aria-label="In this investigation">
        <a href="#story">Read the story</a>
        <a href="#graph">Explore the graph</a>
        <a href="#notes">Request intelligence</a>
        <a href="#reporting">Reporting notes</a>
      </nav>
      <PortableText value={body} components={components} />
    </div>
  );
}
