"use client";

import { useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent,
} from "@dnd-kit/core";
import {
  createColumnHelper, flexRender, getCoreRowModel, getSortedRowModel, useReactTable,
  type RowSelectionState, type SortingState,
} from "@tanstack/react-table";
import { Icon, cx } from "@/components/site/ui";
import { STAGES, STAGE_LABEL, type Stage } from "@/lib/crm";
import { EnrichRun, type EnrichUpdate } from "./EnrichRun";

type Lang = "ar" | "en";
export type LeadsView = "board" | "list" | "companies";

/** A lead as the workspace needs it: plain data, serialisable from the server page. */
export interface WsLead {
  id: string;
  name: string;
  title: string | null;
  company: string;
  domain: string | null;
  stage: Stage;
  email: string | null;
  emailStatus: string | null;
  value: number | null;
  tags: string[];
  signal: string | null;
  nextStep: string | null;
  nextStepAt: string | null;
  followUpAt: string | null;
  createdAt: string;
}

const C = {
  en: {
    board: "Board", list: "Table", companies: "Companies",
    person: "Person", company: "Company", stage: "Stage", email: "Email", why: "Why now", value: "Deal", saved: "Saved",
    selectAll: "Select all", select: (n: string) => `Select ${n}`,
    toList: "Add to list…", offList: "Take off its list", listed: (n: number, l: string) => `${n} added to ${l}`, unlisted: (n: number) => `${n} taken off their list`,
    selected: (n: number) => `${n} selected`, moveTo: "Move to…", addTag: "Add tag", tagPh: "tag",
    write: (n: number) => `Write to ${n}`, exportSel: "Export", clear: "Clear",
    moved: (n: number, s: string) => `${n} moved to ${s}`, tagged: (n: number, t: string) => `${n} tagged #${t}`, failed: "That didn't save. Try again.",
    notRevealed: "Not revealed", verified: "Verified", unconfirmed: "Unconfirmed", notFound: "Not found",
    next: "Next", due: "Follow-up due", dragHint: "Drag a card to another stage.",
    people: (n: number) => `${n} ${n === 1 ? "person" : "people"}`, openCompany: "Company page", sar: "SAR",
    enrich: (n: number) => `Enrich ${n}`, fillMissing: (n: number) => `Find ${n} missing ${n === 1 ? "email" : "emails"}`,
  },
  ar: {
    board: "لوحة", list: "جدول", companies: "الشركات",
    person: "الشخص", company: "الشركة", stage: "المرحلة", email: "البريد", why: "ليش الحين", value: "الصفقة", saved: "تاريخ الحفظ",
    selectAll: "تحديد الكل", select: (n: string) => `تحديد ${n}`,
    toList: "أضف إلى قائمة…", offList: "أخرجه من قائمته", listed: (n: number, l: string) => `أضفنا ${n} إلى ${l}`, unlisted: (n: number) => `أخرجنا ${n} من قائمتهم`,
    selected: (n: number) => `${n} محدد`, moveTo: "انقل إلى…", addTag: "أضف وسم", tagPh: "وسم",
    write: (n: number) => `اكتب لـ ${n}`, exportSel: "تنزيل", clear: "إلغاء",
    moved: (n: number, s: string) => `نقلنا ${n} إلى ${s}`, tagged: (n: number, t: string) => `وسمنا ${n} بـ #${t}`, failed: "ما انحفظ التغيير. جرّب مرة ثانية.",
    notRevealed: "لم يُكشف بعد", verified: "موثّق", unconfirmed: "غير مؤكد", notFound: "ما لقيناه",
    next: "التالي", due: "حان موعد المتابعة", dragHint: "اسحب البطاقة لمرحلة ثانية.",
    people: (n: number) => `${n} ${n === 1 ? "شخص" : "أشخاص"}`, openCompany: "صفحة الشركة", sar: "ر.س",
    enrich: (n: number) => `أكمل بيانات ${n}`, fillMissing: (n: number) => `دوّر على ${n} بريد ناقص`,
  },
};

const isDue = (at: string | null) => Boolean(at && new Date(at) <= new Date());
const money = (n: number, lang: Lang) => `${C[lang].sar} ${n.toLocaleString(lang === "ar" ? "ar-SA" : "en-US")}`;

