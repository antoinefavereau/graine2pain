import type { SplitTextBlock as SplitTextBlockType } from "@/types/Project";
import { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { RichText } from "@payloadcms/richtext-lexical/react";
import Card from "@/components/Card";
import BlockCta from "@/components/projects/blocks/BlockCta";
import BlockLabel from "@/components/projects/blocks/BlockLabel";

interface SplitTextBlockProps {
  block: SplitTextBlockType;
}

export default function SplitTextBlock({ block }: SplitTextBlockProps) {
  return (
    <section className="p-4 py-12 md:p-12 lg:p-24 xl:p-40">
      <Card
        variant="dark"
        className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 p-6 md:p-8 lg:p-10"
      >
        <div className="max-md:contents flex flex-col justify-between gap-6 lg:gap-8">
          <div className="flex flex-col gap-2 lg:gap-3">
            <BlockLabel>{block.label}</BlockLabel>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-normal text-grey-light">
              {block.title}
            </h2>
            {block.subTitle && (
              <p className="text-sm sm:text-base text-grey-base">
                {block.subTitle}
              </p>
            )}
          </div>

          {(block.ctaLabel || block.ctaNote) && (
            <div className="max-md:order-2 flex flex-wrap items-center gap-x-4 gap-y-3">
              <BlockCta
                label={block.ctaLabel}
                url={block.ctaUrl}
                icon={block.ctaIcon}
                className="shrink-0"
              />

              {block.ctaNote && (
                <p className="flex-1 min-w-48 text-[11px] sm:text-xs text-grey-base leading-snug">
                  {block.ctaNote}
                </p>
              )}
            </div>
          )}
        </div>

        {block.content && (
          <div className="max-md:order-1 text-xs sm:text-sm text-grey-light leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0 [&_strong]:text-grey-lighter [&_strong]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_li]:mb-1">
            <RichText data={block.content as SerializedEditorState} />
          </div>
        )}
      </Card>
    </section>
  );
}
