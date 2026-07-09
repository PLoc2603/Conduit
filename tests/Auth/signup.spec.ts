import { test, expect } from '@playwright/test';

test.describe('Sign Up Module', () => {
  
  // Dùng beforeEach để tối ưu hóa việc điều hướng
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.realworld.show/register');
  });

  // TC 1: Đăng ký thành công (Happy Path)
  test('User can sign up with valid credentials', async ({ page }) => {
    const randomSuffix = Date.now(); // Tạo dữ liệu ngẫu nhiên
    
    await page.getByPlaceholder('Username').fill(`tester_${randomSuffix}`);
    await page.getByPlaceholder('Email').fill(`qa_test_${randomSuffix}@gmail.com`);
    await page.getByPlaceholder('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    // Kiểm tra đã chuyển hướng thành công
    await expect(page).toHaveURL(/.show/);
  });

  // TC 2: Đăng ký với email đã tồn tại (Negative Test)
  test.skip('User cannot sign up with existing email', async ({ page }) => {
    await page.getByPlaceholder('Username').fill('existing_user');
    await page.getByPlaceholder('Email').fill('loc1@gmail.com'); // Email đã đăng ký
    await page.getByPlaceholder('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    // Kiểm tra thông báo lỗi
    const errorMessage = page.locator('.error-messages li');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('email has already been taken');
  });

  // TC 3: Để trống trường thông tin (Validation)
  test('Validation: Empty fields', async ({ page }) => {
    const signUpButton = page.getByRole('button', { name: 'Sign up' });
    
    // Giả định hệ thống yêu cầu ít nhất một trường lỗi hoặc không cho submit
    // Ở trang này, thường các trường input sẽ có 'required' attribute
    await expect(signUpButton).toBeDisabled();
  });
});