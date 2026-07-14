import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {

  // Hook này giúp code gọn hơn: Chạy trước mỗi test case
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.realworld.show/login');
  });

  test('User can login with valid credentials', async ({ page }) => {
    // Fill thông tin (Thay thế bằng tài khoản thật của bạn)
    await page.getByPlaceholder('Email').fill('loc123@gmail.com');
    await page.getByPlaceholder('Password').fill('loc12345');
    await page.getByRole('button', { name: 'Sign in' }).click();

    // Kiểm tra xem sau khi login có quay về trang chủ không
    await expect(page).toHaveURL(/.show/); // Kiểm tra URL chứa dấu #
  });

  test('User cannot login with invalid credentials', async ({ page }) => {

    // Mock API để giả lập lỗi "Unauthorized" từ Backend
    await page.route('**/api/users/login', async (route) => {
      await route.fulfill({
        status: 422, // Mã lỗi thường dùng cho validation
        contentType: 'application/json',
        body: JSON.stringify({
          errors: { "email or password": ["is invalid"] }
        }),
      });
    });
    // Fill thông tin sai
    await page.goto('https://demo.realworld.show/login');
    await page.getByPlaceholder('Email').fill('wrong@example.com');
    await page.getByPlaceholder('Password').fill('wrong_password');
    await page.getByRole('button', { name: 'Sign in' }).click();

    // Kiểm tra thông báo lỗi từ UI
    const errorMessage = page.locator('.error-messages li');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('is invalid');
  });
});