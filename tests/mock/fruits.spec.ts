import { test, expect } from '@playwright/test';

test('hiển thị dữ liệu giả, không gọi API thật', async ({ page }) => {
    await page.route('*/**/api/v1/fruits', async route => {
        const json = [{ name: 'Strawberry', id: 21 }];
        await route.fulfill({ json });
    });

    await page.goto('https://demo.playwright.dev/api-mocking');
    await expect(page.getByText('Strawberry')).toBeVisible();
});

test('thêm một trái cây vào dữ liệu thật', async ({ page }) => {
    await page.route('*/**/api/v1/fruits', async route => {
        const response = await route.fetch();
        const json = await response.json();
        json.push({ name: 'Loquat', id: 100 });
        await route.fulfill({ response, json });
    });

    await page.goto('https://demo.playwright.dev/api-mocking');
    await expect(page.getByText('Loquat', { exact: true })).toBeVisible();
});

test('api trả về ds rỗng', async ({ page }) => {
    test.fail(true, 'Trang không hiển thị thông báo khi api trả về ds rỗng');
    await page.route('*/**/api/v1/fruits', async route => {
        const json: { name: string; id: number }[] = [];
        await route.fulfill({ json });
    });

    await page.goto('https://demo.playwright.dev/api-mocking');
    await expect(page.getByText('Strawberry')).toBeHidden();   // mock đã chạy: không có dữ liệu thật

    await expect(page.getByText(/no fruits|no data|empty/i)).toBeVisible();   // dự kiến fail
});

test('api lỗi 500 thì hiện thông báo lỗi', async ({ page }) => {
    test.fail(true, 'Trang không hiển thị thông báo lỗi khi API trả 500');

    await page.route('*/**/api/v1/fruits', async route => {
        await route.fulfill({ status: 500 });
    });
    const responsePromise = page.waitForResponse('**/api/v1/fruits');
    await page.goto('https://demo.playwright.dev/api-mocking');
    const res = await responsePromise;
    expect(res.status()).toBe(500);

    await expect(page.getByText(/error|something went wrong/i)).toBeVisible();
});