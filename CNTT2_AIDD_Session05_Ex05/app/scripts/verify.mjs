import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

// Start npm run server and npm run dev first. Real requests are used for bookings.
const evidence = new URL('../../evidence/', import.meta.url);
await mkdir(evidence, {recursive: true});
const browser = await chromium.launch();
const page = await browser.newPage({viewport: {width: 1365, height: 900}});
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));
const checks = [];
const runId = Date.now();
const save = (name, data) => writeFile(new URL(`fresh-session-${name}`, evidence), JSON.stringify(data, null, 2));
const screenshot = (name) => page.screenshot({path: fileURLToPath(new URL(`fresh-session-${name}`, evidence)), fullPage: true});
try {
  await page.goto('http://localhost:5190');
  const response = await page.request.get('http://localhost:5190/api/rooms');
  assert.equal(response.status(), 200);
  const rooms = await response.json();
  assert.ok(rooms.length > 0);
  await save('rooms-api-after.json', rooms);
  await page.locator('.room-card').first().waitFor();
  assert.deepEqual(await page.locator('.room-name').allTextContents(), rooms.map((room) => room.name));
  assert.deepEqual(await page.locator('.room-capacity').allTextContents(), rooms.map((room) => `Sức chứa: ${room.capacity} người`));
  assert.equal(await page.locator('img').count(), 0);
  assert.equal(await page.getByText(/lịch hôm nay|Nguyễn Minh Anh|Quản lý vận hành/).count(), 0);
  await screenshot('03-after-rooms.png');
  checks.push({check: 'Room names, count and capacities match real GET /api/rooms; mockup content removed', pass: true});

  for (const room of rooms) {
    await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
    const card = page.locator('.room-card').filter({has: page.getByRole('heading', {name: room.name, exact: true})});
    await card.getByRole('button', {name: 'Đặt phòng này'}).click();
    await page.locator('select option').last().waitFor({state: 'attached'});
    assert.equal(await page.locator('select').inputValue(), String(room.id));
    assert.equal(await page.locator('select option:checked').textContent(), room.name);
    const title = `EX05-${runId}-${room.id}`;
    await page.getByLabel('Nội dung', {exact: true}).fill(title);
    // Find an unused day from the real API, including cancelled-run leftovers.
    const existing = await (await page.request.get('http://localhost:5190/api/bookings')).json();
    let dayOffset = 0;
    let testDate;
    do {
      testDate = new Date(Date.UTC(2030, 0, 1 + dayOffset++)).toISOString().slice(0, 10);
    } while (existing.some((booking) => booking.roomId === room.id && booking.date === testDate));
    await page.getByLabel('Ngày', {exact: true}).fill(testDate);
    const resultPromise = page.waitForResponse((res) => res.url().endsWith('/api/bookings') && res.request().method() === 'POST');
    await page.locator('form').getByRole('button', {name: 'Đặt phòng', exact: true}).click();
    const booked = await resultPromise;
    assert.equal(booked.status(), 201);
    const bookingResponse = await booked.json();
    assert.equal(bookingResponse.ok, true);
    const payload = booked.request().postDataJSON();
    assert.equal(payload.roomId, String(room.id));
    await page.getByText('Đã đặt phòng', {exact: true}).waitFor();
    await screenshot(`04-book-room-${room.id}.png`);
    const savedResponse = await page.request.get('http://localhost:5190/api/bookings?owner=Nam');
    assert.equal(savedResponse.status(), 200);
    const saved = (await savedResponse.json()).find((booking) => booking.title === title);
    assert.ok(saved);
    assert.equal(saved.roomId, room.id);
    assert.equal(saved.roomName, room.name);
    checks.push({check: 'Preselected room and real booking saved', room, status: booked.status(), bookingResponse, getStatus: savedResponse.status(), payload, saved, pass: true});
    if (room === rooms[0]) {
      const conflictPromise = page.waitForResponse((res) => res.url().endsWith('/api/bookings') && res.request().method() === 'POST');
      await page.locator('form').getByRole('button', {name: 'Đặt phòng', exact: true}).click();
      assert.equal((await conflictPromise).status(), 409);
      await page.getByText('Phòng đã có người đặt trong giờ này', {exact: true}).waitFor();
      await screenshot('05-conflict.png');
      checks.push({check: 'Duplicate booking returns 409 and displays business error', pass: true});
    }
    // Clean up through the existing API; no seed booking is touched.
    assert.equal((await page.request.patch(`http://localhost:5190/api/bookings/${saved.id}/cancel`)).status(), 200);
    assert.ok(!(await (await page.request.get('http://localhost:5190/api/bookings')).json()).some((booking) => booking.id === saved.id));
    checks.push({check: 'Test booking cancelled through real API and absent from active GET; cancelled database row remains', bookingId: saved.id, pass: true});
  }

  const absentRoomId = Math.max(...rooms.map((room) => room.id)) + 1;
  for (const roomId of [absentRoomId, true, [rooms[0].id], {}, '1abc', 1.5]) {
    const invalid = await page.request.post('http://localhost:5190/api/bookings', {
      data: {roomId, owner: 'Nam', title: 'EX05 invalid room', date: '2026-12-16', startTime: '09:00', endTime: '10:00'},
    });
    assert.equal(invalid.status(), 400);
    const body = await invalid.json();
    assert.equal(body.error, 'Phòng không tồn tại');
    assert.equal((await page.request.get('http://localhost:5190/api/rooms')).status(), 200);
    checks.push({check: 'Invalid room ID returns 400; server remains available (GET 200)', roomId, status: 400, body, pass: true});
  }

  // Only the following edge cases simulate API responses; the booking checks above use the real server.
  let releaseRooms;
  const holdRooms = new Promise((resolve) => { releaseRooms = resolve; });
  await page.route('**/api/rooms', async (route) => { await holdRooms; await route.continue(); });
  await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
  await page.getByRole('status').filter({hasText: 'Đang tải danh sách phòng...'}).waitFor();
  await screenshot('09-loading-rooms.png');
  releaseRooms();
  await page.locator('.room-card').first().waitFor();
  await page.unroute('**/api/rooms');
  checks.push({check: 'Artificially delayed real GET displays loading state', simulated: true, pass: true});

  await page.route('**/api/rooms', (route) => route.fulfill({status: 503, contentType: 'application/json', body: '{}'}));
  await page.reload();
  await page.getByRole('alert').waitFor();
  assert.equal(await page.locator('.room-card').count(), 0);
  await screenshot('06-api-error.png');
  checks.push({check: 'Simulated rooms API 503 displays error without mockup fallback', pass: true, simulated: true});

  await page.unroute('**/api/rooms');
  await page.route('**/api/rooms', (route) => route.fulfill({status: 200, contentType: 'application/json', body: '[]'}));
  await page.reload();
  await page.getByText('Chưa có phòng họp.', {exact: true}).waitFor();
  await screenshot('07-empty-rooms.png');
  await page.getByRole('button', {name: 'Đặt phòng', exact: true}).click();
  await page.getByText('Chưa có phòng để đặt.', {exact: true}).waitFor();
  assert.ok(await page.locator('form button').isDisabled());
  checks.push({check: 'Simulated empty API shows empty state and disables booking', pass: true, simulated: true});

  await page.unroute('**/api/rooms');
  await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
  await page.locator('.room-card').first().waitFor();
  await page.route('**/api/rooms', (route) => route.fulfill({status: 200, contentType: 'application/json', body: '[]'}));
  await page.locator('.room-card').first().getByRole('button').click();
  await page.getByRole('alert').waitFor();
  assert.ok(await page.locator('form button').isDisabled());
  checks.push({check: 'Simulated room removed between list and form blocks submit', pass: true, simulated: true});
  await page.unroute('**/api/rooms');

  await page.setViewportSize({width: 390, height: 844});
  await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
  await page.locator('.room-card').first().waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await screenshot('08-mobile-rooms.png');
  assert.deepEqual(pageErrors, []);
  checks.push({check: 'Mobile 390px has no horizontal overflow; no uncaught browser errors', pass: true});
  await save('verification-results.json', {timestamp: new Date().toISOString(), checks, pageErrors});
  console.log(`PASS: ${checks.length} checks; bookings verified for ${rooms.length} real rooms.`);
} catch (error) {
  await save('verification-failure.json', {error: error.stack, checks, pageErrors});
  throw error;
} finally {
  await browser.close();
}
