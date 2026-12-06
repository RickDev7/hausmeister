/**
 * Versão oficial MüllPlan (fonte única para a app web/PWA).
 * Alinhar com package.json e public/app-version.json ao alterar.
 */
export const APP_VERSION_NAME = "2.0.0";
export const APP_VERSION_CODE = 2;

export function formatAppVersionLabel(): string {
  return `${APP_VERSION_NAME} (${APP_VERSION_CODE})`;
}