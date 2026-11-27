import type { Answer, Question } from '../content/types.ts';
import { button, el, image } from './shell.ts';

export function appendQuestionContext(card: HTMLElement, question: Question, assets: Readonly<Record<string,string>>): void {
  if (!question.context && !question.images?.length) return;
  const context = el('div','','question-context');
  if (question.context) { const passage = el('blockquote',question.context,'passage'); passage.lang = question.contextLang ?? 'en'; context.append(passage); }
  for (const asset of question.images ?? []) context.append(image(asset,assets));
  card.append(context);
}

export function renderQuestion(question: Question, position: string, draft: Answer, onAnswer: (answer:Answer) => void, onSubmit: () => void, assets: Readonly<Record<string,string>>): HTMLFormElement {
  const form = el('form','','panel question'); form.dataset.questionId = question.id; form.lang = 'en';
  const heading = el('h2',position,'question-position'); heading.id = 'question-position'; form.setAttribute('aria-labelledby',heading.id); form.append(heading);
  appendQuestionContext(form,question,assets);
  const prompt = el('p',question.prompt,'question-prompt'); prompt.id = 'question-prompt'; form.setAttribute('aria-describedby',prompt.id); form.append(prompt);
  if (question.type === 'number' || question.type === 'text') {
    const hint = el('p',question.type === 'number' ? question.formatHint : 'Enter only the requested word or short phrase. Accents and specified case can matter.','muted');
    hint.id = 'answer-hint'; form.append(hint);
    const label = el('label','Your answer'); const input = el('input'); input.id = 'answer'; input.name = 'answer'; input.type = 'text'; input.autocomplete = 'off'; input.spellcheck = false; input.autocapitalize = 'off'; input.lang = question.answerLang ?? 'en';
    input.value = typeof draft === 'string' ? draft : ''; input.setAttribute('aria-describedby','answer-hint answer-error'); input.oninput = () => onAnswer(input.value);
    label.append(input); form.append(label);
    if (question.answerLang === 'es') {
      const accents = el('div','','accents'); accents.setAttribute('aria-label','Spanish characters');
      for (const char of ['á','é','í','ó','ú','ü','ñ','¿','¡']) accents.append(button(char,() => {
        const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? start;
        input.setRangeText(char,start,end,'end'); input.focus(); onAnswer(input.value);
      }));
      form.append(accents);
    }
  } else {
    const fieldset = el('fieldset'); fieldset.append(el('legend',question.type === 'multi' ? 'Select all correct answers' : 'Select one answer'));
    for (const option of question.options) {
      const label = el('label','','option'); const input = el('input'); input.type = question.type === 'single' ? 'radio' : 'checkbox'; input.name = 'answer'; input.value = option.id;
      input.checked = Array.isArray(draft) ? draft.includes(option.id) : draft === option.id;
      input.onchange = () => onAnswer(question.type === 'single' ? input.value : Array.from(fieldset.querySelectorAll<HTMLInputElement>('input:checked'),item => item.value));
      const text = el('span',option.text); text.lang = option.lang ?? 'en'; label.append(input,text); if (option.image) label.append(image(option.image,assets)); fieldset.append(label);
    }
    form.append(fieldset);
  }
  const error = el('p','','error'); error.id = 'answer-error'; error.setAttribute('role','alert'); form.append(error);
  const submit = el('button','Check answer','primary'); submit.type = 'submit'; form.append(submit);
  form.onsubmit = event => { event.preventDefault(); onSubmit(); };
  return form;
}
