import { test, expect } from '@playwright/test';

test.describe('Article Management Module', () => {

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
  // Giả sử bạn đã đăng nhập ở một file khác, hoặc bạn thêm  ở đây
  test.beforeEach(async ({ page }) => {
    // Điều hướng vào trang tạo bài viết
    await page.goto('https://demo.realworld.show/articles');
  });

  test('User can create a new article', async ({ page }) => {
    const title = `QA Automation Test ${Date.now()}`;
    
    // Fill thông tin
    await page.getByPlaceholder('Article Title').fill(title);
    await page.getByPlaceholder("What's this article about?").fill('QA Learning');
    await page.getByPlaceholder('Write your article (in markdown)').fill('Content content content');
    
    // Publish
    await page.getByRole('button', { name: 'Publish Article' }).click();

    // Verify: Kiểm tra tiêu đề hiển thị trên trang bài viết
    await expect(page.locator('h1')).toHaveText(title);
  });

  test('User can delete an article', async ({ page }) => {
    // Để xóa được, bạn cần vào trang cá nhân hoặc list bài viết
    await page.goto('https://demo.realworld.show/phucloc'); // Thay username của bạn
    
    // Click vào bài viết đầu tiên
    await page.locator('.preview-link').first().click();
    
    // Xóa bài viết
    await page.getByRole('button', { name: 'Delete Article' }).first().click();
    
    // Verify: Quay về trang chủ
    await expect(page).toHaveURL(/.*#/);
  });
});