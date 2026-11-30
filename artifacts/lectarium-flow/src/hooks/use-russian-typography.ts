import { useEffect } from 'react';
import { bindRussianWords } from '../lib/russian-typography';

const skipSelector = 'input, textarea, select, option, script, style, pre, code, [contenteditable]:not([contenteditable="false"]), [data-typography="off"]';

/** Transform displayed text only; never alter React structure or editable values. */
export function useRussianTypography() {
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;

    const processText = (node: Text) => {
      if (!node.isConnected || node.parentElement?.closest(skipSelector)) return;
      const original = node.data;
      const formatted = bindRussianWords(original);
      if (formatted !== original) node.data = formatted;
    };
    const processNode = (node: Node) => {
      if (!node.isConnected) return;
      if (node.nodeType === Node.TEXT_NODE) {
        processText(node as Text);
        return;
      }
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      let text: Node | null;
      while ((text = walker.nextNode())) processText(text as Text);
    };

    processNode(root);
    const observer = new MutationObserver((mutations) => {
      const changedNodes = new Set<Node>();
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') changedNodes.add(mutation.target);
        else mutation.addedNodes.forEach((node) => changedNodes.add(node));
      }
      changedNodes.forEach(processNode);
    });
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, []);
}
