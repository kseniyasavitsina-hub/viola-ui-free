"use client";

import * as React from "react";
import { Bone } from "@/components/viola/skeleton";
import { dataset as d } from "@/lib/dataset";

/**
 * Loading skeletons — Figma 🖥️ States: Summary dashboard (2545:901), Holdings table (2545:1256). Shown for 1.5 s on
 * each page when "Slow loading" is on in the sidebar's Demo states menu.
 */

const card = "flex flex-col gap-3 rounded-xl border border-border-default bg-bg-surface p-5";

export function RouteSkeleton({ path }: { path: string }) {
  const detail = /^\/(markets\/[A-Z]|fund\/)/.test(path);
  const dash = path === "/dashboard";
  return (
    <div role="status" aria-label="Loading" className="flex min-w-0 flex-1 flex-col gap-6 overflow-hidden p-6 md:p-8">
      <div className="flex flex-col gap-2"><Bone w={180} h={28} /><Bone w={240} h={12} /></div>
      {!detail && <div className="flex gap-6">{[80, 96, 72, 88, 104].map((w, i) => <Bone key={i} w={w} h={12} />)}</div>}
      {detail ? (
        <div className="grid gap-6 @container lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className={card}><Bone w={120} h={14} /><Bone w={200} h={36} /><Bone w={160} /><Bone h={260} className="w-full" r={8} /><div className="flex gap-2">{[0, 1, 2, 3, 4].map((i) => <Bone key={i} w={36} h={20} r={6} />)}</div></div>
          <div className="flex flex-col gap-6">{[0, 1].map((k) => <div key={k} className={card}><Bone w={110} h={14} />{[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex justify-between"><Bone w={90} /><Bone w={60} /></div>)}</div>)}</div>
        </div>
      ) : (<>
        {dash && <div className={card}><Bone w={140} h={12} /><Bone w={220} h={36} /><Bone h={200} className="w-full" r={8} /></div>}
        {!dash && <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className={card}><Bone w={90} /><Bone w={150} h={24} /><Bone w={120} /></div>)}</div>}
        <div className="flex flex-col rounded-xl border border-border-default bg-bg-surface">
          <div className="flex items-center justify-between p-5"><Bone w={120} h={14} /><Bone w={180} h={28} r={8} /></div>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex h-[56px] items-center gap-6 border-t border-border-subtle px-5">
              <div className="flex w-[30%] flex-col gap-[6px]"><Bone w={70} h={12} /><Bone w={130} /></div>
              <Bone w={80} className="hidden md:block" /><Bone w={60} className="ml-auto" /><Bone w={70} /><Bone w={50} r={4} className="hidden md:block" />
            </div>
          ))}
        </div>
      </>)}
      <span className="sr-only">Loading {d.account.id}</span>
    </div>
  );
}
