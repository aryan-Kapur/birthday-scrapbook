(() => {
  if (!document.documentElement.classList.contains('site-locked')) return;

  const gate = document.createElement('section');
  gate.id = 'entryGate';
  gate.className = 'entry-gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'gateTitle');
  gate.innerHTML = `
    <div class="gate-card">
      <span class="gate-stamp">♡ a tiny birthday checkpoint ♡</span>
      <h1 id="gateTitle">Before the <em>surprise…</em></h1>
      <p class="gate-intro">Three little questions from our own silly universe. Get them right and the birthday magic opens ✦</p>
      <div class="gate-progress" aria-label="Question 1 of 3">
        <span id="gateProgressText">question 01 / 03</span>
        <span class="gate-dots" aria-hidden="true"><i class="active"></i><i></i><i></i></span>
      </div>
      <form id="birthdayQuiz" novalidate>
        <div class="quiz-step" data-step="0">
          <label for="quizName">fill in ur name: balcony</label>
          <input id="quizName" name="name" type="text" autocomplete="off" placeholder="type the missing word" required>
        </div>
        <div class="quiz-step" data-step="1" hidden>
          <label>fill in daddys name:</label>
          <div class="phrase-line">
            <input id="quizFirst" name="first" type="text" autocomplete="off" aria-label="First blank" placeholder="first blank" required>
            <span>fart</span>
            <input id="quizSecond" name="second" type="text" autocomplete="off" aria-label="Second blank" placeholder="second blank" required>
          </div>
        </div>
        <div class="quiz-step" data-step="2" hidden>
          <label for="quizDate">enter the date we started dating</label>
          <input id="quizDate" name="date" type="date" required>
        </div>
        <div class="gate-actions"><button class="gate-submit" type="submit">check answer <span aria-hidden="true">→</span></button></div>
        <p class="gate-error" id="gateMessage" aria-live="polite"></p>
      </form>
    </div>`;
  document.body.insertBefore(gate, document.body.firstChild);

  const form = gate.querySelector('#birthdayQuiz');
  const steps = [...gate.querySelectorAll('.quiz-step')];
  const progressText = gate.querySelector('#gateProgressText');
  const progress = gate.querySelector('.gate-progress');
  const dots = [...gate.querySelectorAll('.gate-dots i')];
  const message = gate.querySelector('#gateMessage');
  let currentStep = 0;

  function showStep(step) {
    currentStep = step;
    steps.forEach((item, i) => { item.hidden = i !== step; });
    progressText.textContent = `question ${String(step + 1).padStart(2, '0')} / 03`;
    progress.setAttribute('aria-label', `Question ${step + 1} of 3`);
    dots.forEach((dot, i) => dot.classList.toggle('active', i === step));
    message.textContent = '';
    const input = steps[step].querySelector('input');
    if (input) requestAnimationFrame(() => input.focus({ preventScroll: true }));
  }

  function normalized(input) { return input.value.trim().toLowerCase(); }

  function finishQuiz() {
    sessionStorage.setItem('birthday-quiz-passed', 'yes');
    form.hidden = true;
    message.classList.add('gate-success');
    message.textContent = 'all correct! the birthday surprise is yours ♡';
    document.documentElement.classList.remove('site-locked');
    document.documentElement.classList.add('site-unlocked');
    window.setBirthdayMusicPage?.(document.body.dataset.musicPage || 'home');
    gate.classList.add('leaving');
    window.setTimeout(() => gate.remove(), 650);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    message.classList.remove('gate-success');

    if (currentStep === 0) {
      if (normalized(form.elements.name) !== 'farter') {
        message.textContent = 'The name after “balcony” is the part to fix. Try again ♡';
        form.elements.name.focus();
        return;
      }
    } else if (currentStep === 1) {
      const firstWrong = normalized(form.elements.first) !== 'balcony';
      const secondWrong = normalized(form.elements.second) !== 'sniffer';
      if (firstWrong || secondWrong) {
        const wrongParts = [];
        if (firstWrong) wrongParts.push('the first blank before “fart”');
        if (secondWrong) wrongParts.push('the second blank after “fart”');
        message.textContent = `Check ${wrongParts.join(' and ')} ♡`;
        (firstWrong ? form.elements.first : form.elements.second).focus();
        return;
      }
    } else if (form.elements.date.value !== '2025-06-30') {
      message.textContent = 'The date is the part to fix. Check the calendar and try again ♡';
      form.elements.date.focus();
      return;
    }

    if (currentStep < steps.length - 1) showStep(currentStep + 1);
    else finishQuiz();
  });

  showStep(0);
})();
