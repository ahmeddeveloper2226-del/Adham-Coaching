import { useEffect, useState } from 'react';
import { doc, getDoc, getDocFromCache } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { BUILTIN_IMAGES } from '../lib/plan';

// Photos uploaded by the coach are Firestore documents (program/img_*),
// referenced as "img:<id>". They never change, so the cached copy is enough.
const uploads = new Map<string, Promise<string>>();

function loadUpload(id: string): Promise<string> {
  let pending = uploads.get(id);
  if (!pending) {
    const ref = doc(db, 'program', id);
    pending = getDocFromCache(ref)
      .catch(() => getDoc(ref))
      .then((snap) => String(snap.data()?.data ?? ''));
    pending.catch(() => uploads.delete(id));
    uploads.set(id, pending);
  }
  return pending;
}

/** Resolves an image reference to a src. null = loading, '' = unavailable. */
export function useMachineImage(ref: string): string | null {
  const uploadId = ref.startsWith('img:') ? ref.slice(4) : null;
  const [upload, setUpload] = useState<{ id: string; src: string } | null>(null);

  useEffect(() => {
    if (!uploadId) return;
    let active = true;
    loadUpload(uploadId)
      .catch(() => '')
      .then((src) => active && setUpload({ id: uploadId, src }));
    return () => {
      active = false;
    };
  }, [uploadId]);

  if (uploadId) return upload?.id === uploadId ? upload.src : null;
  if (ref.startsWith('builtin:')) return BUILTIN_IMAGES[ref.slice(8)] ?? '';
  return ref;
}
