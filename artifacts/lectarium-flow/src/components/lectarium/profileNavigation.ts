export const profileSectionIds = ['personal', 'account', 'purchases', 'portfolio'] as const;
export type ProfileSectionId = typeof profileSectionIds[number];
export const DEMO_SESSION_KEY = 'lectarium-demo-session';

export function profileSectionFromHash(hash: string): ProfileSectionId | undefined {
  const id = hash.replace(/^#/, '');
  return profileSectionIds.find((section) => section === id);
}

export function readDemoSignedOut(storage: Pick<Storage, 'getItem'>): boolean {
  return storage.getItem(DEMO_SESSION_KEY) === 'signed-out';
}

// Keep session UI state separate from the saved profile and demo purchases.
export function writeDemoSignedOut(storage: Pick<Storage, 'setItem' | 'removeItem'>, signedOut: boolean): void {
  if (signedOut) storage.setItem(DEMO_SESSION_KEY, 'signed-out');
  else storage.removeItem(DEMO_SESSION_KEY);
}
