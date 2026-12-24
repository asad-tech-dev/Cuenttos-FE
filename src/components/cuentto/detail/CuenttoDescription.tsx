import { HTML_FORMAT_CLASSES, looksLikeHtml } from "./cuenttoDetailUtils";

interface CuenttoDescriptionProps {
  /** Rich-text HTML from the editor, or plain text from older cuenttos. */
  description?: string | null;
}

/** The cuentto's body, rendered as HTML or as plain text with line breaks. */
export default function CuenttoDescription({ description }: CuenttoDescriptionProps) {
  return (
    <div className="flex flex-col gap-8 md:gap-[50px] ">
      {description &&
        (looksLikeHtml(description) ? (
          <div
            className={`font-normal break-words ${HTML_FORMAT_CLASSES}`}
            dangerouslySetInnerHTML={{ __html: description }}
          />
        ) : (
          <div className="text-[15px] sm:text-[16px] leading-[28px] sm:leading-[30px] font-normal text-black break-words whitespace-pre-line">
            {description}
          </div>
        ))}
    </div>
  );
}
