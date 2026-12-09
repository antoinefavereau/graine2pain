"use client";

import { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import {
  JSXConvertersFunction,
  RichText,
} from "@payloadcms/richtext-lexical/react";
import ScrollTypewriter, {
  type ScrollTypewriterProps,
} from "@/components/ScrollTypewriter";

const jsxConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  text: ({ node }) => {
    if (!node.text) return null;

    const parts = node.text.split(/(\s+)/);
    const defaultTextConverter = defaultConverters?.text;

    return parts.map((part, i) => {
      if (/^\s+$/.test(part)) {
        return (
          <span
            key={i}
            data-char
            className="char-space inline-block whitespace-pre opacity-0"
          >
            {part}
          </span>
        );
      }
      if (!part) return null;

      const chars = part.split("");
      return (
        <span key={i} className="word inline-block">
          {chars.map((char, j) => {
            const charNode = { ...node, text: char };
            const renderedChar =
              typeof defaultTextConverter === "function"
                ? (defaultTextConverter as any)({ node: charNode })
                : char;
            return (
              <span key={j} data-char className="char inline-block opacity-0">
                {renderedChar}
              </span>
            );
          })}
        </span>
      );
    });
  },
});

function extractLexicalText(state: SerializedEditorState): string {
  const visit = (node: Record<string, unknown>): string => {
    if (typeof node.text === "string") return node.text;
    if (node.type === "linebreak") return "\n";
    if (Array.isArray(node.children)) {
      const joined = node.children
        .map((child) =>
          child && typeof child === "object"
            ? visit(child as Record<string, unknown>)
            : "",
        )
        .join("");
      return node.type === "paragraph" || node.type === "heading"
        ? `${joined}\n`
        : joined;
    }
    return "";
  };
  return visit(state.root as unknown as Record<string, unknown>).trim();
}

export interface RichTextScrollTypewriterProps extends Omit<
  ScrollTypewriterProps,
  "children" | "rawBody" | "accessibleText"
> {
  /** Payload Lexical RichText state */
  content?: SerializedEditorState | null;
}

export default function RichTextScrollTypewriter({
  content,
  ...props
}: RichTextScrollTypewriterProps) {
  return (
    <ScrollTypewriter
      {...props}
      accessibleText={content ? extractLexicalText(content) : undefined}
      rawBody={
        content ? (
          <div aria-hidden="true">
            <RichText data={content} converters={jsxConverters} />
          </div>
        ) : undefined
      }
    />
  );
}
