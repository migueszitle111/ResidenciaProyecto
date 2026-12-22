// Fase 0 del plan de traducción: LanguageContext + TranslateButton.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { LanguageProvider, useLanguage } from '@/src/context/LanguageContext';
import TranslateButton from '@/app/components/ReportTemplate/TranslateButton';

function MostrarIdioma() {
  const { lang } = useLanguage();
  return <span data-testid="lang">{lang}</span>;
}

const renderConProvider = () =>
  render(
    <LanguageProvider>
      <MostrarIdioma />
      <TranslateButton />
    </LanguageProvider>,
  );

describe('LanguageContext', () => {
  it('arranca en español', () => {
    renderConProvider();
    expect(screen.getByTestId('lang')).toHaveTextContent('es');
  });

  it('restaura el idioma guardado en localStorage', async () => {
    localStorage.setItem('reportLanguage', 'en');
    await act(async () => { renderConProvider(); });
    expect(screen.getByTestId('lang')).toHaveTextContent('en');
  });

  it('ignora valores inválidos guardados', async () => {
    localStorage.setItem('reportLanguage', 'fr');
    await act(async () => { renderConProvider(); });
    expect(screen.getByTestId('lang')).toHaveTextContent('es');
  });

  it('el botón T alterna el idioma y lo guarda', () => {
    renderConProvider();
    const btn = screen.getByRole('button');
    expect(btn).toHaveTextContent('EN'); // badge = idioma al que se cambia

    fireEvent.click(btn);
    expect(screen.getByTestId('lang')).toHaveTextContent('en');
    expect(btn).toHaveTextContent('ES');
    expect(localStorage.getItem('reportLanguage')).toBe('en');

    fireEvent.click(btn);
    expect(screen.getByTestId('lang')).toHaveTextContent('es');
    expect(localStorage.getItem('reportLanguage')).toBe('es');
  });

  it('si localStorage falla, sigue funcionando en memoria', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqueado'); });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderConProvider();
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByTestId('lang')).toHaveTextContent('en');
    spy.mockRestore();
    warn.mockRestore();
  });

  it('useLanguage fuera del provider lanza un error claro', () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<MostrarIdioma />)).toThrow(/LanguageProvider/);
    err.mockRestore();
  });
});
