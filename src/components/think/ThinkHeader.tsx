/** The Think page's title and intro copy. */
export default function ThinkHeader() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[26px] sm:text-[30px] font-semibold text-subtle-black">
        Let&apos;s Think ✨
      </h1>
      <p className="text-[15px] leading-[22px] text-gray">
        Pick a prompt, let your mind wander.
        <br />
        No rules — just write.
      </p>
    </div>
  );
}
