import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import JSZip from 'jszip';

async function createProject(page: Page, title: string) {
  await page.goto('/');
  await page.getByRole('link', { name: 'Studio', exact: true }).click();
  await page.getByRole('button', { name: 'Proyek baru' }).click();
  await page.getByLabel('Nama proyek').fill(title);
}

async function addSong(page: Page, title: string, lyrics: string) {
  await page.getByRole('button', { name: 'Lagu baru' }).click();
  await page.getByLabel('Judul lagu').fill(title);
  await page.getByLabel('Lirik lagu').fill(lyrics);
}

async function downloadDeck(page: Page) {
  const started = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Ekspor PPTX' }).click();
  const download = await started;
  return {
    download, deck: await JSZip.loadAsync(await readFile((await download.path())!)),
  };
}

test('restores ordered setlists and manual edits, and exports one song or all songs with overrides', async ({ page }) => {
  await createProject(page, 'Acara Pagi');
  await addSong(page, 'Cahaya Pagi', 'Cahaya membuka hari');
  await addSong(page, 'Jalan Pulang', 'Kami menyusuri jalan');
  await page.getByRole('button', { name: 'Geser lagu lebih awal' }).click();
  const list = page.getByRole('list', { name: 'Urutan lagu' });
  await expect(list.getByRole('button')).toHaveText(['1Jalan Pulang', '2Cahaya Pagi']);

  await page.getByRole('button', { name: 'Edit slide ini' }).click();
  await page.getByLabel('Teks slide').fill('Kami menyusuri sungai');
  await page.getByRole('button', { name: 'Simpan slide' }).click();
  await page.getByLabel('Lirik lagu').fill('Draf baru belum diterapkan');
  await page.getByLabel('Terapkan tampilan ke').selectOption('entry');
  await page.getByRole('button', { name: 'Midnight Blue' }).click();
  await expect(page.getByText('Tersimpan di perangkat ini')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Nama proyek')).toHaveValue('Acara Pagi');
  await expect(list.getByRole('button')).toHaveText(['1Jalan Pulang', '2Cahaya Pagi']);
  const stage = page.getByRole('region', { name: 'Pratinjau slide' });
  await expect(page.getByLabel('Lirik lagu')).toHaveValue('Draf baru belum diterapkan');
  await expect(stage).toContainText('Kami menyusuri sungai');
  await expect(stage.locator('.slide-surface')).toHaveCSS('background-color', 'rgb(20, 45, 85)');

  const single = await downloadDeck(page);
  expect(single.download.suggestedFilename()).toBe('Jalan Pulang.pptx');
  expect(single.deck.file(/^ppt\/slides\/slide\d+\.xml$/)).toHaveLength(1);
  await page.getByLabel('Cakupan tayangan dan ekspor').selectOption('setlist');
  await page.getByRole('button', { name: 'Tayangkan' }).click();
  const output = page.getByRole('dialog', { name: 'Tayangan lirik' });
  await expect(output).toContainText('Kami menyusuri sungai');
  await page.keyboard.press('ArrowRight');
  await expect(output).toContainText('Cahaya membuka hari');
  await page.keyboard.press('Escape');
  const all = await downloadDeck(page);
  await all.download.saveAs(test.info().outputPath('setlist-qa.pptx'));
  expect(all.download.suggestedFilename()).toBe('Acara Pagi.pptx');
  const first = await all.deck.file('ppt/slides/slide1.xml')!.async('string');
  const second = await all.deck.file('ppt/slides/slide2.xml')!.async('string');
  expect(first).toContain('<p:txBody>');
  expect(first).toContain('Kami menyusuri sungai');
  expect(first).toContain('val="142D55"');
  expect(second).toContain('Cahaya membuka hari');
});

test('reuses, duplicates and deletes library songs and projects without dropping unrelated data', async ({ page }) => {
  await createProject(page, 'Set Kecil');
  await addSong(page, 'Bintang Timur', 'Bintang tiba di timur');
  await page.getByRole('button', { name: 'Pustaka' }).click();
  await page.getByLabel('Cari judul lagu').fill('timur');
  await page.getByRole('button', { name: 'Tambahkan Bintang Timur ke setlist' }).click();
  await expect(page.getByRole('list', { name: 'Urutan lagu' }).getByRole('button')).toHaveCount(2);
  await page.getByRole('button', { name: 'Lepas lagu dari setlist' }).click();
  await page.getByRole('button', { name: 'Duplikasi proyek' }).click();
  await expect(page.getByLabel('Nama proyek')).toHaveValue('Set Kecil (salinan)');
  await page.getByRole('button', { name: 'Pustaka' }).click();
  await page.getByRole('button', { name: 'Duplikasi Bintang Timur' }).click();
  await expect(page.getByLabel('Judul lagu')).toHaveValue('Bintang Timur (salinan)');
  await page.getByRole('button', { name: 'Hapus proyek', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus proyek' }).click();
  await expect(page.getByLabel('Nama proyek')).toHaveValue('Set Kecil');
  await page.getByRole('button', { name: 'Pustaka' }).click();
  await expect(page.getByText('Bintang Timur (salinan)', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hapus Bintang Timur', exact: true }).click();
  await page.getByRole('button', { name: 'Hapus lagu', exact: true }).click();
  await page.getByRole('button', { name: 'Tutup', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Urutan lagu' }).getByRole('button')).toHaveCount(0);
  await expect(page.getByText('Tersimpan di perangkat ini')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Pustaka' }).click();
  await expect(page.getByText('Bintang Timur (salinan)', { exact: true })).toBeVisible();
  await expect(page.getByText('Bintang Timur', { exact: true })).toHaveCount(0);
});

test('persists the optional gap and includes it in playback and the single setlist PPTX', async ({ page }) => {
  await createProject(page, 'Set Jeda');
  await addSong(page, 'Kebun', 'Daun jatuh di kebun');
  await addSong(page, 'Terang', 'Langit kembali terang');
  const scope = page.getByLabel('Cakupan tayangan dan ekspor');
  const white = page.getByRole('radio', { name: 'Putih', exact: true });
  const gap = page.getByRole('button', { name: 'Slide 2, jeda lagu' });
  await scope.selectOption('setlist');
  await expect(page.getByRole('radio', { name: 'Tanpa jeda' })).toBeChecked();
  await expect(gap).toHaveCount(0);
  await page.getByRole('radio', { name: 'Hitam', exact: true }).check();
  await gap.click();
  const preview = page.getByRole('region', { name: 'Pratinjau slide' });
  await expect(preview.locator('.slide-surface')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await white.check();
  await expect(page.getByText('Tersimpan di perangkat ini')).toBeVisible();
  await page.reload();
  await scope.selectOption('setlist');
  await expect(white).toBeChecked();
  await gap.click();
  await page.getByRole('button', { name: 'Tayangkan' }).click();
  const output = page.getByRole('dialog', { name: 'Tayangan lirik' });
  await expect(output.locator('.slide-surface')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(output.locator('.slide-text')).toHaveCount(0);
  await page.keyboard.press('ArrowRight');
  await expect(output).toContainText('Langit kembali terang');
  await page.keyboard.press('Escape');
  const { download, deck } = await downloadDeck(page);
  await download.saveAs(test.info().outputPath('jeda-qa.pptx'));
  expect(download.suggestedFilename()).toBe('Set Jeda.pptx');
  expect(deck.file(/^ppt\/slides\/slide\d+\.xml$/)).toHaveLength(3);
  expect(await deck.file('ppt/slides/slide1.xml')!.async('string')).toContain('Daun jatuh di kebun');
  const separator = await deck.file('ppt/slides/slide2.xml')!.async('string');
  expect(separator).toContain('val="FFFFFF"');
  expect(separator).not.toContain('<p:txBody>');
  expect(await deck.file('ppt/slides/slide3.xml')!.async('string')).toContain('Langit kembali terang');
  await scope.selectOption('song');
  expect((await downloadDeck(page)).deck.file(/^ppt\/slides\/slide\d+\.xml$/)).toHaveLength(1);
});

test('loads the production Studio offline and exports after reload without downloading the exporter first', async ({ page, context }) => {
  await createProject(page, 'Tanpa Jaringan');
  await addSong(page, 'Hening', 'Di beranda angin perlahan');
  const background = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 9;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#142d55';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.locator('input[type=file]').setInputFiles({
    name: 'latar.png', mimeType: 'image/png', buffer: Buffer.from(background, 'base64'),
  });
  await expect(page.getByRole('button', { name: 'Hapus gambar' })).toBeEnabled();
  await expect(page.getByText('Tersimpan di perangkat ini')).toBeVisible();
  await expect(page.getByText('Siap offline')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByLabel('Nama proyek')).toHaveValue('Tanpa Jaringan');
  await expect(page.getByRole('region', { name: 'Pratinjau slide' }).locator('.slide-surface'))
    .toHaveCSS('background-image', /blob:/);
  const { deck } = await downloadDeck(page);
  expect(await deck.file('ppt/slides/slide1.xml')!.async('string')).toContain('Di beranda angin perlahan');
  expect(deck.file(/^ppt\/media\/[^/]+$/)).toHaveLength(1);
});

test('migrates an existing Quick Create background from the version-one database', async ({ page }) => {
  await page.route('**/database-fixture', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }));
  await page.goto('/database-fixture');
  await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    const png = await new Promise<Blob>(resolve => canvas.toBlob(blob => resolve(blob!), 'image/png'));
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('LirikSlideStudio', 10);
      request.onupgradeneeded = () => request.result.createObjectStore('assets', { keyPath: 'id' });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const connection = request.result;
        const transaction = connection.transaction('assets', 'readwrite');
        transaction.objectStore('assets').put({ id: 'quick-background', blob: png });
        transaction.onerror = () => reject(transaction.error);
        transaction.oncomplete = () => { connection.close(); resolve(); };
      };
    });
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Hapus gambar' })).toBeEnabled();
  await page.getByRole('link', { name: 'Studio', exact: true }).click();
  await page.getByRole('button', { name: 'Proyek baru' }).click();
  await expect(page.getByText('Tersimpan di perangkat ini')).toBeVisible();
  await page.getByRole('link', { name: 'Quick Create' }).click();
  await expect(page.getByRole('button', { name: 'Hapus gambar' })).toBeEnabled();
});
