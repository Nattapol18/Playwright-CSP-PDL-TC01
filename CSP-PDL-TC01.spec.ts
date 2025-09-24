import { test, expect } from '@playwright/test'

const url = 'http://192.168.115.15:99/'
const Username = '#username'
const Password = '#password'

test.describe('TC01 Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(url)
    await page.setViewportSize({ width: 1280, height: 720 })
  })

  test('TC01-001	ผู้ใช้งานไม่กรอกข้อมูล Username และ Password ระบบแสดงการแจ้งเตือน', async ({ page }) => {
    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page.getByText('Please input Username')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click()
  })

  test('TC01-002 ผู้ใช้งานกรอกข้อมูล Username ไม่ถูกต้อง กรอก Password ถูกต้อง ระบบแสดงการแจ้งเตือน', async ({ page }) => {
    await page.locator(Username).fill('xxx')
    await page.locator(Password).fill('P@ssw0rd')
    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page.getByText('The username or password was not found in the system.')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click()
  })

  test('TC01-003 ผู้ใช้งานกรอกข้อมูล Username ถูกต้อง และ กรอก Password ไม่ถูกต้อง ระบบแสดงการแจ้งเตือน', async ({ page }) => {
    await page.locator(Username).fill('101610048')
    await expect(page.locator(Username)).toHaveValue('101610048')
    await page.locator(Password).fill('xxx')
    await expect(page.locator(Password)).toHaveValue('xxx')
    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page.getByText('The username or password was not found in the system.')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click()
  })

  test('TC01-004 ผู้ใช้งานกรอก Username และ Password ที่ยังไม่ผ่านการ Approved ระบบแสดงการแจ้งเตือน', async ({ page }) => {
    await page.locator(Username).fill('Test')
    await expect(page.locator(Username)).toHaveValue('Test')
    await page.locator(Password).fill('P@ssw0rd')
    await expect(page.locator(Password)).toHaveValue('P@ssw0rd')
    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page.getByText('The username or password was not found in the system.')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click()
  })

  test('TC01-005 ผู้ใช้งานกรอก Username และ Password ที่ผ่านการ Approved แต่ไม่ได้เลือก User Group ระบบแสดงการแจ้งเตือน', async ({ page }) => {
    await page.locator(Username).fill('UserTest02')
    await expect(page.locator(Username)).toHaveValue('UserTest02')
    await page.locator(Password).fill('P@ssw0rd')
    await expect(page.locator(Password)).toHaveValue('P@ssw0rd')
    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page.getByText('This username and password are not allowed to access this system.')).toBeVisible();
    await page.getByRole('button', { name: 'OK' }).click()
  })

  test('TC01-006 ผู้ใช้งานกรอก Username และ Password ที่ไม่มีสิทธิ์ตั้งค่า ระบบแสดงเมนูตามตั้งค่าสิทธิ์', async ({ page }) => {
    await page.locator(Username).fill('Infra')
    await expect(page.locator(Username)).toHaveValue('Infra')
    await page.locator(Password).fill('Infra@0002')
    await expect(page.locator(Password)).toHaveValue('Infra@0002')
    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page).toHaveURL(/.*Main\?lang=EN/)
    await page.waitForTimeout(2000)
    await expect(page.getByText('Received')).not.toBeVisible({ timeout: 10000 })
    await expect(page.getByText(/MASTER MANAGEMENT/i)).not.toBeVisible()
  })

  test('TC01-007 ผู้ใช้งานกรอก Username และ Password ที่มีสิทธิ์ตั้งค่า สามารถเข้าใช้งานเมนู Setting ได้', async ({ page }) => {
    await page.locator(Username).fill('101610048')
    await expect(page.locator(Username)).toHaveValue('101610048')
    await page.locator(Password).fill('P@ssw0rd')
    await expect(page.locator(Password)).toHaveValue('P@ssw0rd')
    await page.getByRole('button', { name: 'LOGIN' }).click()
    await expect(page).toHaveURL(/.*Main\?lang=EN/)
    await page.waitForTimeout(2000)
    // ใช้ selector ที่เจาะจงมากขึ้นสำหรับ Defect menu
    await expect(page.locator('a[onclick="openMenu(\'Defect\')"]')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('Received')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText(/MASTER MANAGEMENT/i)).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('Product Type')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('Reason Defect')).toBeVisible({ timeout: 10000 })
    await expect(page.getByText('Product Barcode')).toBeVisible({ timeout: 10000 })
  })
})