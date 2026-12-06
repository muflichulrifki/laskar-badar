// Setor Hafalan: mesin Tilawa (@tilawa/core, MIT; model CC BY 4.0) berjalan di perangkat.
// Suara anak tidak dikirim ke server. Model diunduh sekali (±25 MB versi lite, ±68 MB versi full),
// lalu disimpan di cache browser.
// Catatan: Tilawa baru mengecek kesalahan hafalan (kata salah, terlewat, tambahan) dan belum resmi
// mendukung suara anak, jadi fitur ini ditandai "uji coba".
import { createTilawa, prepareMicrophone } from '@tilawa/core/web';

let loading = null;

export function loadTilawa(onProgress) {
  if (!loading) {
    loading = createTilawa({ tier: 'auto', onProgress }).catch((e) => { loading = null; throw e; });
  }
  return loading;
}

export { prepareMicrophone };

// Satu kali setoran untuk satu ayat. `prepared` harus dibuat di dalam handler klik.
export async function startTake(tilawa, prepared, surah, ayah, onEvent) {
  const session = tilawa.startMemorization(
    { surah, fromAyah: ayah, toAyah: ayah },
    { confirm: { after: 'next-word' } }
  );
  const unsubscribe = session.subscribe(onEvent);
  let mic;
  try {
    mic = await tilawa.listen(session, { prepared });
  } catch (e) {
    unsubscribe();
    try { session.dispose(); } catch (_) { /* abaikan */ }
    throw e;
  }
  let stopped = false;
  return {
    async stop() {
      if (stopped) return [];
      stopped = true;
      await mic.stop();
      const list = session.mistakes();
      unsubscribe();
      try { session.dispose(); } catch (_) { /* abaikan */ }
      return list;
    },
  };
}
