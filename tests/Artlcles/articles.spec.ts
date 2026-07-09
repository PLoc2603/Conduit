import { test, expect } from '@playwright/test';

test.describe('Article Management Module', () => {

  // Giả sử bạn đã đăng nhập ở một file khác, hoặc bạn thêm  ở đây
  test.beforeEach(async ({ page }) => {
    // Điều hướng vào trang tạo bài viết
    await page.goto('https://demo.realworld.io/#/editor');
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
    await page.goto('https://demo.realworld.io/#/@your_username'); // Thay username của bạn
    
    // Click vào bài viết đầu tiên
    await page.locator('.preview-link').first().click();
    
    // Xóa bài viết
    await page.getByRole('button', { name: 'Delete Article' }).first().click();
    
    // Verify: Quay về trang chủ
    await expect(page).toHaveURL(/.*#/);
  });
});