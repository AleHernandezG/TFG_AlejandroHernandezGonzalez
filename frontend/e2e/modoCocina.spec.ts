import { test, expect, type Page } from '@playwright/test'
import { CONTRASENA_E2E, crearRecetaPublicada, crearUsuarioVerificado } from './helpers/bd'

const PASOS = ['Pelar las patatas.', 'Cortarlas en rodajas finas.', 'Freírlas a fuego suave.']

async function entrar(page: Page, correo: string) {
  await page.goto('/login')
  await page.getByLabel('Correo electrónico').fill(correo)
  await page
    .getByLabel(/contraseña/i)
    .first()
    .fill(CONTRASENA_E2E)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page).toHaveURL(/\/home$/, { timeout: 30_000 })
}

test('el modo cocina recorre los pasos y escala los ingredientes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const id = await crearRecetaPublicada(`Modo cocina ${Date.now()}`, { pasos: PASOS })
  await page.goto(`/recetas/${id}`)

  await expect(page.getByRole('main').getByText('300 g')).toBeVisible()
  await page.getByRole('button', { name: 'Reducir porciones' }).click()
  await expect(page.getByText('150 g')).toBeVisible()

  await page.getByRole('button', { name: 'Cocinar' }).click()
  const cocina = page.getByRole('dialog')
  await expect(cocina.getByText(PASOS[0])).toBeVisible()
  await expect(cocina.getByRole('button', { name: 'Anterior' })).toBeDisabled()

  await cocina.getByRole('button', { name: 'Siguiente' }).click()
  await expect(cocina.getByText(PASOS[1])).toBeVisible()

  await cocina.getByRole('button', { name: 'Ingredientes' }).click()
  await expect(cocina.getByText('150 g')).toBeVisible()
  await cocina.getByRole('button', { name: 'Volver al paso' }).click()

  await page.keyboard.press('ArrowRight')
  await expect(cocina.getByText(PASOS[2])).toBeVisible()
  await cocina.getByRole('button', { name: 'Terminar' }).click()
  await expect(cocina).toBeHidden()
})

test('el feed avisa de los alérgenos del perfil y deja quitar los filtros uno a uno', async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  const correo = await crearUsuarioVerificado({ alergias: ['lacteos', 'huevo'] })
  await entrar(page, correo)

  await expect(page.getByText('Ocultamos las recetas con lácteos y huevo')).toBeVisible()

  await page.getByRole('button', { name: 'Filtros' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Vegano' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Difícil' }).click()
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Aplicar' })
    .click()

  await expect(page.getByRole('button', { name: 'Quitar el filtro Vegano' })).toBeVisible()
  await expect(page.getByText('Sin resultados')).toBeVisible()

  await page.getByRole('button', { name: 'Quitar el filtro Vegano' }).click()
  await expect(page.getByRole('button', { name: 'Quitar el filtro Vegano' })).toBeHidden()
  await expect(
    page.getByRole('button', { name: 'Quitar el filtro Dificultad: difícil' })
  ).toBeVisible()

  await page.getByRole('button', { name: 'Limpiar todo' }).click()
  await expect(page.getByRole('list', { name: 'Filtros aplicados' })).toBeHidden()
  await expect(page.getByText('Ocultamos las recetas con lácteos y huevo')).toBeVisible()
})
