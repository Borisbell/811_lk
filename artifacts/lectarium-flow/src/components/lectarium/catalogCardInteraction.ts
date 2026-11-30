type CardClick = {
  button: number;
  detail: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
};

export function catalogCardClickAction(event: CardClick, selectingText: boolean): 'native' | 'selection' | 'open' {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return 'native';
  if (event.detail !== 0 && selectingText) return 'selection';
  return 'open';
}
