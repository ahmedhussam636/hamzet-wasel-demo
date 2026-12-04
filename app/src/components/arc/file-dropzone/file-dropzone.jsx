"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowUp, CircleAlert, File as FileIcon, FileArchive, FileImage, FilePlay, FileText, RotateCw, X } from "lucide-react";
import { AnimatePresence, animate, motion, useIsPresent, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform } from "motion/react";
import { motionTokens } from "../lib/motion-tokens";
import styles from "./file-dropzone.module.css";
const MB = 1024 * 1024;
/** Arabic count of files with number agreement: ملف واحد، ملفين، 3 ملفات، 11 ملفاً */
const filesWord = (n) => n === 1 ? "ملف واحد" : n === 2 ? "ملفين" : n >= 3 && n <= 10 ? `${n} ملفات` : `${n} ملفاً`;
const PERIOD = 7;
const enter = { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] };
const exitFast = { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] };
const instant = { duration: 0 };
const fade = { duration: motionTokens.duration.instant };
const collapse = { ...motionTokens.spring.smooth };
const textIn = { opacity: 0, y: "0.3em", filter: `blur(${motionTokens.blur.soft}px)` };
const textOut = { opacity: 0, y: "-0.3em", filter: `blur(${motionTokens.blur.subtle}px)`, transition: exitFast };
const shown = { opacity: 1, y: "0em", filter: "blur(0px)" };
const clamp = (value) => Math.min(Math.max(value, 0), 100);
const SHAKE = { x: [0, -7, 6, -4, 3, -1.5, 0] };
const shakeTransition = { duration: 0.42, ease: "easeOut" };
const land = { ...motionTokens.spring.smooth };
function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} بايت`;
  if (bytes < MB) return `${Math.round(bytes / 1024)} ك.ب`;
  const mb = bytes / MB;
  return `${mb >= 10 ? Math.round(mb) : Number(mb.toFixed(1))} م.ب`;
}
function TypeIcon({ name }) {
  const props = { size: 20, strokeWidth: 1.75, "aria-hidden": true };
  const extension = name.toLowerCase().split(".").pop() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "heic"].includes(extension)) return <FileImage {...props} />;
  if (["mov", "mp4", "webm", "m4v", "avi"].includes(extension)) return <FilePlay {...props} />;
  if (["zip", "gz", "tar", "rar", "7z"].includes(extension)) return <FileArchive {...props} />;
  if (["pdf", "md", "txt", "doc", "docx", "rtf"].includes(extension)) return <FileText {...props} />;
  return <FileIcon {...props} />;
}
function Swap(props) {
  const present = useIsPresent();
  return <motion.span {...props} aria-hidden={present ? props["aria-hidden"] : true} />;
}
function TextSwap({ text, className, reduce }) {
  return <AnimatePresence mode="popLayout" initial={false}><Swap key={text} className={className} initial={reduce ? { opacity: 0 } : textIn} animate={shown} exit={reduce ? { opacity: 0, transition: fade } : textOut} transition={reduce ? fade : enter}>{text}</Swap></AnimatePresence>;
}
function MotionText({ text }) {
  const reduced = useReducedMotion();
  const words = text.split(" ");
  return <><span className={styles.srOnly}>{text}</span><span className={styles.words} aria-hidden="true"><AnimatePresence initial={false} mode="popLayout">{words.map((word, index) => <motion.span
    key={`${index}:${word}`}
    className={styles.word}
    initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.35em", filter: `blur(${motionTokens.blur.soft}px)` }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: "-0.35em", filter: `blur(${motionTokens.blur.subtle}px)`, transition: exitFast }}
    transition={reduced ? { duration: motionTokens.duration.instant } : { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }}
  >{index < words.length - 1 ? `${word} ` : word}</motion.span>)}</AnimatePresence></span></>;
}
function ErrorRow({ text }) {
  const reduced = useReducedMotion();
  const copyRef = useRef(null);
  const [height, setHeight] = useState("auto");
  useEffect(() => {
    const node = copyRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setHeight(entry.borderBoxSize?.[0]?.blockSize ?? node.offsetHeight);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <motion.div className={styles.messageSlot} initial={{ height: 0, opacity: 0 }} animate={{ height, opacity: 1 }} exit={{ height: 0, opacity: 0, transition: reduced ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.instant } } }} transition={reduced ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.fast } }}>
    <motion.div ref={copyRef} className={styles.error} role="alert" initial={reduced ? false : { y: "0.35em", filter: `blur(${motionTokens.blur.subtle}px)` }} animate={{ y: 0, filter: "blur(0px)" }} transition={{ duration: reduced ? 0 : motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }}><CircleAlert className={styles.errorIcon} size={14} strokeWidth={2.25} aria-hidden="true" /><span className={styles.errorCopy}><MotionText text={text} /></span></motion.div>
  </motion.div>;
}
function DrawnCheck({ reduce }) {
  return <svg className={styles.stateIcon} width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <motion.path d="M12 2.5a9.5 9.5 0 1 1 0 19a9.5 9.5 0 1 1 0-19" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }} />
    <motion.path d="m8.2 12.4 2.6 2.6 5-5.2" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ ...enter, delay: 0.16 }} />
  </svg>;
}
function Thumb({ item }) {
  const [broken, setBroken] = useState(false);
  if (!item.preview || broken) return <span className={styles.fileIcon}><TypeIcon name={item.name} /></span>;
  return <span className={styles.thumb}><img src={item.preview} alt="" width={40} height={40} decoding="async" onError={() => setBroken(true)} /></span>;
}
function FileRow({ item, reduce, delay, fresh, canRetry, onRemove, onRetry, removeRef }) {
  const { status } = item;
  const rowRef = useRef(null);
  const shakenFor = useRef(fresh ? "new" : status);
  useEffect(() => {
    const previous = shakenFor.current;
    if (status === previous) return;
    shakenFor.current = status;
    const node = rowRef.current;
    if (status !== "failed" || reduce || !node) return;
    animate(node, SHAKE, { ...shakeTransition, delay: previous === "new" ? delay + 0.3 : 0 });
  }, [status, reduce, delay]);
  const progress = useMotionValue(status === "uploaded" ? 100 : item.progress ?? 0);
  const x = useTransform(progress, (value) => `${clamp(value) - 100}%`);
  const percent = useTransform(progress, (value) => `${Math.round(clamp(value))}%`);
  const [filled, setFilled] = useState(status !== "uploading");
  const [seen, setSeen] = useState(status);
  if (seen !== status) {
    setSeen(status);
    if (status === "uploading") setFilled(false);
  }
  const phase = status === "uploaded" && !filled && !reduce ? "uploading" : status;
  const target = status === "uploaded" ? 100 : item.progress ?? 0;
  useEffect(() => {
    if (status !== "uploading" && status !== "uploaded") return;
    if (reduce || status === "uploading" && target === 0) {
      progress.jump(target);
      return;
    }
    const controls = animate(progress, target, { ...motionTokens.spring.smooth, onComplete: status === "uploaded" ? () => setFilled(true) : void 0 });
    return () => controls.stop();
  }, [status, target, progress, reduce]);
  useMotionValueEvent(progress, "change", (value) => {
    if (status === "uploaded" && value >= 99.5) setFilled(true);
  });
  const failed = status === "failed";
  const retry = failed && canRetry && item.retryable !== false;
  return <motion.li
    className={styles.item}
    initial={reduce ? { opacity: 0 } : { height: 0 }}
    animate={{ height: "auto", opacity: 1 }}
    exit={reduce ? { opacity: 0, transition: fade } : { height: 0, opacity: 0, transition: { height: collapse, opacity: { ...exitFast, delay: 0.04 } } }}
    transition={reduce ? fade : { height: { ...motionTokens.spring.smooth, delay }, opacity: fade }}
  >
    {
    /* New rows rise a little and unblur while their height opens, so the rows below make room instead of jumping. */
  }
    <motion.div
    ref={rowRef}
    className={`${styles.row} ${failed ? styles.isFailed : ""}`}
    initial={reduce ? false : { opacity: 0, y: -22, scale: 0.94, filter: `blur(${motionTokens.blur.soft}px)` }}
    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
    exit={reduce ? void 0 : { scale: 0.97, filter: `blur(${motionTokens.blur.subtle}px)`, transition: exitFast }}
    transition={reduce ? instant : { y: { ...land, delay }, scale: { ...land, delay }, opacity: { ...enter, delay }, filter: { ...enter, delay } }}
  >
      <Thumb item={item} />
      <span className={styles.copy}>
        <span className={styles.name} title={item.name}>{item.name}</span>
        <span className={styles.meta}>
          <span>{formatFileSize(item.size)}</span>
          {phase && <><span className={styles.dot} aria-hidden="true">·</span><span className={styles.phase}><AnimatePresence mode="popLayout" initial={false}>
            <Swap key={phase} className={`${styles.state} ${phase === "uploaded" ? styles.uploaded : phase === "failed" ? styles.failed : ""}`} initial={reduce ? { opacity: 0 } : textIn} animate={shown} exit={reduce ? { opacity: 0, transition: fade } : textOut} transition={reduce ? fade : enter}>
              {phase === "uploading" ? <span>جارٍ الرفع <motion.span className={styles.percent}>{percent}</motion.span></span> : phase === "uploaded" ? <><DrawnCheck reduce={reduce} /><span>تم الرفع</span></> : <><CircleAlert className={styles.stateIcon} size={14} strokeWidth={2.25} aria-hidden="true" /><span className={styles.reason} title={item.error}><span className={styles.srOnly}>فشل: </span>{item.error || "تعذر الرفع"}</span></>}
            </Swap>
          </AnimatePresence></span></>}
        </span>
        {
    /* The bar opens with the upload, fills on a spring, then folds away just after the check draws. */
  }
        <AnimatePresence initial={false}>{phase === "uploading" && <motion.span
    key="bar"
    className={styles.barFrame}
    initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
    animate={{ height: "auto", opacity: 1 }}
    exit={reduce ? { opacity: 0, transition: fade } : { height: 0, opacity: 0, transition: { height: { ...collapse, delay: 0.22 }, opacity: { ...exitFast, delay: 0.16 } } }}
    transition={reduce ? fade : { height: motionTokens.spring.smooth, opacity: enter }}
  >
          <span className={styles.bar} role="progressbar" aria-label={`جارٍ رفع ${item.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamp(target))}><motion.span className={styles.barFill} style={{ x }} /></span>
        </motion.span>}</AnimatePresence>
      </span>
      <span className={styles.actions}>
        {
    /* Retry opens its own width, so the name column narrows on a spring instead of losing space in one frame. */
  }
        <AnimatePresence initial={false}>{retry && <motion.span
    key="retry"
    className={styles.retrySlot}
    initial={reduce ? { opacity: 0 } : { width: 0, opacity: 0 }}
    animate={{ width: "auto", opacity: 1 }}
    exit={reduce ? { opacity: 0, transition: fade } : { width: 0, opacity: 0, transition: { width: collapse, opacity: { duration: motionTokens.duration.instant } } }}
    transition={reduce ? fade : { width: motionTokens.spring.smooth, opacity: enter }}
  >
          <motion.span className={styles.retryInner} initial={reduce ? false : { scale: 0.8, filter: `blur(${motionTokens.blur.subtle}px)` }} animate={{ scale: 1, filter: "blur(0px)" }} transition={reduce ? instant : motionTokens.spring.snappy}>
            <button type="button" className={styles.retry} onClick={onRetry} aria-label={`إعادة رفع ${item.name}`} title="إعادة المحاولة"><RotateCw size={14} strokeWidth={2} aria-hidden="true" /><span className={styles.retryLabel}>إعادة</span></button>
          </motion.span>
        </motion.span>}</AnimatePresence>
        <button ref={removeRef} type="button" className={styles.remove} onClick={onRemove} aria-label={`إزالة ${item.name}`} title="إزالة"><X size={16} strokeWidth={1.75} aria-hidden="true" /></button>
      </span>
    </motion.div>
  </motion.li>;
}
function FileDropzone({ accept, multiple = true, maxFiles = 5, onFilesChange, label = "أضف ملفات", description = "اسحب الملفات إلى هنا أو اخترها من جهازك", defaultItems, onUpload, maxSize, listPlacement = "below", note, dropLabel, compactAt }) {
  const [items, setItems] = useState(() => defaultItems ?? []);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [batchStart, setBatchStart] = useState(0);
  const inputRef = useRef(null);
  const dropRef = useRef(null);
  const zoneRef = useRef(null);
  const edgeRef = useRef(null);
  const dragDepth = useRef(0);
  const nextId = useRef(0);
  const controllers = useRef(/* @__PURE__ */ new Map());
  const removeRefs = useRef(/* @__PURE__ */ new Map());
  const descriptionId = useId();
  const noteId = useId();
  const reduce = !!useReducedMotion();
  const inside = listPlacement === "inside";
  const compact = compactAt !== void 0 && items.length >= compactAt;
  const [freshIds, setFreshIds] = useState(() => /* @__PURE__ */ new Set());
  const ownedPreviews = useRef(/* @__PURE__ */ new Map());
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  useEffect(() => {
    const active = controllers.current;
    const previews = ownedPreviews.current;
    return () => {
      active.forEach((controller) => controller.abort());
      previews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);
  const pointerX = useMotionValue(50), pointerY = useMotionValue(50);
  const glowSpring = { stiffness: 260, damping: 32, mass: 0.8 };
  const glowX = useSpring(pointerX, glowSpring), glowY = useSpring(pointerY, glowSpring);
  const edgeLight = useMotionTemplate`radial-gradient(180px circle at ${glowX}% ${glowY}%, var(--arc-accent), transparent 70%)`;
  const washLight = useMotionTemplate`radial-gradient(260px circle at ${glowX}% ${glowY}%, color-mix(in oklab, var(--arc-accent) 6%, transparent), transparent 70%)`;
  const track = (event) => {
    const zone = zoneRef.current;
    if (!zone) return;
    const box = zone.getBoundingClientRect();
    const x = (event.clientX - box.left) / Math.max(1, box.width) * 100, y = (event.clientY - box.top) / Math.max(1, box.height) * 100;
    if (reduce || !dragging) {
      pointerX.jump(x);
      pointerY.jump(y);
      glowX.jump(x);
      glowY.jump(y);
    } else {
      pointerX.set(x);
      pointerY.set(y);
    }
  };
  const shakeZone = () => {
    if (!reduce && zoneRef.current) animate(zoneRef.current, SHAKE, shakeTransition);
  };
  useLayoutEffect(() => {
    const zone = zoneRef.current, edge = edgeRef.current;
    if (!zone || !edge) return;
    const fit = () => {
      const width = zone.offsetWidth - 1, height = zone.offsetHeight - 1;
      const radius = Math.max(0, Math.min(parseFloat(getComputedStyle(zone).borderTopLeftRadius) - 0.5, width / 2, height / 2));
      const perimeter = 2 * (width + height) - 8 * radius + 2 * Math.PI * radius;
      edge.setAttribute("rx", String(radius));
      edge.setAttribute("pathLength", String(Math.max(8, Math.round(perimeter / PERIOD)) * PERIOD));
    };
    fit();
    let frame = 0;
    const follow = () => {
      fit();
      frame = requestAnimationFrame(follow);
    };
    const onRun = (event) => {
      if (event.target === zone && event.propertyName.includes("radius")) {
        cancelAnimationFrame(frame);
        follow();
      }
    };
    const onEnd = (event) => {
      if (event.target === zone && event.propertyName.includes("radius")) {
        cancelAnimationFrame(frame);
        fit();
      }
    };
    zone.addEventListener("transitionrun", onRun);
    zone.addEventListener("transitionend", onEnd);
    zone.addEventListener("transitioncancel", onEnd);
    const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(fit);
    observer?.observe(zone);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      zone.removeEventListener("transitionrun", onRun);
      zone.removeEventListener("transitionend", onEnd);
      zone.removeEventListener("transitioncancel", onEnd);
    };
  }, []);
  const filesOf = (list2) => list2.flatMap((item) => item.file ? [item.file] : []);
  const patch = (id, next) => setItems((current) => current.map((item) => item.id === id ? next(item) : item));
  function startUpload(item) {
    if (!onUpload) return;
    controllers.current.get(item.id)?.abort();
    const controller = new AbortController();
    controllers.current.set(item.id, controller);
    patch(item.id, (current) => ({ ...current, status: "uploading", progress: 0, error: void 0 }));
    onUpload({ ...item, status: "uploading", progress: 0, error: void 0 }, {
      signal: controller.signal,
      onProgress: (percent) => {
        if (!controller.signal.aborted) patch(item.id, (current) => current.status === "uploading" ? { ...current, progress: Math.max(current.progress ?? 0, clamp(percent)) } : current);
      }
    }).then(() => {
      if (controller.signal.aborted) return;
      patch(item.id, (current) => ({ ...current, status: "uploaded", progress: 100 }));
      setAnnouncement(`تم رفع ${item.name}`);
    }, (reason) => {
      if (controller.signal.aborted) return;
      const message = reason instanceof Error && reason.message ? reason.message : "تعذر الرفع";
      patch(item.id, (current) => ({ ...current, status: "failed", error: message, retryable: true }));
      setAnnouncement(`تعذر رفع ${item.name}. ${message}`);
    }).finally(() => {
      if (controllers.current.get(item.id) === controller) controllers.current.delete(item.id);
    });
  }
  function addFiles(incoming) {
    const list2 = Array.from(incoming);
    const accepted = accept?.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean) ?? [];
    const matching = list2.filter((file) => accepted.length === 0 || accepted.some((type) => type.startsWith(".") ? file.name.toLowerCase().endsWith(type) : type.endsWith("/*") ? file.type.startsWith(type.slice(0, -1)) : file.type === type));
    const kept = multiple ? items : [];
    const same = (a, b) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
    const fresh = matching.filter((file, index) => matching.findIndex((other) => same(other, file)) === index && !kept.some((item) => item.file && same(item.file, file)));
    const room = multiple ? Math.max(0, maxFiles - kept.length) : 1;
    const added = fresh.slice(0, room).map((file) => {
      const tooLarge = maxSize !== void 0 && file.size > maxSize;
      const id = `${file.name}-${file.size}-${file.lastModified}-${nextId.current++}`;
      const preview = file.type.startsWith("image/") && typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : void 0;
      if (preview) ownedPreviews.current.set(id, preview);
      return { id, name: file.name, size: file.size, file, preview, status: tooLarge ? "failed" : onUpload ? "uploading" : void 0, progress: 0, error: tooLarge ? `حجم الملف أكبر من ${formatFileSize(maxSize)}` : void 0, retryable: !tooLarge };
    });
    const rejected = matching.length !== list2.length;
    const overflow = fresh.length > added.length;
    setError(rejected ? list2.length - matching.length === 1 && list2.length === 1 ? `نوع الملف ${list2[0].name} غير مقبول.` : "لم تُضف بعض الملفات لأن نوعها غير مقبول." : overflow ? `يمكنك إضافة ${filesWord(maxFiles)} كحد أقصى.` : "");
    if (rejected || overflow) shakeZone();
    if (!added.length) return;
    if (!multiple) {
      controllers.current.forEach((controller) => controller.abort());
      controllers.current.clear();
    }
    const next = [...kept, ...added];
    setFreshIds((current) => /* @__PURE__ */ new Set([...current, ...added.map((item) => item.id)]));
    setBatchStart(kept.length);
    setItems((current) => multiple ? [...current, ...added] : added);
    onFilesChange?.(filesOf(next));
    const failed = added.filter((item) => item.status === "failed");
    setAnnouncement(`تمت إضافة ${filesWord(added.length)}.${failed.length ? ` ${failed.map((item) => `${item.name}: ${item.error}`).join(". ")}.` : ""}`);
    added.filter((item) => item.status === "uploading").forEach(startUpload);
  }
  function removeItem(target) {
    controllers.current.get(target.id)?.abort();
    controllers.current.delete(target.id);
    const index = items.findIndex((item) => item.id === target.id);
    const neighbor = items[index + 1] ?? items[index - 1];
    const next = items.filter((item) => item.id !== target.id);
    const preview = ownedPreviews.current.get(target.id);
    if (preview) {
      ownedPreviews.current.delete(target.id);
      window.setTimeout(() => URL.revokeObjectURL(preview), 600);
    }
    setItems((current) => current.filter((item) => item.id !== target.id));
    setError("");
    setAnnouncement(`تمت إزالة ${target.name}`);
    if (target.file) onFilesChange?.(filesOf(next));
    requestAnimationFrame(() => (neighbor ? removeRefs.current.get(neighbor.id) : dropRef.current)?.focus());
  }
  function retryItem(item) {
    setAnnouncement(`إعادة محاولة رفع ${item.name}`);
    startUpload(item);
    requestAnimationFrame(() => removeRefs.current.get(item.id)?.focus());
  }
  function moveFocus(event) {
    if (event.key === "Delete" || event.key === "Backspace") {
      const row2 = event.target.closest(`.${styles.row}`);
      const remove = row2?.querySelector(`.${styles.remove}`);
      if (remove) {
        event.preventDefault();
        remove.click();
      }
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const button = event.target.closest("button");
    const rows = Array.from(event.currentTarget.querySelectorAll(`.${styles.row}`));
    const row = button?.closest(`.${styles.row}`);
    if (!button || !row) return;
    const nextRow = rows[rows.indexOf(row) + (event.key === "ArrowDown" ? 1 : -1)];
    if (!nextRow) return;
    event.preventDefault();
    (nextRow.querySelector(`.${button.classList.contains(styles.retry) ? styles.retry : styles.remove}`) ?? nextRow.querySelector(`.${styles.remove}`))?.focus();
  }
  const pasteArmed = hovered || focusWithin;
  const addRef = useRef(addFiles);
  useLayoutEffect(() => {
    addRef.current = addFiles;
  });
  useEffect(() => {
    if (!pasteArmed) return;
    const onPaste = (event) => {
      const files = event.clipboardData?.files;
      if (!files?.length) return;
      const target = event.target;
      if (target?.closest("input:not([type=file]), textarea, [contenteditable='true']")) return;
      event.preventDefault();
      addRef.current(files);
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [pasteArmed]);
  const carriesFiles = (event) => Array.from(event.dataTransfer?.types ?? []).includes("Files");
  const dropCopy = dropLabel ?? (onUpload ? "أفلت الملفات لرفعها" : multiple ? "أفلت لإضافة الملفات" : "أفلت لإضافة الملف");
  const noteCopy = note ?? (accept ? `الأنواع المقبولة: ${accept}` : `حتى ${filesWord(maxFiles)}`);
  const slot = { initial: reduce ? { opacity: 0 } : { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: reduce ? { opacity: 0, transition: fade } : { height: 0, opacity: 0, transition: { height: collapse, opacity: exitFast } }, transition: reduce ? fade : { height: motionTokens.spring.smooth, opacity: enter } };
  const rowsInside = inside && items.length > 0;
  const list = <motion.ul
    className={styles.list}
    aria-label="الملفات"
    aria-hidden={items.length ? void 0 : true}
    onKeyDown={moveFocus}
    initial={false}
    animate={{ paddingTop: items.length && !inside ? 4 : 0, paddingBottom: items.length && inside ? 12 : 0 }}
    transition={reduce ? instant : motionTokens.spring.smooth}
  >
    <AnimatePresence initial={false}>{items.map((item, index) => <FileRow
    key={item.id}
    item={item}
    reduce={reduce}
    delay={reduce ? 0 : Math.min(Math.max(0, index - batchStart), 7) * motionTokens.stagger.item * 1.6}
    fresh={freshIds.has(item.id)}
    canRetry={!!onUpload}
    onRemove={() => removeItem(item)}
    onRetry={() => retryItem(item)}
    removeRef={(node) => {
      if (node) removeRefs.current.set(item.id, node);
      else removeRefs.current.delete(item.id);
    }}
  />)}</AnimatePresence>
  </motion.ul>;
  return <div
    className={styles.wrapper}
    onPointerEnter={() => setHovered(true)}
    onPointerLeave={() => setHovered(false)}
    onFocus={() => setFocusWithin(true)}
    onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
    }}
  >
    <div
    ref={zoneRef}
    className={`${styles.dropzone} ${dragging ? styles.dragging : ""} ${inside ? styles.inside : ""} ${compact ? styles.compact : ""}`}
    onDragEnter={(event) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      if (!dragDepth.current) track(event);
      dragDepth.current += 1;
      setDragging(true);
    }}
    onDragOver={(event) => {
      if (!carriesFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
      track(event);
    }}
    onDragLeave={(event) => {
      if (!carriesFiles(event)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (!dragDepth.current) setDragging(false);
    }}
    onDrop={(event) => {
      event.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
    }}
  >
      <motion.span className={styles.wash} style={{ backgroundImage: washLight }} aria-hidden="true" />
      <svg className={styles.edge} aria-hidden="true"><rect ref={edgeRef} width="100%" height="100%" rx={33.5} pathLength={1358} /></svg>
      <motion.span className={styles.glow} style={{ backgroundImage: edgeLight }} aria-hidden="true" />
      {
    /* Children ignore pointer events, so the whole target is one hit area for clicks and drags. */
  }
      <motion.button
    ref={dropRef}
    type="button"
    className={styles.trigger}
    onClick={() => inputRef.current?.click()}
    aria-describedby={compact ? descriptionId : `${descriptionId} ${noteId}`}
    initial={false}
    animate={{ paddingTop: compact ? 16 : 26, paddingBottom: compact ? rowsInside ? 8 : 16 : rowsInside ? 26 : 34 }}
    transition={reduce ? instant : motionTokens.spring.smooth}
  >
        {
    /* Three sheets fan open on hover and spread wider under a file; a folded prompt opens them again to receive it. */
  }
        <AnimatePresence initial={false}>{(!compact || dragging) && <motion.span key="icon" className={styles.iconSlot} {...slot}>
          <span className={styles.sheets} aria-hidden="true">
            <span className={styles.sheet} data-sheet="back" />
            <span className={styles.sheet} data-sheet="side" />
            <span className={styles.sheet} data-sheet="front"><ArrowUp size={14} strokeWidth={2} /></span>
          </span>
        </motion.span>}</AnimatePresence>
        <strong className={styles.label}><TextSwap text={dragging ? dropCopy : label} className={styles.labelText} reduce={reduce} /></strong>
        <span id={descriptionId} className={styles.hint}>{description}</span>
        <AnimatePresence initial={false}>{!compact && <motion.span key="note" className={styles.noteSlot} {...slot}><small id={noteId} className={styles.note}>{noteCopy}</small></motion.span>}</AnimatePresence>
      </motion.button>
      {inside && list}
    </div>
    <input ref={inputRef} className={styles.input} type="file" accept={accept} multiple={multiple} tabIndex={-1} aria-hidden="true" onChange={(event) => {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  }} />
    <AnimatePresence initial={false}>{error ? <ErrorRow key="error" text={error} /> : null}</AnimatePresence>
    {!inside && list}
    <span className={styles.srOnly} role="status" aria-live="polite">{announcement}</span>
  </div>;
}
var file_dropzone_default = FileDropzone;
export {
  FileDropzone,
  file_dropzone_default as default,
  formatFileSize
};
