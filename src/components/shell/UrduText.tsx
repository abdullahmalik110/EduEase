"use client";

import { useEffect } from "react";
import { URDU } from "@/data/urdu";
import { useLang } from "@/lib/language";

/**
 * Turns the student app's on-screen English into Urdu, including text drawn by small parts that don't call the
 * translator themselves, such as buttons, empty states, sheets and the quiz room. It changes only text that has an
 * exact Urdu entry, keeps the English to put back, and touches nothing the student typed.
 */
const ATTRS = ["placeholder", "aria-label", "title"] as const;
const original = new WeakMap<Node, string>();
const originalAttr = new WeakMap<Element, Record<string, string>>();
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "CODE"]);

function urduOf(text: string) {
  const key = text.replace(/\s+/g, " ").trim();
  if (!key) return undefined;
  const found = URDU[key];
  return found === undefined ? undefined : text.replace(key, found);
}

function translateText(node: Text) {
  if (node.parentElement && SKIP.has(node.parentElement.tagName)) return;
  const now = node.nodeValue ?? "";
  const known = original.get(node);
  // React may have written new English since the last pass.
  const english = known !== undefined && urduOf(known) === now ? known : now;
  const urdu = urduOf(english);
  if (urdu === undefined || urdu === now) return;
  original.set(node, english);
  node.nodeValue = urdu;
}

function translateAttrs(el: Element) {
  for (const name of ATTRS) {
    const value = el.getAttribute(name);
    if (!value) continue;
    const saved = originalAttr.get(el) ?? {};
    const english = saved[name] !== undefined && urduOf(saved[name]!) === value ? saved[name]! : value;
    const urdu = urduOf(english);
    if (urdu === undefined || urdu === value) continue;
    originalAttr.set(el, { ...saved, [name]: english });
    el.setAttribute(name, urdu);
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return translateText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (SKIP.has(el.tagName)) return translateAttrs(el);
  translateAttrs(el);
  const all = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n = all.nextNode(); n; n = all.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) translateText(n as Text);
    else translateAttrs(n as Element);
  }
}

function restore(root: Element) {
  const all = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let n: Node | null = root; n; n = all.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) {
      const english = original.get(n);
      if (english !== undefined && urduOf(english) === n.nodeValue) n.nodeValue = english;
      original.delete(n);
    } else {
      const saved = originalAttr.get(n as Element);
      if (saved) for (const [name, english] of Object.entries(saved)) if (urduOf(english) === (n as Element).getAttribute(name)) (n as Element).setAttribute(name, english);
      originalAttr.delete(n as Element);
    }
  }
}

export function UrduText() {
  const lang = useLang();
  useEffect(() => {
    if (lang !== "ur") return;
    const root = document.body;
    walk(root);
    const watch = new MutationObserver((changes) => {
      for (const c of changes) {
        if (c.type === "characterData") translateText(c.target as Text);
        else if (c.type === "attributes") translateAttrs(c.target as Element);
        else c.addedNodes.forEach(walk);
      }
    });
    watch.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
    return () => { watch.disconnect(); restore(root); };
  }, [lang]);
  return null;
}