async function bulk(body: { ids: string[]; op: "stage" | "tag" | "list"; stage?: Stage; tag?: string; listId?: string | null }): Promise<boolean> {
  try {
    const r = await fetch("/api/leads/bulk", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return r.ok;
  } catch { return false; }
}

/**
 * The leads workspace: a sortable table with row selection and a bulk bar
 * (TanStack Table), a pipeline board you drag cards across (dnd-kit), and the
 * same people grouped by company. Changes show at once and save in the
 * background; a failed save puts the lead back and says so.
 */
/** One of the account's lists, for "Add to list". */
export type WsList = { id: string; name: string };

export function LeadsWorkspace({ lang, leads, initialView, credits, lists = [] }: { lang: Lang; leads: WsLead[]; initialView: LeadsView; credits: number; lists?: WsList[] }) {
  const t = C[lang];
  const router = useRouter();
  const [rows, setRows] = useState(leads);
  const [view, setView] = useState<LeadsView>(initialView);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [enriching, setEnriching] = useState<WsLead[] | null>(null);
  const missing = rows.filter((r) => !r.email || r.emailStatus === "not_found");

  function applyEnrich(u: EnrichUpdate) {
    setRows((rs) => rs.map((r) => (r.id === u.id ? { ...r, email: u.email ?? r.email, emailStatus: u.emailStatus, domain: u.domain ?? r.domain } : r)));
  }

  const say = (ok: boolean, text: string) => { setNote({ ok, text }); setTimeout(() => setNote(null), 3000); };

  function switchView(v: LeadsView) {
    setView(v);
    const url = new URL(window.location.href);
    if (v === "board") url.searchParams.delete("view"); else url.searchParams.set("view", v);
    window.history.replaceState(null, "", url);
  }

  /** Moves leads to a stage now, saves, and undoes it if the save fails. */
  async function moveTo(ids: string[], stage: Stage) {
    const before = rows;
    setRows((rs) => rs.map((r) => (ids.includes(r.id) ? { ...r, stage, followUpAt: stage === "contacted" ? r.followUpAt : null } : r)));
    const ok = await bulk({ ids, op: "stage", stage });
    if (!ok) { setRows(before); say(false, t.failed); return false; }
    say(true, t.moved(ids.length, STAGE_LABEL[stage][lang]));
    router.refresh();
    return true;
  }

  async function addTag(ids: string[], tag: string) {
    const clean = tag.trim().replace(/^#/, "").slice(0, 30);
    if (!clean) return;
    const before = rows;
    setRows((rs) => rs.map((r) => (ids.includes(r.id) && !r.tags.includes(clean) ? { ...r, tags: [...r.tags, clean] } : r)));
    const ok = await bulk({ ids, op: "tag", tag: clean });
    if (!ok) { setRows(before); say(false, t.failed); return; }
    say(true, t.tagged(ids.length, clean));
    router.refresh();
  }

  /** Puts leads on one of the account's lists (its own board), or takes them off with null. */
  async function toList(ids: string[], listId: string | null) {
    const ok = await bulk({ ids, op: "list", listId });
    if (!ok) { say(false, t.failed); return false; }
    say(true, listId ? t.listed(ids.length, lists.find((l) => l.id === listId)?.name ?? "") : t.unlisted(ids.length));
    router.refresh();
    return true;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <nav aria-label={t.board} className="flex gap-0.5 rounded-[12px] bg-surface p-1">
          {(["board", "list", "companies"] as const).map((v) => (
            <button key={v} type="button" onClick={() => switchView(v)} aria-pressed={view === v} data-testid={`view-${v}`}
              className={cx("rounded-[9px] px-3 py-1.5 text-[13px] font-medium", view === v ? "bg-white text-ink shadow-[0_1px_2px_#0000001a]" : "text-muted hover:text-ink")}>{t[v]}</button>
          ))}
        </nav>
        {view === "board" && <span className="text-[12.5px] text-subtle">{t.dragHint}</span>}
        {missing.length > 0 && (
          <button type="button" onClick={() => setEnriching(missing)} data-testid="fill-missing"
            className="ms-auto flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface">
            <Icon name="sparkles" size={14} />{t.fillMissing(missing.length)}
          </button>
        )}
      </div>

      {view === "list" && <LeadTable lang={lang} rows={rows} onMove={moveTo} onTag={addTag} onEnrich={setEnriching} lists={lists} onList={toList} />}
      {view === "board" && <LeadBoard lang={lang} rows={rows} onMove={moveTo} />}
      {view === "companies" && <CompanyGroups lang={lang} rows={rows} />}

      {enriching && (
        <EnrichRun lang={lang} leads={enriching} credits={credits} onUpdate={applyEnrich}
          onClose={(changed) => { setEnriching(null); if (changed) router.refresh(); }} />
      )}

      {note && (
        <p role="status" className={cx("fixed bottom-24 start-1/2 z-40 -translate-x-1/2 rounded-[12px] px-4 py-2.5 text-[14px] shadow-[var(--shadow-note)] rtl:translate-x-1/2 lg:bottom-6",
          note.ok ? "bg-ink text-white" : "bg-accent-soft text-accent-ink")}>{note.text}</p>
      )}
    </div>
  );
}

// ── Table ─────────────────────────────────────────────────────

const col = createColumnHelper<WsLead>();

function LeadTable({ lang, rows, onMove, onTag, onEnrich, lists, onList }: {
  lists: WsList[]; onList: (ids: string[], listId: string | null) => Promise<boolean>;
  lang: Lang; rows: WsLead[]; onMove: (ids: string[], s: Stage) => Promise<boolean>; onTag: (ids: string[], tag: string) => Promise<void>;
  onEnrich: (picked: WsLead[]) => void;
}) {
  const t = C[lang];
  const [sorting, setSorting] = useState<SortingState>([]);
  const [selection, setSelection] = useState<RowSelectionState>({});
  const [tag, setTag] = useState("");

  const columns = useMemo(() => [
    col.display({
      id: "select",
      header: ({ table }) => (
        <input type="checkbox" aria-label={t.selectAll} checked={table.getIsAllRowsSelected()}
          ref={(el) => { if (el) el.indeterminate = table.getIsSomeRowsSelected(); }}
          onChange={table.getToggleAllRowsSelectedHandler()} className="size-[18px] accent-[var(--color-brand)]" />
      ),
      cell: ({ row }) => (
        <input type="checkbox" aria-label={t.select(row.original.name)} checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()} onClick={(e) => e.stopPropagation()} className="size-[18px] accent-[var(--color-brand)]" />
      ),
    }),
    col.accessor("name", {
      header: t.person,
      cell: ({ row: { original: r } }) => (
        <a href={`/leads/${r.id}?lang=${lang}`} className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-avatar text-[13px] font-semibold text-ink">{r.name[0]}</span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[14px] font-semibold text-ink" dir="auto">{r.name}</span>
            <span className="truncate text-[12.5px] text-muted" dir="auto">{r.title}</span>
          </span>
        </a>
      ),
    }),
    col.accessor("company", {
      header: t.company,
      cell: ({ row: { original: r } }) => (
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[13.5px] text-ink" dir="auto">{r.company}</span>
          {r.domain && <span className="truncate font-latin text-[12px] text-subtle" dir="ltr">{r.domain}</span>}
        </span>
      ),
    }),
    col.accessor((r) => STAGES.indexOf(r.stage), {
      id: "stage", header: t.stage,
      cell: ({ row: { original: r } }) => (
        <span className="flex flex-wrap gap-1">
          <span className={cx("rounded-full px-2 py-0.5 text-[11.5px] font-medium", r.stage === "saved" ? "bg-surface text-ink-2" : "bg-mint text-brand")}>{STAGE_LABEL[r.stage][lang]}</span>
          {r.stage === "contacted" && isDue(r.followUpAt) && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11.5px] font-medium text-accent-ink">{t.due}</span>}
          {r.tags.map((tg) => <span key={tg} className="rounded-full bg-sand px-2 py-0.5 text-[11.5px] text-ink-2">#{tg}</span>)}
        </span>
      ),
    }),
    col.accessor((r) => r.email ?? "", {
      id: "email", header: t.email,
      cell: ({ row: { original: r } }) => r.email ? (
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate font-latin text-[13px] text-ink" dir="ltr">{r.email}</span>
          <span className={cx("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium", r.emailStatus === "valid" ? "bg-success-soft text-success-ink" : "bg-sand text-ink-2")}>{r.emailStatus === "valid" ? t.verified : t.unconfirmed}</span>
        </span>
      ) : <span className="text-[12.5px] text-subtle">{r.emailStatus === "not_found" ? t.notFound : t.notRevealed}</span>,
    }),
    col.accessor((r) => r.signal ?? "", {
      id: "why", header: t.why, enableSorting: false,
      cell: ({ row: { original: r } }) => <span className="line-clamp-2 text-[12.5px] text-ink-2" dir="auto">{r.signal ?? "—"}</span>,
    }),
    col.accessor((r) => r.value ?? 0, {
      id: "value", header: t.value,
      cell: ({ row: { original: r } }) => <span className="whitespace-nowrap text-[13px] text-ink">{r.value ? money(r.value, lang) : "—"}</span>,
    }),
    col.accessor("createdAt", {
      header: t.saved,
      cell: ({ getValue }) => <span className="font-latin text-[12.5px] text-subtle" dir="ltr">{getValue().slice(0, 10)}</span>,
    }),
  ], [lang, t]);

  const table = useReactTable({
    data: rows, columns, getRowId: (r) => r.id,
    state: { sorting, rowSelection: selection },
    onSortingChange: setSorting, onRowSelectionChange: setSelection, enableRowSelection: true,
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(),
  });
  const ids = Object.keys(selection).filter((k) => selection[k]);
  const picked = rows.filter((r) => ids.includes(r.id));

  function exportSelected() {
    const head = ["name", "title", "company", "domain", "email", "stage", "value", "tags"];
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [head.join(","), ...picked.map((r) => [r.name, r.title, r.company, r.domain, r.email, r.stage, r.value, r.tags.join("|")].map(cell).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" }));
    a.download = "intro-leads.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <>
      <div className="overflow-x-auto rounded-[16px] bg-white outline outline-1 -outline-offset-1 outline-line" data-testid="lead-table">
        <table className="w-full min-w-[860px] border-collapse text-start">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-line bg-surface-3">
                {hg.headers.map((h) => (
                  <th key={h.id} scope="col" className={cx("px-3 py-2.5 text-start text-[12px] font-medium text-subtle", h.id === "select" && "w-10")}>
                    {h.column.getCanSort() ? (
                      <button type="button" onClick={h.column.getToggleSortingHandler()} className="inline-flex items-center gap-1 hover:text-ink">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        <span aria-hidden="true">{{ asc: "↑", desc: "↓" }[h.column.getIsSorted() as string] ?? ""}</span>
                      </button>
                    ) : flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className={cx("border-b border-line-2 last:border-0", row.getIsSelected() ? "bg-mint/50" : "hover:bg-surface-3")}>
                {row.getVisibleCells().map((c) => <td key={c.id} className="max-w-[260px] px-3 py-3 align-middle">{flexRender(c.column.columnDef.cell, c.getContext())}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {ids.length > 0 && (
        <div role="toolbar" aria-label={t.selected(ids.length)} data-testid="bulk-bar"
          className="sticky bottom-20 z-30 mx-auto flex w-fit max-w-full flex-wrap items-center gap-2 rounded-[16px] bg-ink px-3 py-2.5 text-white shadow-[var(--shadow-note)] lg:bottom-4">
          <span className="px-1.5 text-[13.5px] font-medium">{t.selected(ids.length)}</span>
          <select aria-label={t.moveTo} value="" onChange={async (e) => { const s = e.target.value as Stage; if (s && await onMove(ids, s)) setSelection({}); }}
            className="h-9 rounded-full bg-white/10 px-3 text-[13px] text-white outline-none">
            <option value="" className="text-ink">{t.moveTo}</option>
            {STAGES.map((s) => <option key={s} value={s} className="text-ink">{STAGE_LABEL[s][lang]}</option>)}
          </select>
          {lists.length > 0 && (
            <select aria-label={t.toList} value="" data-testid="bulk-list" onChange={async (e) => { const v = e.target.value; if (v && await onList(ids, v === "-" ? null : v)) setSelection({}); }}
              className="h-9 max-w-[180px] rounded-full bg-white/10 px-3 text-[13px] text-white outline-none">
              <option value="" className="text-ink">{t.toList}</option>
              {lists.map((l) => <option key={l.id} value={l.id} className="text-ink">{l.name}</option>)}
              <option value="-" className="text-ink">{t.offList}</option>
            </select>
          )}
          <form className="flex items-center gap-1" onSubmit={async (e) => { e.preventDefault(); await onTag(ids, tag); setTag(""); }}>
            <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder={t.tagPh} aria-label={t.addTag} dir="auto"
              className="h-9 w-24 rounded-full bg-white/10 px-3 text-[13px] text-white outline-none placeholder:text-white/50" />
            <button type="submit" className="h-9 rounded-full bg-white/10 px-3 text-[13px] hover:bg-white/20">{t.addTag}</button>
          </form>
          <button type="button" onClick={() => onEnrich(picked)} data-testid="bulk-enrich" className="flex h-9 items-center gap-1.5 rounded-full bg-white/10 px-3 text-[13px] hover:bg-white/20"><Icon name="sparkles" size={13} />{t.enrich(ids.length)}</button>
          <button type="button" onClick={exportSelected} className="h-9 rounded-full bg-white/10 px-3 text-[13px] hover:bg-white/20">{t.exportSel}</button>
          <a href={`/outreach?lang=${lang}&ids=${ids.join(",")}`} className="flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-ink hover:bg-surface">
            <Icon name="send" size={13} />{t.write(ids.length)}
          </a>
          <button type="button" onClick={() => setSelection({})} className="h-9 rounded-full px-2.5 text-[13px] text-white/70 hover:text-white">{t.clear}</button>
        </div>
      )}
    </>
  );
}

// ── Board ─────────────────────────────────────────────────────

function LeadBoard({ lang, rows, onMove }: { lang: Lang; rows: WsLead[]; onMove: (ids: string[], s: Stage) => Promise<boolean> }) {
  const [dragging, setDragging] = useState<WsLead | null>(null);
  const sensors = useSensors(
    // A short move before a drag starts, so a tap still opens the lead.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // On phones a press-and-hold starts the drag, so the board still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const dndId = useId();
  const onStart = (e: DragStartEvent) => setDragging(rows.find((r) => r.id === e.active.id) ?? null);
  const onEnd = (e: DragEndEvent) => {
    setDragging(null);
    const to = e.over?.id as Stage | undefined;
    const lead = rows.find((r) => r.id === e.active.id);
    if (to && lead && lead.stage !== to) void onMove([lead.id], to);
  };

  return (
    <DndContext id={dndId} sensors={sensors} onDragStart={onStart} onDragEnd={onEnd} onDragCancel={() => setDragging(null)}>
      <div className="-mx-4 overflow-x-auto px-4 pb-2" data-testid="board">
        <div className="grid min-w-[1000px] grid-cols-5 gap-3">
          {STAGES.map((st) => <StageColumn key={st} lang={lang} stage={st} rows={rows.filter((r) => r.stage === st)} />)}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>{dragging && <CardBody lang={lang} r={dragging} lifted />}</DragOverlay>
    </DndContext>
  );
}

function StageColumn({ lang, stage, rows }: { lang: Lang; stage: Stage; rows: WsLead[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const total = rows.reduce((a, r) => a + (r.value ?? 0), 0);
  return (
    <section ref={setNodeRef} aria-label={STAGE_LABEL[stage][lang]}
      className={cx("flex min-h-[280px] flex-col gap-2 rounded-[16px] p-2.5 transition-colors", isOver ? "bg-mint outline outline-2 -outline-offset-2 outline-brand/30" : "bg-surface")}>
      <h2 className="flex items-baseline justify-between gap-2 px-1.5 pt-1 text-[13px] font-semibold text-ink">
        {STAGE_LABEL[stage][lang]}
        <span className="text-[12px] font-medium text-subtle">{rows.length}{total > 0 && ` · ${money(total, lang)}`}</span>
      </h2>
      {rows.map((r) => <DraggableCard key={r.id} lang={lang} r={r} />)}
    </section>
  );
}

function DraggableCard({ lang, r }: { lang: Lang; r: WsLead }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: r.id });
  return (
    <div ref={setNodeRef} {...listeners} {...attributes} className={cx("touch-manipulation", isDragging && "opacity-40")}>
      <CardBody lang={lang} r={r} />
    </div>
  );
}

function CardBody({ lang, r, lifted }: { lang: Lang; r: WsLead; lifted?: boolean }) {
  const t = C[lang];
  return (
    <article className={cx("flex cursor-grab flex-col gap-2 rounded-[12px] bg-white p-3 outline outline-1 -outline-offset-1 outline-line active:cursor-grabbing", lifted && "rotate-[1.5deg] shadow-[var(--shadow-card)]")}>
      <a href={`/leads/${r.id}?lang=${lang}`} className="flex flex-col gap-0.5" draggable={false}>
        <span className="truncate text-[14px] font-semibold text-ink" dir="auto">{r.name}</span>
        <span className="truncate text-[12px] text-muted" dir="auto">{[r.title, r.company].filter(Boolean).join(" · ")}</span>
      </a>
      {r.signal && <span className="line-clamp-2 rounded-[8px] bg-surface-3 px-2 py-1 text-[12px] text-ink-2" dir="auto">{r.signal}</span>}
      {(r.nextStep || r.nextStepAt) && (
        <span className={cx("rounded-[8px] px-2 py-1 text-[12px]", isDue(r.nextStepAt) ? "bg-accent-soft text-accent-ink" : "bg-surface-3 text-ink-2")} dir="auto">
          {t.next}: {r.nextStep ?? "—"}{r.nextStepAt ? ` · ${r.nextStepAt.slice(0, 10)}` : ""}
        </span>
      )}
      <span className="flex flex-wrap items-center gap-1">
        {r.stage === "contacted" && isDue(r.followUpAt) && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-ink">{t.due}</span>}
        {r.value ? <span className="rounded-full bg-mint px-2 py-0.5 text-[11px] font-medium text-brand">{money(r.value, lang)}</span> : null}
        {r.tags.map((tg) => <span key={tg} className="rounded-full bg-sand px-2 py-0.5 text-[11px] text-ink-2">#{tg}</span>)}
      </span>
    </article>
  );
}

// ── Companies ─────────────────────────────────────────────────

function CompanyGroups({ lang, rows }: { lang: Lang; rows: WsLead[] }) {
  const t = C[lang];
  const groups = useMemo(() => {
    const m = new Map<string, WsLead[]>();
    for (const r of rows) {
      const k = (r.domain ?? r.company).toLowerCase();
      m.set(k, [...(m.get(k) ?? []), r]);
    }
    // Furthest-along companies first, then the most people.
    return [...m.values()].sort((a, b) =>
      Math.max(...b.map((r) => STAGES.indexOf(r.stage))) - Math.max(...a.map((r) => STAGES.indexOf(r.stage))) || b.length - a.length);
  }, [rows]);

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-testid="companies">
      {groups.map((g) => {
        const head = g[0];
        const signal = g.find((r) => r.signal)?.signal;
        const value = Math.max(0, ...g.map((r) => r.value ?? 0));
        return (
          <article key={head.domain ?? head.company} className="flex flex-col gap-3 rounded-[16px] bg-white p-4 outline outline-1 -outline-offset-1 outline-line">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-col">
                <h3 className="truncate text-[16px] font-semibold text-ink" dir="auto">{head.company}</h3>
                {head.domain && <span className="truncate font-latin text-[12px] text-subtle" dir="ltr">{head.domain}</span>}
              </div>
              <span className="shrink-0 rounded-full bg-surface px-2 py-0.5 text-[11.5px] text-ink-2">{t.people(g.length)}</span>
            </div>
            {signal && <span className="rounded-[8px] bg-mint px-2 py-1 text-[12.5px] text-brand" dir="auto">{signal}</span>}
            <ul className="flex flex-col gap-1.5">
              {g.map((r) => (
                <li key={r.id}>
                  <a href={`/leads/${r.id}?lang=${lang}`} className="flex items-baseline justify-between gap-3 text-[13.5px] hover:text-brand">
                    <span className="min-w-0 truncate" dir="auto"><span className="font-medium text-ink">{r.name}</span> <span className="text-muted">· {r.title}</span></span>
                    <span className="shrink-0 text-[12px] text-subtle">{STAGE_LABEL[r.stage][lang]}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 text-[13px]">
              <span className="text-ink-2">{value ? money(value, lang) : ""}</span>
              {head.domain && <a href={`/company/${head.domain}?lang=${lang}`} className="font-medium text-brand">{t.openCompany} →</a>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
