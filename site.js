const root = document.documentElement;
try {
  if (localStorage.getItem('theme') === 'dark') root.dataset.theme = 'dark';
} catch {}

document.addEventListener('DOMContentLoaded', () => {
  const theme = document.querySelector('.theme');
  const toggle = document.querySelector('.toggle');
  const header = document.querySelector('header');
  const toc = document.querySelector('.toc details');
  const mobile = matchMedia('(max-width: 880px)');

  function labelTheme() {
    theme.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro');
  }
  labelTheme();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    labelTheme();
  });

  function menu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  }
  toggle.addEventListener('click', () => menu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) menu(false);
  });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) menu(false);
  });
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      menu(false);
      toggle.focus();
    }
  });

  function adapt() {
    menu(false);
    if (toc) toc.open = !mobile.matches;
  }
  adapt();
  mobile.addEventListener('change', adapt);

  const filters = document.querySelector('.filters');
  if (filters) {
    filters.hidden = false;
    const buttons = filters.querySelectorAll('button');
    const stages = document.querySelectorAll('.stage');
    buttons.forEach(button => button.addEventListener('click', () => {
      const state = button.dataset.filter;
      document.querySelector('.stages').dataset.view = state;
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      stages.forEach(stage => {
        stage.querySelectorAll('.topic').forEach(topic => {
          topic.hidden = state !== 'all' && topic.dataset.state !== state;
        });
        stage.hidden = !stage.querySelector('.topic:not([hidden])');
      });
      highlight();
    }));
  }

  const links = [...document.querySelectorAll(toc ? '.toc a' : 'nav a[href^="#"]')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  if (toc) document.querySelector('nav a[href$="#lecciones"]').setAttribute('aria-current', 'location');
  function highlight() {
    const limit = header.offsetHeight + 50;
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    let index = atEnd ? links.length - 1 : -1;
    if (!atEnd) targets.forEach((target, i) => {
      if (target && target.getBoundingClientRect().top <= limit) index = i;
    });
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  highlight();
  window.addEventListener('scroll', highlight, { passive: true });
  window.addEventListener('resize', highlight);
});

document.addEventListener('DOMContentLoaded', () => {
  for (const quiz of document.querySelectorAll('.quiz')) {
    const questions = [...quiz.querySelectorAll('fieldset')];
    const actions = quiz.querySelector('.quiz-actions');
    const previous = quiz.querySelector('[data-prev]');
    const next = quiz.querySelector('[data-next]');
    const retry = quiz.querySelector('[data-retry]');
    const score = quiz.querySelector('.quiz-score');
    const selected = question => question.querySelector('input:checked');
    let index = 0;

    function showQuestion(i, focus = true) {
      index = i;
      questions.forEach((question, n) => {
        question.hidden = i !== n;
        question.querySelector('details').hidden = true;
      });
      previous.hidden = i === 0;
      next.textContent = i === questions.length - 1 ? 'Calificar' : 'Siguiente';
      if (focus) {
        const current = questions[i];
        (selected(current) || current.querySelector('input')).focus({preventScroll: true});
        current.scrollIntoView({block: 'start', behavior: 'instant'});
      }
    }

    function grade() {
      let correct = 0;
      for (const question of questions) {
        const chosen = selected(question);
        const ok = chosen.value === question.dataset.key;
        if (ok) correct++;
        question.hidden = false;
        question.disabled = true;
        chosen.parentElement.classList.add(ok ? 'right-answer' : 'wrong-answer');
        const details = question.querySelector('details');
        details.hidden = false;
        details.open = !ok;
        details.querySelector('summary').textContent = ok
          ? 'Acierto · Ver explicación' : 'Error · Revisar explicación';
      }
      previous.hidden = next.hidden = true;
      retry.hidden = false;
      score.textContent = 'Resultado · ' + correct + ' de ' + questions.length + ' aciertos';
      score.after(actions);
      score.focus({preventScroll: true});
      score.scrollIntoView({block: 'start', behavior: 'instant'});
    }

    quiz.addEventListener('submit', event => event.preventDefault());
    quiz.addEventListener('change', () => {
      questions[index].querySelector('input').setCustomValidity('');
    });
    previous.addEventListener('click', () => showQuestion(index - 1));
    next.addEventListener('click', () => {
      if (!selected(questions[index])) {
        const first = questions[index].querySelector('input');
        first.setCustomValidity('Elige una opción para continuar.');
        first.reportValidity();
        return;
      }
      if (index < questions.length - 1) showQuestion(index + 1);
      else grade();
    });
    retry.addEventListener('click', () => {
      quiz.reset();
      for (const question of questions) {
        question.disabled = false;
        question.querySelector('label.right-answer, label.wrong-answer')
          .classList.remove('right-answer', 'wrong-answer');
      }
      quiz.append(actions);
      score.textContent = '';
      retry.hidden = true;
      next.hidden = false;
      showQuestion(0);
    });
    actions.hidden = false;
    showQuestion(0, false);
  }
});
