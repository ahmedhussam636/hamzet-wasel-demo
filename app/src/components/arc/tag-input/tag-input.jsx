"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { X as Xmark } from "lucide-react";
import { motionTokens } from "../lib/motion-tokens";
import styles from "./tag-input.module.css";
function MotionText({ text }) {
  const reduced = useReducedMotion();
  const words = text.split(" ");
  return <><span className={styles.srOnly}>{text}</span><span className={styles.words} aria-hidden="true"><AnimatePresence initial={false} mode="popLayout">{words.map((word, index) => <motion.span
    key={`${index}:${word}`}
    className={styles.word}
    initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.35em", filter: `blur(${motionTokens.blur.soft}px)` }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: "-0.35em", filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.instant, ease: [...motionTokens.ease.standard] } }}
    transition={reduced ? { duration: motionTokens.duration.instant } : { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }}
  >{index < words.length - 1 ? `${word} ` : word}</motion.span>)}</AnimatePresence></span></>;
}
function FieldMessage({ id, text, className }) {
  return <AnimatePresence initial={false}>{text ? <MessageRow key="message" id={id} text={text} className={className} /> : null}</AnimatePresence>;
}
function MessageRow({ id, text, className }) {
  const reduced = useReducedMotion();
  const copyRef = useRef(null);
  const [height, setHeight] = useState("auto");
  useEffect(() => {
    const node = copyRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry?.borderBoxSize?.[0]?.blockSize ?? node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <motion.span className={styles.messageSlot} initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height, opacity: 1 }} exit={{ height: 0, opacity: 0, transition: reduced ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.instant } } }} transition={reduced ? { duration: 0 } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.fast } }}>
    <motion.span ref={copyRef} id={id} className={className} initial={reduced ? false : { y: "0.35em", filter: `blur(${motionTokens.blur.soft}px)` }} animate={{ y: 0, filter: "blur(0px)" }} transition={{ duration: reduced ? 0 : motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }}><MotionText text={text} /></motion.span>
  </motion.span>;
}
// list / maxLength pass through to the text box (e.g. a <datalist> of allowed values)
function TagInput({ label, value, defaultValue = [], onValueChange, placeholder = "أضف وسماً", description, id, list, maxLength }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = description ? `${inputId}-description` : void 0;
  const [internal, setInternal] = useState(defaultValue);
  const [draft, setDraft] = useState("");
  const [picked, setPicked] = useState(null);
  const [notice, setNotice] = useState("");
  const reduced = useReducedMotion();
  const [scope, animate] = useAnimate();
  const contentRef = useRef(null);
  const inputRef = useRef(null);
  const ringRef = useRef(null);
  const ringAt = useRef("");
  const [height, setHeight] = useState("auto");
  const tags = value ?? internal;
  const active = picked !== null && tags.includes(picked) ? picked : null;
  useEffect(() => {
    const node = contentRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setHeight(node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const ring = ringRef.current;
    const node = active === null ? null : contentRef.current?.querySelector(`[data-tag="${CSS.escape(active)}"]`);
    if (!ring) return;
    if (!node) {
      if (ringAt.current) animate(ring, reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9 }, { duration: reduced ? 0 : motionTokens.duration.instant, ease: [...motionTokens.ease.standard] });
      ringAt.current = "";
      return;
    }
    const box = { x: node.offsetLeft, y: node.offsetTop, width: node.offsetWidth, height: node.offsetHeight };
    const at = Object.values(box).join(" ");
    if (at === ringAt.current) return;
    if (!reduced && (ringAt.current || Number(getComputedStyle(ring).opacity) > 0.02)) animate(ring, { ...box, opacity: 1, scale: 1 }, { ...motionTokens.spring.morph, opacity: { duration: motionTokens.duration.fast } });
    else animate(ring, { ...box, opacity: [0, 1], scale: [reduced ? 1 : 0.9, 1] }, reduced ? { duration: 0, opacity: { duration: motionTokens.duration.instant } } : { duration: 0, opacity: { duration: motionTokens.duration.fast }, scale: motionTokens.spring.snappy });
    ringAt.current = at;
  });
  function say(message) {
    setNotice((previous) => previous === message ? `${message}\xA0` : message);
  }
  function update(next) {
    if (value === void 0) setInternal(next);
    onValueChange?.(next);
  }
  function pick(tag) {
    setPicked(tag);
    if (tag !== null) say(`تم تحديد ${tag}. اضغط Backspace لحذفه.`);
  }
  function add() {
    const tag = draft.trim();
    if (!tag) return;
    const existing = tags.find((item) => item.toLowerCase() === tag.toLowerCase());
    if (existing) {
      const node = scope.current?.querySelector(`[data-tag="${CSS.escape(existing)}"]`);
      if (node && !reduced) animate(node, { scale: [1, 1.06, 1] }, { duration: motionTokens.duration.standard + motionTokens.duration.instant, ease: [...motionTokens.ease.inOut] });
      say(`${existing} مضاف بالفعل`);
      return;
    }
    update([...tags, tag]);
    setDraft("");
    setPicked(null);
    say(`تمت إضافة ${tag}`);
  }
  function remove(tag) {
    update(tags.filter((item) => item !== tag));
    setPicked(null);
    say(`تم حذف ${tag}`);
    inputRef.current?.focus();
  }
  function onKeyDown(event) {
    const { key, currentTarget: input } = event;
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    const rtl = getComputedStyle(input).direction === "rtl";
    const back = rtl ? "ArrowRight" : "ArrowLeft", forward = rtl ? "ArrowLeft" : "ArrowRight";
    const index = active === null ? tags.length : tags.indexOf(active);
    let handled = true;
    if (key === "Enter" || key === "," || key === "،") add();
    else if ((key === "Backspace" || key === "Delete") && active !== null) remove(active);
    else if (key === "Backspace" && atStart && tags.length) pick(tags[tags.length - 1]);
    // The earlier tag sits on the inline-start side, which is the right in RTL
    else if (key === back && (atStart || active !== null) && index > 0) pick(tags[index - 1]);
    else if (key === forward && active !== null) pick(tags[index + 1] ?? null);
    else if (key === "Escape" && active !== null) pick(null);
    else handled = false;
    if (handled) event.preventDefault();
  }
  function onTagPointer(event, tag) {
    if (event.target.closest("button")) return;
    if (!tag) {
      event.preventDefault();
      return;
    }
    pick(active === tag ? null : tag);
    inputRef.current?.focus();
  }
  const move = reduced ? { duration: 0 } : motionTokens.spring.morph;
  const glide = reduced ? { duration: 0 } : motionTokens.spring.smooth;
  return <div className={styles.field}>
    <label htmlFor={inputId}>{label}</label>
    <motion.div ref={scope} className={styles.control} initial={false} animate={{ height }} transition={glide}>
      <div ref={contentRef} className={styles.content} onClick={(event) => {
    if (event.target === event.currentTarget) inputRef.current?.focus();
  }}>
        <span ref={ringRef} className={styles.ring} aria-hidden="true" />
        <AnimatePresence initial={false}>{!draft && !tags.length && <motion.span
    key="placeholder"
    className={styles.placeholder}
    aria-hidden="true"
    initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.3em", filter: `blur(${motionTokens.blur.soft}px)` }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
    exit={{ opacity: 0, transition: { duration: 0 } }}
    transition={reduced ? { duration: motionTokens.duration.instant } : { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }}
  >{placeholder}</motion.span>}</AnimatePresence>
        <AnimatePresence initial={false} mode="popLayout">{tags.map((tag) => <motion.span
    layout={reduced ? false : "position"}
    className={styles.tag}
    key={tag}
    data-tag={tag}
    data-picked={tag === active || void 0}
    onMouseDown={(event) => onTagPointer(event)}
    onClick={(event) => onTagPointer(event, tag)}
    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: `blur(${motionTokens.blur.soft}px)` }}
    animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
    exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.9, filter: `blur(${motionTokens.blur.subtle}px)`, transition: { duration: motionTokens.duration.instant, ease: [...motionTokens.ease.standard] } }}
    transition={reduced ? { duration: motionTokens.duration.instant } : { ...motionTokens.spring.morph, layout: move, opacity: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.enter] }, filter: { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] } }}
  ><span className={styles.tagLabel}>{tag}</span><button type="button" onClick={() => remove(tag)} aria-label={`حذف ${tag}`}><Xmark width={14} height={14} aria-hidden="true" /></button></motion.span>)}</AnimatePresence>
        <motion.input layout={reduced ? false : "position"} transition={{ layout: move }} ref={inputRef} id={inputId} list={list} maxLength={maxLength} value={draft} onChange={(event) => {
    setDraft(event.currentTarget.value);
    setPicked(null);
  }} onKeyDown={onKeyDown} onBlur={() => {
    add();
    setPicked(null);
  }} placeholder={tags.length ? "" : placeholder} aria-describedby={hintId} />
      </div>
    </motion.div>
    <span className={styles.srOnly} aria-live="polite">{notice}</span>
    <FieldMessage id={hintId} text={description} className={styles.hint} />
  </div>;
}
export {
  TagInput
};
