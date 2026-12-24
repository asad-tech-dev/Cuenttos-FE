import {
  Control,
  Controller,
  FieldErrors,
  UseFormRegisterReturn,
} from "react-hook-form";
import { Editor } from "@tinymce/tinymce-react";
import { CuenttoCreateData } from "@/lib/schemas/cuentto";

// The editor iframe's own styles (whitespace kept as it has always been sent).
const EDITOR_CONTENT_STYLE = `
                  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                  body {
                    font-family: 'Inter', sans-serif !important; font-size: 16px !important; color: #191C1D !important; padding-top: 10px !important;
                  }
                     .mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before { color: #A8A9A9; margin-top: 14px !important;}
                       'table { outline: none !important }'}`;

interface WritingFieldsProps {
  /** The form's title field. */
  titleField: UseFormRegisterReturn<"title">;
  control: Control<CuenttoCreateData>;
  errors: FieldErrors<CuenttoCreateData>;
  /** Called on a tap or key in the editor. */
  onEditorGesture: () => void;
}

/** The writing step's title line and rich-text editor. */
export default function WritingFields({
  titleField,
  control,
  errors,
  onEditorGesture,
}: WritingFieldsProps) {
  return (
    <>
      <div className="w-full pt-8 pb-6 sm:pt-[70px] sm:pb-[40px] border-gray-7 border-b">
        <input
          {...titleField}
          placeholder="Title goes here (no need to put it first)"
          className="text-dark-violet placeholder-gray-7 w-full text-[20px] sm:text-[24px] font-normal bg-none outline-none"
        />
        {errors.title && (
          <p className="text-red-400 text-left w-full">
            {errors.title.message}
          </p>
        )}
      </div>

      <div className="w-full pt-6 pb-6 sm:pt-[40px] sm:pb-[40px] border-gray-7 border-b overflow-hidden ">
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <Editor
              apiKey={process.env.NEXT_PUBLIC_TINY_MCE || ""}
              value={field.value}
              onEditorChange={(content) => field.onChange(content)}
              // The editor is an iframe, so its taps and keys never reach
              // the page; pass them on for a prompt song waiting to start.
              onClick={() => onEditorGesture()}
              onKeyDown={() => onEditorGesture()}
              init={{
                branding: false,
                highlight_on_focus: false,
                height: 300,
                // Fixed size: no drag handle in the editor's corner.
                resize: false,
                menubar: false,
                placeholder:
                  "Start typing here (Doesn’t have to be a large cuentto)",
                plugins:
                  "anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount",
                toolbar:
                  "undo redo | fontsize | bold italic underline strikethrough | align lineheight | numlist bullist indent outdent | removeformat",
                content_style: EDITOR_CONTENT_STYLE,
              }}
            />
          )}
        />
        {errors.description && (
          <p className="text-red-400 text-left w-full mt-[10px]">
            {errors.description.message}
          </p>
        )}
      </div>
    </>
  );
}
