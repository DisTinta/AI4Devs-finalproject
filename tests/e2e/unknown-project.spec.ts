import { expect, test } from '@playwright/test';

// Final-delivery review: a project id the API does not have showed the question screen titled with the
// id, and the page logged a 404 for the favicon. Over the real API and web the id now shows the
// not-found screen, and no request of the page fails.
const UNKNOWN_ID = '00000000-0000-0000-0000-000000000000';

test('An unknown project id shows the not-found screen without failed requests', async ({ page }) => {
  // Arrange
  const failed: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400 && !response.url().includes(`/api/projects/${UNKNOWN_ID}`)) failed.push(`${response.status()} ${response.url()}`);
  });

  // Act
  await page.goto(`/p/${UNKNOWN_ID}`);

  // Assert
  await expect(page.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeVisible();
  await expect(page.getByText(UNKNOWN_ID)).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Volver a la selección de proyecto' })).toBeVisible();
  expect(failed).toEqual([]);
});
