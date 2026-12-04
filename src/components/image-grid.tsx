"use client";

import clsx from "clsx";

 
export function ImageGrid({ images }: { images: string[] }) {
  const n = images.length;
  if (n === 0) return null;
  if (n === 1)
    return <img src={images[0]} alt="" className="mt-3 max-h-[460px] w-auto max-w-full rounded-2xl border border-line object-cover" />;
  if (n === 2)
    return (
      <div className="mt-3 grid grid-cols-2 gap-1.5 overflow-hidden rounded-2xl border border-line">
        {images.map((s) => (
          <img key={s} src={s} alt="" className="aspect-[4/5] w-full object-cover" />
        ))}
      </div>
    );
  if (n === 3)
    return (
      <div className="mt-3 grid h-[340px] grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden rounded-2xl border border-line">
        <img src={images[0]} alt="" className="row-span-2 h-full w-full object-cover" />
        <img src={images[1]} alt="" className="h-full w-full object-cover" />
        <img src={images[2]} alt="" className="h-full w-full object-cover" />
      </div>
    );
  if (n === 4)
    return (
      <div className="mt-3 grid grid-cols-2 gap-1.5 overflow-hidden rounded-2xl border border-line">
        {images.map((s) => (
          <img key={s} src={s} alt="" className="aspect-square w-full object-cover" />
        ))}
      </div>
    );
  return (
    <div className="scrollbar-none -mr-5 mt-3 flex gap-2 overflow-x-auto pr-5">
      {images.map((s, i) => (
        <img key={s} src={s} alt="" className={clsx("h-[300px] w-[230px] shrink-0 rounded-2xl border border-line object-cover", i === 0 && "")} />
      ))}
    </div>
  );
}
