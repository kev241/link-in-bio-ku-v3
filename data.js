/**
 * data.js — Ambil produk dari Google Sheets untuk @cuan.affiliate_
 *
 * ═══════════════════════════════════════════════════════
 *  KOLOM GOOGLE SHEETS (nama header harus sama persis):
 * ═══════════════════════════════════════════════════════
 *  id          → nomor unik produk
 *  title       → nama produk
 *  category    → kategori (Skincare, Makeup, Fashion, dll)
 *  img         → URL foto produk
 *  link        → link affiliate Shopee
 *  badge       → (opsional) teks badge FOMO, contoh: "Diskon 50%" / "Terlaris"
 *  harga_asli  → (opsional) harga sebelum diskon, contoh: 150000
 *  harga_diskon→ (opsional) harga setelah diskon, contoh: 89000
 *  pinned      → (opsional) isi "1" agar muncul di bagian "Pilihan Terbaik"
 *                (maks 3 produk yang akan ditampilkan)
 */

const SHEET_URL =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vSsdN3hWf5UUM2n8mi1fM1uXSX58d24JR1gwal3T-ba4XqgoW07I0h2kZ4Hs9gw_HOrspFxzHBw88us/pub?output=csv';

const REQUIRED_COLUMNS = ['id', 'title', 'link'];

function loadFromSheet() {
    Papa.parse(SHEET_URL + '&nocache=' + Date.now(), {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function (results) {

            // Validasi kolom wajib
            const headers = results.meta.fields || [];
            const missingCols = REQUIRED_COLUMNS.filter(c => !headers.includes(c));
            if (missingCols.length > 0) {
                showFetchError(
                    `Kolom berikut tidak ditemukan di spreadsheet: <b>${missingCols.join(', ')}</b><br>
                     Pastikan baris pertama sheet berisi: id, title, category, img, link`
                );
                return;
            }

            // Normalisasi & mapping semua kolom termasuk yang baru
            const cleaned = results.data
                .filter(row => row.id && row.title && row.title.trim() !== '')
                .map(row => ({
                    id: row.id.trim(),
                    title: row.title.trim(),
                    category: (row.category || 'Lainnya').trim(),
                    img: (row.img || '').trim(),
                    link: (row.link || '#').trim(),

                    // ── Fitur baru ──
                    badge: (row.badge || '').trim(),
                    harga_asli: (row.harga_asli || '').trim(),
                    harga_diskon: (row.harga_diskon || '').trim(),
                    pinned: ['1', 'true', 'yes', 'ya'].includes(
                        (row.pinned || '').trim().toLowerCase()
                    ),
                }));

            if (cleaned.length === 0) {
                showFetchError('Spreadsheet kosong atau semua baris tidak valid.');
                return;
            }

            initData(cleaned);
        },

        error: function (err) {
            console.error('Gagal fetch dari Google Sheets:', err);
            showFetchError(
                'Gagal memuat produk. Pastikan spreadsheet sudah di-publish ke web.<br>' +
                '<a href="https://support.google.com/docs/answer/183965" target="_blank" ' +
                'style="color:#ff6b81;font-weight:600;">Cara publish Google Sheet ↗</a>'
            );
        }
    });
}

loadFromSheet();
