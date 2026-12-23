export type StepCheck = (data: FormData) => string;

export function setupPracticeSteps(practiceId: string, checks: StepCheck[]) {
  const practice = document.getElementById(practiceId);
  if (!practice) return;

  const panels = [...practice.querySelectorAll<HTMLElement>('[data-panel]')];
  const forms = [...practice.querySelectorAll<HTMLFormElement>('form[data-panel]')];

  function show(index: number) {
    panels.forEach((panel, position) => { panel.hidden = position !== index; });
    const panel = panels[index];
    const status = panel.querySelector<HTMLElement>('[role="status"]');
    if (status) status.textContent = '';
    panel.querySelector('h2')?.focus();
  }

  forms.forEach((form, index) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const error = checks[index]?.(new FormData(form));
      const status = form.querySelector<HTMLElement>('[role="status"]');
      if (error) {
        if (status) status.textContent = error;
        return;
      }
      show(index + 1);
    });
    form.querySelector('[data-back]')?.addEventListener('click', () => show(index - 1));
  });

  // Capture the receipt content up front so the link is a real download when focused.
  const download = practice.querySelector<HTMLAnchorElement>('[data-download]');
  if (download) {
    const lines = [...practice.querySelectorAll('[data-download-content] > *')];
    const documentText = lines.map((line) => line.textContent?.trim()).join('\n');
    download.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(documentText);
  }

  practice.querySelector('[data-print]')?.addEventListener('click', () => window.print());
  practice.querySelector('[data-restart]')?.addEventListener('click', () => {
    forms.forEach((form) => form.reset());
    show(0);
  });
}
